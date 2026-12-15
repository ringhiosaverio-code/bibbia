import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { ContentIcon } from '@/components/ContentIcon';
import { SceneArt } from '@/components/SceneArt';
import { Section } from '@/components/ui/primitives';
import { PSALMS, PSALM_GROUPS } from '@/content';
import { useTitle } from '@/lib/hooks';

export function PsalmsList() {
  useTitle('Salmi');
  return (
    <>
      <TopBar title="Salmi" back="/bibbia" />
      <Page>
        <p className="reading px-1">
          I Salmi sono le preghiere della Bibbia: canti di gioia, grida di dolore, parole di fiducia. Qui li trovi raccolti per tema, con il testo integrale, una spiegazione semplice e una preghiera.
        </p>
        <p className="mt-3 px-1 text-sm text-muted">
          Non sono formule magiche: sono parole con cui affidarsi a Dio, in ogni situazione.
        </p>

        <Link to="/salmi/91/approfondimento" className="card relative mt-5 block overflow-hidden bg-night text-[#f3ebdd]">
          <SceneArt scene="night" className="absolute inset-0 h-full w-full opacity-60" />
          <div className="relative p-5">
            <p className="eyebrow text-gold-soft">Approfondimento</p>
            <h2 className="font-display text-[1.8rem] leading-tight font-semibold">Salmo 91: la protezione di Dio</h2>
            <p className="mt-1 text-sm text-[#d8cfbf]">Che cosa promette davvero, e che cosa no. Una lettura onesta e piena di speranza.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-gold-soft">
              Leggi <ChevronRight className="size-4" />
            </span>
          </div>
        </Link>

        <nav className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4" aria-label="Temi">
          {PSALM_GROUPS.map((g) => (
            <a key={g.id} href={`#${g.id}`} onClick={(e) => (e.preventDefault(), document.getElementById(g.id)?.scrollIntoView({ behavior: 'smooth' }))} className="chip shrink-0">
              <ContentIcon name={g.icon} className="size-3.5" />
              {g.title}
            </a>
          ))}
        </nav>

        {PSALM_GROUPS.map((g) => (
          <Section key={g.id} eyebrow="Tema" title={g.title} className="scroll-mt-20">
            <span id={g.id} className="block -translate-y-20" />
            <p className="mb-3 px-1 text-sm text-muted">{g.description}</p>
            <div className="card divide-y divide-line overflow-hidden">
              {PSALMS.filter((p) => p.group === g.id).map((p) => (
                <Link key={p.number} to={`/salmi/${p.number}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-card-2">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gold-bg font-display text-xl font-semibold text-gold">{p.number}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{p.title}</p>
                    <p className="line-clamp-1 text-sm text-muted">{p.summary}</p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted" />
                </Link>
              ))}
            </div>
          </Section>
        ))}

        <p className="mt-8 px-1 text-sm text-muted">
          Vuoi leggere tutti i 150 Salmi?{' '}
          <Link to="/bibbia/PSA" className="font-medium text-gold">
            Apri il libro dei Salmi
          </Link>
        </p>
      </Page>
    </>
  );
}
