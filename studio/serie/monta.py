"""
Il montaggio: inquadrature e dissolvenze, titolo, riferimenti dei versetti, chiusura, suono, sottotitoli, copertina e controllo finale.
"""
import json
import math
import re
import subprocess
import sys
import time
from functools import lru_cache
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
sys.path.insert(0, str(HERE))
OUT = HERE.parent / 'out' / 'serie'
REPO = HERE.parents[1]
FPS, W, H = 24, 1280, 720
MB = 13.0                               # peso massimo di un cartone
KB_MAX = 600                            # kbit/s del video: più di così non si vede, e il sito ha 1 GB
ORO, CREMA = (232, 200, 132), (250, 244, 232)


# --- scritte -----------------------------------------------------------------------------------------------------------------
@lru_cache(None)
def carattere(nome, corpo):
    """i caratteri dell'app (Cormorant Garamond, Lora, Inter) convertiti per il disegno"""
    from PIL import ImageFont
    d = OUT.parent / 'caratteri'
    d.mkdir(parents=True, exist_ok=True)
    f = d / f'{nome}.ttf'
    if not f.exists():
        from fontTools.ttLib import TTFont
        src = {'titolo': '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2', 'corsivo': '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2',
               'testo': '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2'}[nome]
        t = TTFont(str(REPO / 'node_modules' / src))
        t.flavor = None
        t.save(str(f))
    return ImageFont.truetype(str(f), corpo)


def riga(dr, testo, y, car, colore, spazio=0.0, x=None, ombra=None):
    """testo centrato (o da x) con spaziatura fra le lettere"""
    num = ['lnum']                                          # cifre allineate: l'1 antico sembra una I
    ws = [dr.textlength(c, font=car, features=num) for c in testo]
    tot = sum(ws) + spazio * (len(testo) - 1)
    p = (W - tot) / 2 if x is None else x
    if spazio == 0:
        dr.text(((W - dr.textlength(testo, font=car, features=num)) / 2 if x is None else p, y), testo, font=car, fill=colore, features=num)
    else:
        for c, w in zip(testo, ws):
            dr.text((p, y), c, font=car, fill=colore, features=num)
            p += w + spazio
    return tot


def velo(fun, sfoca=9, forza=.85):
    """scritta su trasparente con un'ombra morbida: (colore premoltiplicato, copertura)"""
    from PIL import Image, ImageDraw, ImageFilter
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    fun(ImageDraw.Draw(im))
    a = im.getchannel('A')
    o = np.asarray(a.filter(ImageFilter.GaussianBlur(sfoca)), np.float32) / 255
    o = np.maximum(o, np.asarray(a.filter(ImageFilter.GaussianBlur(2.2)), np.float32) / 255 * .8)
    x = np.asarray(im, np.float32) / 255
    al = x[..., 3:]
    om = np.clip(o * forza, 0, 1)[..., None] * (1 - al)
    cop = al + om
    return x[..., :3] * al * 255, cop


def in_righe(dr, testo, car, largo):
    out, r = [], ''
    for p in testo.split():
        if dr.textlength((r + ' ' + p).strip(), font=car) > largo and r:
            out.append(r)
            r = p
        else:
            r = (r + ' ' + p).strip()
    return out + [r]


def scritte(L):
    """[(da, a, entra, esce, colore, copertura, buio)] in secondi; buio = quanto si scurisce l'immagine sotto la scritta"""
    out = []
    u, v = np.meshgrid(np.linspace(-1, 1, W, dtype=np.float32), np.linspace(-1, 1, H, dtype=np.float32))
    centro = (.62 * np.exp(-((u / .85) ** 2 + ((v + .12) / .78) ** 2)) + .16)[..., None]
    angolo = (.60 * np.exp(-(((u + 1) / .62) ** 2 + ((v - 1) / .42) ** 2)))[..., None]

    def titolo(d):
        c = carattere('titolo', 92)
        rr = in_righe(d, L['titolo'], c, 1040)
        y = 300 - 46 * len(rr)
        riga(d, 'LA PAROLA', y - 34, carattere('testo', 25), ORO, 9)
        d.line([(W / 2 - 34, y + 7), (W / 2 + 34, y + 7)], fill=ORO, width=2)
        for r in rr:
            riga(d, r, y + 6, c, CREMA)
            y += 92
        for r in in_righe(d, L['sotto'], carattere('corsivo', 37), 1000):
            riga(d, r, y + 28, carattere('corsivo', 37), CREMA)
            y += 40
        riga(d, L['riferimento'], y + 42, carattere('testo', 25), ORO, 2.5)
    a = L['scene'][0]['eventi'][0]['t0'] if L['scene'][0]['eventi'] else 3.4
    c = L['scene'][0]['cues']
    out.append((.5, max(a + 1.5, c[1] if len(c) > 1 and c[1] < a + 3.2 else a + 1.5), .7, .7, *velo(titolo, 16, .9), centro))
    from adatta import rif
    for s in L['scene']:
        if s['tipo'] == 'word' and s.get('rif'):
            t = rif(s['rif'])

            def verso(d, t=t):
                c = carattere('testo', 31)
                d.line([(64, 641), (64, 673)], fill=ORO, width=3)
                riga(d, t, 635, c, CREMA, .6, 80)
            e = s['eventi']
            out.append((e[0]['t0'] - .1, e[-1]['t1'] + .35, .45, .45, *velo(verso, 7, .8), angolo))

    def fine(d):
        riga(d, 'LA PAROLA', 262, carattere('titolo', 74), CREMA, 7)
        riga(d, 'Ogni giorno con Dio', 350, carattere('corsivo', 38), ORO)
        d.line([(W / 2 - 34, 416), (W / 2 + 34, 416)], fill=ORO, width=2)
        riga(d, f"{L['riferimento']}  ·  Versione Riveduta (1927)", 432, carattere('testo', 25), CREMA, .8)
    out.append((L['durata'] - 3.0, L['durata'] + 1, .8, 0, *velo(fine, 14, .8), np.float32(.62)))
    return out


def poggia(im, col, cop, w):
    return im * (1 - cop * w) + col * w


# --- sottotitoli ----------------------------------------------------------------------------------------------------------------
NOMI = {}


def nome(chi):
    if not NOMI:
        import re as _re
        t = (REPO / 'src' / 'content' / 'characters.ts').read_text()
        NOMI.update({a: b for a, b in _re.findall(r"id: '([a-z-]+)',\s*name: '([^']+)'", t)})
    F = {'gesu': 'Gesù', 'dio': 'Dio', 'samaritana': 'La Samaritana', 'giuseppere': 'Giuseppe', 'davideuomo': 'Davide', 'davidere': 'Davide', 'folla': 'La folla', 'isaccogiovane': 'Isacco', 'samuelegiovane': 'Samuele', 'giobbemalato': 'Giobbe', 'angelo': "L'angelo", 'padre': 'Il padre', 'discepolo': 'Un discepolo',
         'servo': 'Un servo', 'giovane': 'I tre giovani', 'vedova': 'La vedova', 'cananea': 'La donna cananea', 'ragazza': 'La fanciulla', 'maddalena': 'Maria Maddalena', 'mose': 'Mosè', 'giosue': 'Giosuè', 'noe': 'Noè', 'soldato': 'Un soldato', 'marinaio': 'Un marinaio', 'capitano': 'Il capitano', 'cantore': 'I cantori', 'persona': 'Un uomo',
         'lebbroso': 'Il lebbroso', 'paralitico': 'Il paralitico', 'centurione': 'Il centurione', 'carceriere': 'Il carceriere', 'sacerdote': 'Il sacerdote', 'serva': 'La serva', 'mariamadre': 'Maria'}
    return F.get(chi) or NOMI.get(chi) or chi.capitalize()


def pezzi(t, lung=84):
    """testo in pezzi da sottotitolo, spezzato dove si respira"""
    out = []
    for f in re.findall(r'[^.!?;:]+[.!?;:»]*\s*', t):
        f = f.strip()
        while len(f) > lung:
            k = f.rfind(',', 25, lung)
            k = k + 1 if k > 0 else f.rfind(' ', 0, lung)
            out.append(f[:k].strip())
            f = f[k:].strip()
        if f:
            if out and len(out[-1]) + len(f) < 46:
                out[-1] += ' ' + f
            else:
                out.append(f)
    return out


def sottotitoli(L):
    import tempi
    A = tempi.app()
    T = A['t'].get(L['id'], {})
    B = {b['id']: b for b in A['b'].get(L['id'], [])}
    v = A['v'][L['id']]
    ts = lambda t: f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}'
    out = ['WEBVTT', '']
    for s in L.get('intere', L['scene']):
        testo = tempi.testo(v, s['i'])
        cur, blocchi = 0, []
        for l in sorted((b for b in B.values() if b['scene'] == s['i'] and b['id'] in T), key=lambda b: b['a']):
            blocchi.append(testo[cur:l['a']])
            cur = l['b']
        blocchi.append(testo[cur:])
        nar = [b.strip(' ,;:«»"-') for b in blocchi]
        nar = [b for b in nar if re.search(r'\w{2,}', b)]
        k = 0
        for e in s['eventi']:
            if e['tipo'] == 'dice':
                t, chi = e['testo'], nome(e['chi'])
            else:
                t, chi = (nar[k] if k < len(nar) else ''), None
                k += 1
            if not t:
                continue
            t = t[0].upper() + t[1:]
            p = pezzi(t)
            c = np.cumsum([0] + [len(x) + 4 for x in p]) / sum(len(x) + 4 for x in p) * (e['t1'] - e['t0']) + e['t0']
            for x, a, b in zip(p, c[:-1], c[1:]):
                out += [f'{ts(a)} --> {ts(b - .02)}', f'<v {chi}>{x}' if chi else x, '']
    return '\n'.join(out)


# --- montaggio ----------------------------------------------------------------------------------------------------------------
def leggi(f):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '1', '-i', str(f), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE, bufsize=W * H * 3 * 2)
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3:
            break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    p.stdout.close()
    p.wait()


COL = ['-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']


def brano(d, P, a, b, file):
    """le inquadrature da a a b: dissolvenze, scritte, apertura e chiusura, in una copia quasi senza perdite già ripulita dal rumore;
    restituisce ciò che serve al controllo: luminosità e immobilità di ogni fotogramma"""
    import cv2
    cv2.setNumThreads(1)
    Q, SC, fine = P['q'], scritte(P['linea']), P['fine']
    en = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709,format=yuv420p,hqdn3d=1.5:1.5:4:4',
                           '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '8', '-threads', '1', *COL, str(file)], stdin=subprocess.PIPE)
    coda = [im for f, im in enumerate(leggi(d / 'q' / f"{Q[a - 1]['k']:03d}.mp4")) if f >= Q[a - 1]['n']] if a and Q[a]['sfuma'] else []
    prec, lum, ferma, n = None, [], [], Q[a]['f0']
    for q in Q[a:b]:
        nuova = []
        for f, im in enumerate(leggi(d / 'q' / f"{q['k']:03d}.mp4")):
            if f >= q['n']:
                nuova.append(im)                       # continua sotto la dissolvenza seguente
                continue
            x = im
            if f < len(coda) and f < q['sfuma']:
                w = (f + 1) / (q['sfuma'] + 1)
                w = w * w * (3 - 2 * w)
                x = im.astype(np.float32) * w + coda[f].astype(np.float32) * (1 - w)
            t = n / FPS
            for a_, b_, e, u, col, cop, buio in SC:
                if a_ <= t < b_:
                    k = min(1, (t - a_) / e if e else 1, (b_ - t) / u if u else 1)
                    k = k * k * (3 - 2 * k)
                    x = poggia(x.astype(np.float32) * (1 - buio * k), col, cop, k)
            g = min(1, (n + 1) / 16, (fine - n) / 20)
            if g < 1:
                x = x.astype(np.float32) * g
            if x.dtype != np.uint8:
                x = np.clip(x + .5, 0, 255).astype(np.uint8)
            en.stdin.write(np.ascontiguousarray(x).tobytes())
            z = cv2.resize(x, (80, 45), interpolation=cv2.INTER_AREA).astype(np.float32)
            lum.append(float(z.mean()))
            ferma.append(bool(prec is not None and np.abs(z - prec).max() < .5))
            prec = z
            n += 1
        coda = nuova
    en.stdin.close()
    if en.wait():
        raise RuntimeError('ffmpeg')
    return lum, ferma


def monta(sid, solo_audio=False):
    """il suono e quattro tratti di film insieme, poi la codifica in due passate con il peso esatto"""
    from concurrent.futures import ProcessPoolExecutor

    import suono
    t0 = time.time()
    d = OUT / sid
    P = json.loads((d / 'piano.json').read_text())
    L, Q, fine = P['linea'], P['q'], P['fine']
    if solo_audio:
        au = suono.mix(sid, L, P['suoni'], d / 'suono.wav')
        print(f'{sid}: suono in {time.time() - t0:.0f} s', au, flush=True)
        return au
    tagli = [0] + [min(range(1, len(Q)), key=lambda k: abs(Q[k]['f0'] - fine * i / 4)) for i in (1, 2, 3)] + [len(Q)]
    tagli = sorted(set(tagli))
    pezzi_ = [d / f'brano-{i}.mp4' for i in range(len(tagli) - 1)]
    with ProcessPoolExecutor(4) as ex:
        F = [ex.submit(brano, d, P, a, b, f) for a, b, f in zip(tagli, tagli[1:], pezzi_)]
        au = suono.mix(sid, L, P['suoni'], d / 'suono.wav')
        V = [f.result() for f in F]
    lum, ferma = [x for v in V for x in v[0]], [x for v in V for x in v[1]]
    t1 = time.time()
    fermi = lung = 0
    for x in ferma[21:fine - 24]:
        lung = lung + 1 if x else 0
        fermi = max(fermi, lung)
    neri = sum(x < 6 for x in lum[21:fine - 24])
    dur = len(lum) / FPS
    (d / 'brani.txt').write_text(''.join(f"file '{f.name}'\n" for f in pezzi_))
    base = ['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(d / 'brani.txt'), '-i', str(d / 'suono.wav'), '-map', '0:v', '-map', '1:a',
            '-c:v', 'libx264', '-tune', 'animation', '-profile:v', 'high', '-level', '4.0', *COL]
    fine_ = ['-c:a', 'aac', '-b:a', '96k', '-ar', '48000', '-movflags', '+faststart', '-metadata', f"title={L['titolo']}", '-metadata', 'artist=LA PAROLA – Ogni giorno con Dio', str(d / f'{sid}.mp4')]
    # qualità costante (il sito ha 1 GB); se il cartone è lungo e supera il peso massimo, due passate alla misura
    subprocess.run([*base, '-preset', 'slower', '-g', '144', '-crf', '30', '-maxrate', '900k', '-bufsize', '3600k', *fine_], check=True)
    if (d / f'{sid}.mp4').stat().st_size / 1048576 > MB:
        kb = min(MB * 8192 / dur - 100, KB_MAX)
        due = [*base, '-preset', 'slow', '-g', '120', '-b:v', f'{kb:.0f}k', '-passlogfile', str(d / 'passata')]
        subprocess.run([*due, '-an', '-pass', '1', '-f', 'null', '-'], check=True)
        subprocess.run([*due, '-maxrate', f'{kb * 2.6:.0f}k', '-bufsize', f'{kb * 6:.0f}k', '-pass', '2', *fine_], check=True)
    for f in [*d.glob('passata*'), *pezzi_, d / 'brani.txt']:
        f.unlink()
    peso = (d / f'{sid}.mp4').stat().st_size / 1048576
    (d / f'{sid}.vtt').write_text(sottotitoli(L))
    copertina(sid, P)
    r = dict(id=sid, durata=round(dur, 2), attesa=round(fine / FPS, 2), inquadrature=len(Q), peso=round(peso, 1), kb_video=round(peso * 8192 / dur - 96), suono=au, fotogrammi_neri=int(neri), ferma_piu_lunga=round(fermi / FPS, 2), luce=[round(min(lum[20:-24])), round(float(np.mean(lum)))],
             volti=round(float(np.mean([q['voto'][4] if len(q['voto']) > 4 else q['voto'][0] for q in Q if q['tipo'] not in ('totale', 'vista', 'evento', 'dietro', 'dettaglio')] or [1])), 2))
    r['errori'] = [m for ok, m in ((abs(dur - fine / FPS) < .1, 'durata'), (neri == 0, 'fotogrammi neri'), (fermi / FPS < 1.2, 'immagine ferma'), (r['volti'] > .75, 'volti poco visibili'), (abs(au['volume'] + 16) < 1, 'volume'), (au['voce_su_musica'] > 9, 'musica troppo forte'), (peso <= MB + .3, 'peso')) if not ok]
    (d / 'controllo.json').write_text(json.dumps(r, ensure_ascii=False, indent=1))
    print(f'{sid}: suono e montaggio {t1 - t0:.0f} s, codifica {time.time() - t1:.0f} s', json.dumps(r, ensure_ascii=False), flush=True)
    return r


def copertina(sid, P):
    """la locandina: il momento scelto a mano (locandine.json); se non c'è, un'inquadratura ben riuscita con il protagonista"""
    import cv2
    from locandine import SCELTE, ritaglia
    d = OUT / sid
    Q = P['q']
    s, *r = SCELTE['cartoni'].get(sid) or (None, 0, 0, 1)
    q = None if s is None else next((q for q in Q if q['f0'] / FPS <= s < (q['f0'] + q['n']) / FPS), None)
    if q is None:                                             # nessuna scelta, o il film rifatto ora è più corto del momento scelto
        s, r = None, (r if s is None else (0, 0, 1))
        p = {'gruppo': 1.0, 'spalla': .8, 'mezza': 1.05, 'primo': .7, 'carrellata': .9, 'totale': .35, 'evento': .6}
        q = max(Q, key=lambda q: p.get(q['tipo'], .2) + q['voto'][0] * .8 - 2 * q['voto'][3] + (.15 if q['film'] > 1 else 0) - (.5 if q.get('ricordo') else 0) - (1 if P['linea']['scene'][q['film']].get('vuota') else 0))
    ims = list(leggi(d / 'q' / f"{q['k']:03d}.mp4"))
    im = ims[len(ims) // 2 if s is None else min(len(ims) - 1, round(s * FPS) - q['f0'])]
    cv2.imwrite(str(d / 'copertina.jpg'), ritaglia(im, *r, 960)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 84, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])


if __name__ == '__main__':
    if sys.argv[1] == 'audio':
        monta(sys.argv[2], True)
    elif sys.argv[1] == 'titoli':
        import cv2
        L = json.loads((OUT / sys.argv[2] / 'linea.json').read_text())
        for k, (a, b, e, u, col, cop, buio) in enumerate(scritte(L)):
            if k in (0, 1) or b > L['durata']:
                cv2.imwrite(sys.argv[3].replace('.png', f'-{k}.png'), np.clip(poggia(np.full((H, W, 3), (190, 190, 130), np.float32) * (1 - buio), col, cop, 1.0), 0, 255).astype(np.uint8)[..., ::-1])
        print(sottotitoli(L)[:1500])
    else:
        monta(sys.argv[1])
