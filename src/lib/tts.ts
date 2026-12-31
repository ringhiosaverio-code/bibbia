import { create } from 'zustand';
import { useUser } from '@/store/userStore';
import { toast } from '@/components/ui/toast';
import { spokenText, type ListenSegment } from '@/lib/listen';
import { recordedReading, type RecordedReading } from '@/lib/readAudio';
import { cachedAudioUrl } from '@/lib/audioCache';
import { showPlayer } from '@/lib/playerShown';

/**
 * Ascolto dei testi, con due voci:
 * - voce registrata (file MP3, la stessa dei video-racconti) per storie, preghiere, salmi dell'app e
 *   versetti del giorno: si sente su ogni telefono, anche a schermo bloccato;
 * - sintesi vocale del dispositivo (Web Speech API) per tutto il resto della Bibbia: gratuita,
 *   ma dipende dalle voci installate sul telefono.
 */

export type TtsSegment = ListenSegment;
export type TtsEngine = 'recorded' | 'device';

/** Un contenuto dentro un ascolto continuo (es. un passo della Messa). */
export interface TtsItem {
  sourceId: string;
  title: string;
  segments: TtsSegment[];
}

export function italianVoices(): SpeechSynthesisVoice[] {
  if (!speechAvailable()) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().replace('_', '-').startsWith('it'));
}

function speechAvailable() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

// le voci si caricano in modo asincrono: chiederle subito le fa preparare
if (speechAvailable()) window.speechSynthesis.getVoices();

const SPEECH_ERRORS: Record<string, string> = {
  'not-allowed': 'Il browser ha bloccato la voce: tocca di nuovo «Ascolta».',
  'language-unavailable': 'Sul dispositivo non c’è una voce italiana. Installala nelle impostazioni di sintesi vocale del telefono.',
  'voice-unavailable': 'La voce scelta non è disponibile: scegli «Automatica» in Profilo → Impostazioni.',
  'audio-busy': 'L’audio del dispositivo è occupato da un’altra app.',
  'synthesis-unavailable': 'La sintesi vocale non è disponibile su questo dispositivo.',
  network: 'La voce scelta funziona solo online: scegline un’altra in Impostazioni.',
  'synthesis-failed': 'La voce del telefono non risponde: controlla che la sintesi vocale sia attiva e con una voce italiana nelle impostazioni del telefono.',
};

/** Divide il testo in frasi brevi: più affidabile (Chrome interrompe le letture lunghe) e permette l'evidenziazione. */
function chunk(text: string): string[] {
  const parts = text.replace(/\n+/g, ' ').match(/[^.!?;:]+[.!?;:]*["»”']?\s*/g) ?? [text];
  const out: string[] = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + p).length > 200 && cur) {
      out.push(cur.trim());
      cur = p;
    } else cur += p;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const lastAtOrBefore = (arr: number[], t: number) => {
  let k = 0;
  for (let i = 0; i < arr.length; i++) if (arr[i] <= t + 0.05) k = i;
  return k;
};

interface TtsState {
  status: 'idle' | 'playing' | 'paused';
  engine: TtsEngine;
  title: string;
  sourceId: string | null;
  segments: TtsSegment[];
  index: number;
  error: string | null;
  /** ascolto continuo di più contenuti: vuoto quando se ne ascolta uno solo */
  list: TtsItem[];
  listPos: number;
  play: (sourceId: string, title: string, segments: TtsSegment[], startAt?: number) => void;
  /** ascolta più contenuti uno dopo l'altro */
  playList: (items: TtsItem[], from?: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
}

/* ---------- voce del dispositivo ---------- */
let queue: { seg: number; text: string; pause?: number }[] = [];
let queuePos = 0;
let runId = 0;
/** riferimento all'enunciato in corso: senza, Chrome può "perderlo" e la lettura si ferma */
let utterance: SpeechSynthesisUtterance | null = null;
let watchdog = 0;
let warnedNoItalian = false;

/* ---------- voce registrata ---------- */
let audio: HTMLAudioElement | null = null;
let recorded: RecordedReading | null = null;

export const useTts = create<TtsState>((set, get) => {
  const idle = () => ({ status: 'idle' as const, sourceId: null, index: 0, list: [], listPos: 0 });

  function fail(message: string) {
    stopAll();
    set({ ...idle(), error: message });
    toast(message, 'info');
  }

  /** Un contenuto è finito da solo: si passa al successivo, se si sta ascoltando una sequenza. */
  function finished() {
    const { list, listPos } = get();
    if (listPos + 1 < list.length) startItem(listPos + 1);
    else set(idle());
  }

  function startItem(k: number, startAt = 0) {
    stopAll();
    const { list } = get();
    const it = list[k];
    set({ sourceId: it.sourceId, title: it.title, segments: it.segments, error: null, index: startAt, listPos: k });
    const rec = recordedReading(it.segments);
    if (rec) playRecorded(rec, startAt);
    else startDevice(startAt);
    // il file del passo dopo si prepara prima: niente attese fra un passo e l'altro
    const after = list[k + 1] && recordedReading(list[k + 1].segments);
    if (after) saveForOffline(after.src);
  }

  function stopAll() {
    runId++;
    window.clearInterval(watchdog);
    if (utterance) {
      // la lettura interrotta non deve far partire la frase successiva
      utterance.onend = null;
      utterance.onerror = null;
      utterance = null;
    }
    if (speechAvailable()) window.speechSynthesis.cancel();
    audio?.pause();
  }

  /* --- voce del dispositivo --- */
  function speakFrom(pos: number) {
    const my = ++runId;
    window.clearInterval(watchdog);
    queuePos = pos;
    if (pos >= queue.length) {
      finished();
      return;
    }
    const item = queue[pos];
    set({ index: item.seg, status: 'playing' });
    const synth = window.speechSynthesis;
    const { ttsRate, ttsVoice } = useUser.getState().settings;
    const u = new SpeechSynthesisUtterance(item.text);
    u.lang = 'it-IT';
    u.rate = ttsRate;
    const voices = italianVoices();
    const chosen = voices.find((v) => v.voiceURI === ttsVoice) ?? voices.find((v) => v.localService) ?? voices[0];
    if (chosen) {
      u.voice = chosen;
      u.lang = chosen.lang;
    }
    let done = false;
    const finish = () => {
      if (done || my !== runId) return;
      done = true;
      if (!item.pause) {
        speakFrom(pos + 1);
        return;
      }
      // silenzio di preghiera prima di continuare
      window.clearInterval(watchdog);
      queuePos = pos + 1;
      window.setTimeout(() => {
        if (my === runId && get().status === 'playing') speakFrom(pos + 1);
      }, item.pause * 1000);
    };
    u.onend = finish;
    u.onerror = (e) => {
      if (my !== runId || e.error === 'interrupted' || e.error === 'canceled') return;
      fail(SPEECH_ERRORS[e.error] ?? `La voce del dispositivo non ha funzionato (${e.error}).`);
    };
    utterance = u;
    const startedAt = Date.now();
    const go = () => {
      if (my !== runId) return;
      if (synth.paused) synth.resume(); // Chrome a volte resta "in pausa" e non legge più nulla
      synth.speak(u);
    };
    // subito dopo cancel() alcuni browser scartano la nuova lettura: si aspetta un istante
    if (synth.speaking || synth.pending) {
      synth.cancel();
      window.setTimeout(go, 80);
    } else go();
    // Alcuni telefoni non avvisano quando una frase finisce: se la voce tace, si passa alla successiva.
    watchdog = window.setInterval(() => {
      if (my !== runId || get().status !== 'playing') return;
      if (!synth.speaking && !synth.pending && Date.now() - startedAt > 1500) finish();
    }, 1000);
  }

  /* --- voce registrata --- */
  function ensureAudio(): HTMLAudioElement {
    if (audio) return audio;
    const a = new Audio();
    a.preload = 'auto';
    a.addEventListener('timeupdate', () => {
      if (!recorded || get().engine !== 'recorded' || get().status === 'idle') return;
      const i = lastAtOrBefore(recorded.starts, a.currentTime);
      if (i !== get().index) set({ index: i });
    });
    a.addEventListener('ended', () => {
      if (get().engine === 'recorded') finished();
    });
    a.addEventListener('pause', () => {
      // pausa dalle cuffie o dalla schermata di blocco
      if (get().engine === 'recorded' && get().status === 'playing' && !a.ended) set({ status: 'paused' });
    });
    a.addEventListener('play', () => {
      if (get().engine === 'recorded' && get().status === 'paused') set({ status: 'playing' });
    });
    a.addEventListener('error', async () => {
      if (get().engine !== 'recorded' || get().status === 'idle' || !a.getAttribute('src') || !recorded) return;
      const from = get().index;
      // offline: se il file è già salvato sul telefono si legge dalla cache
      if (!a.src.startsWith('blob:')) {
        const blob = await cachedAudioUrl(recorded.src, true);
        if (blob) {
          a.src = blob;
          a.addEventListener('loadedmetadata', () => (a.currentTime = recorded?.starts[from] ?? 0), { once: true });
          a.play().catch(() => set({ status: 'paused' }));
          return;
        }
      }
      // file non raggiungibile: si continua con la voce del dispositivo
      startDevice(from);
      toast('Voce registrata non disponibile offline: continuo con la voce del dispositivo.', 'info');
    });
    audio = a;
    return a;
  }

  function playRecorded(rec: RecordedReading, startAt: number) {
    const a = ensureAudio();
    recorded = rec;
    a.playbackRate = useUser.getState().settings.ttsRate;
    a.defaultPlaybackRate = a.playbackRate;
    const at = rec.starts[startAt] ?? 0;
    if (!a.src.endsWith(rec.src)) a.src = rec.src; // sempre dalla rete se online: avvio immediato al tocco (iPhone)
    const seekTo = () => {
      try {
        a.currentTime = at;
      } catch {
        /* metadati non ancora pronti */
      }
    };
    if (a.readyState >= 1) seekTo();
    else a.addEventListener('loadedmetadata', seekTo, { once: true });
    set({ status: 'playing', index: startAt, engine: 'recorded' });
    a.play().catch((e: DOMException) => {
      if (e?.name === 'AbortError') return;
      if (e?.name === 'NotAllowedError') {
        set({ status: 'paused' });
        toast('Tocca ▶ per avviare l’ascolto', 'info');
      } else startDevice(startAt);
    });
    mediaSession(get().title);
    saveForOffline(rec.src);
  }

  function seekRecorded(i: number) {
    if (!audio || !recorded) return;
    const k = Math.max(0, Math.min(recorded.starts.length - 1, i));
    audio.currentTime = recorded.starts[k];
    set({ index: k });
    if (get().status !== 'playing') {
      audio.play().catch(() => {});
      set({ status: 'playing' });
    }
  }

  function startDevice(startAt: number) {
    audio?.pause();
    if (!speechAvailable()) {
      fail('Su questo browser la lettura ad alta voce non è disponibile.');
      return;
    }
    const segs = get().segments;
    queue = segs.flatMap((s, i) => {
      const parts = chunk(spokenText(s.text));
      return parts.map((text, k) => ({ seg: i, text, pause: k === parts.length - 1 ? s.pause : undefined }));
    });
    set({ engine: 'device' });
    if (!warnedNoItalian && italianVoices().length === 0 && window.speechSynthesis.getVoices().length > 0) {
      warnedNoItalian = true;
      toast('Sul dispositivo non c’è una voce italiana: la lettura potrebbe avere un accento straniero.', 'info');
    }
    const start = queue.findIndex((q) => q.seg >= startAt);
    speakFrom(Math.max(0, start));
  }

  /** «Avanti» sull'ultimo paragrafo: passo successivo della sequenza, oppure fine. */
  function skip() {
    if (get().listPos + 1 < get().list.length) startItem(get().listPos + 1);
    else get().stop();
  }

  /**
   * iPhone lascia partire una voce solo dopo un tocco. In una sequenza che mescola voce registrata
   * e voce del dispositivo, si "sveglia" subito quella che servirà più avanti.
   */
  function unlockVoices(items: TtsItem[]) {
    if (!speechAvailable() || !recordedReading(items[0].segments)) return;
    if (items.some((it) => !recordedReading(it.segments))) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    }
  }

  return {
    status: 'idle',
    engine: 'device',
    title: '',
    sourceId: null,
    segments: [],
    index: 0,
    error: null,
    list: [],
    listPos: 0,
    play: (sourceId, title, segments, startAt = 0) => {
      set({ list: [{ sourceId, title, segments }], listPos: 0 });
      startItem(0, startAt);
    },
    playList: (items, from = 0) => {
      if (!items.length) return;
      set({ list: items, listPos: from });
      unlockVoices(items.slice(from));
      startItem(from);
    },
    pause: () => {
      if (get().engine === 'recorded') audio?.pause();
      else if (speechAvailable()) window.speechSynthesis.pause();
      set({ status: 'paused' });
    },
    resume: () => {
      if (get().engine === 'recorded') {
        audio?.play().catch(() => {});
        set({ status: 'playing' });
        return;
      }
      // su molti browser resume() non riprende: si riparte dalla frase corrente
      if (speechAvailable() && window.speechSynthesis.paused && window.speechSynthesis.speaking) {
        window.speechSynthesis.resume();
        set({ status: 'playing' });
      } else speakFrom(queuePos);
    },
    stop: () => {
      stopAll();
      set(idle());
    },
    next: () => {
      const cur = get().index;
      if (get().engine === 'recorded') {
        if (recorded && cur + 1 < recorded.starts.length) seekRecorded(cur + 1);
        else skip();
        return;
      }
      const pos = queue.findIndex((q) => q.seg > cur);
      if (pos >= 0) speakFrom(pos);
      else skip();
    },
    prev: () => {
      const cur = get().index;
      if (cur === 0 && get().listPos > 0) {
        startItem(get().listPos - 1);
        return;
      }
      if (get().engine === 'recorded') {
        seekRecorded(cur - 1);
        return;
      }
      const pos = queue.findIndex((q) => q.seg === Math.max(0, cur - 1));
      speakFrom(Math.max(0, pos));
    },
  };
});

/** Dopo il primo ascolto il file viene salvato per intero (il lettore ne scarica solo dei pezzi). */
function saveForOffline(src: string) {
  if (!('caches' in window)) return;
  window.setTimeout(() => {
    caches
      .match(src)
      .then((hit) => (hit ? null : fetch(src).catch(() => null)))
      .catch(() => {});
  }, 2500);
}

function mediaSession(title: string) {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title,
      artist: 'La Parola',
      artwork: [{ src: `${import.meta.env.BASE_URL}icons/icon-512.png`, sizes: '512x512', type: 'image/png' }],
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => useTts.getState().prev());
    navigator.mediaSession.setActionHandler('nexttrack', () => useTts.getState().next());
  } catch {
    /* non supportato */
  }
}

/** C'è un modo per ascoltare questi testi (voce registrata o voce del dispositivo)? */
export const ttsSupported = (segments?: TtsSegment[]) => (segments && recordedReading(segments) ? true : speechAvailable());

useTts.subscribe((s) => showPlayer(s.status));
