"""
Voce narrante dell'app: Chatterbox multilingue di Resemble AI (licenza MIT), in italiano.

Come funziona
- Il modello genera il parlato "imitando" il timbro di un breve audio di riferimento: qui è
  `voce-riferimento.wav`, una voce sintetica (Kokoro «Sara», Apache 2.0) creata con
  make_reference.py. Nessuna voce di persona reale viene imitata.
- Modello linguistico quantizzato a 8 bit (la versione a 4 bit pubblicata sbaglia la pronuncia
  italiana), guida "classifier-free" e campionamento come nell'implementazione originale.
- Il suono viene ricostruito con il decodificatore completo (10 passaggi).
- Ogni frase è controllata con un riconoscitore vocale (Whisper small): se le parole non
  corrispondono al testo, la frase viene rigenerata (fino a ATTEMPTS volte) e si tiene la migliore.
- Tono diverso per tipo di scena (racconto, Parola, messaggio, preghiera): più o meno enfasi,
  ritmo più disteso (Rubber Band, senza cambiare l'intonazione) e pause più lunghe.

Tutto gira offline sul computer di chi genera i file; l'app riproduce solo gli MP3 già pronti.

<cartella-voce> contiene (scaricati da huggingface.co):
  chatterbox/  da onnx-community/chatterbox-multilingual-ONNX: tokenizer.json e in onnx/
               speech_encoder, embed_tokens, conditional_decoder, language_model (fp32: la versione a 8 bit
               language_model_q8.onnx viene creata da questo script al primo uso)
  whisper/     da Systran/faster-whisper-small (config.json, model.bin, tokenizer.json, vocabulary.txt)
Pacchetti Python: onnxruntime tokenizers numpy soundfile scipy faster-whisper num2words onnx onnx_ir
Programma: ffmpeg con il filtro rubberband.
"""
import collections, difflib, os, re, subprocess, unicodedata
from pathlib import Path

import numpy as np
import onnxruntime as ort
import soundfile as sf
from num2words import num2words
from scipy.signal import resample_poly
from tokenizers import Tokenizer

VOICE = 'chatterbox-it-narratrice-v3'
SAMPLE_RATE = 24000
REFERENCE = Path(__file__).with_name('voce-riferimento.wav')
ATTEMPTS = 4
START, STOP = 6561, 6562
SILENCE_TOKEN = 4299
TOKEN_SAMPLES = 960          # 25 token al secondo
LEAD_TOKENS = 4

# Tono per tipo di scena: enfasi (exaggeration), guida (cfg), temperatura. Il ritmo è quello naturale del modello
# (tempo=1): accelerare il suono con Rubber Band lo rendeva metallico.
# voce dei cartoni: dolce e posata, a velocità naturale (nessun effetto che la acceleri o la rallenti)
STYLE = {
    'intro':   dict(exaggeration=0.45, cfg=0.40, temperature=0.65, tempo=1.0),
    'story':   dict(exaggeration=0.45, cfg=0.40, temperature=0.66, tempo=1.0),
    'word':    dict(exaggeration=0.36, cfg=0.38, temperature=0.60, tempo=1.0),
    'message': dict(exaggeration=0.42, cfg=0.40, temperature=0.64, tempo=1.0),
    'prayer':  dict(exaggeration=0.35, cfg=0.38, temperature=0.60, tempo=1.0),
}
# le letture dell'app sono da ascoltare per rilassarsi: meno enfasi e guida (voce più posata e regolare)
STYLE['calma'] = dict(exaggeration=0.40, cfg=0.40, temperature=0.62, tempo=1.0)
STYLE['calma-preghiera'] = dict(exaggeration=0.35, cfg=0.38, temperature=0.60, tempo=1.0)


def punc_norm(text):
    """Pulizia della punteggiatura come nell'implementazione originale di Chatterbox."""
    text = ' '.join(text.split())
    if text and text[0].islower():
        text = text[0].upper() + text[1:]
    for a, b in [('...', ', '), ('…', ', '), (':', ','), (' - ', ', '), (';', ', '), ('—', '-'), ('–', '-'),
                 (' ,', ','), ('“', '"'), ('”', '"'), ('‘', "'"), ('’', "'")]:
        text = text.replace(a, b)
    text = text.rstrip(' ')
    if not any(text.endswith(p) for p in '.!?-,'):
        text += '.'
    return text


def spell_numbers(text):
    return re.sub(r'\d+', lambda m: num2words(int(m.group()), lang='it'), text)


def clean(text):
    t = re.sub(r'[«»“”"]', '', text).replace('—', ', ').replace('–', ', ')
    return re.sub(r'\s+', ' ', spell_numbers(t)).strip()


def letters(text):
    t = unicodedata.normalize('NFKD', spell_numbers(text).lower())
    return ''.join(c for c in t if c.isalpha() and not unicodedata.combining(c))


def words(text):
    t = unicodedata.normalize('NFKD', spell_numbers(text).lower())
    t = ''.join(c for c in t if not unicodedata.combining(c))
    return re.findall(r'[a-z]+', t)


def romani(text):
    """Whisper scrive «XII» per «dodici»: i numeri romani tornano cifre, che poi si leggono come parole."""
    def numero(m):
        tot, prima = 0, 0
        for c in reversed(m.group()):
            v = {'I': 1, 'V': 5, 'X': 10, 'L': 50}[c]
            tot += v if v >= prima else -v
            prima = max(prima, v)
        return str(tot)
    return re.sub(r'\b[IVXL]{2,7}\b', numero, text)


def ripetizioni(ref, hyp):
    """Terne di parole dette più volte di quanto sono scritte: la voce si è incartata."""
    terne = lambda w: collections.Counter(tuple(w[i:i + 3]) for i in range(len(w) - 2))
    r, h = terne(words(ref)), terne(words(hyp))
    return sum(n - max(1, r[t]) for t, n in h.items() if n > max(1, r[t]))


# oltre questa lunghezza la voce tende a ripetersi o a saltare parole
MAXCAR = 180
# Frasi che al riascolto di tutte le narrazioni risultavano impastate, benché la singola presa passasse il controllo:
# si tiene la migliore di altre otto prove, con semi a parte e senza toccare semi e statistiche delle altre frasi.
RIFARE = ('non finisce alla croce', 'si finisce per pensare')


def spezza(text, limite=MAXCAR):
    """Pezzi da dire in una volta: frasi intere; quelle troppo lunghe divise a punto e virgola, due punti, virgole."""
    atomi = []
    for frase in re.split(r'(?<=[.!?])\s+', text):
        pezzi = [frase]
        for sep in (r'(?<=[;:])\s+', r'(?<=,)\s+', r'\s+(?=e )'):
            pezzi = [y for x in pezzi for y in (re.split(sep, x) if len(x) > limite else [x])]
        atomi += pezzi
    parts, cur = [], ''
    for x in atomi:
        if cur and len(cur) + len(x) + 1 > limite:
            parts.append(cur)
            cur = x
        else:
            cur = f'{cur} {x}'.strip()
    return parts + ([cur] if cur else [])


def mancanti(ref, hyp):
    """Parole (di almeno quattro lettere) del testo che il riconoscitore non ha ritrovato: di solito sono impastate."""
    h = words(hyp)
    return sum(1 for r in words(ref) if len(r) > 3 and not any(difflib.SequenceMatcher(None, r, x).ratio() >= .75 for x in h))


def cer(ref, hyp):
    """Percentuale di lettere sbagliate (tollera le grafie diverse dei nomi propri)."""
    r, h = letters(ref), letters(hyp)
    if not r:
        return 0.0
    prev = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        cur = [i] + [0] * len(h)
        for j in range(1, len(h) + 1):
            cur[j] = min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (r[i - 1] != h[j - 1]))
        prev = cur
    return prev[-1] / len(r)


LEAD_WORD = 'allora'


def keep_span(ref, hw, lead):
    """Quali parole riconosciute (first..last) appartengono al testo e come tagliare l'audio.
    ref: parole del testo; hw: parole riconosciute, gruppo per gruppo (una voce di Whisper ciascuno);
    lead: davanti al testo è stata detta la parola d'attacco «Allora».
    Si taglia solo ciò che è sicuramente fuori dal testo: l'attacco e le parole in più prima della prima
    parola del testo o dopo l'ultima. Una parola del testo riconosciuta male (spesso un nome proprio:
    «Mefibosheth», «Ezechiele», «cotidiano») resta dentro; se non è stata riconosciuta affatto, a quel
    lato non si taglia sui tempi di Whisper ma solo sul silenzio.
    Restituisce first, last, a_mode ('word' | 'after' | 'none'), b_mode ('word' | 'none'), penalità."""
    flat, owner = [], []
    for k, lst in enumerate(hw):
        flat += lst
        owner += [k] * len(lst)
    n = len(hw)
    blocks = [b for b in difflib.SequenceMatcher(a=ref, b=flat, autojunk=False).get_matching_blocks() if b.size]
    if not blocks:
        return 0, n - 1, 'none', 'none', (0.5 if lead else 0.0)
    b0, bl = blocks[0], blocks[-1]
    penalty = 0.0
    if b0.a == 0:
        # la prima parola del testo è stata riconosciuta: ciò che viene prima è attacco o parole in più
        first, a_mode = owner[b0.b], 'word'
        if lead and LEAD_WORD not in flat[:b0.b]:
            penalty += 0.3                    # attacco non riconosciuto: il confine è incerto
    elif lead:
        k = next((i for i, x in enumerate(flat[:min(b0.b, 3)]) if x == LEAD_WORD), None)
        if k is not None and owner[k] < owner[b0.b]:
            first, a_mode = owner[k] + 1, 'after'   # subito dopo «Allora»: la prima parola resta
        else:
            first, a_mode, penalty = 0, 'none', 0.5
    else:
        # prima parola non riconosciuta: se Whisper ha scritto qualcosa al suo posto si taglia prima di quello
        first, a_mode = 0, ('word' if b0.b > 0 else 'none')
    if bl.a + bl.size == len(ref):
        last, b_mode = owner[bl.b + bl.size - 1], 'word'
    else:
        last, b_mode = n - 1, ('word' if bl.b + bl.size < len(flat) else 'none')
    if last < first:
        return 0, n - 1, 'none', 'none', penalty + 0.5
    return first, last, a_mode, b_mode, penalty


class Engine:
    """Chatterbox multilingue in ONNX: testo → token del parlato → onda sonora."""

    def __init__(self, folder, threads):
        d = Path(folder)
        so = ort.SessionOptions()
        so.intra_op_num_threads = threads
        so.inter_op_num_threads = 1
        so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        cb = d / 'chatterbox' / 'onnx'
        mk = lambda p: ort.InferenceSession(str(p), so, providers=['CPUExecutionProvider'])
        lm = cb / 'language_model_q8.onnx'
        if not lm.exists():
            quantize_lm(cb / 'language_model.onnx', lm)
        self.enc = mk(cb / 'speech_encoder.onnx')
        self.emb = mk(cb / 'embed_tokens.onnx')
        self.lm = mk(lm)
        self.dec = mk(cb / 'conditional_decoder.onnx')   # quello completo: suono più pieno del «Turbo»
        self.tok = Tokenizer.from_file(str(d / 'chatterbox' / 'tokenizer.json'))
        self.past_names = [i.name for i in self.lm.get_inputs() if i.name.startswith('past_key_values')]
        outs = [o.name for o in self.lm.get_outputs()]
        self.present_idx = [outs.index(n.replace('past_key_values', 'present')) for n in self.past_names]
        import onnx
        from onnx import numpy_helper
        m = onnx.load(str(cb / 'embed_tokens.onnx'), load_external_data=True)
        self.text_emb = next(numpy_helper.to_array(i) for i in m.graph.initializer if i.name == 'text_emb.weight')
        # token "silenziosi" imparati durante la generazione: servono a fermarsi quando il parlato è finito
        self.quiet = np.zeros(8194, np.int32)
        self.loud = np.zeros(8194, np.int32)

    def set_voice(self, wav):
        wav = np.asarray(wav, np.float32)[: SAMPLE_RATE * 6]
        self.cond = self.enc.run(None, {'audio_values': wav[None]})

    def ids(self, text):
        t = unicodedata.normalize('NFKD', punc_norm(text).lower())
        return np.array([self.tok.encode('[it]' + t).ids], np.int64)

    def silent(self, t):
        return self.quiet[t] >= 3 and self.quiet[t] >= 4 * self.loud[t]

    def tokens(self, text, exaggeration, cfg, temperature, seed, rep=1.3, min_p=0.05):
        rng = np.random.default_rng(seed)
        ids = self.ids(text)
        n = ids.shape[1]
        chars = len(text)
        max_new = min(1000, int(chars * 2.2) + 40)
        min_stop = int(chars * 0.85)
        pos = np.where(ids >= START, 0, np.arange(n)[None] - 1).astype(np.int64)
        exg = np.array([exaggeration], np.float32)
        x = self.emb.run(None, {'input_ids': ids, 'position_ids': pos, 'exaggeration': exg})[0]
        cond_emb = self.cond[0]
        x = np.concatenate([cond_emb, x], axis=1)
        u = x.copy()                                   # ramo "senza testo" per la guida
        k0 = cond_emb.shape[1]
        for j in range(1, n - 2):
            u[0, k0 + j] -= self.text_emb[ids[0, j]]
        x = np.concatenate([x, u], axis=0)
        past = {p: np.zeros([2, 16, 0, 64], np.float32) for p in self.past_names}
        mask = np.ones((2, x.shape[1]), np.int64)
        gen, out = [START], []
        for i in range(max_new):
            res = self.lm.run(None, dict(inputs_embeds=x, attention_mask=mask, **past))
            lg = res[0][:, -1].astype(np.float64)
            logits = lg[0] + cfg * (lg[0] - lg[1])
            prev = np.unique(np.array(gen))
            s = logits[prev]
            logits[prev] = np.where(s < 0, s * rep, s / rep)
            logits /= temperature
            p = np.exp(logits - logits.max())
            p /= p.sum()
            p[p < min_p * p.max()] = 0
            p /= p.sum()
            t = int(rng.choice(len(p), p=p))
            if t == STOP:
                break
            gen.append(t)
            out.append(t)
            if i >= min_stop and len(out) > 18 and all(self.silent(v) for v in out[-18:]):
                break
            x = self.emb.run(None, {'input_ids': np.array([[t]], np.int64), 'position_ids': np.array([[i + 1]], np.int64), 'exaggeration': exg})[0]
            x = np.concatenate([x, x], axis=0)
            mask = np.concatenate([mask, np.ones((2, 1), np.int64)], axis=1)
            for name, j in zip(self.past_names, self.present_idx):
                past[name] = res[j]
        return np.array([t for t in out if t < START], np.int64)

    def wav(self, toks):
        _, prompt_tok, xvec, feat = self.cond
        # un attimo di silenzio prima e dopo: la prima consonante non viene attenuata dal decodificatore
        pad = np.full((1, LEAD_TOKENS), SILENCE_TOKEN, np.int64)
        st = np.concatenate([prompt_tok, pad, toks[None], pad[:, :3]], axis=1)
        w = self.dec.run(None, {'speech_tokens': st, 'speaker_embeddings': xvec, 'speaker_features': feat})[0][0]
        return w.astype(np.float32)[LEAD_TOKENS * TOKEN_SAMPLES:]

    def learn(self, toks, w):
        """Aggiorna la statistica dei token silenziosi con l'energia dell'audio appena generato."""
        for k, t in enumerate(toks):
            seg = w[k * TOKEN_SAMPLES:(k + 1) * TOKEN_SAMPLES]
            if len(seg) == 0:
                break
            if np.sqrt(np.mean(seg ** 2)) < 0.012:
                self.quiet[t] += 1
            else:
                self.loud[t] += 1


def quantize_lm(src, dst):
    import onnx
    from onnxruntime.quantization.matmul_nbits_quantizer import MatMulNBitsQuantizer, DefaultWeightOnlyQuantConfig
    m = onnx.load(str(src), load_external_data=True)
    q = MatMulNBitsQuantizer(m, algo_config=DefaultWeightOnlyQuantConfig(block_size=32, is_symmetric=True, accuracy_level=4, bits=8))
    q.process()
    onnx.save_model(q.model.model, str(dst), save_as_external_data=True, all_tensors_to_one_file=True, location=dst.name + '_data', size_threshold=1024)


class Voice:
    def __init__(self, folder, threads=None, log=None):
        threads = threads or int(os.environ.get('VOICE_THREADS', os.cpu_count() or 4))
        self.sr = SAMPLE_RATE
        self.e = Engine(folder, threads)
        ref, sr = sf.read(str(REFERENCE), dtype='float32')
        assert sr == SAMPLE_RATE, sr
        self.e.set_voice(ref)
        from faster_whisper import WhisperModel
        self.asr = WhisperModel(str(Path(folder) / 'whisper'), device='cpu', compute_type='int8', cpu_threads=threads)
        self.log = log
        self.seed = int(os.environ.get('VOICE_SEED', 0)) * 100000
        self.scores = []

    def check(self, w):
        """Parole riconosciute con i tempi (Whisper sbaglia meno la prima parola se c'è un po' di silenzio prima)."""
        audio = resample_poly(w, 16000, SAMPLE_RATE).astype(np.float32)
        audio = np.concatenate([np.zeros(6400, np.float32), audio, np.zeros(4800, np.float32)])
        segs, _ = self.asr.transcribe(audio, language='it', beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False)
        out = [x for s in segs for x in (s.words or [])]
        for x in out:
            x.word = romani(x.word)
            x.start, x.end = max(0.0, x.start - 0.4), max(0.0, x.end - 0.4)
        return out

    def candidate(self, text, style, seed, lead=False):
        # lead: una parola d'attacco ("Allora,") poi tagliata: evita le false partenze sulla prima parola
        said = f'Allora, {text}' if lead else text
        toks = self.e.tokens(said, style['exaggeration'], style['cfg'], style['temperature'], seed)
        w = self.e.wav(toks)
        self.e.learn(toks, w)
        ws = self.check(w)
        if not ws:
            return 9.0, w, ''
        hyp_words = [x.word for x in ws]
        # tiene solo la parte che corrisponde al testo (niente parole inventate prima o dopo)
        first, last, a_mode, b_mode, penalty = keep_span(words(text), [words(x) for x in hyp_words], lead)
        hyp = ' '.join(hyp_words[first:last + 1])
        score = cer(text, hyp) + penalty + (0.1 if ripetizioni(text, hyp) else 0) + 0.04 * mancanti(text, hyp)
        dur = len(w) / SAMPLE_RATE
        a = 0.0
        if a_mode == 'word':
            a = max(0.0, ws[first].start - 0.18)
            if first > 0:
                a = max(a, ws[first - 1].end + 0.03)
        elif a_mode == 'after':
            a = ws[first - 1].end + 0.03
        b = dur
        if b_mode == 'word':
            b = min(dur, ws[last].end + 0.35)
            if last < len(ws) - 1:
                b = min(b, ws[last + 1].start - 0.03)
        w = refine(w, a, b)
        span = max(0.3, ws[last].end - ws[first].start)
        rate = len(letters(text)) / span
        if rate > 21 or rate < 8:                     # troppo veloce o troppo lento: probabile difetto
            score += 0.05
        return score, w, hyp

    def chunk(self, text, kind):
        """Una o due frasi: genera fino a ATTEMPTS versioni e tiene quella che corrisponde meglio al testo."""
        style = STYLE.get(kind, STYLE['story'])
        best = None
        # con «allora» già nel testo la parola d'attacco confonde la voce (e il taglio): se ne fa a meno
        can_lead = LEAD_WORD not in words(text)
        for attempt in range(ATTEMPTS):
            self.seed += 1
            score, w, hyp = self.candidate(text, style, self.seed, lead=can_lead and (attempt >= 2 or (attempt >= 1 and len(text) < 40)))
            if best is None or score < best[0]:
                best = (score, w, hyp)
            if score <= 0.04:
                break
        if any(r in text for r in RIFARE):
            stat = self.e.quiet.copy(), self.e.loud.copy()
            def prova(k):
                score, w, hyp = self.candidate(text, style, 900000 + k, lead=can_lead and k % 2 == 1)
                sentito = ' '.join(x.word for x in self.check(w.astype(np.float32)))      # si riascolta anche il pezzo tagliato
                return score + cer(text, sentito) + 0.04 * mancanti(text, sentito), w, sentito
            best = min((prova(k) for k in range(8)), key=lambda c: c[0])
            self.e.quiet[:], self.e.loud[:] = stat
        score, w, hyp = best
        if score > 0.08 and len(text) > 90:
            # ancora difettoso (di solito un elenco su cui la voce si incarta): si dice in due o tre tempi
            meta = spezza(text, len(text) * 0.6)
            if len(meta) > 1:
                pausa = np.zeros(int(SAMPLE_RATE * 0.15), np.float32)
                return np.concatenate([x for i, p in enumerate(meta) for x in ([pausa] if i else []) + [self.chunk(p, kind)]])
        if self.log:
            self.log(f'    [{score:.2f} {attempt + 1}x] {text}' + ('' if score <= 0.04 else f'  ->  {hyp}'))
        self.scores.append(score)
        return level(stretch(w, style['tempo']))

    def pcm(self, text, kind='story', sentence=0.45):
        """PCM 16 bit mono a 24 kHz. I testi lunghi sono divisi in pezzi (vedi spezza)."""
        parts = spezza(clean(text))
        out = []
        for i, p in enumerate(parts):
            if not re.search(r'\w', p):
                continue
            out.append(self.chunk(p, kind))
            if i < len(parts) - 1:
                # pausa piena a fine frase, più breve dove la frase è stata divisa
                fine = p.rstrip("'’")[-1:]
                pausa = sentence if fine in '.!?' else 0.3 if fine in ';:' else 0.2
                out.append(np.zeros(int(SAMPLE_RATE * pausa), np.float32))
        w = np.concatenate(out) if out else np.zeros(0, np.float32)
        return (np.clip(w, -1, 1) * 32767).astype('<i2').tobytes()


def refine(w, a, b, thr=0.01):
    """Taglia all'intervallo [a, b] (secondi) e poi al primo/ultimo punto con voce, con un filo di margine."""
    seg = w[int(a * SAMPLE_RATE): int(b * SAMPLE_RATE)]
    frame = 240
    e = np.array([np.sqrt(np.mean(seg[i:i + frame] ** 2)) for i in range(0, max(1, len(seg) - frame), frame)])
    on = np.where(e > thr)[0]
    if len(on) == 0:
        return seg
    s = max(0, on[0] * frame - int(0.03 * SAMPLE_RATE))
    t = min(len(seg), (on[-1] + 1) * frame + int(0.08 * SAMPLE_RATE))
    out = seg[s:t].copy()
    fade = min(len(out) // 4, int(0.012 * SAMPLE_RATE))
    if fade > 0:
        out[:fade] *= np.linspace(0, 1, fade)
        out[-fade:] *= np.linspace(1, 0, fade)
    return out


def stretch(w, tempo):
    if abs(tempo - 1) < 1e-3 or len(w) < SAMPLE_RATE // 10:
        return w
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SAMPLE_RATE), '-ac', '1', '-i', '-',
                        '-af', f'rubberband=tempo={tempo}:transients=mixed:pitchq=quality', '-f', 'f32le', '-'],
                       input=w.astype('<f4').tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, '<f4').copy()


def level(w, target=0.085):
    """Porta ogni frase allo stesso volume medio (RMS sulle parti con voce)."""
    frame = 480
    e = np.array([np.sqrt(np.mean(w[i:i + frame] ** 2)) for i in range(0, max(1, len(w) - frame), frame)])
    v = e[e > 0.02]
    if len(v) == 0:
        return w
    g = min(4.0, target / float(np.median(v)))
    return w * g
