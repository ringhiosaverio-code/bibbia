import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { Info, Play } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Section } from '@/components/ui/primitives';
import { Cover, VideoCard } from '@/components/VideoCard';
import { VIDEOS, VIDEO_BY_ID, VIDEO_THEMES } from '@/content';
import { savedIds } from '@/lib/offlineCartoons';
import { CARTOON_CATEGORIES, CARTOON_STATUS_LABEL, PUBLISHED_CARTOONS, cartoonInfo, cartoonOf, cartoonStatus, cartoonsIn, clock } from '@/lib/cartoons';
import { useTitle } from '@/lib/hooks';
import type { VideoLight } from '@/types/content';

/** Prima i cartoni già pronti, poi le storie ancora illustrate. */
/** Raccolte per come ci si sente: si riempiono da sole con i video di quei momenti. */
const RACCOLTE = [
  { id: 'partita', title: 'Prima di una partita', text: 'Per scendere in campo senza il peso del risultato: prima, anche solo per cinque minuti.', moments: ['sfida', 'paura-di-fallire'] },
  { id: 'ansia', title: 'Ansia e pensieri', text: 'Per i pensieri che corrono e la paura di domani.', moments: ['ansia'] },
  { id: 'solo', title: 'Solitudine', text: 'Storie di chi è stato cercato, raggiunto, accolto.', moments: ['solo'] },
  { id: 'peso', title: 'Quando tutto pesa', text: 'Per la stanchezza, lo scoraggiamento e i giorni in cui ci si sente schiacciati.', moments: ['scoraggiato', 'momento-difficile'] },
];

const readyFirst = (list: VideoLight[]) => [...list.filter((v) => cartoonOf(v)), ...list.filter((v) => !cartoonOf(v))];

export function VideosPage() {
  useTitle('Cartoni della Bibbia');
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const category = CARTOON_CATEGORIES.find((c) => c.id === params.get('categoria'));
  const raccolta = RACCOLTE.find((r) => r.id === params.get('raccolta'));
  const pick = (id?: string) => setParams(id ? { categoria: id } : {}, { replace: true });
  const scegli = (id?: string) => setParams(id ? { raccolta: id } : {}, { replace: true });
  const newest = [...PUBLISHED_CARTOONS].reverse();
  const coming = VIDEOS.filter((v) => !cartoonOf(v));

  const [saved, setSaved] = useState<VideoLight[]>([]);
  useEffect(() => {
    void savedIds().then((ids) => setSaved(ids.flatMap((id) => VIDEO_BY_ID.get(id) ?? [])));
  }, []);

  // dalla Home si arriva direttamente a un gruppo («Quando ti senti solo»…)
  useEffect(() => {
    if (hash.startsWith('#tema-')) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  // senza rete, quelli salvati stanno in cima
  const salvati = (className: string) => saved.length > 0 && (
    <Section id="salvati" title="Salvati, anche senza rete" className={className}>
      <div className="grid gap-2.5">
        {saved.map((v) => (
          <VideoCard key={v.id} video={v} compact />
        ))}
      </div>
    </Section>
  );

  return (
    <>
      <TopBar title="Cartoni" back={false} />
      <Page>
        {!navigator.onLine && !category && !raccolta && salvati('mb-5')}
        {newest.length > 0 && <Featured video={newest[0]} />}

        <nav aria-label="Per come ti senti" className="mt-5 grid grid-cols-2 gap-2">
          {RACCOLTE.map((r) => (
            <button key={r.id} onClick={() => scegli(raccolta?.id === r.id ? undefined : r.id)} className={`card-tap min-h-12 px-3 py-2.5 text-left text-[0.9rem] leading-tight font-semibold ${raccolta?.id === r.id ? 'ring-2 ring-gold' : ''}`} aria-pressed={raccolta?.id === r.id}>
              {r.title}
            </button>
          ))}
        </nav>

        <nav aria-label="Categorie dei cartoni" className="fila mt-3 pb-1">
          <button onClick={() => pick()} className={`chip shrink-0 ${category || raccolta ? '' : 'chip-active'}`} aria-pressed={!category && !raccolta}>
            Tutti
          </button>
          {CARTOON_CATEGORIES.map((c) => (
            <button key={c.id} onClick={() => pick(category?.id === c.id ? undefined : c.id)} className={`chip shrink-0 ${category?.id === c.id ? 'chip-active' : ''}`} aria-pressed={category?.id === c.id}>
              {c.title}
            </button>
          ))}
        </nav>

        {category || raccolta ? (
          <Section title={(category ?? raccolta)!.title} className="mt-6">
            <p className="-mt-2 mb-4 text-[0.95rem] text-muted">{(category ?? raccolta)!.text}</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-5">
              {readyFirst(category ? cartoonsIn(category.id, VIDEOS) : VIDEOS.filter((v) => v.moments.some((m) => raccolta!.moments.includes(m))).reverse()).map((v) => (
                <VideoCard key={v.id} video={v} tile />
              ))}
            </div>
          </Section>
        ) : (
          <>
            {navigator.onLine && salvati('mt-7')}
            {newest.length > 1 && (
              <Section id="cartoni" title="Ultimi episodi" className="mt-7">
                <div className="fila pb-1">
                  {newest.slice(1).map((v) => (
                    <VideoCard key={v.id} video={v} tile className="w-[14.5rem] shrink-0" />
                  ))}
                </div>
              </Section>
            )}
            {VIDEO_THEMES.map((t) => (
              <Section key={t.id} id={`tema-${t.id}`} title={t.title}>
                <p className="-mt-2.5 mb-3.5 text-[0.93rem] text-muted">{t.text}</p>
                <div className="fila pb-1">
                  {readyFirst(VIDEOS.filter((v) => v.theme === t.id)).map((v) => (
                    <VideoCard key={v.id} video={v} tile className="w-[14.5rem] shrink-0" />
                  ))}
                </div>
              </Section>
            ))}
          </>
        )}

        {coming.length > 0 && <Coming videos={coming} />}

        <aside className="mt-6 flex gap-3 text-[0.87rem] leading-relaxed text-muted">
          <Info className="mt-0.5 size-5 shrink-0 text-accent" />
          <div className="space-y-2">
            <p>
              <span className="font-semibold text-ink">Come sono fatti.</span> I cartoni animati sono originali dell'app: personaggi, ambienti e musica sono creati apposta, le voci sono sintetiche. Le storie non ancora trasformate in cartone si guardano nella
              versione illustrata, con narrazione, musica e sottotitoli.
            </p>
            <p>
              Le frasi dette dai personaggi e quelle con l'etichetta «Testo biblico · Riveduta» sono citazioni della Bibbia; il resto è un racconto semplice e fedele, una riflessione o una preghiera, ed è indicato come tale. La voce delle letture si sceglie in{' '}
              <Link to="/profilo/impostazioni" className="font-semibold text-accent">
                Impostazioni
              </Link>
              .
            </p>
          </div>
        </aside>
      </Page>
    </>
  );
}

/** L'episodio più recente, in grande. */
function Featured({ video }: { video: VideoLight }) {
  const c = cartoonOf(video)!;
  return (
    <Link to={`/video/${video.id}`} className="group relative isolate block overflow-hidden rounded-[1.75rem] bg-night text-white shadow-lift transition active:scale-[0.99]">
      <span className="relative block aspect-[16/10] overflow-hidden">
        <Cover video={video} eager className="transition duration-700 group-hover:scale-[1.03]" />
        <span className="absolute inset-0 bg-gradient-to-t from-night via-night/10 to-transparent" />
      </span>
      <span className="relative -mt-9 block px-5 pb-5">
        <span className="su-foto block text-[0.82rem] font-semibold text-gold-soft">Nuovo cartone · {clock(c.duration)}</span>
        <span className="su-foto mt-0.5 block font-display text-[1.6rem] leading-tight font-bold tracking-[-0.028em] text-balance">{video.title}</span>
        <span className="mt-1.5 line-clamp-3 text-[0.93rem] leading-relaxed text-white/85">{cartoonInfo(video.id)?.about ?? video.tagline}</span>
        <span className="mt-4 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-white px-6 font-bold text-night">
          <Play className="size-[1.1rem] fill-current" />
          Guarda episodio
        </span>
      </span>
    </Link>
  );
}

/** Le storie che diventeranno cartoni: a che punto sono; il collegamento porta alla versione illustrata, già visibile. */
function Coming({ videos }: { videos: VideoLight[] }) {
  return (
    <details className="card mt-10 overflow-hidden">
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-5 font-semibold">
        A che punto sono gli altri cartoni
        <span className="rounded-full bg-accent-bg px-2.5 py-1 text-[0.8rem] font-bold text-accent">{videos.length}</span>
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {videos.map((v) => (
          <li key={v.id}>
            <Link to={`/video/${v.id}`} className="flex min-h-12 items-center justify-between gap-3 px-5 py-2 text-[0.93rem] transition hover:bg-card-2">
              <span className="min-w-0 truncate">{v.title}</span>
              <span className="shrink-0 text-[0.8rem] font-medium text-muted">{CARTOON_STATUS_LABEL[cartoonStatus(v)]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
