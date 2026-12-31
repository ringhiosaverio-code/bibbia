"""
Le voci di tutti i personaggi della serie. Ogni personaggio ha la sua, sempre uguale; la narratrice resta quella dell'app.
Timbri sintetici: miscele di voci Kokoro (Apache 2.0) usate come riferimento per Chatterbox (MIT). Nessuna persona reale viene imitata.

  python voci_serie.py copione                                     battute.txt + app.json -> studio/out/serie/battute.json (controlla ogni citazione)
  python voci_serie.py riferimenti <cartella-kokoro> [K/N]         un file di riferimento per ogni personaggio
  python voci_serie.py battute <cartella-voce> [K/N] [storia,…]    genera le battute in studio/out/serie/voci
"""
import json
import os
import re
import sys
import zlib
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
STUDIO = HERE.parent
sys.path.insert(0, str(STUDIO / 'audio'))
sys.path.insert(0, str(STUDIO.parent / 'scripts' / 'video-audio'))
OUT = STUDIO / 'out' / 'serie'
RIF = STUDIO / 'audio' / 'riferimenti'
SR = 24000

# chi parla con la voce di chi (stessa persona in età diverse o ruoli di passaggio)
STESSO = {'mariamadre': 'maria', 'mago': 'eliseo', 'erode': 'saul', 'mercante': 'boaz', 'buonsamaritano': 'boaz', 'emorroissa': 'vedova', 'anania': 'eli', 'malfattore': 'lebbroso',
          'giobbemalato': 'giobbe', 'davidere': 'davideuomo', 'giuseppere': 'giuseppe', 'giuseppeservo': 'giuseppe', 'sadrac': 'giovane', 'mesac': 'giovane2', 'abednego': 'giovane3'}
UOMO = ['im_nicola', 'am_michael', 'am_echo', 'am_eric', 'am_fenrir', 'am_liam', 'am_onyx', 'am_puck', 'bm_daniel', 'bm_fable', 'bm_george', 'bm_lewis', 'em_alex', 'pm_alex', 'hm_omega', 'hm_psi']
DONNA = ['if_sara', 'af_heart', 'af_bella', 'af_sarah', 'af_kore', 'af_aoede', 'bf_emma', 'bf_isabella', 'bf_alice', 'ef_dora', 'ff_siwis', 'hf_alpha', 'pf_dora']
A_MANO = {
    'dio': dict(mix={'im_nicola': .40, 'am_onyx': .30, 'bm_lewis': .30}, pitch=-3.4, speed=.80),
    'angelo': dict(mix={'im_nicola': .50, 'am_echo': .25, 'if_sara': .25}, pitch=.8, speed=.90),
    'mose': dict(mix={'im_nicola': .45, 'pm_santa': .30, 'am_onyx': .25}, pitch=-2.2, speed=.90),
    'abramo': dict(mix={'im_nicola': .50, 'pm_santa': .35, 'bm_george': .15}, pitch=-.9, speed=.88),
    'elia': dict(mix={'im_nicola': .35, 'am_fenrir': .30, 'pm_santa': .35}, pitch=-2.8, speed=.94),
    'eliseo': dict(mix={'im_nicola': .55, 'bm_daniel': .45}, pitch=-.8, speed=.95),
    'eli': dict(mix={'im_nicola': .40, 'em_santa': .30, 'pm_santa': .30}, pitch=-1.6, speed=.82),
    'giobbe': dict(mix={'im_nicola': .50, 'bm_lewis': .25, 'em_santa': .25}, pitch=-1.2, speed=.86),
    'paolo': dict(mix={'im_nicola': .50, 'bm_george': .25, 'am_fenrir': .25}, pitch=-.7, speed=1.0),
    'davide': dict(mix={'im_nicola': .55, 'am_puck': .30, 'em_alex': .15}, pitch=2.6, speed=1.04),
    'davideuomo': dict(mix={'im_nicola': .55, 'am_puck': .25, 'em_alex': .20}, pitch=-.4, speed=.97),
    'daniele': dict(mix={'im_nicola': .60, 'am_michael': .40}, pitch=.2, speed=.95),
    'saul': dict(mix={'im_nicola': .40, 'am_onyx': .35, 'hm_psi': .25}, pitch=-3.0, speed=.92),
    'dario': dict(mix={'im_nicola': .45, 'pm_santa': .25, 'bm_fable': .30}, pitch=-1.8, speed=.93),
    'nebucadnetsar': dict(mix={'im_nicola': .35, 'am_fenrir': .35, 'am_onyx': .30}, pitch=-3.2, speed=1.0),
    'tommaso': dict(mix={'im_nicola': .60, 'am_liam': .40}, pitch=.6, speed=1.0),
    'bartimeo': dict(mix={'im_nicola': .45, 'am_eric': .35, 'pm_alex': .20}, pitch=.2, speed=1.0),
    'isaccogiovane': dict(mix={'im_nicola': .45, 'if_sara': .55}, pitch=3.0, speed=1.0),
    'samuelegiovane': dict(mix={'im_nicola': .35, 'if_sara': .65}, pitch=4.0, speed=1.0),
    'maddalena': dict(mix={'if_sara': .55, 'af_heart': .45}, pitch=.2, speed=.96),
    'samaritana': dict(mix={'if_sara': .45, 'ef_dora': .55}, pitch=-1.0, speed=1.02),
    'marta': dict(mix={'if_sara': .50, 'bf_emma': .50}, pitch=-.9, speed=.97),
    'maria': dict(mix={'if_sara': .60, 'ff_siwis': .40}, pitch=.9, speed=.92),
    'rut': dict(mix={'if_sara': .55, 'af_bella': .45}, pitch=.8, speed=1.0),
    'anna': dict(mix={'if_sara': .55, 'bf_isabella': .45}, pitch=-.4, speed=.92),
    'agar': dict(mix={'if_sara': .50, 'hf_alpha': .50}, pitch=-.6, speed=.95),
    'ester': dict(mix={'if_sara': .50, 'af_kore': .50}, pitch=.3, speed=.96),
    'cananea': dict(mix={'if_sara': .45, 'pf_dora': .55}, pitch=-1.4, speed=1.0),
    'vedova': dict(mix={'if_sara': .50, 'bf_alice': .50}, pitch=-1.8, speed=.88),
    'madre': dict(mix={'if_sara': .55, 'af_sarah': .45}, pitch=-.2, speed=1.0),
    'donna': dict(mix={'if_sara': .45, 'bf_emma': .55}, pitch=-1.1, speed=.96),
    'salomone': dict(mix={'im_nicola': .55, 'bm_fable': .45}, pitch=.4, speed=.95),
    'gionata': dict(mix={'im_nicola': .55, 'am_liam': .45}, pitch=.9, speed=1.0),
    'pubblicano': dict(mix={'im_nicola': .50, 'am_echo': .25, 'bm_george': .25}, pitch=-.3, speed=.92),
}
FRASI = {
    'uomo': ['Venite, mettiamoci in cammino, la strada è ancora lunga.', 'Ho visto molte cose nella mia vita, ma questa non la dimenticherò mai.'],
    'donna': ['Venite, entrate in casa, il pane è ancora caldo.', 'Ho aspettato tanto questo giorno, e adesso non ho più paura.'],
    'ragazzo': ['Aspettami, vengo anch\'io con te!', 'Stanotte ho sentito qualcuno che mi chiamava, e mi sono alzato subito.'],
}
ETA = {'padre': -1.8, 'mardocheo': -1.6, 'giosafat': -1.2, 'boaz': -1.0, 'neemia': -.6, 'giovane': 1.8, 'servo': 1.0, 'cantore': .8}


def ruolo(who):
    who = STESSO.get(who, who)
    if who in A_MANO:
        return who, A_MANO[who]
    r = np.random.default_rng(zlib.crc32(who.encode()))
    donna = who in ('elkana_moglie',)
    base = DONNA if donna else UOMO
    a, b = r.choice(base[1:], 2, replace=False)
    w = r.uniform(.45, .6)
    k = r.uniform(.35, .65)
    return who, dict(mix={base[0]: w, str(a): (1 - w) * k, str(b): (1 - w) * (1 - k)}, pitch=ETA.get(who, float(r.uniform(-1.6, 1.0))), speed=float(r.uniform(.92, 1.02)))


def copione():
    A = json.loads((STUDIO / 'out' / 'app.json').read_text())
    V = {v['id']: v for v in A['videos']}
    pul = lambda s: s.replace('’', "'")
    out, cur, last = {}, None, {}
    for l in (HERE / 'battute.txt').read_text().splitlines():
        l = l.strip()
        if not l or l[0] == '#':
            continue
        if l.startswith('=='):
            cur, last = l[3:].strip(), {}
            out[cur] = []
            continue
        m = re.match(r'(\d+) (\w+)/(\w+): (.*)$', l)
        i = int(m[1])
        T = pul(' '.join(c['say'] for c in V[cur]['cues'][i]))
        a, pt, b = m[4].partition('…')
        a, b = pul(a.strip()), pul(b.strip())
        p = T.index(a, last.get(i, 0))
        e = p + len(a) if not pt else T.index(b, p) + len(b) if b else len(T)
        last[i] = e
        t = T[p:e].strip(' ,;:-')
        out[cur].append(dict(id=f'{cur}-{i}-{len([x for x in out[cur] if x["scene"] == i])}', scene=i, who=m[2], manner=m[3], a=p, b=e, text=t[0].upper() + t[1:]))
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'battute.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
    return out


def riferimenti(folder, part=None):
    from kokoro_onnx import Kokoro

    import voci as pilota
    who = sorted({ruolo(l['who'])[0] for v in json.loads((OUT / 'battute.json').read_text()).values() for l in v} - {'folla'})
    todo = [w for w in who if not (RIF / f'{w}.wav').exists()]
    if part:
        k, n = map(int, part.split('/'))
        todo = todo[k - 1::n]
    if not todo:
        return
    k = Kokoro(pilota.modello(folder), str(Path(folder) / 'voices-v1.0.bin'))
    for w in todo:
        _, c = ruolo(w)
        st = sum(x * k.get_voice_style(v) for v, x in c['mix'].items()) / sum(c['mix'].values())
        kind = 'ragazzo' if w in ('isaccogiovane', 'samuelegiovane') else 'donna' if max(c['mix'], key=c['mix'].get).split('_')[0][1] == 'f' and w != 'angelo' or 'if_sara' in c['mix'] and w != 'angelo' else 'uomo'
        parts = []
        alt, ritmo = pilota.naturale(c['pitch'], c['speed'], w in ('isaccogiovane', 'samuelegiovane') or w.startswith('giovane'))
        for s in FRASI[kind]:
            x, _ = k.create(s, voice=st, speed=ritmo, lang='it')
            i = np.where(np.abs(x) > .008)[0]
            x = x[max(0, i[0] - 960): i[-1] + 960]
            parts += [pilota.pitch(x, alt, 'shifted'), np.zeros(int(SR * .35), np.float32)]
        x = np.concatenate(parts[:-1])
        sf.write(str(RIF / f'{w}.wav'), x / np.abs(x).max() * .8, SR)
        print(f'{w}: {len(x) / SR:.1f} s', flush=True)


# battute venute male al primo ascolto: molti più tentativi e, dove serve, una grafia che la voce legge meglio
CORREZIONI = {
    'mefibosheth-5-0': dict(say='Mefibòset!'),
    'ester-6-0': dict(say="S'io debbo perire, ch'io perisca!"),
    'ossa-secche-3-0': dict(say="Figliuòl d'uomo, queste ossa potrebbero esse rivivere?"),
    'nozze-di-cana-2-0': dict(say='Non han; più vino.'),
    **{i: {} for i in ('ingresso-a-gerusalemme-7-0-servo', 'talenti-6-0', 'abramo-isacco-5-2', 'natale-6-0', 'iairo-5-0',
                       'pietro-rinnegamento-8-0', 'donna-perdonata-6-2', 'pentecoste-7-0-servo', 'tentazioni-4-0',
                       'bartimeo-3-0', 'neemia-2-0', 'davide-e-golia-2-0')},
}


def battute(folder, part=None, only=None):
    """una battuta alla volta, nell'ordine delle storie; la folla è detta da più voci insieme. part = nome del processo (1/3, 2/3…)"""
    import voci as pilota
    data = json.loads((OUT / 'battute.json').read_text())
    L = []
    for v, ls in data.items():
        if only and v not in only:
            continue
        for l in ls:
            if l['who'] == 'folla':
                nuove = [dict(l, id=l['id'] + '-' + w, who=w, kind='battuta', tries=2, storia=v) for w in ('persona', 'servo', 'operaio')]
            else:
                nuove = [dict(l, who=ruolo(l['who'])[0], kind='battuta', storia=v)]
            L += [{**x, 'tries': 12, 'seed': 5, **CORREZIONI[x['id']]} if x['id'] in CORREZIONI else x for x in nuove]
    ordine = (HERE / 'ordine.txt').read_text().split()
    if os.environ.get('QUOTA'):                             # su più computer: a ognuno una parte delle battute che mancano
        k, n = map(int, os.environ['QUOTA'].split('/'))
        fatte = {f.stem for f in (STUDIO / 'materiali' / 'voci').glob('*.json')}
        L = sorted((l for l in L if l['id'] not in fatte), key=lambda l: (ordine.index(l['storia']), l['id']))[k - 1::n]
    fn = OUT / f"lavoro-{(part or '1/1').replace('/', '-')}.json"
    fn.write_text(json.dumps(dict(ordine=ordine, scenes=[dict(lines=L)]), ensure_ascii=False))
    pilota.MANNER['stanco'] = dict(exaggeration=.42, cfg=.40, temperature=.62, tempo=1.0)
    pilota.lines(fn, folder, OUT / 'voci')


if __name__ == '__main__':
    a = sys.argv[1:]
    part = next((x for x in a[2:] if re.fullmatch(r'\d+/\d+', x)), None)
    if a[0] == 'copione':
        d = copione()
        print(sum(map(len, d.values())), 'battute,', len({ruolo(l['who'])[0] for v in d.values() for l in v}), 'voci')
    elif a[0] == 'riferimenti':
        riferimenti(a[1], part)
    else:
        only = next((x.split(',') for x in a[2:] if not re.fullmatch(r'\d+/\d+', x)), None)
        battute(a[1], part, only)
