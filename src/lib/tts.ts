import { create } from 'zustand';
import { useUser } from '@/store/userStore';

/**
 * Lettura ad alta voce con la sintesi vocale del dispositivo (Web Speech API):
 * gratuita, in italiano, funziona anche offline se il sistema ha una voce italiana installata.
 * Architettura pronta per un fornitore TTS esterno (vedi TtsProvider) in futuro.
 */

export interface TtsProvider {
  readonly id: string;
  isSupported(): boolean;
  speak(text: string, opts: { rate: number; voice?: string; onEnd: () => void; onError: (e: string) => void }): void;
  pause(): void;
  resume(): void;
  cancel(): void;
}

export function italianVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('it'));
}

const webSpeech: TtsProvider = {
  id: 'web-speech',
  isSupported: () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  speak(text, { rate, voice, onEnd, onError }) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'it-IT';
    u.rate = rate;
    const voices = italianVoices();
    const chosen = voices.find((v) => v.voiceURI === voice) ?? voices.find((v) => v.localService) ?? voices[0];
    if (chosen) u.voice = chosen;
    u.onend = onEnd;
    u.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      onError(e.error);
    };
    window.speechSynthesis.speak(u);
  },
  pause: () => window.speechSynthesis.pause(),
  resume: () => window.speechSynthesis.resume(),
  cancel: () => window.speechSynthesis.cancel(),
};

const provider: TtsProvider = webSpeech;

/** Divide il testo in frasi brevi: più affidabile su iOS e permette l'evidenziazione. */
function chunk(text: string): string[] {
  const parts = text.replace(/\n+/g, ' ').match(/[^.!?;:]+[.!?;:]*["»”']?\s*/g) ?? [text];
  const out: string[] = [];
  let cur = '';
  for (const p of parts) {
    if ((cur + p).length > 220 && cur) {
      out.push(cur.trim());
      cur = p;
    } else cur += p;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export interface TtsSegment {
  /** identificatore del paragrafo da evidenziare */
  id: string;
  text: string;
}

interface TtsState {
  status: 'idle' | 'playing' | 'paused';
  title: string;
  sourceId: string | null;
  segments: TtsSegment[];
  index: number;
  error: string | null;
  play: (sourceId: string, title: string, segments: TtsSegment[], startAt?: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
}

let queue: { seg: number; text: string }[] = [];
let queuePos = 0;
let runId = 0;

export const useTts = create<TtsState>((set, get) => {
  function speakFrom(pos: number) {
    const my = ++runId;
    queuePos = pos;
    if (pos >= queue.length) {
      set({ status: 'idle', index: 0, sourceId: null });
      return;
    }
    const item = queue[pos];
    set({ index: item.seg, status: 'playing' });
    const { ttsRate, ttsVoice } = useUser.getState().settings;
    provider.speak(item.text, {
      rate: ttsRate,
      voice: ttsVoice,
      onEnd: () => {
        if (my !== runId || get().status === 'idle') return;
        speakFrom(pos + 1);
      },
      onError: (e) => {
        if (my !== runId) return;
        set({ status: 'idle', error: `Sintesi vocale non riuscita (${e}).`, sourceId: null });
      },
    });
  }

  return {
    status: 'idle',
    title: '',
    sourceId: null,
    segments: [],
    index: 0,
    error: null,
    play: (sourceId, title, segments, startAt = 0) => {
      if (!provider.isSupported()) {
        set({ error: 'La sintesi vocale non è disponibile su questo browser.' });
        return;
      }
      provider.cancel();
      queue = segments.flatMap((s, i) => chunk(s.text).map((text) => ({ seg: i, text })));
      set({ sourceId, title, segments, error: null });
      const start = queue.findIndex((q) => q.seg === startAt);
      speakFrom(Math.max(0, start));
    },
    pause: () => {
      provider.pause();
      set({ status: 'paused' });
    },
    resume: () => {
      // su alcuni browser resume() non riprende: si riparte dalla frase corrente
      if ('speechSynthesis' in window && window.speechSynthesis.paused) {
        provider.resume();
        set({ status: 'playing' });
      } else {
        provider.cancel();
        speakFrom(queuePos);
      }
    },
    stop: () => {
      runId++;
      provider.cancel();
      set({ status: 'idle', sourceId: null, index: 0 });
    },
    next: () => {
      const cur = get().index;
      const pos = queue.findIndex((q) => q.seg > cur);
      provider.cancel();
      if (pos >= 0) speakFrom(pos);
      else get().stop();
    },
    prev: () => {
      const cur = get().index;
      const target = Math.max(0, cur - 1);
      const pos = queue.findIndex((q) => q.seg === target);
      provider.cancel();
      speakFrom(Math.max(0, pos));
    },
  };
});

export const ttsSupported = () => provider.isSupported();
