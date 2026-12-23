"""
Orchestra dell'episodio: note scritte in secondi → MIDI (1 tick = 1 ms) → fluidsynth, uno strumento alla volta → sala da concerto → stereo.
I suoni sono quelli del banco libero «MuseScore General» (licenza MIT) e «Fluid R3» (licenza MIT): la musica è composta per l'app.
"""
import subprocess
from pathlib import Path

import mido
import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
MS, FL = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3', '/usr/share/sounds/sf2/FluidR3_GM.sf2'

# nome: banco, programma, posto nell'orchestra (-1 sinistra … 1 destra), livello, quanta sala, dinamica continua (CC2)
SEATS = {
    'violini': (21, 49, -.45, 1.0, .42, True), 'violini2': (26, 49, -.20, .9, .42, True), 'viole': (31, 49, .22, .95, .40, True),
    'celli': (41, 49, .42, 1.0, .36, True), 'bassi': (51, 49, .55, 1.0, .30, True),
    'violini-svelti': (20, 48, -.45, .85, .30, False), 'viole-svelte': (30, 48, .22, .9, .28, False), 'celli-svelti': (40, 48, .42, 1.0, .26, False), 'bassi-svelti': (50, 48, .55, 1.0, .22, False),
    'violini-tremolo': (21, 44, -.40, .8, .42, True), 'viole-tremolo': (31, 44, .22, .8, .40, True), 'celli-tremolo': (41, 44, .42, .9, .36, True), 'bassi-tremolo': (51, 44, .55, .9, .3, True),
    'pizzicato': (20, 45, -.25, .9, .38, False), 'pizzicato-bassi': (40, 45, .45, 1.0, .34, False),
    'violino-solo': (18, 40, -.15, .85, .46, True), 'cello-solo': (17, 42, .14, 1.0, .44, True),
    'arpa': (0, 46, -.55, .95, .46, False), 'celesta': (0, 8, .30, .6, .55, False), 'piano': (8, 0, -.05, .9, .42, False),
    'flauto': (17, 73, -.12, .75, .48, True), 'oboe': (17, 68, .06, .62, .46, True), 'corno-inglese': (17, 69, .12, .8, .46, True), 'clarinetto': (17, 71, .16, .75, .44, True),
    'corni': (17, 60, -.32, .95, .50, True), 'tromboni': (17, 57, .34, .85, .46, True), 'tuba': (17, 58, .42, .85, .42, True),
    'coro': (17, 52, .0, 1.0, .60, True), 'voci': (17, 53, .0, 1.0, .62, True),
    'timpani': (0, 47, .18, 1.1, .42, False), 'tamburi': (0, 116, -.05, 1.0, .40, False), 'grancassa': (8, 116, .0, 1.2, .42, False),
    'piatti': (128, 48, .25, .7, .50, False), 'campane': (0, 14, .30, .6, .58, False),
}


class Score:
    def __init__(self, length, seed=7):
        self.length, self.notes, self.curves, self.rng = length, {}, {}, np.random.default_rng(seed)

    def note(self, who, t, pitch, dur, vel=70, human=1.0):
        t = t + self.rng.normal(0, .007) * human
        self.notes.setdefault(who, []).append((max(t, 0), int(pitch), max(dur, .04), int(np.clip(vel + self.rng.normal(0, 3) * human, 6, 127))))

    def chord(self, who, t, pitches, dur, vel=70, roll=0.0):
        for k, p in enumerate(pitches):
            self.note(who, t + k * roll, p, dur - k * roll, vel)

    def line(self, who, t, seq, unit, vel=72, legato=1.04, shift=0):
        """melodia: [(nota o None, durata in unità)]"""
        for p, d in seq:
            if p is not None:
                self.note(who, t, p + shift, d * unit * legato, vel, .6)
            t += d * unit
        return t

    def swell(self, who, *ks):
        """dinamica continua (0-127) fra chiavi (tempo, valore)"""
        self.curves.setdefault(who, []).extend(ks)

    def render(self, who, folder):
        bank, prog, _, _, _, expr = SEATS[who]
        ch = 9 if bank == 128 else 0
        ev = [(0, 0, mido.Message('control_change', channel=ch, control=0, value=0 if bank == 128 else bank)), (0, 1, mido.Message('program_change', channel=ch, program=prog)),
              (0, 2, mido.Message('control_change', channel=ch, control=91, value=0)), (0, 2, mido.Message('control_change', channel=ch, control=93, value=0))]
        for t, p, d, v in self.notes.get(who, []):
            ev += [(t, 4, mido.Message('note_on', channel=ch, note=p, velocity=v)), (t + d, 3, mido.Message('note_off', channel=ch, note=p, velocity=40))]
        ks = sorted(self.curves.get(who, [(0, 80)]))
        T = np.arange(0, self.length, .05)
        y = np.interp(T, [k[0] for k in ks], [k[1] for k in ks])
        last = None
        for t, v in zip(T, y):
            v = int(np.clip(round(v), 1, 127))
            if v != last:
                ev.append((float(t), 2, mido.Message('control_change', channel=ch, control=2 if expr else 11, value=v)))
                last = v
        ev.sort(key=lambda e: (e[0], e[1]))
        m = mido.MidiFile(ticks_per_beat=1000)
        tr = mido.MidiTrack()
        m.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo', tempo=1000000))
        now = 0
        for t, _, msg in ev:
            k = int(round(t * 1000))
            tr.append(msg.copy(time=max(k - now, 0)))
            now = max(now, k)
        tr.append(mido.MetaMessage('end_of_track', time=3500))
        folder = Path(folder)
        folder.mkdir(parents=True, exist_ok=True)
        f = folder / f'{who}.mid'
        m.save(f)
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.5', '-R', '0', '-C', '0', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', str(f.with_suffix('.wav')), MS, str(f)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x, _ = sf.read(f.with_suffix('.wav'), dtype='float32')
        f.with_suffix('.wav').unlink()
        n = int((self.length + 3) * SR)
        x = x[:n] if len(x) >= n else np.pad(x, ((0, n - len(x)), (0, 0)))
        return x


def hall(rt=2.4, seed=3, pre=.024, dark=5200):
    """risposta di una sala: prime riflessioni e coda, più scura verso la fine"""
    r = np.random.default_rng(seed)
    n = int(rt * 1.25 * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for lo, hi, k in ((60, 250, 1.15), (250, 1000, 1.0), (1000, 3200, .78), (3200, dark + 2500, .46)):
        s = butter(2, [lo, min(hi, SR / 2 - 100)], 'bandpass', fs=SR, output='sos')
        out += sosfilt(s, r.normal(0, 1, (n, 2)), axis=0) * np.exp(-6.9 * t / (rt * k))[:, None] * (lo / 60) ** -.12
    out *= (1 - np.exp(-t / .012))[:, None]
    for d, g in ((.011, .9), (.019, .7), (.027, .62), (.038, .5), (.052, .42), (.067, .34)):
        for c in (0, 1):
            out[int((d + r.uniform(-.002, .002)) * SR), c] += g * 6 * r.choice([-1, 1])
    out = np.concatenate([np.zeros((int(pre * SR), 2)), out])
    return (out / np.sqrt((out ** 2).sum(0))).astype(np.float32)


def place(x, pan):
    """posto sul palco: mette a sinistra o a destra senza perdere il corpo del suono"""
    m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2
    a = (pan + 1) * np.pi / 4
    return np.stack([m * np.cos(a) * 1.414 + s * .6, m * np.sin(a) * 1.414 - s * .6], 1)


def wet(x, ir):
    return np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)


def band(x, lo=None, hi=None, order=2):
    if lo:
        x = sosfilt(butter(order, lo, 'highpass', fs=SR, output='sos'), x, axis=0)
    if hi:
        x = sosfilt(butter(order, hi, 'lowpass', fs=SR, output='sos'), x, axis=0)
    return x


def concert(score, folder, gains=None, log=None):
    """tutti gli strumenti in sala: ritorna il mix stereo della musica"""
    n = int((score.length + 3) * SR)
    dry, send = np.zeros((n, 2)), np.zeros((n, 2))
    for who in score.notes:
        _, _, pan, lev, rev, _ = SEATS[who]
        g = lev * (gains or {}).get(who, 1.0)
        x = place(score.render(who, folder), pan) * g
        if who not in ('bassi', 'bassi-svelti', 'bassi-tremolo', 'timpani', 'tamburi', 'grancassa', 'tuba', 'piano'):
            x = band(x, lo=70)
        if log:
            log(f'  {who}: {len(score.notes[who])} note, picco {np.abs(x).max():.3f}')
        dry += x * (1 - rev * .55)
        send += x * rev
    return dry + wet(band(send, lo=140), hall()) * 1.0
