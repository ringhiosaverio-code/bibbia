import { Link } from 'react-router';
import { Info } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Section } from '@/components/ui/primitives';
import { VideoCard } from '@/components/VideoCard';
import { VIDEOS, VIDEO_THEMES } from '@/content';
import { useTitle } from '@/lib/hooks';

export function VideosPage() {
  useTitle('Video-racconti');
  return (
    <>
      <TopBar title="Video-racconti" back="/momenti" />
      <Page>
        <h1 className="title-display px-1 text-[2.2rem] leading-tight">Storie che parlano a te</h1>
        <p className="reading mt-1 px-1">
          Le storie bibliche più significative per quando ti senti solo, senza motivazione, in difficoltà o insicuro: spiegate in modo semplice, per ritrovare fiducia. Che cosa è successo e che cosa dice alla tua vita oggi.
        </p>

        <nav aria-label="Gruppi di video" className="mt-4 flex flex-wrap gap-2 px-1">
          {VIDEO_THEMES.map((t) => (
            <button key={t.id} onClick={() => document.getElementById(`tema-${t.id}`)?.scrollIntoView({ behavior: 'smooth' })} className="chip">
              {t.title}
            </button>
          ))}
        </nav>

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
              <span className="font-medium text-ink">Come sono fatti.</span> Sono video-racconti animati creati dall'app: illustrazioni originali, sottotitoli e narrazione con la voce
              sintetica del tuo dispositivo. Funzionano anche offline e senza audio.
            </p>
            <p>
              Le frasi con l'etichetta «Testo biblico · Riveduta» sono citazioni esatte della Bibbia; il resto è un racconto semplice e fedele, una riflessione o una preghiera, ed è indicato
              come tale. La voce si sceglie in{' '}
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
