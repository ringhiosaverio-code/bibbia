import { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { Info } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Section } from '@/components/ui/primitives';
import { VideoCard } from '@/components/VideoCard';
import { VIDEOS, VIDEO_THEMES } from '@/content';
import { CARTOON_CATEGORIES, CARTOON_STATUS_LABEL, PUBLISHED_CARTOONS, cartoonOf, cartoonStatus, cartoonsIn } from '@/lib/cartoons';
import { useTitle } from '@/lib/hooks';
import type { VideoStory } from '@/types/content';

export function VideosPage() {
  useTitle('Cartoni e video-racconti');
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const category = CARTOON_CATEGORIES.find((c) => c.id === params.get('categoria'));
  const pick = (id?: string) => setParams(id ? { categoria: id } : {}, { replace: true });

  const published = category ? cartoonsIn(category.id) : PUBLISHED_CARTOONS;
  const all = category ? cartoonsIn(category.id, VIDEOS) : VIDEOS;
  const coming = all.filter((v) => !cartoonOf(v));

  // dalla Home si arriva direttamente a un gruppo («Quando ti senti solo»…)
  useEffect(() => {
    if (hash.startsWith('#tema-')) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <TopBar title="Cartoni e video" back={false} />
      <Page>
        <h1 className="title-display px-1 text-[2.2rem] leading-tight">Storie che parlano a te</h1>
        <p className="reading mt-1 px-1">
          Le storie della Bibbia più significative per quando ti senti solo, senza motivazione, in difficoltà o insicuro: che cosa è successo e che cosa dice alla tua vita oggi.
        </p>

        {PUBLISHED_CARTOONS.length > 0 && (
          <Section id="cartoni" eyebrow={`Cartoni animati · ${PUBLISHED_CARTOONS.length} ${PUBLISHED_CARTOONS.length === 1 ? 'episodio pubblicato' : 'episodi pubblicati'}`} title={category?.title ?? 'I cartoni della Bibbia'}>
            <p className="-mt-1 mb-3 px-1 text-sm text-muted">{category?.text ?? 'Personaggi che si muovono e parlano con le parole della Scrittura, voce narrante, musica e suoni.'}</p>
            <nav aria-label="Categorie dei cartoni" className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
              <button onClick={() => pick()} className={`chip shrink-0 ${category ? '' : 'chip-active'}`} aria-pressed={!category}>
                Tutti
              </button>
              {CARTOON_CATEGORIES.map((c) => (
                <button key={c.id} onClick={() => pick(c.id)} className={`chip shrink-0 ${category?.id === c.id ? 'chip-active' : ''}`} aria-pressed={category?.id === c.id}>
                  {c.title}
                </button>
              ))}
            </nav>
            {published.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {published.map((v, i) => (
                  <div key={v.id} className={i === 0 && published.length % 2 === 1 ? 'col-span-2' : ''}>
                    <VideoCard video={v} tile={!(i === 0 && published.length % 2 === 1)} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="card p-4 text-sm text-ink-soft">I cartoni di questa categoria sono in lavorazione: intanto trovi le stesse storie nella versione illustrata qui sotto.</p>
            )}
            {coming.length > 0 && <Coming videos={coming} />}
          </Section>
        )}

        <Section title="Per come ti senti oggi">
          <nav aria-label="Gruppi di video" className="flex flex-wrap gap-2 px-1">
            {VIDEO_THEMES.map((t) => (
              <button key={t.id} onClick={() => document.getElementById(`tema-${t.id}`)?.scrollIntoView({ behavior: 'smooth' })} className="chip">
                {t.title}
              </button>
            ))}
          </nav>
        </Section>

        {VIDEO_THEMES.map((t) => (
          <Section key={t.id} id={`tema-${t.id}`} eyebrow={`${VIDEOS.filter((v) => v.theme === t.id).length} video`} title={t.title}>
            <p className="-mt-1 mb-3 px-1 text-sm text-muted">{t.text}</p>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {VIDEOS.filter((v) => v.theme === t.id).map((v) => (
                <VideoCard key={v.id} video={v} tile />
              ))}
            </div>
          </Section>
        ))}

        <aside className="card mt-8 flex gap-3 p-4 text-sm">
          <Info className="mt-0.5 size-5 shrink-0 text-gold" />
          <div className="space-y-1.5 text-muted">
            <p>
              <span className="font-medium text-ink">Come sono fatti.</span> I cartoni animati sono originali dell'app: personaggi, ambienti e musica sono creati apposta, le voci sono sintetiche. Le storie non ancora trasformate in cartone si guardano
              nella versione illustrata, con narrazione, musica e sottotitoli.
            </p>
            <p>
              Le frasi dette dai personaggi e quelle con l'etichetta «Testo biblico · Riveduta» sono citazioni della Bibbia; il resto è un racconto semplice e fedele, una riflessione o una preghiera, ed è indicato come tale. La voce delle letture si sceglie in{' '}
              <Link to="/profilo/impostazioni" className="font-medium text-gold">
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

/** Le storie che diventeranno cartoni: a che punto sono; il collegamento porta alla versione illustrata, già visibile. */
function Coming({ videos }: { videos: VideoStory[] }) {
  return (
    <details className="card mt-3 overflow-hidden">
      <summary className="cursor-pointer px-4 py-3.5 text-sm font-medium text-ink">
        In arrivo: {videos.length} {videos.length === 1 ? 'altro cartone' : 'altri cartoni'}
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {videos.map((v) => (
          <li key={v.id}>
            <Link to={`/video/${v.id}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition hover:bg-card-2">
              <span className="min-w-0 truncate">{v.title}</span>
              <span className="shrink-0 text-xs text-muted">{CARTOON_STATUS_LABEL[cartoonStatus(v)]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
