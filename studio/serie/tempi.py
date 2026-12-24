"""
I tempi di ogni cartone. La narratrice resta quella registrata per l'app; le parole dei personaggi le dicono i personaggi:
la registrazione si taglia nei silenzi intorno alla citazione e al suo posto entra la battuta.

  python tempi.py tagli <cartella-voce> [storia,…]     trova i punti di taglio (studio/out/serie/tagli.json)
  python tempi.py prova <storia>                       stampa la linea dei tempi
"""
import difflib
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
STUDIO = HERE.parent
REPO = STUDIO.parent
OUT = STUDIO / 'out' / 'serie'
SR = 24000
_A = {}


def app():
    if 'app' not in _A:
        _A['app'] = json.loads((STUDIO / 'out' / 'app.json').read_text())
        _A['v'] = {v['id']: v for v in _A['app']['videos']}
        _A['b'] = json.loads((OUT / 'battute.json').read_text())
        f = OUT / 'tagli.json'
        _A['t'] = json.loads(f.read_text()) if f.exists() else {}
    return _A


def narratrice(sid):
    """la voce dell'app, mono a 24 kHz"""
    f = REPO / 'public' / 'video-audio' / f'{sid}.mp3'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def piana(w):
    return ''.join(c for c in unicodedata.normalize('NFKD', w.lower()) if c.isalnum())


def parole(s):
    return [(m.start(), m.end(), piana(m[0])) for m in re.finditer(r"[^\s'’]+['’]?", s) if piana(m[0])]


def testo(v, i):
    return ' '.join(c['say'] for c in v['cues'][i]).replace('’', "'")


def tagli(folder, only=None):
    from faster_whisper import WhisperModel
    A = app()
    asr = WhisperModel(str(Path(folder) / 'whisper'), device='cpu', compute_type='int8', cpu_threads=1)
    f = OUT / 'tagli.json'
    out = json.loads(f.read_text()) if f.exists() else {}
    for sid, L in A['b'].items():
        if (only and sid not in only) or (sid in out and not only):
            continue
        v = A['v'][sid]
        au = v['audio']
        x = narratrice(sid)
        x16 = None
        res = {}
        for i in sorted({l['scene'] for l in L}):
            T = testo(v, i)
            W = parole(T)
            t0, t1 = au['starts'][i], (au['starts'] + [au['duration']])[i + 1]
            seg = x[int(t0 * SR): int(t1 * SR)]
            import scipy.signal as ss
            s16 = ss.resample_poly(seg, 2, 3).astype(np.float32)
            meglio = None                                    # più ascolti: a volte il riconoscitore salta l'inizio della frase
            for k in (dict(vad_filter=False), dict(vad_filter=False, initial_prompt=T[:180]), dict(vad_filter=True, beam_size=8)):
                g_ = []
                for g in asr.transcribe(s16, language='it', word_timestamps=True, condition_on_previous_text=False, **k)[0]:
                    for w in g.words:
                        for q in re.findall(r"[^\s'’]+['’]?", w.word):
                            if piana(q):
                                g_.append((piana(q), w.start, w.end))
                m_ = difflib.SequenceMatcher(None, [w[2] for w in W], [g[0] for g in g_], autojunk=False)
                if meglio is None or m_.ratio() > meglio[0].ratio() + .01:
                    meglio = m_, g_
                if meglio[0].ratio() > .93:
                    break
            sm, got = meglio
            tm = np.full((len(W), 2), np.nan)
            for a, b, n in sm.get_matching_blocks():
                for k in range(n):
                    tm[a + k] = got[b + k][1:]
            # sostituzioni della stessa lunghezza: stesse posizioni
            for tag, a0, a1, b0, b1 in sm.get_opcodes():
                if tag == 'replace' and a1 - a0 == b1 - b0:
                    for k in range(a1 - a0):
                        tm[a0 + k] = got[b0 + k][1:]
            ok = ~np.isnan(tm[:, 0])
            pos = np.array([(w[0] + w[1]) / 2 for w in W], float)
            mid = np.interp(pos, pos[ok], tm[ok].mean(1))
            for k in np.where(~ok)[0]:
                tm[k] = mid[k] - .12, mid[k] + .12
            env = np.abs(seg)
            h = int(.02 * SR)
            env = np.convolve(env, np.ones(h) / h, 'same')

            def cut(p):
                """il punto più silenzioso fra la parola p-1 e la parola p"""
                if p <= 0:
                    return 0.0
                if p >= len(W):
                    return len(seg) / SR
                a, b = tm[p - 1][0] + .4 * (tm[p - 1][1] - tm[p - 1][0]), tm[p][0] + .25 * (tm[p][1] - tm[p][0])
                a, b = int(max(0, a) * SR), int(max(a + .06, b) * SR)
                q = env[a:b]
                m = np.where(q <= q.min() * 1.6 + 1e-4)[0]
                return float((a + m[len(m) // 2]) / SR)
            for l in [l for l in L if l['scene'] == i]:
                p0 = sum(1 for w in W if (w[0] + w[1]) / 2 < l['a'])
                p1 = sum(1 for w in W if (w[0] + w[1]) / 2 < l['b'])
                res[l['id']] = [round(t0 + cut(p0), 3), round(t0 + cut(p1), 3), p0, p1, len(W), round(float(sm.ratio()), 2)]
        out[sid] = res
        f.write_text(json.dumps(out, ensure_ascii=False, indent=0))
        print(sid, len(res), 'tagli, somiglianza minima', min(r[5] for r in res.values()), flush=True)


def durata_voce(l):
    """durata della battuta (dalla registrazione, o stimata se manca ancora)"""
    f = OUT / 'voci' / f"{l['id']}.json"
    if l['who'] == 'folla':
        f = OUT / 'voci' / f"{l['id']}-persona.json"
    if f.exists():
        return json.loads(f.read_text())['d'], True
    return .35 + len(l['text']) / 13.5, False


def bordo(x, a, b, thr=.012):
    """stringe il pezzo ai suoni: tempi del primo e dell'ultimo suono udibile"""
    q = np.abs(x[int(a * SR): int(b * SR)])
    k = np.where(q > thr)[0]
    if not len(k):
        return None
    return a + max(0, k[0] / SR - .04), a + min(len(q) / SR, k[-1] / SR + .10)


def linea(sid, voce=None, testa=3.4, coda=3.0):
    """
    La linea dei tempi del cartone: [{scena, t0, t1, eventi: [{tipo 'narra'|'dice', t0, t1, da (nel file della narratrice), chi, id, testo}], mappa}]
    testa = secondi di sola musica e immagini col titolo, coda = chiusura
    """
    A = app()
    v, L = A['v'][sid], A['b'].get(sid, [])
    T = A['t'].get(sid, {})
    au = v['audio']
    x = narratrice(sid) if voce is None else voce
    S, t = [], testa
    n = len(v['scenes'])
    for i, sc in enumerate(v['scenes']):
        a0, a1 = au['starts'][i], (au['starts'] + [au['duration']])[i + 1]
        cues = [c for c in (au['cues'][i] if i < len(au['cues']) else [])]
        frasi = [c['say'] for c in v['cues'][i]]
        ev = []
        t0 = t
        t += .25 if i else 0.0                      # un respiro prima di parlare
        cur = a0
        punti = [(a0, t)]                           # corrispondenza fra il tempo della registrazione e quello nuovo
        ls = [l for l in L if l['scene'] == i and l['id'] in T]

        def narra(a, b):
            nonlocal t
            q = bordo(x, a, b)
            if q is None or q[1] - q[0] < .22:
                return
            ev.append(dict(tipo='narra', t0=round(t, 3), t1=round(t + q[1] - q[0], 3), da=round(q[0], 3), a=round(q[1], 3)))
            punti.append((q[0], t))
            t += q[1] - q[0]
            punti.append((q[1], t))
        for l in ls:
            c0, c1, p0, p1, nw, _ = T[l['id']]
            if p0 > 0 and c0 > cur + .1:
                narra(cur, c0)
                t += .34
            d, vera = durata_voce(l)
            ev.append(dict(tipo='dice', t0=round(t, 3), t1=round(t + d, 3), chi=l['who'], id=l['id'], testo=l['text'], modo=l['manner'], vera=vera))
            punti.append((c0 + .02, t))
            t += d
            punti.append((c1 - .02, t))
            t += .50
            cur = c1
            if p1 >= nw:
                cur = a1
        if cur < a1 - .15:
            narra(cur, a1)
        t += {'word': .9, 'message': .7, 'prayer': .9}.get(sc['kind'], .55)
        if i == n - 1:
            t += coda
        P = np.array(punti)
        o = np.argsort(P[:, 0], kind='stable')
        S.append(dict(i=i, tipo=sc['kind'], luogo=sc.get('scene') or sc.get('setting'), rif=sc.get('ref'), t0=round(t0, 3), t1=round(t, 3), eventi=ev, frasi=frasi, cues=[round(float(np.interp(c, P[o, 0], P[o, 1])), 3) for c in cues], vecchi=(a0, a1), punti=[[round(float(a), 3), round(float(b), 3)] for a, b in P[o]], cast=v['cast'][i]))
    S[0]['t0'] = 0.0
    return dict(id=sid, titolo=v['title'], sotto=v['tagline'], passo=v['passage'], durata=round(t, 3), scene=S)


def nuovo(sc, f):
    """dal momento f (0-1 della vecchia scena) al secondo del cartone"""
    a, b = sc['vecchi']
    P = np.array(sc['punti'])
    q = a + f * (b - a)
    if q <= P[0, 0]:
        return float(P[0, 1])
    if q >= P[-1, 0]:
        return float(min(sc['t1'], P[-1, 1] + (q - P[-1, 0])))
    return float(np.interp(q, P[:, 0], P[:, 1]))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'tagli':
        tagli(a[1], a[2].split(',') if len(a) > 2 else None)
    else:
        q = linea(a[1])
        print(q['titolo'], q['durata'], 's')
        for s in q['scene']:
            print(s['i'], s['tipo'], s['luogo'], s['t0'], '→', s['t1'], '|', s['cast'])
            for e in s['eventi']:
                print('    ', e['tipo'], e['t0'], e['t1'], e.get('chi', ''), e.get('testo', '')[:70] if e['tipo'] == 'dice' else (e['da'], e['a']))
