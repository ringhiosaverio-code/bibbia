/**
 * «Ascolta»: preghiere, racconti e salmi uno dopo l'altro, come un audiolibro, in ordine o a caso.
 * Un solo lettore per tutta l'app, che resta acceso mentre si naviga e a schermo bloccato: il file successivo
 * si prepara prima (come blob), così il passaggio non aspetta la rete. Solo voce registrata.
 */
import { create } from 'zustand';
import { toast } from '@/components/ui/toast';
import { cachedAudioUrl } from '@/lib/audioCache';
import { playOrder } from '@/lib/playOrder';
import { showPlayer } from '@/lib/playerShown';
import { useTts } from '@/lib/tts';
import type { IconName } from '@/types/content';

export interface Track {
  id: string;
  title: string;
  kicker: string;
  src: string;
  duration: number;
  /** pagina con il testo */
  href: string;
  /** immagine del brano (fotogramma del cartone della storia), se c'è */
  cover?: string;
}

export interface Queue {
  id: string;
  title: string;
  /** aspetto della copertina quando il brano non ha un'immagine */
  icon?: IconName;
  section?: string;
  tracks: Track[];
}

interface Saved {
  queue: Queue;
  order: number[];
  pos: number;
  time: number;
}

export const RATES = [1, 1.05, 1.1, 1.15];

interface State {
  queue: Queue | null;
  /** indici dei brani nell'ordine di ascolto */
  order: number[];
  pos: number;
  status: 'idle' | 'playing' | 'paused';
  time: number;
  duration: number;
  shuffle: boolean;
  repeat: boolean;
  rate: number;
  /** timer per addormentarsi: minuti (fine a quell'ora) o fine del brano */
  sleep: { until: number } | 'track' | null;
  setSleep: (after: number | 'track' | null) => void;
  /** salta al brano in quella posizione della coda */
  jumpTo: (pos: number) => void;
  /** ultimo ascolto interrotto, per riprendere dal punto */
  saved: Saved | null;
  play: (queue: Queue, from?: number) => void;
  resumeSaved: () => void;
  resume: () => void;
  pause: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  seek: (t: number) => void;
  setShuffle: (on: boolean) => void;
  setRepeat: (on: boolean) => void;
  setRate: (rate: number) => void;
}

const read = <T>(key: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* memoria piena o non disponibile: non si potrà riprendere, l'ascolto continua */
  }
};

function readSaved(): Saved | null {
  const q = read<{ queue: Queue; order: number[] }>('ascolto-coda');
  const p = read<{ pos: number; time: number }>('ascolto-punto');
  return q?.queue?.tracks?.length && p && q.queue.tracks[q.order?.[p.pos]] ? { ...q, ...p } : null;
}

let audio: HTMLAudioElement | null = null;
/** blob in uso dal lettore e blob già pronto per il brano dopo */
let current: string | null = null;
let ahead: { src: string; url: string } | null = null;
let loadId = 0;
let failures = 0;
let lastSave = 0;
let switching = false;

/** una voce alla volta */
function silenceOthers() {
  if (useTts.getState().status !== 'idle') useTts.getState().stop();
  document.querySelectorAll<HTMLMediaElement>('video, audio:not([data-ascolto])').forEach((m) => m.pause());
}

export const useAudiobook = create<State>((set, get) => {
  const prefs = typeof localStorage === 'undefined' ? null : read<{ shuffle: boolean; repeat: boolean; rate: number; v?: number }>('ascolto-pref');
  const savePrefs = () => {
    const { shuffle, repeat, rate } = get();
    write('ascolto-pref', { shuffle, repeat, rate, v: 2 });
  };
  const track = () => {
    const { queue, order, pos } = get();
    return queue?.tracks[order[pos]];
  };
  const savePoint = () => {
    if (!get().queue || !audio) return;
    lastSave = Date.now();
    write('ascolto-punto', { pos: get().pos, time: Math.floor(audio.currentTime) });
  };
  const position = () => {
    try {
      if (audio && Number.isFinite(audio.duration)) navigator.mediaSession?.setPositionState({ duration: audio.duration, position: audio.currentTime, playbackRate: audio.playbackRate });
    } catch {
      /* non supportato */
    }
  };

  function element(): HTMLAudioElement {
    if (audio) return audio;
    const a = document.createElement('audio');
    a.preload = 'auto';
    a.hidden = true;
    a.setAttribute('data-ascolto', '');
    document.body.appendChild(a);
    a.addEventListener('timeupdate', () => {
      if (get().status === 'idle') return;
      set({ time: a.currentTime });
      if (Date.now() - lastSave > 4000) savePoint();
      const { sleep } = get();
      if (sleep && sleep !== 'track') {
        // negli ultimi secondi la voce si abbassa piano (dove il telefono lo consente)
        const left = sleep.until - Date.now();
        a.volume = Math.max(0.05, Math.min(1, left / 12000));
        if (left <= 0) {
          get().setSleep(null);
          get().pause();
        }
      }
    });
    a.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(a.duration)) set({ duration: a.duration });
    });
    a.addEventListener('playing', () => {
      switching = false;
      failures = 0;
      if (get().status !== 'idle') set({ status: 'playing' });
      position();
    });
    a.addEventListener('pause', () => {
      // pausa dalle cuffie o dalla schermata di blocco (non quella del cambio di brano o della fine)
      if (!switching && !a.ended && get().status === 'playing') {
        set({ status: 'paused' });
        savePoint();
      }
    });
    a.addEventListener('ended', () => {
      if (get().sleep !== 'track') return advance(1);
      // fine del brano richiesta dal timer: il successivo resta pronto, in pausa
      get().setSleep(null);
      const { pos, order } = get();
      if (pos + 1 < order.length) load(pos + 1, 0, false);
      else finish();
    });
    a.addEventListener('error', () => void recover());
    audio = a;
    return a;
  }

  function load(pos: number, at = 0, autoplay = true) {
    const { queue, order, rate } = get();
    const t = queue?.tracks[order[pos]];
    if (!queue || !t) return;
    silenceOthers();
    const a = element();
    const id = ++loadId;
    const old = current;
    current = null;
    let url = t.src;
    if (ahead?.src === t.src) {
      url = current = ahead.url;
      ahead = null;
    }
    switching = true;
    a.src = url;
    if (old) URL.revokeObjectURL(old);
    a.defaultPlaybackRate = a.playbackRate = rate;
    if (at > 0)
      a.addEventListener(
        'loadedmetadata',
        () => {
          if (id === loadId) a.currentTime = at;
        },
        { once: true },
      );
    set({ pos, time: at, duration: t.duration, status: autoplay ? 'playing' : 'paused' });
    if (autoplay) a.play().catch((e: DOMException) => {
      // gli altri errori arrivano anche come evento «error»
      if (id !== loadId || e?.name !== 'NotAllowedError') return;
      set({ status: 'paused' });
      toast('Tocca ▶ per avviare l’ascolto', 'info');
    });
    switching = autoplay;
    mediaSession(t, queue.title);
    write('ascolto-punto', { pos, time: at });
    void prepare(pos);
  }

  /** il brano dopo si prepara mentre suona questo: dal telefono se è scaricato, altrimenti dalla rete */
  async function prepare(pos: number) {
    const { queue, order, repeat } = get();
    const k = pos + 1 < order.length ? pos + 1 : repeat ? 0 : -1;
    const src = queue?.tracks[order[k]]?.src;
    if (!src || ahead?.src === src) return;
    const id = loadId;
    let url = await cachedAudioUrl(src);
    if (!url && navigator.onLine)
      url = await fetch(src)
        .then((r) => (r.ok ? r.blob() : null))
        .then((b) => b && URL.createObjectURL(b))
        .catch(() => null);
    url ??= await cachedAudioUrl(src, true);
    if (!url) return;
    if (id !== loadId) {
      URL.revokeObjectURL(url);
      return;
    }
    if (ahead) URL.revokeObjectURL(ahead.url);
    ahead = { src, url };
  }

  function advance(step: 1 | -1) {
    const { queue, order, pos, repeat, shuffle } = get();
    if (!queue) return;
    let k = pos + step;
    if (k < 0) {
      get().seek(0);
      return;
    }
    if (k >= order.length) {
      if (!repeat) {
        finish();
        return;
      }
      if (shuffle && order.length > 2) {
        // un nuovo giro mescolato, senza ripetere subito l'ultimo brano
        let again = playOrder(order.length, true, Math.floor(Math.random() * order.length));
        if (again[0] === order[pos]) again = [...again.slice(1), again[0]];
        set({ order: again });
        write('ascolto-coda', { queue, order: again });
      }
      k = 0;
    }
    load(k);
  }

  function finish() {
    loadId++;
    audio?.pause();
    get().setSleep(null);
    set({ status: 'idle', queue: null, saved: null });
    write('ascolto-punto', null);
    toast('Hai ascoltato tutta la raccolta');
  }

  /** file non raggiungibile: la copia sul telefono, altrimenti il primo brano scaricato o quello dopo */
  async function recover() {
    const t = track();
    const a = audio;
    if (!t || !a || get().status === 'idle' || !a.getAttribute('src')) return;
    const id = loadId;
    if (!a.src.startsWith('blob:')) {
      const url = await cachedAudioUrl(t.src, true);
      if (id !== loadId) return;
      if (url) {
        current = url;
        a.src = url;
        a.play().catch(() => set({ status: 'paused' }));
        return;
      }
    }
    failures++;
    const { queue, order, pos } = get();
    if (!navigator.onLine && queue && 'caches' in window) {
      for (let k = pos + 1; k < order.length; k++) {
        const hit = await caches.match(new URL(queue.tracks[order[k]].src, window.location.href).href, { ignoreSearch: true });
        if (id !== loadId) return;
        if (hit) {
          load(k);
          return;
        }
      }
    }
    if (!navigator.onLine || failures >= 3 || order.length < 2) {
      set({ status: 'paused' });
      toast('Senza rete: scarica la raccolta per ascoltarla anche offline.', 'info');
      return;
    }
    advance(1);
  }

  return {
    queue: null,
    order: [],
    pos: 0,
    status: 'idle',
    time: 0,
    duration: 0,
    shuffle: prefs?.shuffle ?? false,
    repeat: prefs?.repeat ?? false,
    // si parte a 1×: le velocità scelte prima (quando la voce era accelerata) non valgono più
    rate: prefs?.v === 2 && RATES.includes(prefs.rate) ? prefs.rate : 1,
    sleep: null,
    saved: typeof localStorage === 'undefined' ? null : readSaved(),
    play: (queue, from) => {
      const n = queue.tracks.length;
      if (!n) return;
      const { shuffle } = get();
      const first = from ?? (shuffle ? Math.floor(Math.random() * n) : 0);
      const order = playOrder(n, shuffle, first);
      set({ queue, order });
      write('ascolto-coda', { queue, order });
      failures = 0;
      load(shuffle ? 0 : first);
    },
    resumeSaved: () => {
      const s = get().saved;
      if (!s) return;
      set({ queue: s.queue, order: s.order });
      write('ascolto-coda', { queue: s.queue, order: s.order });
      load(s.pos, s.time);
    },
    resume: () => {
      if (get().status !== 'paused' || !audio) return;
      const { sleep } = get();
      if (sleep && sleep !== 'track' && sleep.until <= Date.now()) get().setSleep(null);
      silenceOthers();
      set({ status: 'playing' });
      audio.play().catch(() => set({ status: 'paused' }));
    },
    pause: () => {
      if (get().status !== 'playing') return;
      set({ status: 'paused' });
      audio?.pause();
      savePoint();
    },
    stop: () => {
      const { queue, order, pos } = get();
      if (!queue) return;
      savePoint();
      const time = Math.floor(audio?.currentTime ?? 0);
      loadId++;
      audio?.pause();
      audio?.removeAttribute('src');
      audio?.load();
      set({ status: 'idle', queue: null, saved: { queue, order, pos, time } });
      get().setSleep(null);
    },
    jumpTo: (k) => {
      if (get().queue && k >= 0 && k < get().order.length) load(k);
    },
    setSleep: (after) => {
      if (audio) audio.volume = 1;
      set({ sleep: typeof after === 'number' ? { until: Date.now() + after * 60000 } : after });
    },
    next: () => advance(1),
    prev: () => {
      if ((audio?.currentTime ?? 0) > 4) get().seek(0);
      else advance(-1);
    },
    seek: (t) => {
      if (!audio || get().status === 'idle') return;
      const at = Math.max(0, Math.min(t, (Number.isFinite(audio.duration) ? audio.duration : get().duration) - 0.3));
      audio.currentTime = at;
      set({ time: at });
      savePoint();
      position();
    },
    setShuffle: (on) => {
      set({ shuffle: on });
      savePrefs();
      const { queue, order, pos } = get();
      if (!queue) return;
      const now = order[pos];
      const mixed = playOrder(queue.tracks.length, on, now);
      const at = on ? 0 : now;
      set({ order: mixed, pos: at });
      write('ascolto-coda', { queue, order: mixed });
      savePoint();
      void prepare(at);
    },
    setRepeat: (on) => {
      set({ repeat: on });
      savePrefs();
    },
    setRate: (rate) => {
      set({ rate });
      savePrefs();
      if (audio) audio.defaultPlaybackRate = audio.playbackRate = rate;
    },
  };
});

function mediaSession(t: Track, album: string) {
  if (!('mediaSession' in navigator)) return;
  try {
    const ms = navigator.mediaSession;
    const s = () => useAudiobook.getState();
    const art = t.cover ? { src: t.cover, sizes: '1280x720', type: 'image/jpeg' } : { src: `${import.meta.env.BASE_URL}icons/icon-512.png`, sizes: '512x512', type: 'image/png' };
    ms.metadata = new MediaMetadata({ title: t.title, artist: 'La Parola', album, artwork: [art] });
    ms.setActionHandler('play', () => s().resume());
    ms.setActionHandler('pause', () => s().pause());
    ms.setActionHandler('previoustrack', () => s().prev());
    ms.setActionHandler('nexttrack', () => s().next());
    ms.setActionHandler('seekto', (d) => d.seekTime !== undefined && s().seek(d.seekTime));
    // senza i salti di 10 secondi, sulla schermata di blocco compaiono «brano precedente» e «successivo»
    ms.setActionHandler('seekbackward', null);
    ms.setActionHandler('seekforward', null);
  } catch {
    /* non supportato */
  }
}

if (typeof document !== 'undefined') {
  // se parte un video, un cartone o una lettura, l'ascolto si mette in pausa
  document.addEventListener('play', (e) => e.target !== audio && useAudiobook.getState().pause(), true);
  useTts.subscribe((s, before) => {
    if (s.status === 'playing' && before.status !== 'playing') useAudiobook.getState().pause();
  });
}

useAudiobook.subscribe((s) => showPlayer(s.status));
