import { lazy, Suspense, useEffect, useRef, type ComponentType } from 'react';
import { HashRouter, Outlet, Route, Routes, useLocation, useNavigationType } from 'react-router';
import { BottomNav } from '@/components/layout/BottomNav';
import { Toaster } from '@/components/ui/toast';
import { greeting } from '@/lib/date';
import { usePlayerShown } from '@/lib/playerShown';
import { useApplyTheme } from '@/lib/theme';
import { useUser } from '@/store/userStore';

function page(loader: () => Promise<Record<string, ComponentType>>, name: string) {
  return lazy(async () => ({ default: (await loader())[name] }));
}

const Home = page(() => import('@/pages/Home'), 'HomePage');
// la barra dell'ascolto (col lettore a tutto schermo) si scarica solo quando serve
const MyMomentPage = page(() => import('@/pages/MyMoment'), 'MyMomentPage');
const MiniPlayer = page(() => import('@/components/layout/MiniPlayer'), 'MiniPlayer');
const ListenPage = page(() => import('@/pages/listen/ListenPage'), 'ListenPage');
const DayPage = page(() => import('@/pages/Home'), 'DayPage');
const TodayPage = page(() => import('@/pages/Today'), 'TodayPage');
const BibleHome = page(() => import('@/pages/bible/BibleHome'), 'BibleHome');
const BookPage = page(() => import('@/pages/bible/BookPage'), 'BookPage');
const Reader = page(() => import('@/pages/bible/Reader'), 'Reader');
const StoriesList = page(() => import('@/pages/stories/StoriesList'), 'StoriesList');
const StoryDetail = page(() => import('@/pages/stories/StoryDetail'), 'StoryDetail');
const CharactersList = page(() => import('@/pages/characters/CharactersList'), 'CharactersList');
const CharacterDetail = page(() => import('@/pages/characters/CharacterDetail'), 'CharacterDetail');
const PsalmsList = page(() => import('@/pages/psalms/PsalmsList'), 'PsalmsList');
const PsalmDetail = page(() => import('@/pages/psalms/PsalmDetail'), 'PsalmDetail');
const Psalm91Study = page(() => import('@/pages/psalms/Psalm91Study'), 'Psalm91Study');
const MomentsList = page(() => import('@/pages/moments/MomentsList'), 'MomentsList');
const MomentDetail = page(() => import('@/pages/moments/MomentDetail'), 'MomentDetail');
const ThemesList = page(() => import('@/pages/themes/ThemesList'), 'ThemesList');
const ThemeDetail = page(() => import('@/pages/themes/ThemeDetail'), 'ThemeDetail');
const PrayersList = page(() => import('@/pages/prayers/PrayersList'), 'PrayersList');
const PrayerDetail = page(() => import('@/pages/prayers/PrayerDetail'), 'PrayerDetail');
const PrayersForYou = page(() => import('@/pages/prayers/PrayersForYou'), 'PrayersForYou');
const MassPage = page(() => import('@/pages/mass/MassPage'), 'MassPage');
const MassYearPage = page(() => import('@/pages/mass/MassYear'), 'MassYearPage');
const PathsList = page(() => import('@/pages/paths/PathsList'), 'PathsList');
const PathDetail = page(() => import('@/pages/paths/PathDetail'), 'PathDetail');
const PathDayPage = page(() => import('@/pages/paths/PathDay'), 'PathDayPage');
const VideosPage = page(() => import('@/pages/videos/VideosList'), 'VideosPage');
const VideoPage = page(() => import('@/pages/videos/VideoPlayer'), 'VideoPage');
// registrazione dei video scaricabili (scripts/video-render), fuori dalla cornice dell'app
const VideoRender = page(() => import('@/pages/videos/VideoRender'), 'VideoRenderPage');
const Assistant = page(() => import('@/pages/Assistant'), 'AssistantPage');
const SearchPage = page(() => import('@/pages/Search'), 'SearchPage');
const Profile = page(() => import('@/pages/profile/Profile'), 'ProfilePage');
const Favorites = page(() => import('@/pages/profile/Favorites'), 'FavoritesPage');
const History = page(() => import('@/pages/profile/History'), 'HistoryPage');
const Journal = page(() => import('@/pages/profile/Journal'), 'JournalPage');
const JournalEdit = page(() => import('@/pages/profile/Journal'), 'JournalEditPage');
const Notes = page(() => import('@/pages/profile/Notes'), 'NotesPage');
const CalendarPage = page(() => import('@/pages/profile/Calendar'), 'CalendarPage');
const SettingsPage = page(() => import('@/pages/profile/Settings'), 'SettingsPage');
const About = page(() => import('@/pages/About'), 'AboutPage');
const NotFound = page(() => import('@/pages/About'), 'NotFoundPage');

/** Dove si era arrivati in ogni pagina visitata (voce della cronologia e pagina → altezza). */
const POSITIONS = new Map<string, number>();

/** Una pagina nuova comincia dall'alto; con «indietro» si ritrova il punto in cui si era. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const last = useRef('');
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);
  useEffect(() => {
    const save = () => POSITIONS.set(key + pathname, window.scrollY);
    // stessa pagina, indirizzo cambiato (filtri, schede): la posizione resta quella
    if (last.current === pathname) save();
    last.current = pathname;
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [key, pathname]);
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      const t = window.setInterval(() => {
        const el = document.getElementById(id);
        if (el || ++tries > 20) {
          window.clearInterval(t);
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
      return () => window.clearInterval(t);
    }
    const y = type === 'POP' ? (POSITIONS.get(key + pathname) ?? 0) : 0;
    window.scrollTo(0, y);
    if (!y) return;
    // la pagina può arrivare un attimo dopo: si riprova finché è abbastanza lunga
    let tries = 0;
    const t = window.setInterval(() => {
      const ready = document.documentElement.scrollHeight >= y + window.innerHeight;
      if (ready) window.scrollTo(0, y);
      if (ready || ++tries > 20) window.clearInterval(t);
    }, 50);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash]);
  return null;
}

function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-label="Caricamento">
      <div className="size-8 animate-spin rounded-full border-[3px] border-accent-bg border-t-accent" />
    </div>
  );
}

/** La Home arriva un attimo dopo la cornice dell'app: intanto se ne vede la forma. */
function HomeSkeleton() {
  return (
    <div role="status" aria-label="Caricamento">
      <div className="rounded-b-[2.25rem] bg-night text-white">
        <div className="safe-top mx-auto max-w-2xl px-5 pb-8">
          <p className="pt-3 text-[0.8rem] font-medium text-white/70">La Parola</p>
          <p className="font-display text-[1.6rem] leading-tight font-bold">{greeting()}</p>
          <div className="mt-10 h-28 animate-pulse rounded-2xl bg-white/10" aria-hidden="true" />
          <div className="mt-20 h-16 animate-pulse rounded-full bg-white/10" aria-hidden="true" />
        </div>
      </div>
      <div className="mx-auto max-w-2xl space-y-4 px-5 pt-5" aria-hidden="true">
        <div className="skeleton h-40 rounded-[var(--radius-card)]" />
      </div>
    </div>
  );
}

function PlayerHost() {
  const shown = usePlayerShown((s) => s.shown);
  // dopo un ricaricamento la cronologia può ricordare il lettore aperto: la barra lo richiude
  const wanted = !!(useLocation().state as { player?: boolean } | null)?.player;
  if (!shown && !wanted) return null;
  return (
    <Suspense fallback={null}>
      <MiniPlayer />
    </Suspense>
  );
}

function Shell() {
  useApplyTheme();
  const { pathname } = useLocation();
  const remindersOn = useUser((s) => s.settings.dailyVerse.enabled || s.settings.prayerReminder.enabled);
  useEffect(() => {
    if (remindersOn) void import('@/services/reminders').then((m) => m.startReminderScheduler());
  }, [remindersOn]);
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <ScrollManager />
      <Suspense fallback={pathname === '/' ? <HomeSkeleton /> : <Loading />}>
        <Outlet />
      </Suspense>
      <PlayerHost />
      <BottomNav />
      <Toaster />
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route
          path="render/video/:id"
          element={
            <Suspense fallback={null}>
              <VideoRender />
            </Suspense>
          }
        />
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="oggi" element={<TodayPage />} />
          <Route path="giorno/:date" element={<DayPage />} />
          <Route path="bibbia" element={<BibleHome />} />
          <Route path="bibbia/:book" element={<BookPage />} />
          <Route path="bibbia/:book/:chapter" element={<Reader />} />
          <Route path="storie" element={<StoriesList />} />
          <Route path="storie/:id" element={<StoryDetail />} />
          <Route path="personaggi" element={<CharactersList />} />
          <Route path="personaggi/:id" element={<CharacterDetail />} />
          <Route path="salmi" element={<PsalmsList />} />
          <Route path="salmi/91/approfondimento" element={<Psalm91Study />} />
          <Route path="salmi/:number" element={<PsalmDetail />} />
          <Route path="il-mio-momento" element={<MyMomentPage />} />
          <Route path="momenti" element={<MomentsList />} />
          <Route path="momenti/:id" element={<MomentDetail />} />
          <Route path="motivazione" element={<ThemesList />} />
          <Route path="motivazione/:id" element={<ThemeDetail />} />
          <Route path="preghiere" element={<PrayersList />} />
          <Route path="preghiere/per-te" element={<PrayersForYou />} />
          <Route path="preghiere/:id" element={<PrayerDetail />} />
          <Route path="messa" element={<MassPage />} />
          <Route path="messa/anno" element={<MassYearPage />} />
          <Route path="messa/anno/:year" element={<MassYearPage />} />
          <Route path="messa/:key" element={<MassPage />} />
          <Route path="percorsi" element={<PathsList />} />
          <Route path="percorsi/:id" element={<PathDetail />} />
          <Route path="percorsi/:id/:day" element={<PathDayPage />} />
          <Route path="video" element={<VideosPage />} />
          <Route path="video/:id" element={<VideoPage />} />
          <Route path="parla" element={<Assistant />} />
          <Route path="cerca" element={<SearchPage />} />
          <Route path="ascolta" element={<ListenPage />} />
          <Route path="profilo" element={<Profile />} />
          <Route path="profilo/preferiti" element={<Favorites />} />
          <Route path="profilo/cronologia" element={<History />} />
          <Route path="profilo/diario" element={<Journal />} />
          <Route path="profilo/diario/:id" element={<JournalEdit />} />
          <Route path="profilo/note" element={<Notes />} />
          <Route path="profilo/calendario" element={<CalendarPage />} />
          <Route path="profilo/impostazioni" element={<SettingsPage />} />
          <Route path="info" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
