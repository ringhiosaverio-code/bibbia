"""
Dal copione al cartone finito.

  python gira.py linea <storia>           fissa i tempi (le voci devono essere pronte) → linea.json
  python gira.py piano <storia>           inquadrature di ogni scena, dissolvenze, provino → piano.json, provino.jpg
  python gira.py pronte <storia> [i/n]    rimette a posto le inquadrature già girate e dice quante ne mancano (nella parte i di n)
  python gira.py gira <storia> [i/n]      disegna le inquadrature mancanti; quanti processi si vogliono: ognuno prende la prossima libera
  python gira.py monta <storia>           titoli, dissolvenze, suono → <storia>.mp4, <storia>.vtt, poster, controllo.json
  python gira.py tutto <storia> [N]       tutto di seguito con N processi

I file stanno in studio/out/serie/<storia>/.
"""
import hashlib
import json
import math
import os
import subprocess
import sys
import time
import traceback
from pathlib import Path

os.environ.setdefault('LP_NUM_THREADS', '1')
os.environ.setdefault('NUMBA_NUM_THREADS', '1')
os.environ.setdefault('OMP_NUM_THREADS', '1')
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import numpy as np  # noqa: E402

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
sys.path.insert(0, str(HERE))
OUT = HERE.parent / 'out' / 'serie'
FPS, W, H = 24, 1280, 720
SS = float(os.environ.get('SS', '1.25'))
SFUMA = 12
PASSO = int(os.environ.get('PASSO', '2'))      # 1 = tutti i fotogrammi disegnati per intero
LENTO, FERMO = 9.0, 4.0                        # pixel in due fotogrammi: sotto, se ne disegna uno ogni tre; quasi fermi, uno ogni quattro
PUNTI = ('head', 'hand_l', 'hand_r', 'foot_l', 'foot_r', 'lowerarm_l', 'lowerarm_r', 'pelvis')


def cartella(sid):
    d = OUT / sid
    (d / 'q').mkdir(parents=True, exist_ok=True)
    return d


def apri(sid, piccolo=False):
    from motore.camera import Operatore
    from motore.gl import GL
    from motore.scena import Regia
    gl = GL(W, H, SS, 2048, 3072) if not piccolo else GL(640, 360, 1.0, 1536, 2048)
    R = Regia(gl, sid)
    return gl, R, Operatore(R)


# --- il piano delle inquadrature ----------------------------------------------------------------------------------------
def momento(S, dur, k=0):
    """un buon momento da ricordare: chi c'è è già in posa, possibilmente nessuno parla"""
    a, b = S.t0 + .2, S.t1 - .1
    ultimi = [t for q in S.voci for _, t in q.pose if t is not None] + [q.t for q in S.voci if q.t is not None and not q.t_proprio]
    ultimi = [t for t in ultimi if t < b - dur * .6]
    ideale = (max(ultimi) + 1.4) if ultimi else a + (b - a) * (.30 + .2 * (k % 3))
    migliore, voto = a, -1e9
    for t in np.linspace(a, max(a, b - dur), 25):
        parla = sum(max(0, min(e['t1'], t + dur) - max(e['t0'], t)) for e in S.eventi if e['tipo'] == 'dice') / dur
        v = -abs(t - ideale) / 4 - 1.3 * parla
        if v > voto:
            migliore, voto = float(t), v
    return migliore


def piano_scena(R, O, i):
    from motore.camera import leggero
    L = R.linea['scene']
    sc = L[i]
    ultima = i == len(L) - 1
    prec = L[i - 1] if i else None
    nuovo = prec is None or prec['luogo'] != sc['luogo'] or bool(sc.get('vuota')) or bool(prec.get('vuota'))
    S = R.metti(i)
    if not sc.get('vuota') or sc['tipo'] in ('story', 'intro', 'word') and len(S.eventi) and sc['t1'] - sc['t0'] < 6:
        Q = O.pianifica(S, nuovo)
        for q in Q:
            q['m'] = q['a']
        return [dict(leggero(q), film=i, _im=q['_im']) for q in Q]
    T = O.tratti(S)
    if ultima and T[-1]['b'] - T[-1]['a'] > 4.4:
        z = T[-1]
        T = T[:-1] + [dict(z, b=S.t1 - 3.5), dict(z, a=S.t1 - 3.5)]
    n = len(T)
    P = S.persone
    out = []
    if sc['tipo'] == 'prayer':
        tipi = (['totale'] + ['mezza', 'dettaglio', 'primo', 'alto', 'mezza', 'primo'] * 3)[:n - 1] + ['totale']
        memoria = []
    else:
        num = sum(1 for s in L[:i] if s.get('vuota') and s['tipo'] == sc['tipo'])
        tipi = [['totale', 'carrellata', 'primo', 'dietro', 'gruppo'], ['gruppo', 'primo', 'mezza', 'dietro', 'totale'], ['mezza', 'primo', 'gruppo']][num % 3] * 3
        memoria = [k for k in range(n) if k % 2 == 1 and (k < n - 1 or n == 2)] if sc.get('ricordi') else []
    k2 = 0
    for k, s in enumerate(T):
        if k in memoria:
            continue
        q = dict(scena=i, a=s['a'], b=s['b'], tipo=tipi[k2], chi=P[:1] if tipi[k2] in ('primo', 'mezza', 'dettaglio', 'alto', 'dietro', 'carrellata') else list(P))
        k2 += 1
        if q['tipo'] == 'carrellata' and (P[0].path is None or P[0].path.tb < s['b'] - .4):
            q['tipo'] = 'mezza'
        O.scegli(S, q)
        out.append(dict(leggero(q), m=s['a'], film=i, _im=q['_im']))
    for g, (k, j) in enumerate(zip(memoria, (sc.get('ricordi') or []) * 3)):
        s = T[k]
        S = R.metti(j)
        d = s['b'] - s['a']
        ta = momento(S, d + .5, g + i)
        P = [p for p in S.persone if p.a < ta + d and p.b > ta] or S.persone
        if not P:                                                  # un ricordo senza persone: il luogo, l'arca, il mare
            q = {a_: b_ for a_, b_ in O.sequenza(S, True)[0].items() if a_[0] != '_'}
            q.update(a=ta, b=ta + d)
            O.scegli(S, q)
            out.append(dict(leggero(q), m=s['a'], film=i, ricordo=True, _im=q['_im']))
            continue
        noti = [p for p in P if not p.folla] or P
        x = noti[(g + i) % len(noti)]
        t = (['spalla', 'primo', 'gruppo'] if len(noti) > 1 else ['mezza', 'primo', 'totale'])[(g + i) % 3]
        d_ = x.compagno()
        q = dict(scena=j, a=ta, b=ta + d, tipo=t, chi=[x] + [p for p in ([d_] if d_ in P else []) + P if p is not x])
        O.scegli(S, q)
        out.append(dict(leggero(q), m=s['a'], film=i, ricordo=True, _im=q['_im']))
    return sorted(out, key=lambda q: q['m'])


def linea(sid):
    """i tempi definitivi: servono tutte le voci"""
    import tempi
    from adatta import adatta
    L = adatta(sid, tempi.linea(sid))
    m = [e['id'] for s in L['scene'] for e in s['eventi'] if e['tipo'] == 'dice' and not e['vera']]
    if m:
        raise SystemExit(f'{sid}: mancano le voci {m}')
    L['voce'] = tempi.app()['v'][sid]['audio']['duration']      # con quale narrazione sono stati fissati i tempi
    f = cartella(sid) / 'linea.json'
    f.write_text(json.dumps(L, ensure_ascii=False, default=float))
    return L


def fresco(sid, P):
    """un piano fatto con una narrazione precedente non vale: le inquadrature non andrebbero a tempo"""
    import tempi
    au = tempi.app()['v'][sid].get('audio')
    if au and abs(P['linea'].get('voce', -1) - au['duration']) > .01:
        raise SystemExit(f'{sid}: il piano è di una narrazione precedente, va rifatto (gira.py linea e piano)')


def piano(sid, n=0):
    """le inquadrature di tutto il cartone, scelte da più processi: a ognuno un tratto di scene consecutive"""
    t0 = time.time()
    d = cartella(sid)
    if not (d / 'linea.json').exists():
        linea(sid)
    for f in (d / 'q').glob('*'):
        f.unlink()
    L = json.loads((d / 'linea.json').read_text())
    S = L['scene']
    n = min(n or min(4, os.cpu_count() or 1), len(S))
    tagli = sorted({0, len(S)} | {min(range(1, len(S)), key=lambda i: abs(S[i]['t0'] - L['durata'] * k / n)) for k in range(1, n)})
    insieme([[sys.executable, str(HERE / 'gira.py'), 'scene', sid, str(i), str(j)] for i, j in zip(tagli, tagli[1:])], d / 'piano')
    print(''.join(sorted(x for f in d.glob('piano-*.log') for x in open(f) if 'SCENA ROTTA' in x)), end='')
    Q, suoni, rotte = [], {}, 0
    for i in tagli[:-1]:
        x = json.loads((d / 'q' / f'scene-{i}.json').read_text())
        Q += x['q']
        suoni.update(x['suoni'])
        rotte += x['rotte']
    print(f'{sid}: {len(S)} scene in {time.time() - t0:.0f} s', flush=True)
    if rotte:
        sys.exit(f'{sid}: {rotte} scene da correggere')
    unisci(sid, L, Q, suoni)


def scene(sid, da, a):
    import cv2
    d = cartella(sid)
    gl, R, O = apri(sid, True)
    out, suoni, rotte = [], {}, 0
    for s in R.linea['scene'][da:a]:
        i = s['i']
        try:
            q = piano_scena(R, O, i)
        except Exception:                                      # una scena rotta non nasconde gli errori delle altre
            rotte += 1
            print(f"{sid} SCENA ROTTA {i} ({s['luogo']}, {s['tipo']}): {s['cast']}\n{traceback.format_exc(limit=-3)}", flush=True)
            continue
        for x in q:
            im = x.pop('_im')
            x['prova'] = f"{i:02d}-{x['m']:07.2f}.jpg"
            cv2.imwrite(str(d / 'q' / x['prova']), im[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 88])
        out += q
        S = R.scena if R.scena.i == i else R.metti(i)
        suoni[i] = dict(suoni=S.L.suoni, interno=bool(S.L.interno), ora=S.L.ora, luogo=S.L.nome, vento=float(S.L.vento),
                        fatti=[[c.q.chi, c.q.t, c.q.h, c.q.posa] for c in S.cose], passi=[[p.nome, p.path.ta, p.path.tb, p.path.v] for p in S.persone if p.path is not None and p.path.v > .2][:6],
                        lampi=[float(x) for x in S.L.lampi] if isinstance(getattr(S.L, 'lampi', None), (list, tuple, np.ndarray)) else [])
    (d / 'q' / f'scene-{da}.json').write_text(json.dumps(dict(q=out, suoni=suoni, rotte=rotte), ensure_ascii=False, default=float))


def ripara(sid, quali=()):
    """un piano già pronto: si scelgono di nuovo solo le inquadrature con teste tagliate, il resto non cambia; le altre si
    indicano a mano: numero[:tipo[:personaggio[:scena:secondi dall'inizio della scena]]] (scena e secondi: un altro ricordo)"""
    import cv2
    from motore.camera import leggero
    d = cartella(sid)
    P = json.loads((d / 'piano.json').read_text())
    gl, R, O = apri(sid, True)
    if len(R.linea['scene']) == len(P['linea']['scene']) and abs(R.linea['durata'] - P['linea']['durata']) < .01:
        P['linea'] = R.linea                                   # il copione corretto, con gli stessi tempi: cambiano solo le scene ritoccate
        (d / 'piano.json').write_text(json.dumps(P, ensure_ascii=False, default=float))
    foglio = cv2.imread(str(d / 'provino.jpg'))
    S, ora, fatte = None, None, []
    mano = {int(x.split(':')[0]): x.split(':')[1:] for x in quali}
    for k, q in enumerate(P['q']):
        m = mano.get(k)
        prima = q['tipo']
        if m and len(m) > 3:
            q = dict(q, scena=int(m[2]))
        if ora != q['scena']:
            S, ora = R.metti(q['scena']), q['scena']
        if m and len(m) > 3:
            q.update(a=S.t0 + float(m[3]), b=S.t0 + float(m[3]) + q['b'] - q['a'], ci=[0])
        x = dict(q, chi=[S.persone[i] for i in q['ci']])
        if m is None and O.fuori(S, x) <= .3:
            continue
        if m and m[0]:
            x['tipo'] = m[0]
        if m and len(m) > 1 and m[1]:
            capo = next(p for p in S.persone if p.nome == m[1])
            x['chi'] = [capo] + [p for p in S.persone if p is not capo and p.b > x['a'] and p.a < x['b']][:3]
        for c in [c for c in x if c[0] == '_']:
            del x[c]
        O.scegli(S, x)
        im = x.pop('_im')
        P['q'][k] = dict(leggero(x), luce=(x['luce'] + q['luce']) / 2)
        fatte.append(f"{k} {prima}→{x['tipo']}")
        t = cv2.resize(im[..., ::-1], (240, 135), interpolation=cv2.INTER_AREA)
        cv2.rectangle(t, (0, 0), (239, 134), (60, 220, 120), 1)
        foglio[k // 8 * 135: k // 8 * 135 + 135, k % 8 * 240: k % 8 * 240 + 240] = t
        for f in (d / 'q').glob(f'{k:03d}.*'):
            f.unlink()
    if fatte:
        (d / 'piano.json').write_text(json.dumps(P, ensure_ascii=False, default=float))
        cv2.imwrite(str(d / 'provino.jpg'), foglio, [cv2.IMWRITE_JPEG_QUALITY, 88])
    print(f"{sid}: inquadrature rifatte {fatte or 'nessuna'}", flush=True)
    return fatte


def unisci(sid, L, Q, suoni):
    """le inquadrature in fila: numeri dei fotogrammi, dissolvenze, provino"""
    import cv2
    d = cartella(sid)
    Q.sort(key=lambda q: q['m'])
    S = L['scene']
    for k, q in enumerate(Q):
        p = Q[k - 1] if k else None
        q['f0'] = math.ceil(q['m'] * FPS - 1e-6)
        q['sfuma'] = 0
        if p is not None:
            a, b = S[p['film']], S[q['film']]
            if bool(p.get('ricordo')) != bool(q.get('ricordo')) or p.get('ricordo') and p['scena'] != q['scena']:
                q['sfuma'] = SFUMA
            elif a is not b and (a['luogo'] != b['luogo'] or a.get('vuota') or b.get('vuota') or a['cast'].split(';')[0].split()[0] != b['cast'].split(';')[0].split()[0]):
                q['sfuma'] = SFUMA
    fine = round(L['durata'] * FPS)
    for k, q in enumerate(Q):
        q['n'] = (Q[k + 1]['f0'] if k + 1 < len(Q) else fine) - q['f0']
        q['coda'] = Q[k + 1]['sfuma'] if k + 1 < len(Q) else 0
        q['k'] = k
    (d / 'piano.json').write_text(json.dumps(dict(linea=L, q=Q, suoni=suoni, fine=fine), ensure_ascii=False, default=float))
    # provino: tutte le inquadrature in fila
    col = 8
    rig = math.ceil(len(Q) / col)
    w, h = 240, 135
    im = np.zeros((rig * h, col * w, 3), np.uint8)
    for k, q in enumerate(Q):
        x = cv2.resize(cv2.imread(str(d / 'q' / q['prova'])), (w, h), interpolation=cv2.INTER_AREA)
        t = f"{q['film']}{'r' if q.get('ricordo') else ''} {q['tipo'][:5]} {q['voto'][0]:.2f}"
        cv2.rectangle(x, (0, 0), (7 * len(t) + 2, 13), (0, 0, 0), -1)
        cv2.putText(x, t, (2, 10), cv2.FONT_HERSHEY_SIMPLEX, .34, (255, 255, 255), 1, cv2.LINE_AA)
        im[k // col * h: k // col * h + h, k % col * w: k % col * w + w] = x
    cv2.imwrite(str(d / 'provino.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 88])
    male = [q['k'] for q in Q if q['voto'][0] < .5 and q['tipo'] not in ('totale', 'vista', 'evento', 'dietro', 'dettaglio')]
    print(f"{sid}: {len(Q)} inquadrature, {fine / FPS:.0f} s, dissolvenze {sum(q['sfuma'] > 0 for q in Q)}, volti poco visibili {male}", flush=True)
    return Q


# --- i fotogrammi --------------------------------------------------------------------------------------------------------
# --- il girato: ogni inquadratura finita resta in girato/<firma>.mp4 e vale finché scena, tempi e camera non cambiano ---------
RESA = 1                                       # si aumenta quando il motore cambia l'aspetto di TUTTE le inquadrature


def firma(P, q):
    """l'impronta di un'inquadratura: dopo una correzione si rigira solo ciò che è davvero cambiato"""
    s = P['linea']['scene'][q['scena']]
    x = [RESA, W, H, SS, PASSO, {k: v for k, v in q.items() if k not in ('k', 'prova', 'voto', 'sfuma', 'film')}, {k: s.get(k) for k in ('luogo', 'luce', 'cast', 't0', 't1', 'eventi', 'vuota', 'stile')}]
    return hashlib.sha1(json.dumps(x, sort_keys=True, ensure_ascii=False, default=float).encode()).hexdigest()[:16]


def integro(f, n):
    """un'inquadratura del girato si decodifica tutta, senza errori, e ha i suoi n fotogrammi (un file scritto a metà no)"""
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-map', '0:v', '-f', 'framecrc', '-'], capture_output=True, text=True)
    return p.returncode == 0 and not p.stderr.strip() and sum(not r.startswith('#') for r in p.stdout.splitlines()) == n


def pronte(sid):
    """mette al loro posto le inquadrature già girate con la stessa firma, toglie quelle superate; restituisce le mancanti"""
    d = cartella(sid)
    (d / 'girato').mkdir(exist_ok=True)
    P = json.loads((d / 'piano.json').read_text())
    fresco(sid, P)
    manca, vive = [], set()
    for q in P['q']:
        g, f = d / 'girato' / f'{firma(P, q)}.mp4', d / 'q' / f"{q['k']:03d}.mp4"
        vive.add(g.name)
        if g.exists() and not integro(g, q['n'] + q['coda']):
            print(f"{sid}: inquadratura {q['k']:03d} rovinata, si rigira", file=sys.stderr, flush=True)
            g.unlink()
        if f.exists() and not (g.exists() and f.samefile(g)):
            f.unlink()
        if not g.exists():
            manca.append(q)
        elif not f.exists():
            os.link(g, f)
    for g in (d / 'girato').glob('*.mp4'):
        if g.name not in vive:
            g.unlink()
    return P, manca


def parte(Q, i, n):
    """la parte i di n: scene intere, divise in modo che ogni computer disegni più o meno gli stessi fotogrammi"""
    peso = {}
    for q in Q:
        peso[q['scena']] = peso.get(q['scena'], 0) + q['n'] + q['coda']
    tot = sum(peso.values())
    mazzi = [[0, set()] for _ in range(n)]
    pezzi = []                                 # una scena troppo lunga per un solo computer si divide
    for s, w in peso.items():
        k = max(1, round(w / max(1, tot / n)))
        L = [q['k'] for q in Q if q['scena'] == s]
        for j in range(k):
            pezzi.append((L[j::k], w / k))
    for L, w in sorted(pezzi, key=lambda x: -x[1]):
        m = min(mazzi, key=lambda m: m[0])
        m[0] += w
        m[1] |= set(L)
    return mazzi[i - 1][1]


def vivo(pid):
    return Path(f'/proc/{pid}').exists()


def prossima(d, Q, scena):
    """la prossima inquadratura libera, meglio se della scena già montata; il file .presa tiene il posto"""
    fatte = {q['k'] for q in Q if (d / 'q' / f"{q['k']:03d}.mp4").exists()}
    libere = []
    prese = {}
    for q in Q:
        if q['k'] in fatte:
            continue
        f = d / 'q' / f"{q['k']:03d}.presa"
        if f.exists():
            try:
                pid = int(f.read_text() or 0)
            except (ValueError, FileNotFoundError):
                pid = 0
            if pid and vivo(pid):
                prese[q['scena']] = prese.get(q['scena'], 0) + 1
                continue
            f.unlink(missing_ok=True)
        libere.append(q)
    if not libere:
        return None
    peso = {}
    for q in libere:
        peso[q['scena']] = peso.get(q['scena'], 0) + q['n']
    libere.sort(key=lambda q: (q['scena'] != scena, prese.get(q['scena'], 0), -peso[q['scena']], q['k']))
    mio = d / 'q' / f'.{os.getpid()}.mio'
    mio.write_text(str(os.getpid()))
    try:
        for q in libere:
            try:
                # il segnaposto compare già col numero dentro: un altro processo non può trovarlo vuoto e crederlo libero
                os.link(mio, d / 'q' / f"{q['k']:03d}.presa")
                return q
            except FileExistsError:
                continue
        return None
    finally:
        mio.unlink()


def punti(S, VP):
    """le articolazioni di chi è in scena, in pixel: servono a capire quanto si muove l'immagine"""
    X = [p.pose.P[k] * p.scala for p in S.persone if getattr(p, 'vivo', False) and p.pose is not None for k in PUNTI if k in p.pose.P]
    if not X:
        return np.zeros((0, 2)), np.zeros(0)
    q = np.c_[np.array(X), np.ones(len(X))] @ VP.T
    w = np.maximum(q[:, 3], .2)
    return q[:, :2] / w[:, None] * (W / 2, H / 2), q[:, 3]


def disegna(gl, S, O, q, file, passo=PASSO):
    """
    Tutti i fotogrammi di un'inquadratura. Come nei cartoni disegnati a mano, si disegna per intero un fotogramma ogni due
    (ogni tre dove il movimento è lento); in quelli in mezzo le forme sono esatte e i colori vengono dai due vicini.
    """
    n = q['n'] + q['coda']
    k0 = {**(S.L.L.get('look') or {})}
    k0['exposure'] = k0.get('exposure', 0) + q.get('luce', 0.0)
    if q.get('ricordo'):                               # i ricordi hanno i colori un poco più tenui
        k0['sat'] = k0.get('sat', 1.0) * .80
        k0['vignette'] = .46
        k0['glow'] = k0.get('glow', .065) + .06
    en = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-threads', '1', '-pix_fmt', 'yuv420p',
                           '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', str(file)], stdin=subprocess.PIPE)
    scrivi = lambda im: en.stdin.write(np.ascontiguousarray(im).tobytes())
    A, f, veri, buio = None, 0, 0, 0.0
    while f < n:
        J, largo = [], 1 if A is None else passo
        while len(J) < largo and f + len(J) < n:
            t = q['a'] + (q['f0'] + f + len(J)) / FPS - q['m']
            S.aggiorna(t, 1 / FPS)
            cam, dist, stop, cen = O.camera(S, q, t)
            J.append(gl.istante(cam, t, J[-1] if J else A))
            J[-1]['p'] = punti(S, J[-1]['VP'])
            lampo = getattr(S, 'lampo', 0.0)
            if max(lampo, buio) > .01:                 # un lampo cambia la luce di colpo: si disegna davvero
                largo = len(J)
            buio = lampo
            if len(J) == largo == 2 and A is not None:
                (a, za), (b, zb) = A['p'], J[-1]['p']
                if len(a) == len(b):
                    mosso = np.abs(a - b)[(za > .3) & (zb > .3)].max(initial=0)
                    largo = 4 if mosso < FERMO else 3 if mosso < LENTO else 2
        B = J[-1]
        im = gl.frame(cam, O.luce(S, q, t, cam, cen), t, dof=(dist, stop), look=k0, extra=lambda g: S.particelle(t)).copy()
        veri += 1
        if passo > 1:
            gl.ricorda(B)
        for j in J[:-1]:
            scrivi(gl.mezzo(A, B, j))
        scrivi(im)
        A, f = B, f + len(J)
    en.stdin.close()
    if en.wait():
        raise RuntimeError('ffmpeg')
    return n, veri


def gira(sid, quale='1/1'):
    d = cartella(sid)
    P = json.loads((d / 'piano.json').read_text())
    fresco(sid, P)
    i, n = map(int, quale.split('/'))
    manca = [q for q in P['q'] if not (d / 'girato' / f'{firma(P, q)}.mp4').exists()] if n == 1 else [q for q in P['q'] if q['k'] in json.loads((d / 'parte.json').read_text())]
    q = prossima(d, manca, None)
    if q is None:
        return
    gl, R, O = apri(sid)
    gl.formato('pieno')
    ora, S, tot, t0 = None, None, 0, time.time()
    while q is not None:
        if ora != q['scena']:
            S = R.metti(q['scena'])
            ora = q['scena']
        t1 = time.time()
        g = d / 'girato' / f'{firma(P, q)}.mp4'
        q = dict(q, chi=[S.persone[i] for i in q['ci']])
        f = d / 'q' / f"{q['k']:03d}.mp4"
        tmp = f.with_suffix(f'.{os.getpid()}.tmp.mp4')          # uno per processo: due non scrivono mai lo stesso file
        n, veri = disegna(gl, S, O, q, tmp)
        os.replace(tmp, g)
        f.unlink(missing_ok=True)
        try:
            os.link(g, f)
        except FileExistsError:
            pass
        f.with_suffix('.presa').unlink(missing_ok=True)
        tot += n
        print(f"{q['k']:03d} scena {q['scena']} {q['tipo']}: {n} fotogrammi ({veri} disegnati), {(time.time() - t1) / n:.2f} s l'uno", flush=True)
        q = prossima(d, manca, ora)
    print(f'{sid}: {tot} fotogrammi in {time.time() - t0:.0f} s', flush=True)


# --- tutto di seguito -----------------------------------------------------------------------------------------------------
def insieme(cmds, log):
    """più processi insieme; se uno fallisce si ferma tutto e si vede perché"""
    ps = [(subprocess.Popen(c, stdout=open(f'{log}-{k}.log', 'w'), stderr=subprocess.STDOUT), f'{log}-{k}.log') for k, c in enumerate(cmds, 1)]
    ok = [p.wait() for p, _ in ps]
    if any(ok):
        k = next(i for i, x in enumerate(ok) if x)
        raise SystemExit(f'errore in {ps[k][1]}:\n' + '\n'.join(Path(ps[k][1]).read_text().splitlines()[-12:]))


def tutto(sid, n=3):
    d = cartella(sid)
    me = [sys.executable, str(HERE / 'gira.py')]
    t0 = time.time()
    if not (d / 'piano.json').exists():
        piano(sid)
    t1 = time.time()
    pronte(sid)
    insieme([[*me, 'gira', sid]] * n, d / 'gira')
    t2 = time.time()
    from monta import monta
    monta(sid)
    print(f'{sid}: piano {t1 - t0:.0f} s, fotogrammi {t2 - t1:.0f} s, montaggio {time.time() - t2:.0f} s', flush=True)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'linea':
        linea(a[1])
    elif a[0] == 'piano':
        piano(a[1])
    elif a[0] == 'scene':
        scene(a[1], int(a[2]), int(a[3]))
    elif a[0] == 'ripara':
        ripara(a[1], a[2].split(',') if len(a) > 2 else ())
    elif a[0] == 'pronte':                             # quante inquadrature mancano (in tutto, o nella parte i/n affidata a questo computer)
        P, m = pronte(a[1])
        i, n = map(int, (a[2] if len(a) > 2 else '1/1').split('/'))
        mie = sorted(parte(m, i, n)) if m else []
        (cartella(a[1]) / 'parte.json').write_text(json.dumps(mie))
        print(len(mie))
    elif a[0] == 'gira':
        gira(a[1], a[2] if len(a) > 2 else '1/1')
    elif a[0] == 'monta':
        from monta import monta
        pronte(a[1])
        monta(a[1])
    elif a[0] == 'tutto':
        for s in a[1].split(','):
            tutto(s, int(a[2]) if len(a) > 2 else 3)
