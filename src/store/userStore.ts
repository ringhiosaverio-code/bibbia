import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { dayKey } from '@/lib/date';
import { DEFAULT_PROFILE, type PrayerProfile } from '@/content/prayerTags';

/**
 * Dati personali dell'utente, salvati solo sul dispositivo (localStorage).
 * La struttura è serializzabile in JSON: esportazione/importazione (backup) e,
 * in futuro, sincronizzazione cloud tramite un adattatore (vedi docs/ARCHITETTURA.md).
 */

export type FavType = 'verse' | 'story' | 'psalm' | 'prayer' | 'moment' | 'theme' | 'path' | 'thought' | 'video';

export interface Favorite {
  key: string;
  type: FavType;
  title: string;
  subtitle?: string;
  href: string;
  savedAt: number;
}

export interface HistoryItem {
  key: string;
  type: FavType | 'chapter' | 'assistant' | 'mass';
  title: string;
  subtitle?: string;
  href: string;
  at: number;
}

export interface JournalEntry {
  id: string;
  createdAt: number;
  updatedAt: number;
  title: string;
  text: string;
  mood?: string;
  ref?: string;
}

export type HighlightColor = 'gold' | 'sage' | 'sky' | 'rose' | 'lilac';

export interface PathProgress {
  startedAt: number;
  completed: number[];
  updatedAt: number;
}

export interface Bookmark {
  book: string;
  chapter: number;
  verse?: number;
  at: number;
}

export interface DayActivity {
  read?: number;
  prayed?: number;
  journal?: number;
  path?: number;
}

/** I quattro passi del momento quotidiano (pagina «Oggi»). */
export type DailyStep = 'versetto' | 'storia' | 'pensiero' | 'preghiera';

export interface Settings {
  theme: 'system' | 'light' | 'dark';
  fontScale: number;
  ttsRate: number;
  ttsVoice?: string;
  showVerseNumbers: boolean;
  showHeadings: boolean;
  dailyVerse: { enabled: boolean; time: string };
  prayerReminder: { enabled: boolean; times: string[] };
  /** ultimo giorno in cui è stata mostrata ciascuna notifica */
  lastNotified: Record<string, string>;
  name: string;
  /** lettore dei video-racconti: modalità, sottotitoli e volumi (0-1) */
  video: VideoPrefs;
}

export type VideoMode = 'cinema' | 'illustrato' | 'audio';
export interface VideoPrefs {
  mode: VideoMode;
  subs: boolean;
  voice: number;
  music: number;
  amb: number;
}
export const DEFAULT_VIDEO_PREFS: VideoPrefs = { mode: 'cinema', subs: true, voice: 1, music: 0.7, amb: 0.7 };

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  fontScale: 1,
  ttsRate: 1, // a 1× la voce registrata esce com'è: altri valori la deformano un poco
  showVerseNumbers: true,
  showHeadings: true,
  dailyVerse: { enabled: false, time: '08:00' },
  prayerReminder: { enabled: false, times: ['21:30'] },
  lastNotified: {},
  name: '',
  video: DEFAULT_VIDEO_PREFS,
};

export interface UserData {
  favorites: Favorite[];
  history: HistoryItem[];
  /** contenuti già aperti (chiave → quando): serve al filtro «già letti», non ha il limite della cronologia */
  seen: Record<string, number>;
  /** ultime parole cercate (restano solo sul dispositivo) */
  searches: string[];
  journal: JournalEntry[];
  notes: Record<string, { text: string; updatedAt: number }>;
  highlights: Record<string, HighlightColor>;
  bookmark?: Bookmark;
  paths: Record<string, PathProgress>;
  activity: Record<string, DayActivity>;
  /** momento quotidiano: i passi già fatti, giorno per giorno */
  daily: Record<string, DailyStep[]>;
  /** stati d'animo e carattere scelti per le preghiere su misura */
  prayerProfile: PrayerProfile;
  /** Messa della domenica: intenzione personale e celebrazioni già pregate (chiave = giorno) */
  mass: Record<string, MassNote>;
  settings: Settings;
}

export interface MassNote {
  intention?: string;
  /** quando è stata completata */
  done?: number;
}

interface Actions {
  toggleFavorite: (f: Omit<Favorite, 'savedAt'>) => boolean;
  removeFavorite: (key: string) => void;
  addHistory: (h: Omit<HistoryItem, 'at'>) => void;
  markSeen: (key: string) => void;
  addSearch: (q: string) => void;
  clearSearches: () => void;
  clearHistory: () => void;
  saveJournal: (e: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => string;
  deleteJournal: (id: string) => void;
  setNote: (ref: string, text: string) => void;
  setHighlight: (ref: string, color: HighlightColor | null) => void;
  setBookmark: (b: Omit<Bookmark, 'at'>) => void;
  togglePathDay: (pathId: string, day: number) => void;
  resetPath: (pathId: string) => void;
  logActivity: (kind: keyof DayActivity) => void;
  markDaily: (step: DailyStep) => void;
  setMassNote: (key: string, patch: MassNote) => void;
  setPrayerProfile: (p: Partial<PrayerProfile>) => void;
  updateSettings: (s: Partial<Settings>) => void;
  importData: (data: Partial<UserData>) => void;
  resetAll: () => void;
}

const initial: UserData = {
  favorites: [],
  history: [],
  seen: {},
  searches: [],
  journal: [],
  notes: {},
  highlights: {},
  bookmark: undefined,
  paths: {},
  activity: {},
  daily: {},
  prayerProfile: DEFAULT_PROFILE,
  mass: {},
  settings: DEFAULT_SETTINGS,
};

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export const useUser = create<UserData & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      toggleFavorite: (f) => {
        const exists = get().favorites.some((x) => x.key === f.key);
        set((s) => ({
          favorites: exists ? s.favorites.filter((x) => x.key !== f.key) : [{ ...f, savedAt: Date.now() }, ...s.favorites],
        }));
        return !exists;
      },
      removeFavorite: (key) => set((s) => ({ favorites: s.favorites.filter((x) => x.key !== key) })),
      addHistory: (h) =>
        set((s) => {
          const rest = s.history.filter((x) => x.key !== h.key);
          return { history: [{ ...h, at: Date.now() }, ...rest].slice(0, 150) };
        }),
      markSeen: (key) => set((s) => (s.seen[key] ? s : { seen: { ...s.seen, [key]: Date.now() } })),
      addSearch: (q) =>
        set((s) => {
          const w = q.trim();
          if (w.length < 2) return s;
          return { searches: [w, ...s.searches.filter((x) => x.toLowerCase() !== w.toLowerCase())].slice(0, 8) };
        }),
      clearSearches: () => set({ searches: [] }),
      clearHistory: () => set({ history: [], searches: [] }),
      saveJournal: (e) => {
        const now = Date.now();
        const id = e.id ?? uid();
        set((s) => {
          const existing = s.journal.find((j) => j.id === id);
          const entry: JournalEntry = {
            id,
            title: e.title,
            text: e.text,
            mood: e.mood,
            ref: e.ref,
            createdAt: existing?.createdAt ?? now,
            updatedAt: now,
          };
          const journal = existing ? s.journal.map((j) => (j.id === id ? entry : j)) : [entry, ...s.journal];
          return { journal };
        });
        if (!e.id) get().logActivity('journal');
        return id;
      },
      deleteJournal: (id) => set((s) => ({ journal: s.journal.filter((j) => j.id !== id) })),
      setNote: (ref, text) =>
        set((s) => {
          const notes = { ...s.notes };
          if (text.trim()) notes[ref] = { text: text.trim(), updatedAt: Date.now() };
          else delete notes[ref];
          return { notes };
        }),
      setHighlight: (ref, color) =>
        set((s) => {
          const highlights = { ...s.highlights };
          if (color) highlights[ref] = color;
          else delete highlights[ref];
          return { highlights };
        }),
      setBookmark: (b) => set({ bookmark: { ...b, at: Date.now() } }),
      togglePathDay: (pathId, day) =>
        set((s) => {
          const p = s.paths[pathId] ?? { startedAt: Date.now(), completed: [], updatedAt: Date.now() };
          const done = p.completed.includes(day);
          const completed = done ? p.completed.filter((d) => d !== day) : [...p.completed, day].sort((a, b) => a - b);
          if (!done) setTimeout(() => get().logActivity('path'));
          return { paths: { ...s.paths, [pathId]: { ...p, completed, updatedAt: Date.now() } } };
        }),
      resetPath: (pathId) =>
        set((s) => {
          const paths = { ...s.paths };
          delete paths[pathId];
          return { paths };
        }),
      logActivity: (kind) =>
        set((s) => {
          const k = dayKey();
          const day = { ...(s.activity[k] ?? {}) };
          day[kind] = (day[kind] ?? 0) + 1;
          return { activity: { ...s.activity, [k]: day } };
        }),
      markDaily: (step) => {
        const k = dayKey();
        const done = get().daily[k] ?? [];
        if (done.includes(step)) return;
        set((s) => ({ daily: { ...s.daily, [k]: [...done, step] } }));
        get().logActivity(step === 'preghiera' ? 'prayed' : 'read');
      },
      setMassNote: (key, patch) => set((s) => ({ mass: { ...s.mass, [key]: { ...s.mass[key], ...patch } } })),
      setPrayerProfile: (patch) => set((s) => ({ prayerProfile: { ...s.prayerProfile, ...patch } })),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      importData: (data) =>
        set((s) => ({
          favorites: data.favorites ?? s.favorites,
          history: data.history ?? s.history,
          seen: data.seen ?? s.seen,
          searches: data.searches ?? s.searches,
          journal: data.journal ?? s.journal,
          notes: data.notes ?? s.notes,
          highlights: data.highlights ?? s.highlights,
          bookmark: data.bookmark ?? s.bookmark,
          paths: data.paths ?? s.paths,
          activity: data.activity ?? s.activity,
          daily: data.daily ?? s.daily,
          prayerProfile: { ...DEFAULT_PROFILE, ...(data.prayerProfile ?? s.prayerProfile) },
          mass: data.mass ?? s.mass,
          settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? s.settings) },
        })),
      resetAll: () => set({ ...initial, settings: { ...DEFAULT_SETTINGS } }),
    }),
    {
      name: 'la-parola:user',
      version: 2,
      // la versione 1 partiva da 0,95×, che deformava la voce registrata: chi non l'aveva cambiata passa a 1×
      migrate: (persisted, version) => {
        const p = persisted as Partial<UserData>;
        if (version < 2 && p?.settings?.ttsRate === 0.95) p.settings.ttsRate = 1;
        return p as UserData;
      },
      storage: createJSONStorage(() => localStorage),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<UserData>;
        return { ...current, ...p, prayerProfile: { ...DEFAULT_PROFILE, ...(p.prayerProfile ?? {}) }, settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) } };
      },
    },
  ),
);

/** Esporta i dati personali (backup JSON). */
export function exportUserData(): string {
  const s = useUser.getState();
  const data: UserData & { app: string; exportedAt: string } = {
    app: 'la-parola',
    exportedAt: new Date().toISOString(),
    favorites: s.favorites,
    history: s.history,
    seen: s.seen,
    searches: s.searches,
    journal: s.journal,
    notes: s.notes,
    highlights: s.highlights,
    bookmark: s.bookmark,
    paths: s.paths,
    activity: s.activity,
    daily: s.daily,
    prayerProfile: s.prayerProfile,
    mass: s.mass,
    settings: s.settings,
  };
  return JSON.stringify(data, null, 2);
}

export const useIsFavorite = (key: string) => useUser((s) => s.favorites.some((f) => f.key === key));
