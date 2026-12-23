"""
Musica originale de «La tempesta sul lago», composta per l'app.
Tema «Nella barca con noi»: una barcarola in re maggiore (6/8, il dondolio della barca); nella tempesta torna in minore;
richiamo «Passiamo all'altra riva»: la – mi – fa#, che ritorna quando Gesù guarda i suoi.
"""
from itertools import product

import numpy as np

from audio.orchestra import Score

A = [(69, 3), (78, 2), (76, 1), (74, 3), (71, 3), (69, 2), (71, 1), (74, 2), (76, 1), (76, 6)]                    # tema, prima frase (in ottavi)
B = [(78, 3), (81, 2), (78, 1), (76, 2), (74, 1), (71, 3), (67, 2), (71, 1), (74, 2), (73, 1), (74, 6)]            # tema, seconda frase
CALL = [(69, 1), (76, 1), (78, 3)]
PC = {'D': (2, 6, 9), 'Bm': (11, 2, 6), 'G': (7, 11, 2), 'A': (9, 1, 4), 'Asus': (9, 2, 4), 'Em': (4, 7, 11), 'Em7': (4, 7, 11, 2), 'F#m': (6, 9, 1), 'Gadd9': (7, 11, 2, 9), 'Gmaj7': (7, 11, 2, 6),
      'Dm': (2, 5, 9), 'Bb': (10, 2, 5), 'Bbmaj7': (10, 2, 5, 9), 'C': (0, 4, 7), 'C6': (0, 4, 7, 9), 'Gm': (7, 10, 2), 'F': (5, 9, 0), 'A7': (9, 1, 4, 7), 'Dm9': (2, 5, 9, 4), 'D5': (2, 9)}
BASS = {'D': 38, 'Bm': 35, 'G': 43, 'A': 45, 'Asus': 45, 'Em': 40, 'Em7': 40, 'F#m': 42, 'Gadd9': 43, 'Gmaj7': 43, 'Dm': 38, 'Bb': 34, 'Bbmaj7': 34, 'C': 36, 'C6': 36, 'Gm': 43, 'F': 41, 'A7': 45, 'Dm9': 38, 'D5': 38}


class Voicing:
    """condotta delle parti: ogni voce va alla nota più vicina dell'accordo seguente"""
    RANGE = ((48, 59), (55, 66), (61, 71), (66, 78))

    def __init__(self, start=(50, 57, 66, 69)):
        self.now = start

    def to(self, name):
        pcs = PC[name]
        c = [[p for p in range(a, b + 1) if p % 12 in pcs] for a, b in self.RANGE]
        best = min((v for v in product(*c) if len(set(v)) == 4 and list(v) == sorted(v) and {p % 12 for p in v} >= set(pcs[:3])), key=lambda v: sum(abs(x - y) for x, y in zip(v, self.now)))
        self.now = best
        return best


def compose(T, L, length):
    """T: inizio delle inquadrature; L: (inizio, fine) delle battute"""
    s, V = Score(length), Voicing()

    def pad(t, d, name, vel=62, bass=None, low=True, high=False, over=.35):
        c, v, m, h = V.to(name)
        s.note('celli', t, c, d + over, vel)
        s.note('viole', t, v, d + over, vel)
        s.note('violini2', t, m, d + over, vel)
        s.note('violini', t, h + (12 if high else 0), d + over, vel - 4)
        if low:
            s.note('bassi', t, bass or BASS[name], d + over, vel)

    def level(v, *ks, who=('celli', 'viole', 'violini2', 'violini', 'bassi')):
        for w in who:
            s.swell(w, *[(t, x * v) for t, x in ks])

    def harp(t, bar, name, vel=50, bass=None, wide=False):
        b = (bass or BASS[name]) + 12
        up = [p for p in range(b + 5, b + 34) if p % 12 in PC[name]]
        seq = [b, up[0], up[1], up[2], up[1], up[0]] if not wide else [b, up[1], up[2], up[3], up[4], up[3]]
        for k, p in enumerate(seq):
            s.note('arpa', t + k * bar / 6, p, bar / 6 * 2.4, vel + (6 if k == 0 else 0))

    def song(t, bar, names, vel=58, harp_vel=50, **k):
        for i, n in enumerate(names):
            n, b = n if isinstance(n, tuple) else (n, None)
            pad(t + i * bar, bar, n, vel, b, **k)
            if harp_vel:
                harp(t + i * bar, bar, n, harp_vel, b)
        return t + len(names) * bar

    def roll(t0, t1, v0, v1, pitch=38, who='timpani', step=.066):
        for t in np.arange(t0, t1, step):
            w = (t - t0) / (t1 - t0)
            s.note(who, t, pitch, .3, v0 + (v1 - v0) * w ** 1.4)

    # === 1. Fattosi sera ============================================================================================
    bar = T['1d'] / 10
    level(1, (0, 8), (2.2, 40), (5.2, 46), (6.0, 34), (19.2, 34), (T['1d'] - .3, 40))
    song(0, bar, ['D', 'D', 'Bm', 'G', 'Asus', ('D', 42), 'G', 'Em7', 'Asus', 'D'], 58, 46)
    s.swell('corno-inglese', (0, 60), (bar, 62), (5.0, 74), (5.6, 50), (10.6, 40))
    s.line('corno-inglese', bar, A, bar / 6, 74)
    s.swell('clarinetto', (L['n2'][1], 40), (T['1c'] + 4.2, 66), (T['1d'] + .4, 40))
    s.line('clarinetto', bar * 8.5, [(74, 1.5), (67, 2), (71, 1), (74, 2), (73, 1), (74, 4)], bar / 6, 70)
    # 1d: «Passiamo all'altra riva»
    t, e = T['1d'], L['g1'][1]
    pad(t, e - t + .3, 'Gadd9', 54, over=.6)
    pad(e + .3, T['1e'] - e - .1, 'D', 56, 42, over=.5)
    level(1, (t, 34), (e, 26), (e + .9, 50), (T['1e'] + .3, 30))
    s.swell('violino-solo', (e, 40), (e + .9, 78), (T['1e'] + 1.0, 30))
    s.line('violino-solo', e + .12, CALL, .42, 66, shift=0)
    # 1e-1f: due battute fra amici, archi pizzicati
    t0, t1 = T['1e'], T['1g'] - 1.05
    n = round((t1 - t0) / 1.8)
    b2 = (t1 - t0) / n
    prog = ['Bm', 'G', 'Em7', 'A', 'D', 'G', 'A7']
    for k in range(n):
        nm = prog[min(k, len(prog) - 1)] if k < n - 1 else 'A7'
        c = V.to(nm)
        for j, p in enumerate((BASS[nm] + 12, c[1], c[2], c[1])):
            s.note('pizzicato-bassi' if j == 0 else 'pizzicato', t0 + (k + (0, .34, .5, .84)[j]) * b2, p, .4, (62, 44, 50, 42)[j] + k * 2)
        pad(t0 + k * b2, b2, nm, 46, low=False)
    level(1, (t0 + .4, 26), (t1 - 1.5, 30), (T['1g'] - .1, 78))
    pad(t1, T['1g'] - t1, 'A7', 70)
    roll(T['1g'] - 1.0, T['1g'] - .03, 24, 84, 45)
    # 1g: la vela sale
    t, bar = T['1g'], (T['2a'] - T['1g'] + .55) / 4
    level(1, (t, 96), (t + 1.2, 92), (t + 3.2, 100), (t + 4 * bar - .3, 88), (t + 4 * bar + 1.6, 34))
    song(t, bar, [('D', 42), 'G', 'A', 'D'], 84, 74, over=.5)
    s.line('violini', t, B[:-1] + [(74, 5)], bar / 6, 92, shift=12)
    s.line('violini2', t, B[:-1] + [(74, 5)], bar / 6, 84)
    s.swell('corni', (t - .4, 60), (t + .5, 84), (t + 3 * bar, 92), (t + 4 * bar, 74), (t + 5 * bar, 20))
    s.line('corni', t, [(62, 3), (66, 3), (62, 2), (59, 1), (62, 3), (59, 3), (61, 3), (62, 7)], bar / 6, 82)
    for k, v in ((0, 88), (2, 64), (3, 78)):
        s.note('timpani', t + k * bar, (38, 0, 45, 38)[k], 1.2, v)
    s.note('piatti', t, 57, 3, 58)
    for k, p in enumerate(p for p in range(50, 87) if p % 12 in (2, 4, 6, 9, 11)):
        s.note('arpa', t - .62 + k * .034, p, .8, 48 + k)

    # === 2. Un cuscino a poppa: ninna nanna ==========================================================================
    t, bar = t + 4 * bar, None
    end = T['3a'] + .3
    bar = (end - t) / 10
    level(1, (t + 1.9, 32), (T['2d'] - .5, 30), (T['2d'] + 1.5, 44), (T['2e'], 34), (end - 1.5, 26), (end + .6, 1))
    song(t, bar, ['Bm', 'G', ('D', 42), 'A', 'Bm', 'Gmaj7', 'D', 'Bm', 'G', 'Asus'], 52, 42)
    d = T['2d'] - .25
    s.swell('voci', (d - 1.2, 1), (d + 1.2, 52), (T['2e'] + .4, 44), (T['2e'] + 3.0, 1))
    for k, ch in enumerate((('D', (62, 66, 69)), ('Bm', (62, 66, 71)), ('G', (62, 67, 71)))):
        s.chord('voci', d + k * 2.1, ch[1], 2.5, 54)
    s.swell('cello-solo', (d - .2, 40), (d + 1.8, 74), (d + 5.4, 60), (d + 7, 20))
    s.line('cello-solo', d, A[:9] + [(76, 3)], 2.1 / 6 * 1.0, 70, shift=-12)
    s.line('celesta', d + 2.1 * .5, [(81, 3), (90, 2), (88, 1), (86, 3)], .35, 34)

    # === 3. Il silenzio prima del vento ===============================================================================
    t, z = T['3a'], L['c2'][0] + 1.0
    for w, p in (('bassi-tremolo', 26), ('celli-tremolo', 38)):
        s.note(w, t - .4, p, z - t + .4, 48)
        s.swell(w, (t - .4, 1), (t + 1.4, 30), (z - 1.4, 26), (z, 1))
    s.note('violini', t + .3, 88, z - t - .5, 40)
    s.swell('violini', (t + .3, 1), (t + 2.5, 24), (z - .4, 1))
    s.note('piano', T['3b'] + .05, 26, 5, 34)
    s.note('piano', T['3b'] + .05, 27, 5, 24)
    # …poi il buio che si alza
    u0, u1 = T['3d'] + .4, T['3e']
    for w, ps in (('bassi-tremolo', (26, 27)), ('celli-tremolo', (38, 39)), ('viole-tremolo', (56, 57)), ('violini-tremolo', (68, 69, 75))):
        for p in ps:
            s.note(w, u0, p, u1 - u0 + .1, 70)
        s.swell(w, (z + .1, 1), (u0, 2), (u0 + (u1 - u0) * .6, 34), (u1 - .05, 112), (u1 + .25, 60))
    roll(u1 - 1.7, u1, 12, 92, 38, 'grancassa', .083)

    # === 4. Il turbine ================================================================================================
    hit = T['4e'] + .74
    n = round((hit - u1) / 1.69)
    bar = (hit - u1) / n
    plan = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'F', 'Gm', 'A7', 'Dm', 'Bb', 'Gm', 'A7', 'A7', 'A7', 'A7'][:n - 1] + ['A7']
    for w in ('violini-tremolo', 'viole-tremolo', 'bassi'):
        s.swell(w, (u1 + .3, 74), (T['4a'], 92), (T['4c'], 84), (hit - .2, 116), (hit + .2, 4))
    s.swell('corni', (T['4a'] - 1, 90), (hit, 112), (hit + .4, 1))
    s.swell('tromboni', (u1, 100), (hit, 118), (hit + .4, 1))
    s.swell('tuba', (u1, 100), (hit, 112), (hit + .4, 1))
    for k, nm in enumerate(plan):
        t = u1 + k * bar
        c = V.to(nm)
        root = 38 + (BASS[nm] - 38) % 12
        fifth = min((p for p in range(root + 3, root + 9) if p % 12 in PC[nm]), key=lambda p: abs(p - root - 7))
        third = min((p for p in range(root + 2, root + 6) if p % 12 in PC[nm]), key=lambda p: abs(p - root - 3))
        for j, p in enumerate((root + 12, root + 12, fifth + 12, root + 12, third + 12, root + 12, fifth, root + 12) * 2):
            s.note('celli-svelti', t + j * bar / 16, p, bar / 16 * .8, (96, 62, 78, 60, 84, 60, 74, 62)[j % 8] + (4 if k > 4 else 0))
            if j % 2 == 0:
                s.note('bassi-svelti', t + j * bar / 16, root, bar / 8 * .8, (92, 58, 74, 58)[j // 2 % 4])
            if k > 1:
                s.note('viole-svelte', t + j * bar / 16, (c[1], c[2])[j // 4 % 2], bar / 16 * .75, (72, 48, 56, 48)[j % 4])
        for p in (c[2] + 12, c[3] + 12):
            s.note('violini-tremolo', t, p, bar + .05, 74)
        for j, v in ((0, 104), (3, 76), (6, 88), (8, 98), (11, 72), (14, 90)):
            s.note('tamburi', t + j * bar / 16, 45 if j % 8 else 40, .5, v)
        s.note('timpani', t, root if root >= 36 else root + 12, .9, 88)
        s.note('timpani', t + bar * .75, 45, .5, 68)
        if k % 2 == 0:
            s.note('grancassa', t, 36, 1.5, 92)
        if k in (0, 4, 8) or k >= n - 2:
            for p in (root, root + 12, fifth):
                s.note('tromboni' if p != root else 'tuba', t, p, bar * .55, 92)
    q = next(k for k in range(n) if u1 + k * bar >= T['4a'] - .3)
    s.line('corni', u1 + q * bar, [(57, 3), (65, 1), (64, 2), (62, 2), (58, 4), (57, 4)], bar / 4, 104)
    s.line('tromboni', u1 + q * bar, [(50, 3), (57, 1), (57, 2), (57, 2), (50, 4), (52, 4)], bar / 4, 80)
    s.line('corni', u1 + (q + 5) * bar, [(62, 2), (65, 2), (67, 2), (70, 2), (69, 4)], bar / 4, 106)
    for w, p, v in (('grancassa', 36, 118), ('timpani', 38, 112), ('tamburi', 36, 116), ('piatti', 57, 92)):
        s.note(w, hit, p, 4, v)
    for p in (26, 38, 39):
        s.note('piano', hit, p, 5, 96)
    # 4f-4g: resta solo un violoncello
    t = T['4f']
    for w, p in (('bassi-tremolo', 26), ('celli-tremolo', 39), ('celli-tremolo', 38)):
        s.note(w, t - .8, p, T['4g'] - t + 1.6, 66)
    for w in ('bassi-tremolo', 'celli-tremolo'):
        s.swell(w, (u1 + .4, 1), (t - .8, 2), (t + 1.6, 66), (T['4g'] - .1, 78), (T['4g'] + 1.0, 14), (T['4g'] + 1.2, 1))
    for k in range(4):
        s.note('timpani', t + .1 + k * .72, 38, .6, 58 + 6 * k)
    g = T['4g']
    s.swell('cello-solo', (g, 30), (g + 1.2, 70), (L['p7'][0], 42), (L['p7'][1] + .6, 66), (L['p8'][0], 38), (L['p8'][1], 50), (T['5a'] - .2, 20))
    s.line('cello-solo', g + .15, [(57, 1.6), (65, 1.0), (64, .5), (62, 1.6)], .52, 72)
    s.line('cello-solo', L['p7'][1] + .12, [(58, 1.3), (57, 4.2), (50, 2.5)], .6, 66)
    s.note('bassi', g + .8, 38, T['5a'] - g - .9, 52)
    s.swell('bassi', (hit + .3, 1), (g + .8, 2), (g + 2.5, 30), (T['5a'] - .5, 24), (T['5a'] + .4, 1))

    # === 5. Il Maestro dormiva =========================================================================================
    t, bar = T['5a'] + .1, (T['5b'] - T['5a'] + .2) / 2
    s.swell('voci', (T['2e'] + 3.2, 1), (t - .2, 1), (t + 1.2, 50), (t + 2 * bar - .5, 44), (t + 2 * bar + .8, 1))
    for k, ps in enumerate(((57, 62, 65), (58, 62, 65))):
        s.chord('voci', t + k * bar, ps, bar + .3, 56)
        harp(t + k * bar, bar, ('Dm', 'Bb')[k], 40)
    s.line('celesta', t, [(69, 3), (77, 2), (76, 1), (74, 3), (70, 3)], bar / 6, 44, shift=12)
    c = L['p9'][1]
    for w, seq in (('celli-tremolo', (38, 39, 40, 41)), ('viole-tremolo', (57, 58, 59, 60)), ('violini-tremolo', (69, 70, 71, 72))):
        t0 = T['5b'] + .3
        for k, p in enumerate(seq):
            s.note(w, t0 + k * (c - t0) / 4, p, (c - t0) / 4 + .05, 70)
        s.swell(w, (t0 - .1, 1), (T['5c'], 40), (L['p9'][0] - .2, 78), (c - .2, 104), (c + .05, 1))
    s.note('timpani', c, 38, 1.5, 96)
    # 5d: apre gli occhi
    t = T['5d'] + 1.1
    s.chord('arpa', t, (69, 81, 86), 4, 52, roll=.05)
    s.note('violini', t, 81, T['5e'] - t + 1.2, 46)
    s.note('violini2', t + .1, 74, T['5e'] - t + 1.1, 44)
    for w in ('violini', 'violini2'):
        s.swell(w, (T['3d'], 1), (t - .1, 4), (t + 1.6, 40), (T['5e'], 34), (T['5e'] + 1.2, 40))
    # 5e: si alza
    t, z = T['5e'], T['6a']
    up = [50, 52, 53, 55, 57, 58, 60]
    for k, p in enumerate(up):
        q = t + .2 + k * (z - t - .2) / len(up)
        dd = (z - t - .2) / len(up) + .12
        s.note('celli', q, p, dd, 78)
        s.note('viole', q, p + 7 if (p + 7) % 12 in (9, 0, 2, 4, 5, 7) else p + 8, dd, 74)
        s.note('violini', q, p + 24, dd, 78)
        s.note('violini2', q, p + 12, dd, 76)
    s.note('bassi', t + .2, 38, z - t, 80)
    level(1, (t + .1, 38), (z - 1.4, 78), (z - .05, 112))
    s.swell('coro', (t + .8, 1), (t + 2.2, 40), (z - .1, 100))
    s.chord('coro', t + 1.0, (57, 62, 65), z - t - 1.0, 84)
    roll(z - 2.2, z - .02, 14, 100, 38)

    # === 6. Taci, calmati! ==============================================================================================
    stop = L['g2'][0] - .75
    a = (stop - z) / 3.6
    for k, (nm, ps, ch) in enumerate((('Bb', (46, 53, 58, 62), (58, 62, 65, 70)), ('C', (48, 55, 60, 64), (60, 64, 67, 72)), ('Dm', (50, 57, 62, 65), (62, 65, 69, 74)))):
        t, d = z + k * a, a if k < 2 else a * 1.6
        pad(t, d, nm, 100, over=.1, high=True)
        s.chord('coro', t, ch, d + .1, 104)
        s.chord('corni', t, ps[1:], d + .05, 104)
        s.chord('tromboni', t, ps[:3], d + .05, 98)
        s.note('tuba', t, ps[0] - 12, d, 98)
        s.note('timpani', t, (46, 36, 38)[k], 1.4, 104)
        s.note('grancassa', t, 36, 2, 96)
    s.note('piatti', z, 57, 4, 84)
    level(1, (z, 114), (stop - 1.0, 108), (stop, 30), (stop + .15, 1))
    s.swell('coro', (z, 108), (stop - 1.0, 104), (stop, 24), (stop + .15, 1))
    for w in ('corni', 'tromboni', 'tuba'):
        s.swell(w, (hit + .6, 1), (z - .2, 100), (stop - 1.2, 104), (stop, 12), (stop + .15, 1))
    # dopo il comando: una nota altissima, poi la luce
    t, c, d = L['g2'][1] + .55, T['6c'], T['6d']
    s.note('violini', t, 93, c - t + .6, 40)
    s.note('violini2', t + .5, 86, c - t + .1, 38)
    h = (d - c) / 2
    pad(c + .1, h, 'Bbmaj7', 72, over=.3)
    pad(c + .1 + h, h - .1, 'C6', 78, over=.3)
    s.chord('coro', c + .3, (58, 62, 65, 69), h + .1, 74)
    s.chord('coro', c + .1 + h, (60, 64, 67, 69), h + .1, 78)
    level(1, (t - .1, 2), (t + 1.2, 30), (c, 34), (d - .4, 88), (d + .4, 84), (d + 3.5, 54), (T['7a'] + 1, 40))
    s.swell('coro', (t, 1), (c + .3, 8), (c + 1.8, 46), (d - .2, 88), (d + 1.2, 80), (d + 4.2, 40), (T['7a'] + .6, 1))
    bar = (T['7a'] - d + .3) / 3
    song(d, bar, ['D', 'Bm', 'G'], 74, 58, over=.5)
    for k, ps in enumerate(((62, 66, 69, 74), (62, 66, 71, 74), (62, 67, 71, 74))):
        s.chord('coro', d + k * bar, ps, bar + .3, 80)
    s.swell('flauto', (d, 60), (d + 1.5, 78), (d + 5.5, 50))
    s.line('flauto', d, A[:9], bar / 6, 74, shift=12)
    s.line('violini', d, A[:9], bar / 6, 74, shift=0)

    # === 7. Chi è dunque costui? ==========================================================================================
    t = d + 3 * bar
    b7 = T['7b'] - t
    pad(t, b7 * .5, 'Asus', 56)
    pad(t + b7 * .5, b7 * .5, 'A', 54)
    s.line('piano', t + .3, [(81, 2), (78, 1), (76, 3), (73, 3)], b7 / 10, 46)
    t, e, f = T['7b'], L['g3'][1], T['7c']
    pad(t, (e - t) / 2, 'Gmaj7', 52)
    pad(t + (e - t) / 2, (e - t) / 2 + .2, 'D', 52, 42)
    pad(e + .2, f - e - .2, 'Bm', 54)
    s.line('piano', e + .25, CALL, .40, 48)
    level(1, (t, 36), (e, 32), (f - .2, 44))
    d7 = T['7d']
    h = (d7 - f) / 3
    for k, nm in enumerate((('D', 42), 'G', 'A')):
        nm, b = nm if isinstance(nm, tuple) else (nm, None)
        pad(f + k * h, h, nm, 70, b, over=.4)
        harp(f + k * h, h, nm, 52, b)
    s.line('violini', f, [(78, 3), (81, 2), (78, 1), (76, 2), (74, 1), (71, 3), (69, 3), (73, 3)], h / 6, 78)
    level(1, (f + .4, 64), (f + 2.4, 82), (d7 - .8, 58), (d7 + .6, 24))
    e7 = T['7e']
    s.swell('voci', (T['5b'] + 1, 1), (d7 - .1, 2), (d7 + 1.6, 50), (e7 - .8, 46), (e7 + 1.2, 1))
    s.chord('voci', d7, (50, 57, 62), e7 - d7 + .8, 56)
    s.chord('voci', L['c4'][0] + 1.6, (69, 74), e7 - L['c4'][0] - 1.0, 44)
    s.note('bassi', d7, 38, e7 - d7 + .4, 46)
    for k, p in enumerate((86, 93, 90, 98)):
        s.note('celesta', d7 + .6 + k * 1.15, p, 2.5, 30)
    t8 = T['8a'] + .55
    bar = (t8 - e7) / 4
    level(1, (e7 + .2, 26), (e7 + 3.0, 34), (t8 - .6, 52))
    song(e7 + .1, bar, [('D', 42), 'G', 'Asus', 'A'], 50, 40)
    s.swell('cello-solo', (e7, 40), (e7 + 2, 66), (e7 + 4 * bar - .8, 72), (t8 + .4, 20))
    s.line('cello-solo', e7 + .1, [(78, 3), (81, 2), (78, 1), (76, 2), (74, 1), (71, 3), (69, 3), (74, 3), (73, 6)], bar / 6, 66, shift=-12)

    # === 8. L'altra riva ====================================================================================================
    bar = (T['8b'] - t8 + .4) / 5
    level(1, (t8, 58), (t8 + 1.4, 52), (T['8b'], 38), (T['8c'], 34), (T['8d'], 36))
    t = song(t8, bar, ['D', 'Bm', 'G', 'A', ('D', 42)], 62, 52)
    s.swell('flauto', (T['7a'], 1), (t8 - .1, 58), (t8 + 1.2, 74), (t, 46))
    s.swell('oboe', (t8 - .1, 50), (t8 + 1.2, 66), (t, 40))
    s.line('flauto', t8, A, bar / 6, 72, shift=12)
    s.line('oboe', t8, A, bar / 6, 62)
    b2 = (T['8d'] - t) / 6
    t = song(t, b2, ['G', 'Em7', 'A', 'Bm', 'G', 'Asus'], 52, 42)
    s.line('pizzicato', t - 6 * b2, [(74, 3), (71, 3), (67, 3), (71, 3), (73, 3), (76, 3), (74, 3), (66, 3), (67, 3), (71, 3), (69, 3), (76, 3)], b2 / 6, 40)
    m = L['n10'][1]
    b3 = (T['8e'] - t) / 3
    t = song(t, b3, [('D', 42), 'G', 'Asus'], 56, 46)
    s.swell('violino-solo', (T['1f'], 1), (m - .2, 30), (m + 1.2, 80), (T['8e'], 50), (T['8e'] + 1.0, 1))
    s.line('violino-solo', m + .15, [(69, 1), (76, 1), (78, 3), (81, 2), (78, 3)], .44, 70)
    level(1, (T['8d'] + 1, 36), (T['8e'] - .4, 50))
    x, y = T['8e'], T['fine']
    bar = (y - 2.3 - x) / 5
    level(1, (x + 1, 48), (L['n11'][1], 50), (L['n12'][0], 44), (L['n12'][1], 54), (y - 2.6, 96), (y - 1.6, 112), (y + .8, 88), (y + 3.8, 8))
    t = song(x, bar, ['Bm', 'G', ('D', 42), 'Em7', 'A'], 72, 54)
    s.line('violini', x + bar * 2, B[:3] + [(76, 3), (79, 3), (78, 3), (76, 3)], bar / 6, 76, shift=0)
    s.swell('corni', (T['6b'] + 3, 1), (x + bar * 2, 40), (y - 2.6, 86), (y - 1.4, 100), (y + 1.0, 76), (y + 3.6, 6))
    s.line('corni', x + bar * 2, [(62, 3), (66, 3), (67, 3), (71, 3), (69, 3), (73, 3)], bar / 6, 74)
    pad(t, 6.0, 'D', 96, high=True)
    s.chord('corni', t, (62, 66, 69), 5.6, 90)
    s.swell('coro', (T['7a'] + 1, 1), (t - bar, 4), (t - .1, 78), (t + 1.0, 104), (t + 3.2, 76), (t + 6, 6))
    s.chord('coro', t - bar, (57, 61, 64, 69), bar, 80)
    s.chord('coro', t, (62, 66, 69, 74), 5.8, 96)
    roll(t - 1.3, t - .02, 16, 88, 45)
    s.note('timpani', t, 38, 2.5, 96)
    s.note('piatti', t, 57, 4, 66)
    for k in range(2):
        harp(t + k * 1.9, 1.9, 'D', 62 - 10 * k, wide=True)
    s.line('violini', t, [(74, 12)], .45, 92, shift=12)
    s.line('arpa', t + 4.0, [(69, 1), (76, 1), (78, 1), (86, 4)], .42, 48)
    s.line('celesta', t + 4.0, [(81, 1), (88, 1), (90, 1), (98, 4)], .42, 36)
    return s
