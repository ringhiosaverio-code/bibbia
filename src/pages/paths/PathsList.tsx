import { Link } from 'react-router';
import { CheckCircle2 } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { SceneArt } from '@/components/SceneArt';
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
        <p className="reading px-1">
          Cammini guidati, un giorno alla volta: ogni giorno un versetto, una spiegazione, una riflessione, una preghiera e un piccolo esercizio. I progressi si salvano automaticamente su questo dispositivo.
        </p>
        <div className="mt-5 grid gap-4">
          {PATHS.map((p) => {
            const done = progress[p.id]?.completed.length ?? 0;
            const pct = (done / p.days.length) * 100;
            const complete = done === p.days.length;
            return (
              <Link key={p.id} to={`/percorsi/${p.id}`} className="card group overflow-hidden transition hover:border-gold-soft">
                <div className="relative">
                  <SceneArt scene={p.scene} className="h-28 w-full" />
                  <span className="absolute top-3 left-3 rounded-full bg-night/70 px-2.5 py-1 text-xs font-semibold text-[#f3ebdd] backdrop-blur">{p.days.length} giorni</span>
                  {complete && (
                    <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-night">
                      <CheckCircle2 className="size-3.5" /> Completato
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h2 className="title-display text-2xl leading-tight">{p.title}</h2>
                  <p className="text-sm text-muted">{p.subtitle}</p>
                  {done > 0 && (
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-card-2">
                        <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-gold">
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
