"""
Le voci dei personaggi: Chatterbox multilingue (licenza MIT) in italiano, con un timbro diverso per ciascuno.

I timbri sono sintetici: si ottengono mescolando le voci di Kokoro (Apache 2.0), con altezza e ritmo propri.
Nessuna voce di persona reale viene imitata. Ogni personaggio conserva la stessa voce in tutti gli episodi.

Uso:
  python voci.py riferimenti <cartella-kokoro>                         crea studio/audio/riferimenti/<personaggio>.wav
  python voci.py battute <copione.json> <cartella-voce> <uscita> [K/N] [id,id]   genera le battute (WAV 24 kHz) e i tempi delle parole
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'scripts' / 'video-audio'))
SR = 24000

# miscela di voci Kokoro, altezza (semitoni), velocità della lettura di riferimento
CAST = {
    'gesu': dict(mix={'im_nicola': .55, 'am_michael': .25, 'bm_george': .20}, pitch=-1.6, speed=.84,
                 say=['Venite con me, non abbiate timore.', 'Io vi conosco per nome, e vi voglio bene. Camminiamo insieme, un passo alla volta.']),
    'pietro': dict(mix={'im_nicola': .45, 'am_onyx': .30, 'pm_santa': .25}, pitch=-2.6, speed=1.02,
                   say=['Forza, tirate quella rete! Ancora un poco, ci siamo quasi!', 'Io su questo lago ci sono cresciuto, lo conosco come le mie mani.']),
    'andrea': dict(mix={'im_nicola': .70, 'em_alex': .30}, pitch=.3, speed=.98,
                   say=['Aspetta, fratello, ragioniamo un momento.', 'Le reti sono pronte, e il vento stasera è buono. Possiamo partire.']),
    'giacomo': dict(mix={'im_nicola': .40, 'am_fenrir': .35, 'bm_lewis': .25}, pitch=-.6, speed=1.0,
                    say=['Lo sentite anche voi? Qualcosa non va.', 'Tieni forte la corda, che le onde stanno crescendo!']),
    'giovanni': dict(mix={'im_nicola': .45, 'am_puck': .30, 'am_echo': .25}, pitch=2.4, speed=1.03,
                     say=['Maestro, raccontaci ancora quella storia!', 'Io non ho mai visto niente di così bello, davvero, guardate il lago.']),
}

# come viene detta ogni battuta: enfasi, guida, temperatura, trattamento. Il ritmo resta quello naturale (tempo 1):
# rallentare o accelerare con un effetto rende la voce metallica
MANNER = {
    'narrazione': dict(exaggeration=.42, cfg=.40, temperature=.62, tempo=1.0),
    'parola': dict(exaggeration=.32, cfg=.40, temperature=.56, tempo=1.0),
    'calmo': dict(exaggeration=.40, cfg=.42, temperature=.60, tempo=1.0),
    'normale': dict(exaggeration=.50, cfg=.40, temperature=.66, tempo=1.0),
    'vivo': dict(exaggeration=.66, cfg=.38, temperature=.70, tempo=1.0),
    'piano': dict(exaggeration=.36, cfg=.42, temperature=.60, tempo=1.0, soft=1),
    'grido': dict(exaggeration=.85, cfg=.35, temperature=.74, tempo=1.0, shout=.5),
    'comando': dict(exaggeration=.65, cfg=.42, temperature=.62, tempo=1.0, shout=.2),
}


def pitch(w, semitones, formant='preserved', tempo=1.0):
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af',
                        f'rubberband=pitch={2 ** (semitones / 12):.5f}:tempo={tempo}:pitchq=quality:formant={formant}:transients=mixed', '-f', 'f32le', '-'],
                       input=np.asarray(w, '<f4').tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, '<f4').copy()


def modello(folder):
    """il Kokoro a piena precisione, se c'è: i timbri di riferimento vengono più puliti"""
    pieno = Path(folder) / 'kokoro-v1.0.onnx'
    return str(pieno if pieno.exists() else Path(folder) / 'kokoro-v1.0.int8.onnx')


def naturale(pitch, speed, bambino=False):
    """ritocchi piccoli: altezza più vicina alla voce di partenza e lettura non troppo lenta"""
    lim = 3.0 if bambino else 1.6
    return float(np.clip(pitch * .7, -lim, lim)), float(np.clip(speed, .9, 1.02))


def references(folder):
    from kokoro_onnx import Kokoro
    k = Kokoro(modello(folder), str(Path(folder) / 'voices-v1.0.bin'))
    out = HERE / 'riferimenti'
    out.mkdir(exist_ok=True)
    for who, c in CAST.items():
        st = sum(w * k.get_voice_style(v) for v, w in c['mix'].items())
        parts = []
        alt, ritmo = naturale(c['pitch'], c['speed'])
        for s in c['say']:
            w, sr = k.create(s, voice=st, speed=ritmo, lang='it')
            i = np.where(np.abs(w) > .008)[0]
            w = w[max(0, i[0] - 960): i[-1] + 960]
            parts += [pitch(w, alt, 'shifted'), np.zeros(int(SR * .35), np.float32)]
        w = np.concatenate(parts[:-1])
        w = w / np.abs(w).max() * .8
        sf.write(str(out / f'{who}.wav'), w, SR)
        print(f'{who}: {len(w) / SR:.1f} s', flush=True)


def shout(w, k=1.0):
    """voce che si alza: un poco più di presenza, senza ritocchi di altezza né distorsione (suonerebbero metallici)"""
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af',
                        f'highpass=f={80 + 40 * k:.0f},equalizer=f=1700:t=q:w=.9:g={3 * k:.1f},equalizer=f=3000:t=q:w=1.1:g={2 * k:.1f},'
                        f'acompressor=threshold=-22dB:ratio={1 + 1.5 * k:.1f}:attack=8:release=120', '-f', 'f32le', '-'],
                       input=np.asarray(w, '<f4').tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, '<f4').copy()


def lines(script, folder, out, part=None, only=None):
    import voice as V
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    data = json.loads(Path(script).read_text())
    todo = [l for s in data['scenes'] for l in s['lines']]
    if only:
        todo = [l for l in todo if l['id'] in only]
    if part:
        k, n = map(int, part.split('/'))
        todo = sorted(todo, key=lambda l: l['who'])[k - 1::n]
    todo = [l for l in todo if not (out / f"{l['id']}.json").exists()]
    if not todo:
        return
    v = V.Voice(folder)
    now = None
    ordine = data.get('ordine')
    for l in sorted(todo, key=lambda l: (ordine.index(l['storia']), l['who']) if ordine else l['who']):
        if ordine:                                          # più processi sulla stessa lista: ognuno prende la prossima battuta libera
            if (out / f"{l['id']}.json").exists():
                continue
            try:
                open(out / f"{l['id']}.presa", 'x').close()
            except FileExistsError:
                continue
        if l['who'] != now:
            now = l['who']
            ref = V.REFERENCE if now == 'narratrice' else HERE / 'riferimenti' / f'{now}.wav'
            v.e.set_voice(sf.read(str(ref), dtype='float32')[0])
        m = MANNER[l.get('manner') or ('narrazione' if l['kind'] == 'narrazione' else 'parola' if now == 'narratrice' else 'normale')]
        text = V.clean(l.get('say') or l['text'])
        # le battute lunghe si dicono a frasi (tutte d'un fiato la voce impasta le parole); ogni frase si ripete finché
        # ogni parola del testo è riconosciuta
        frasi = V.spezza(text, 100) if len(text) > 110 else [text]
        audio, voti, sentito = [], [], []
        for n, frase in enumerate(frasi):
            best = []
            for k in range(l.get('tries', 6)):
                v.seed += 1
                lead = k % 2 == 1 and len(frase) < 40 and V.LEAD_WORD not in V.words(frase)
                sc, w, hyp = v.candidate(frase, m, v.seed + 1000 * l.get('seed', 0), lead=lead)
                best.append((sc, k, w, hyp))
                if sc <= .012 and k >= l.get('min_tries', 1) - 1:
                    break
            sc, k, w, hyp = min(best, key=lambda b: b[0])
            audio += ([np.zeros(int(SR * .22), np.float32)] if n else []) + [w]
            voti.append(sc)
            sentito.append(hyp.strip())
        sc, w, hyp = max(voti), np.concatenate(audio), ' '.join(sentito)
        if m['tempo'] != 1:
            w = V.stretch(w, m['tempo'])
        if m.get('shout'):
            w = shout(w, m['shout'])
        w = V.level(w, .085 if not m.get('soft') else .06)
        ws = v.check(w)
        sf.write(str(out / f"{l['id']}.wav"), np.clip(w, -1, 1), SR)
        (out / f"{l['id']}.json").write_text(json.dumps(dict(id=l['id'], d=round(len(w) / SR, 3), score=round(sc, 3), heard=hyp,
                                                          words=[[x.word.strip(), round(float(x.start), 3), round(float(x.end), 3)] for x in ws]), ensure_ascii=False))
        print(f"{l['id']:4s} {now:10s} {len(w) / SR:5.1f} s  errore {sc:.2f}  {hyp}", flush=True)


if __name__ == '__main__':
    if sys.argv[1] == 'riferimenti':
        references(sys.argv[2])
    else:
        a = sys.argv[2:]
        part = next((x for x in a[3:] if '/' in x), None)
        only = next((x.split(',') for x in a[3:] if '/' not in x), None)
        lines(a[0], a[1], a[2], part, only)
