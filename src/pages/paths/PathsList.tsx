import { Link } from 'react-router';
import { CheckCircle2 } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { SceneImage } from '@/components/SceneImage';
import { PATHS } from '@/content';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';

export function PathsList() {
  useTitle('Percorsi');
  const progress = useUser((s) => s.paths);
  return (
    <>
      <TopBar title="Percorsi spirituali" back="/preghiere" />
      <Page>
        <PageTitle title="Percorsi spirituali" text="Un giorno alla volta: un versetto spiegato, una riflessione, una preghiera e un piccolo esercizio. I progressi restano su questo dispositivo." />
        <div className="tinta-percorsi grid gap-4">
          {PATHS.map((p) => {
            const done = progress[p.id]?.completed.length ?? 0;
            const pct = (done / p.days.length) * 100;
            const complete = done === p.days.length;
            return (
              <Link key={p.id} to={`/percorsi/${p.id}`} className="card-tap group overflow-hidden">
                <div className="relative">
                  <SceneImage scene={p.scene} className="h-36 w-full" />
                  <span className="absolute top-3 left-3 rounded-full bg-night/65 px-3 py-1.5 text-[0.78rem] leading-none font-semibold text-white backdrop-blur-sm">{p.days.length} giorni</span>
                  {complete && (
                    <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[0.78rem] leading-none font-semibold text-night">
                      <CheckCircle2 className="size-3.5" /> Completato
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h2 className="title-display text-[1.25rem] leading-tight">{p.title}</h2>
                  <p className="mt-1 text-[0.93rem] leading-relaxed text-muted">{p.subtitle}</p>
                  {done > 0 && (
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-card-2">
                        <div className="h-full rounded-full bg-tinta transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[0.82rem] font-semibold text-tinta">
                        {done}/{p.days.length}
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </Page>
    </>
  );
}
