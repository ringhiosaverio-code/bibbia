"""
Dal copione dell'app al copione del cartone: luoghi cambiati per continuità, chi si vede quando il racconto riflette o prega,
quali momenti della storia tornano come ricordi, quale musica accompagna ogni parte. Le scelte a mano stanno in regia.json.
"""
import json
import math
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
LIBRI = {b['id']: b['name'] for b in json.loads((REPO / 'src' / 'data' / 'books.json').read_text())}
VUOTE = {'message': ['{a} walk 105>280; {b} walk 45>222', '{a} stand 178; {b} stand 236 f', '{a} sit 182; {b} sit 246 f'],
         'word': ['{a} raise 200; {b} stand 262 f', '{a} stand 196; {b} stand 252 f', '{a} kneel 200'],
         'prayer': ['{a} pray 200; luce pray 200 y40'], 'story': ['{a} stand 186; {b} stand 240 f'], 'intro': ['{a} walk 90>250']}
FERMI = {'mefibosheth', 'mefibambino'}                                   # non camminano
ZOPPI = {'giacobbezoppo'}
VUOTI = set('''della delle dello degli dalla dalle dallo dagli nella nelle nello negli sulla sulle sullo sugli questo questa questi queste quello quella quelli quelle anche quando come perché senza dopo prima mentre allora ancora sempre
    tutto tutta tutti tutte proprio molto molti tanto tanti ogni stato stata sono erano aveva avevano essere avere fosse fece fare dire disse detto detta loro suoi sue sua suo tuo tua tuoi tue noi voi lui lei egli ella essi qualcuno nessuno
    solo sola cosa cose volta volte puoi può possono poteva dove oggi giorno storia bibbia ecco così ora poi già mai più meno tra fra con per non che chi cui una uno gli'''.split())


def rif(r):
    """'JHN 4:13-14' → 'Giovanni 4:13-14'"""
    l, _, n = r.partition(' ')
    return f'{LIBRI[l]} {n}'


def parole(s):
    return [w for w in re.findall(r"[a-zàèéìòù]{4,}", s.lower()) if w not in VUOTI]


def cast_vuoto(tipo, k, r):
    a, b = r['chi'], r.get('con')
    f = VUOTE[tipo][k % len(VUOTE[tipo])]
    if tipo == 'message' and a in FERMI:
        f = VUOTE['message'][2 if k % 2 == 0 else 1].replace('stand', 'sit')
    e = [x.strip() for x in f.split(';') if '{b}' not in x or b]
    s = '; '.join(e).format(a=a, b=b)
    if a in ZOPPI:
        s = s.replace(f'{a} walk', f'{a} limp')
    return s


def clima(sc, cast, luogo, tipo):
    """quale musica: dal luogo, dai gesti e dalle parole"""
    n = set(re.findall(r'\b[a-z]+\b', cast))
    t = ' '.join(sc['frasi']).lower()
    if tipo == 'prayer':
        return 'preghiera'
    if tipo == 'message':
        return 'pace'
    if n & {'fight', 'storm', 'sling', 'golia', 'mura'} or luogo in ('storm', 'waves', 'chariots') or n & {'run'} and 'nemico' in n:
        return 'pericolo'
    if luogo in ('ladder', 'bush', 'chariots') or n & {'fuococielo', 'gloria', 'nuvola', 'acque', 'colomba'}:
        return 'maesta' if n & {'fuococielo', 'acque'} else 'meraviglia'
    if n & {'dance', 'praise', 'hug', 'tableeat', 'tabletalk'} or luogo in ('rainbow', 'table'):
        return 'gioia'
    if n & {'weep', 'kneelweep', 'sitweep', 'sad', 'fallen', 'bara', 'emorroissa'} or luogo in ('cross', 'ashes', 'ruins', 'bones'):
        return 'dolore'
    if luogo in ('lions', 'furnace', 'deep', 'belly', 'prison', 'courtyard', 'moriah', 'jericho', 'redshore', 'valley') or n & {'fear', 'sink', 'soldato', 'nemico'}:
        return 'attesa'
    if luogo in ('night', 'cave', 'gethsemane', 'tomb', 'jabbok', 'sanctuary') or 'notte' in t and luogo not in ('stable', 'shepherds', 'star'):
        return 'notte'
    if 'angelo' in n or 'luce' in n and tipo == 'word' or luogo in ('star', 'shepherds', 'stable', 'touch'):
        return 'meraviglia'
    if luogo in ('city', 'egypt', 'palace'):
        return 'piazza' if luogo == 'city' else 'attesa'
    if luogo in ('path', 'desert', 'field', 'flock', 'tent', 'shore', 'sea', 'river', 'mountain', 'sycamore', 'well'):
        return 'cammino'
    if tipo == 'word':
        return 'pace'
    return 'cammino'


def musiche(S, r):
    """un brano per gruppi di scene: cambia solo quando cambia davvero l'aria, e mai per meno di 16 secondi"""
    m = [r.get('musica', {}).get(s['k']) or clima(s, s['cast'], s['luogo'], s['tipo']) for s in S]
    fisse = {s['i'] for s in S if s['k'] in r.get('musica', {})}
    g = []
    for s, x in zip(S, m):
        if g and (x == g[-1]['brano'] or s['tipo'] == 'word' and s['i'] not in fisse and x in ('pace', 'cammino', 'piazza', 'notte')):
            g[-1]['b'] = s['t1']
        else:
            g.append(dict(brano=x, a=s['t0'], b=s['t1'], fissa=s['i'] in fisse))
    k = 0
    while len(g) > 1 and k < len(g):
        if g[k]['b'] - g[k]['a'] < 16 and not g[k]['fissa']:
            if k and (k == len(g) - 1 or g[k - 1]['b'] - g[k - 1]['a'] <= g[k + 1]['b'] - g[k + 1]['a']) and g[k]['brano'] != 'preghiera':
                g[k - 1]['b'] = g[k]['b']
                g.pop(k)
            elif k + 1 < len(g):
                g[k + 1]['a'] = g[k]['a']
                g.pop(k)
            else:
                break
            continue
        k += 1
    out = []
    for x in g:
        if out and out[-1]['brano'] == x['brano']:
            out[-1]['b'] = x['b']
        else:
            out.append(x)
    return [dict(brano=x['brano'], a=x['a'], b=x['b']) for x in out]


def ricordi(S, i, n):
    """n momenti della storia che la riflessione della scena i richiama: prima quelli di cui parla, poi in ordine"""
    vere = [s for s in S if s['tipo'] in ('story', 'word', 'intro') and s['cast'] and not s.get('vuota') and s['i'] < i]
    if not vere:
        return []
    df = {}
    for s in vere:
        for w in set(parole(' '.join(s['frasi']))):
            df[w] = df.get(w, 0) + 1
    idf = {w: math.log(1 + len(vere) / c) for w, c in df.items()}
    usati = {}
    for s in S[:i]:
        for j in s.get('ricordi', []):
            usati[j] = usati.get(j, 0) + 1
    fr = S[i]['frasi']
    out = []
    for k in range(n):
        q = parole(' '.join(fr[int(k * len(fr) / n): int((k + 1) * len(fr) / n) + 1]))
        att = (k + .5) / n * len(vere)

        def voto(iv):
            p, s = iv
            c = set(parole(' '.join(s['frasi'])))
            return sum(idf[w] for w in set(q) & c) - 4.0 * usati.get(s['i'], 0) - .12 * abs(p - att) + (.5 if len(s['cast'].split(';')) > 1 else 0) - (1.2 if s['tipo'] == 'intro' else 0)
        j = max(enumerate(vere), key=voto)[1]['i']
        usati[j] = usati.get(j, 0) + 1
        out.append(j)
    return out


def spezza(S, r):
    """una scena che racconta due momenti diversi diventa due scene, senza toccare la voce:
    regia.json: "spezza": {"7": [2, {"luogo": "…", "luce": "…", "cast": "…"}]} = dalla frase 2 in poi si cambia posto; anche più tagli in fila"""
    out = []
    for s in S:
        s['k'] = str(s['i'])
        out.append(s)
        z = r.get('spezza', {}).get(s['k'], [])
        for n, (f, nuovo) in enumerate(zip(z[::2], z[1::2])):
            a = out[-1]
            q = f - (len(s['cues0']) - len(a['cues']) if 'cues0' in s else 0)
            s.setdefault('cues0', list(a['cues']))
            t = round(a['cues'][q] - .20, 3)
            b = dict(a, k=s['k'] + 'bcd'[n], rif=None, t0=t, frasi=a['frasi'][q:], cues=a['cues'][q:])
            ea, eb = [], []
            for e in a['eventi']:
                if e['t1'] <= t + .05:
                    ea.append(e)
                elif e['t0'] >= t - .05:
                    eb.append(e)
                else:                                                  # il racconto continua: si divide nella pausa fra due frasi
                    assert e['tipo'] == 'narra', (s['k'], f, 'si può dividere solo il racconto')
                    m = e['da'] + t - e['t0']
                    ea.append(dict(e, t1=t, a=m))
                    eb.append(dict(e, t0=t, da=m))
            a.update(t1=t, frasi=a['frasi'][:q], cues=a['cues'][:q], eventi=ea)
            b['eventi'] = eb
            for x in (a, b):
                x['vecchi'], x['punti'] = [x['t0'], x['t1']], [[x['t0'], x['t0']], [x['t1'], x['t1']]]
            for c in ('luogo', 'luce', 'cast'):
                if c in nuovo:
                    r.setdefault({'luogo': 'luoghi', 'luce': 'luci', 'cast': 'cast'}[c], {})[b['k']] = nuovo[c]
            if 'musica' in nuovo:
                r.setdefault('musica', {})[b['k']] = nuovo['musica']
            out.append(b)
        s.pop('cues0', None)
    for i, s in enumerate(out):
        s['i'] = i
    return out


def adatta(sid, linea):
    r = json.loads((HERE / 'regia.json').read_text()).get(sid, {})
    linea['intere'] = [dict(i=s['i'], eventi=[dict(e) for e in s['eventi']]) for s in linea['scene']]      # per i sottotitoli
    S = linea['scene'] = spezza(linea['scene'], r)
    n = {}
    for s in S:
        k = s['k']
        s['luogo'] = r.get('luoghi', {}).get(k, s['luogo'])
        s['luce'] = r.get('luci', {}).get(k)
        c = r.get('cast', {}).get(k)
        if c is not None:
            s['cast'] = c
        elif not s['cast'].strip():
            t = s['tipo']
            s['cast'] = cast_vuoto(t, n.get(t, 0), r)
            n[t] = n.get(t, 0) + 1
            s['vuota'] = True
    for s in S:
        if s.get('vuota') and s['tipo'] == 'message':
            s['ricordi'] = ricordi(S, s['i'], 3)
    linea['musica'] = musiche(S, r)
    linea['riferimento'] = rif(linea['passo'])
    return linea


if __name__ == '__main__':
    import sys

    import tempi
    for sid in sys.argv[1:]:
        L = adatta(sid, tempi.linea(sid))
        print(sid, L['riferimento'], '|', ' '.join(f"{m['brano']}({m['b'] - m['a']:.0f})" for m in L['musica']))
        for s in L['scene']:
            if s.get('vuota') and s['tipo'] == 'message':
                print('  ', s['i'], s['cast'], '→', s['ricordi'])
