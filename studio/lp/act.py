"""
Recitazione: da una descrizione semplice (dove sta, come è messo, che cosa guarda, dove sono le mani, che cosa prova)
alla posa completa del corpo e del viso. Tutto è funzione del tempo; le coordinate sono quelle della barca (x prua, y sinistra, z alto).
"""
import numpy as np

from .human import Pose, euler, norm, rot, smooth

UP = np.array([0, 0, 1.0])


# --- curve nel tempo -----------------------------------------------------------------------------------------------
def ease(x, kind='s'):
    x = np.clip(x, 0, 1)
    if kind == 's':
        return x * x * x * (x * (6 * x - 15) + 10)
    if kind == 'out':
        return 1 - (1 - x) ** 3
    if kind == 'in':
        return x ** 3
    if kind == 'back':                         # parte morbido, supera di poco e torna: gesto vivo
        return ease(x / .74) + .055 * np.sin(np.pi * np.clip((x - .56) / .44, 0, 1)) ** 2
    return x


def key(t, *ks):
    """valore al tempo t fra chiavi (tempo, valore[, tipo di arrivo])"""
    if any(b[0] < a[0] - 1e-6 for a, b in zip(ks[:-1], ks[1:])):
        raise ValueError('chiavi fuori ordine: ' + ', '.join(f'{k[0]:.2f}' for k in ks))
    if t <= ks[0][0]:
        return np.asarray(ks[0][1], float) if not np.isscalar(ks[0][1]) else ks[0][1]
    for a, b in zip(ks[:-1], ks[1:]):
        if t < b[0]:
            w = ease((t - a[0]) / max(b[0] - a[0], 1e-6), b[2] if len(b) > 2 else 's')
            return np.asarray(a[1], float) * (1 - w) + np.asarray(b[1], float) * w if not np.isscalar(a[1]) else a[1] * (1 - w) + b[1] * w
    return np.asarray(ks[-1][1], float) if not np.isscalar(ks[-1][1]) else ks[-1][1]


def noise(t, seed, f=1.0):
    """tremolio lento e continuo fra -1 e 1"""
    r = np.random.default_rng(seed)
    a, p, k = r.uniform(.6, 1, 4), r.uniform(0, 7, 4), np.array([.61, 1.13, 1.87, 3.1]) * r.uniform(.85, 1.15, 4)
    return float((a * np.array([1, .6, .35, .18]) * np.sin(2 * np.pi * f * k * t + p)).sum() / 1.7)


def mix(a, b, w):
    """miscela di due espressioni"""
    return {k: a.get(k, 0) * (1 - w) + b.get(k, 0) * w for k in {*a, *b}}


def both(name, w):
    return {name + 'Left': w, name + 'Right': w}


# --- espressioni ---------------------------------------------------------------------------------------------------
FACE = {
    'calmo': {**both('mouthSmile', .10), **both('eyeSquint', .06)},
    'sorriso': {**both('mouthSmile', .58), **both('cheekSquint', .42), **both('eyeSquint', .28), 'browInnerUp': .10},
    'mezzo-sorriso': {'mouthSmileLeft': .48, 'mouthSmileRight': .20, **both('cheekSquint', .22), **both('eyeSquint', .16)},
    'tenerezza': {**both('mouthSmile', .30), 'browInnerUp': .42, **both('cheekSquint', .22), **both('eyeSquint', .16)},
    'stanco': {**both('eyeBlink', .34), 'browInnerUp': .16, **both('mouthFrown', .08)},
    'serio': {**both('browDown', .28), **both('mouthPress', .18)},
    'autorevole': {**both('browDown', .62), **both('browOuterUp', .10), **both('eyeSquint', .16), **both('mouthPress', .10)},
    'preoccupato': {'browInnerUp': .72, **both('mouthFrown', .30), **both('eyeWide', .18), **both('browDown', .14)},
    'paura': {'browInnerUp': 1.0, **both('eyeWide', .85), **both('mouthStretch', .42), **both('mouthFrown', .26), 'jawOpen': .16, **both('browOuterUp', .35)},
    'sforzo': {**both('browDown', .85), **both('eyeSquint', .62), **both('noseSneer', .55), **both('mouthStretch', .38), **both('mouthUpperUp', .28), 'jawOpen': .06},
    'grido': {**both('browDown', .55), 'browInnerUp': .35, **both('eyeWide', .25), **both('noseSneer', .34), **both('mouthUpperUp', .22)},
    'smarrito': {'browInnerUp': .92, **both('eyeWide', .30), **both('mouthFrown', .40), 'mouthShrugLower': .25},
    'stupore': {'browInnerUp': .62, **both('browOuterUp', .62), **both('eyeWide', .72), 'jawOpen': .22},
    'vergogna': {'browInnerUp': .66, **both('eyeLookDown', .4), **both('mouthFrown', .34), **both('mouthPress', .22), **both('eyeBlink', .22)},
    'sonno': {**both('eyeBlink', 1.0), **both('mouthSmile', .05), 'jawOpen': .03},
    'neutro': {},
}


# --- palpebre e piccoli movimenti degli occhi ------------------------------------------------------------------------
def blinks(t, seed, every=3.4):
    r = np.random.default_rng(seed)
    x = r.uniform(.4, 2.0)
    w = 0.0
    while x < t + .5:
        d = t - x
        if -.02 < d < .30:
            w = max(w, float(smooth(d, -.02, .06) * (1 - smooth(d, .10, .28))))
        if r.random() < .16:
            x += .32
        else:
            x += every * r.uniform(.5, 1.6)
    return w


def saccade(t, seed, amp=1.6):
    r = np.random.default_rng(seed + 77)
    x, g, q = 0.0, np.zeros(2), np.zeros(2)
    while x < t:
        q = g
        g = r.normal(0, amp, 2) * [1, .5]
        x0 = x
        x += r.uniform(.5, 1.9)
        if x >= t:
            return q + (g - q) * float(smooth(t - x0, 0, .05))
    return g


# --- corpo ----------------------------------------------------------------------------------------------------------
class Body:
    """Costruisce la posa di un attore a partire da un dizionario di stato."""

    def __init__(self, actor, seed=0):
        self.a, self.h, self.seed = actor, actor.h, seed
        H = self.h.head_
        self.pel = H['pelvis'].copy()
        self.leg = np.linalg.norm(H['calf_l'] - H['thigh_l']) + np.linalg.norm(H['foot_l'] - H['calf_l'])
        self.thigh = np.linalg.norm(H['calf_l'] - H['thigh_l'])
        self.calf = np.linalg.norm(H['foot_l'] - H['calf_l'])
        self.ankle = H['foot_l'][2]
        self.hipz = H['pelvis'][2] - H['thigh_l'][2]
        self.arm = np.linalg.norm(H['lowerarm_l'] - H['upperarm_l']) + np.linalg.norm(H['hand_l'] - H['lowerarm_l'])
        self.hipw = abs(H['thigh_l'][0])

    def pose(self, st, t, tilt=(0, 0), follow=None):
        """
        follow: dove punta la testa (dai fotogrammi vicini), perché gli occhi arrivino prima e la testa li segua senza scatti
        st: at (x, y) o (x, y, z del bacino), floor, face (gradi: 0 = verso prua, 90 = a sinistra), kind, seat,
            lean (avanti, lato sinistro, torsione) in gradi, crouch (metri), look (punto) o head (gradi: destra-sinistra, su, inclinazione),
            hands {l, r}: dict(to, pole, dir, palm, curl), feet {l, r}: dict(to, toe), body (rotazione completa per chi è sdraiato)
        tilt: inclinazione della barca (beccheggio, rollio) in gradi, da compensare con la schiena
        """
        h = self.h
        p = Pose(h)
        kind = st.get('kind', 'stand')
        floor = st.get('floor', .30)
        yaw = st.get('face', 0.0)
        T = st['body'] if 'body' in st else rot((0, 0, 1), yaw + 90)
        fwd, left = T @ np.array([0, -1.0, 0]), T @ np.array([1.0, 0, 0])
        up = T @ UP
        at = np.asarray(st['at'], float)
        crouch = st.get('crouch', 0.0)
        if len(at) == 3:
            pel = at
        elif kind == 'stand':
            pel = np.array([at[0], at[1], floor + self.pel[2] - .035 - crouch])
        elif kind == 'sit':
            pel = np.array([at[0], at[1], st.get('seat', .66) + .115])
        elif kind == 'kneel':
            pel = np.array([at[0], at[1], floor + self.thigh + self.hipz + .045 - crouch])
        breath = np.sin(2 * np.pi * t / st.get('breath', 3.6) + self.seed * 1.7)
        amp = st.get('breath_amp', 1.0)
        pel = pel + UP * .003 * breath * amp
        p.turn = T
        p.root = pel - self.pel
        # --- schiena: inclinazione voluta + compenso del rollio + respiro ---
        fl, sl, tw = np.asarray(st.get('lean', (0, 0, 0)), float)
        if 'body' not in st:
            ca, sa = np.cos(np.radians(yaw)), np.sin(np.radians(yaw))
            pit, rol = tilt
            fl += (pit * ca + rol * sa) * .62
            sl += (pit * sa - rol * ca) * -.62
        k = st.get('sway', 1.0)
        fl += .7 * k * noise(t, self.seed + 1, .22)
        sl += .8 * k * noise(t, self.seed + 2, .19)
        tw += .7 * k * noise(t, self.seed + 3, .17)
        share = (('spine_01', .34), ('spine_02', .36), ('spine_03', .30))
        for b, w in share:
            e = -.45 * breath * amp if b != 'spine_01' else 0
            p.set(b, euler(0, 0, 0) @ rot((1, 0, 0), fl * w + e) @ rot((0, 1, 0), sl * w) @ rot((0, 0, 1), tw * w))
        for s, sg in (('l', 1), ('r', -1)):
            sh = st.get('shrug', 0.0) + .6 * breath * amp
            p.set(f'clavicle_{s}', rot((0, 1, 0), -sg * sh))
        # --- gambe ---
        for s, sg in (('l', 1), ('r', -1)):
            f = dict(st.get('feet', {}).get(s, {}))
            hip = pel + left * sg * self.hipw - UP * self.hipz
            if kind == 'none':
                continue
            if 'to' not in f:
                if kind == 'stand':
                    w = st.get('stance', .15)
                    stag = st.get('stagger', 0.0) * sg
                    c = np.array([at[0], at[1], floor + self.ankle]) + np.asarray(st.get('shift', (0, 0, 0)), float) * -1
                    f['to'] = c + left * sg * w + fwd * (stag + .015)
                elif kind == 'sit':
                    f['to'] = np.array([pel[0], pel[1], floor + self.ankle]) + fwd * st.get('reach', .46) + left * sg * st.get('stance', .13)
                elif kind == 'kneel':
                    knee = hip * [1, 1, 0] + UP * (floor + .055) + fwd * np.sqrt(max(self.thigh ** 2 - (hip[2] - floor - .055) ** 2, 0)) + left * sg * .03
                    f['to'] = knee - fwd * self.calf * .985 + UP * .035
                    f['pole'] = fwd * 1.0 - UP * .8
                    f['toe'] = -fwd * .25 - UP * 1.0
                    f['up'] = -fwd
            if 'pole' not in f:
                f['pole'] = fwd + left * sg * st.get('splay', .22) + UP * (.5 if kind == 'sit' else 0)
            if 'toe' not in f:
                f['toe'] = norm(fwd + left * sg * st.get('toes', .22))
            p.leg[s] = f
        # --- mani ---
        p.solve()
        for s, sg in (('l', 1), ('r', -1)):
            a = dict(st.get('hands', {}).get(s) or {})
            Rc, Pc = p.R['spine_03'], p.P[f'upperarm_{s}']
            cf, cl, cu = Rc @ np.array([0, -1.0, 0]), Rc @ np.array([1.0, 0, 0]), Rc @ UP
            if 'rel' in a:                    # relativa al busto: (fuori, avanti, su) in lunghezze di braccio dalla spalla
                o, f_, u_ = a['rel']
                a['to'] = Pc + (cl * sg * o + cf * f_ + cu * u_) * self.arm
            elif 'to' not in a:
                a['to'] = Pc + (cl * sg * .20 + cf * .16 - UP * .93) * self.arm
                a.setdefault('palm', -cl * sg)
            a['to'] = np.asarray(a['to'], float) + UP * .004 * noise(t, self.seed + 9 + sg, .3) * k
            if 'pole' not in a:
                a['pole'] = -cf * .55 + cl * sg * .60 - UP * .75
            if 'aim' in a:                    # direzione delle dita e del palmo rispetto al busto
                d, n = a['aim']
                a['dir'] = cl * sg * d[0] + cf * d[1] + cu * d[2]
                a['palm'] = cl * sg * n[0] + cf * n[1] + cu * n[2]
            p.arm[s] = a
            p.fingers[s] = a.get('curl', .28)
        # --- testa ---
        p.solve()
        Rc = p.R['spine_03']
        eye = p.P['head'] + p.R['head'] @ (np.array([0, self.a.H.ye, self.a.H.ze]) - h.head_['head'])
        hy, hp, hr = np.asarray(st.get('head', (0, 0, 0)), float)
        res, self.want = np.zeros(2), np.zeros(2)
        if st.get('look') is not None:
            d = Rc.T @ (np.asarray(st['look'], float) - eye)
            wy = np.degrees(np.arctan2(d[0], -d[1]))
            wp = np.degrees(np.arctan2(d[2], np.hypot(d[0], d[1])))
            part = st.get('head_follow', .82)
            self.want = np.array([np.clip(wy * part, -66, 66), np.clip(wp * part, -42, 38)])
            hy0, hp0 = self.want if follow is None else follow
            hy, hp = hy + hy0, hp + hp0
            res = np.array([(wy - hy + 180) % 360 - 180, wp - hp])
        hy += .8 * k * noise(t, self.seed + 5, .33)
        hp += .7 * k * noise(t, self.seed + 6, .29)
        hr += .6 * k * noise(t, self.seed + 7, .21)
        for b, w in (('neck_01', .40), ('head', .60)):
            p.set(b, rot((0, 0, 1), hy * w) @ rot((1, 0, 0), -hp * w) @ rot((0, 1, 0), hr * w))
        p.solve()
        g = np.clip(res + np.asarray(st.get('gaze', (0, 0)), float), [-34, -24], [34, 24])
        return p, g

    def face(self, st, t):
        f = {}
        for n, w in (st.get('mood') or {'neutro': 1}).items():
            for k, v in FACE[n].items():
                f[k] = f.get(k, 0) + v * w
        for k, v in (st.get('extra') or {}).items():
            f[k] = f.get(k, 0) + v
        if st.get('mouth'):
            for k, v in st['mouth'].items():
                f[k] = f.get(k, 0) + v
        if not st.get('noblink'):
            b = blinks(t, self.seed * 13 + 5, st.get('blink', 3.6))
            for s in ('Left', 'Right'):
                f[f'eyeBlink{s}'] = max(f.get(f'eyeBlink{s}', 0), b)
        # sopracciglia mai del tutto ferme
        f['browInnerUp'] = f.get('browInnerUp', 0) * (1 - .85 * (st.get('mood') or {}).get('autorevole', 0)) + .05 * noise(t, self.seed + 21, .3)
        return {k: float(np.clip(v, 0, 1.15)) for k, v in f.items() if k != 'x'}


def ride(pose, loc, R):
    """porta la posa dalle coordinate della barca a quelle del mondo"""
    pose.R = {b: R @ r for b, r in pose.R.items()}
    pose.P = {b: loc + R @ p for b, p in pose.P.items()}
    pose.twist = {s: (R @ ax, a) for s, (ax, a) in pose.twist.items()}
    return pose


def lying(head=(-1.0, 0, 0), front=(0, 1.0, 0), roll=0.0):
    """orientamento di chi è sdraiato: direzione della testa e del petto"""
    u = norm(np.asarray(head, float))
    f = np.asarray(front, float)
    f = norm(f - u * np.dot(f, u))
    l = np.cross(u, f)
    T = np.stack([l, -f, u], 1)
    return rot(u, roll) @ T


# --- vento ----------------------------------------------------------------------------------------------------------
def hair_dyn(t, direction, force, R_head, seed=0, floor=None, gust=.5):
    """
    Capelli e barba vivi: pendono verso il basso anche quando la testa si inclina, si muovono col vento, non entrano nel viso.
    Lavora in coordinate della testa a riposo; floor = piano del cuscino (punto e normale nelle stesse coordinate).
    """
    d = R_head.T @ np.asarray(direction, float)
    side = norm(np.cross(d, [0, 0, 1.0]) + 1e-6)
    down = R_head.T @ np.array([0, 0, -1.0])
    ax = np.cross([0, 0, -1.0], down)
    sn = np.linalg.norm(ax)
    ang = np.arctan2(sn, -down[2])
    ax = ax / sn if sn > 1e-6 else np.array([1.0, 0, 0])

    def f(p, name):
        n, k = p.shape[:2]
        s = np.linspace(0, 1, k)[None, :]
        root = p[:, :1]
        seg = np.linalg.norm(np.diff(p, axis=1), axis=2)
        ln = seg.sum(1)[:, None]
        chord = np.minimum(ln, 1.35 * np.linalg.norm(p[:, -1] - p[:, 0], axis=1)[:, None])      # un riccio è lungo ma corto da radice a punta
        free = np.clip(chord / .22, .05, 1.0) * (.30 if name == 'barba' else 1.0)
        # 1. peso: ogni ciocca ruota verso il basso vero, poco alla radice e del tutto in punta
        th = (ang * free * (1 - (1 - s) ** 1.6))[..., None]
        v = p - root
        c_, s_ = np.cos(th), np.sin(th)
        v = v * c_ + np.cross(np.broadcast_to(ax, v.shape), v) * s_ + ax * (v @ ax)[..., None] * (1 - c_)
        # 2. vento
        w = (s ** 1.7) * free
        ph = root[..., 0] * 31 + root[..., 1] * 23 + seed
        g = 1 + gust * np.sin(t * 5.1 + ph * .25) * .6 + gust * .4 * np.sin(t * 9.3 + ph)
        o = d[None, None] * (w * g * force * .17)[..., None] + side[None, None] * (w * force * .035 * np.sin(t * 11 + ph - s * 4))[..., None]
        o[..., 2] += w * force * .030 * np.sin(t * 7.7 + ph * 1.3 - s * 3)
        q = root + v + o
        dq = np.diff(q, axis=1)                    # il vento piega i capelli, non li allunga
        dq = dq * np.minimum(1.0, 1.03 * seg / np.maximum(np.linalg.norm(dq, axis=2), 1e-9))[..., None]
        q = np.concatenate([root, root + np.cumsum(dq, axis=1)], axis=1)
        # 3. fuori dal cranio (ellissoide attorno alla testa)
        zc = root[..., 2].max() - .115
        c = np.array([0, root[..., 1].mean() * .0 + H_Y[0], zc])
        rad = np.array([.083, .102, .122])
        e = (q - c) / rad
        r = np.linalg.norm(e, axis=2)
        lim = np.minimum(1.0, np.linalg.norm((root - c) / rad, axis=2) * .99)
        m = (r < lim) & (q[..., 2] > c[2] - .10)
        q = np.where(m[..., None], c + (q - c) * (lim / np.maximum(r, 1e-6))[..., None], q)
        # 4. i capelli lunghi non attraversano il viso: davanti si aprono ai lati
        if name == 'capelli':
            long = smooth(ln, .13, .20)
            ahead = smooth(c[1] - q[..., 1], .035, .075) * smooth(q[..., 2], zc + .050, zc + .015) * long
            sg = np.where(np.abs(root[..., 0]) > .004, np.sign(root[..., 0]), 1.0)
            gap = (.074 + .010 * np.sin(ph * 1.7)) * ahead
            q[..., 0] = np.where(ahead > 0, sg * np.maximum(q[..., 0] * sg, gap), q[..., 0])
        if floor is not None:
            a, nn = floor
            h = (q - a) @ nn
            q = q + nn * np.maximum(.004 - h, 0)[..., None]
        return q
    return f


H_Y = [.0]        # centro della testa in profondità (impostato dall'attore)


def cloth_wind(t, direction, force, seed=0):
    """stoffa mossa dal vento: onde che corrono verso l'orlo libero (coordinate del mondo)"""
    d = norm(np.asarray(direction, float))
    side = norm(np.cross(d, UP))

    def f(v, g):
        if force <= 0 or g.name == 'cintura':
            return v
        rest = g.v
        lo = rest[:, 2]
        free = 1 - np.clip(getattr(g, 'pin', np.zeros(len(rest))), 0, 1)
        hem = smooth(lo, 1.02, .12)            # più libera in basso
        slv = smooth(np.abs(rest[:, 0]), .34, .60) * .55
        w = np.maximum(hem, slv) * free
        ph = rest[:, 2] * 9 + np.arctan2(rest[:, 0], -rest[:, 1]) * 2.2 + seed
        a = np.sin(ph - t * 8.4) + .55 * np.sin(1.9 * ph - t * 13.1 + 1) + .3 * np.sin(3.3 * ph - t * 19 + 2)
        lee = .55 + .45 * np.tanh(3 * ((v - v.mean(0)) @ d) / .3)
        return v + d * (w * force * (.055 + .030 * a) * lee)[:, None] + side * (w * force * .020 * np.sin(ph * 1.4 - t * 10))[:, None] + UP * (w * force * .018 * (a + .6) * lee)[:, None]
    return f
