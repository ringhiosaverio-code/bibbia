import { Link, useNavigate, useParams } from 'react-router';
import { Check, ChevronLeft, ChevronRight, Footprints, Lightbulb } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { Labeled, NotFoundBlock, PrayerBlock } from '@/components/blocks';
import { VerseCard } from '@/components/VerseCard';
import { Section } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { PATH_BY_ID } from '@/content';
import { useTitle, useTrackView } from '@/lib/hooks';
import { useUser } from '@/store/userStore';

export function PathDayPage() {
  const { id = '', day = '' } = useParams();
  const navigate = useNavigate();
  const path = PATH_BY_ID.get(id);
  const n = Number(day);
  const d = path && Number.isInteger(n) ? path.days[n - 1] : undefined;
  const done = useUser((s) => s.paths[id]?.completed.includes(n) ?? false);
  const togglePathDay = useUser((s) => s.togglePathDay);
  useTitle(d ? `${path!.title} · Giorno ${n}` : 'Percorsi');
  useTrackView(d ? { key: `path:${id}`, type: 'path', title: path!.title, subtitle: `Giorno ${n}: ${d.title}`, href: `/percorsi/${id}/${n}` } : null);

  if (!path || !d)
    return (
      <>
        <TopBar title="Percorsi" back="/percorsi" />
        <Page>
          <NotFoundBlock what="Giorno del percorso" />
        </Page>
      </>
    );

  const total = path.days.length;
  const complete = () => {
    togglePathDay(path.id, n);
    if (!done) {
      toast(n === total ? 'Hai completato il percorso!' : `Giorno ${n} completato`);
      if (n < total) navigate(`/percorsi/${path.id}/${n + 1}`);
      else navigate(`/percorsi/${path.id}`);
    } else toast('Giorno segnato come non completato', 'info');
  };

  return (
    <>
      <TopBar title={`Giorno ${n} di ${total}`} back={`/percorsi/${path.id}`} />
      <Page>
        <p className="eyebrow px-1">{path.title}</p>
        <h1 className="title-display mt-1 px-1 text-[2.1rem] leading-tight">{d.title}</h1>
        <div className="mt-3 flex gap-1 px-1" aria-hidden="true">
          {path.days.map((_, i) => (
            <span key={i} className={`h-1 flex-1 rounded-full ${i + 1 === n ? 'bg-gold' : i + 1 < n ? 'bg-gold-soft/60' : 'bg-line'}`} />
          ))}
        </div>

        <Section title="La Parola">
          <VerseCard refId={d.ref} variant="hero" />
        </Section>

        <Section title="Spiegazione">
          <Labeled title="Che cosa significa">
            <p className="reading">{d.explanation}</p>
          </Labeled>
        </Section>

        <Section title="Riflessione">
          <div className="card flex gap-3 p-5">
            <Lightbulb className="mt-1 size-5 shrink-0 text-gold" />
            <p className="reading">{d.reflection}</p>
          </div>
        </Section>

        <Section title="Preghiera">
          <PrayerBlock id={`path-${path.id}-${n}`} title={d.title} paragraphs={[d.prayer]} />
        </Section>

        <Section title="Esercizio di oggi">
          <div className="card flex gap-3 bg-gold-bg/60 p-5">
            <Footprints className="mt-1 size-5 shrink-0 text-gold" />
            <p className="reading">{d.exercise}</p>
          </div>
          <Link to={`/profilo/diario/nuovo?ref=${encodeURIComponent(d.ref)}&titolo=${encodeURIComponent(`${path.title} · Giorno ${n}`)}`} className="mt-3 inline-block px-1 text-sm font-medium text-gold">
            Scrivi nel diario spirituale
          </Link>
        </Section>

        <button onClick={complete} className={`${done ? 'btn-gold' : 'btn-primary'} mt-8 w-full py-3.5 text-base`}>
          <Check className="size-5" />
          {done ? 'Completato (tocca per annullare)' : n === total ? 'Completa il percorso' : 'Segna come completato'}
        </button>

        <nav className="mt-4 flex items-center justify-between" aria-label="Giorni">
          {n > 1 ? (
            <Link to={`/percorsi/${path.id}/${n - 1}`} className="flex items-center gap-1 text-sm font-medium text-gold">
              <ChevronLeft className="size-4" /> Giorno {n - 1}
            </Link>
          ) : (
            <span />
          )}
          {n < total && (
            <Link to={`/percorsi/${path.id}/${n + 1}`} className="flex items-center gap-1 text-sm font-medium text-gold">
              Giorno {n + 1} <ChevronRight className="size-4" />
            </Link>
          )}
        </nav>
      </Page>
    </>
  );
}
