import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { NotFoundBlock } from '@/components/blocks';
import { TopBar, Page } from '@/components/layout/TopBar';
import { gospelInfo, massDate, TIME_NAME } from '@/lib/massInfo';
import { liturgicalYear, liturgicalYearCelebrations, nextCelebration, readingsOf, YEAR_GOSPEL } from '@/lib/liturgy';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';
import type { Celebration, LiturgicalTime } from '@/types/liturgy';

/** Primo e ultimo anno sfogliabili (il calcolo vale per qualunque anno, questi sono verificati nei test). */
const FIRST = 2020;
const LAST = 2080;

/** Tutte le domeniche e le feste di un anno liturgico, divise per tempo. */
export function MassYearPage() {
  const { year } = useParams();
  const current = liturgicalYear(new Date());
  const y = year ? Number(year) : current;
  const valid = Number.isInteger(y) && y >= FIRST && y <= LAST;
  useTitle('Domeniche e feste');
  const mass = useUser((s) => s.mass);
  const groups = useMemo(() => {
    const out: { time: LiturgicalTime; items: Celebration[] }[] = [];
    if (!valid) return out;
    for (const c of liturgicalYearCelebrations(y)) {
      const last = out[out.length - 1];
      if (last?.time === c.time) last.items.push(c);
      else out.push({ time: c.time, items: [c] });
    }
    return out;
  }, [y, valid]);
  const next = nextCelebration();
  const here = y === current;
  useEffect(() => {
    if (here) document.getElementById('prossima')?.scrollIntoView({ block: 'center' });
  }, [here]);

  if (!valid)
    return (
      <>
        <TopBar title="Domeniche e feste" back="/messa" />
        <Page>
          <NotFoundBlock what="Anno" />
        </Page>
      </>
    );
  const letter = groups[0].items[0].year;
  return (
    <>
      <TopBar title="Domeniche e feste" back="/messa" />
      <Page>
        <div className="flex items-center justify-between gap-2">
          {y > FIRST ? (
            <Link to={`/messa/anno/${y - 1}`} className="rounded-full p-2 text-muted hover:bg-card-2" aria-label="Anno liturgico precedente">
              <ChevronLeft className="size-5" />
            </Link>
          ) : (
            <span className="size-9" />
          )}
          <div className="text-center">
            <h1 className="title-display text-[1.35rem]">
              Anno liturgico {y - 1}-{y}
            </h1>
            <p className="text-[0.9rem] text-muted">
              Anno {letter} · Vangelo di {YEAR_GOSPEL[letter]}
            </p>
          </div>
          {y < LAST ? (
            <Link to={`/messa/anno/${y + 1}`} className="rounded-full p-2 text-muted hover:bg-card-2" aria-label="Anno liturgico successivo">
              <ChevronRight className="size-5" />
            </Link>
          ) : (
            <span className="size-9" />
          )}
        </div>
        {!here && (
          <div className="mt-2 text-center">
            <Link to="/messa/anno" className="text-sm font-medium text-accent">
              Torna a quest'anno
            </Link>
          </div>
        )}
        {groups.map((g, i) => (
          <section key={i} className="mt-8">
            <h2 className="title-display mb-3 text-[1.2rem]">{TIME_NAME[g.time]}</h2>
            <ul className="card divide-y divide-line overflow-hidden">
              {g.items.map((c) => {
                const info = gospelInfo(c.id, c.year);
                const isNext = c.key === next.key;
                return (
                  <li key={c.key} id={isNext ? 'prossima' : undefined} className={`lit-${c.color}`}>
                    <Link to={`/messa/${c.key}`} className={`flex items-center gap-3 py-3 pr-3 pl-0 transition hover:bg-card-2 ${isNext ? 'bg-[var(--lit-bg)]' : ''}`}>
                      <span className="h-12 w-1.5 shrink-0 rounded-r-full bg-[var(--lit-band)]" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs text-muted">
                          {massDate(c.date)}
                          {isNext && <strong className="font-semibold text-[var(--lit)]"> · la prossima</strong>}
                        </span>
                        <span className="block leading-snug font-semibold text-ink">
                          {c.name}
                          {c.detail && <span className="font-normal text-muted"> · {c.detail}</span>}
                        </span>
                        <span className="block text-sm leading-snug text-muted">
                          {info.title} ({readingsOf(c.id, c.year).gospel.label})
                        </span>
                      </span>
                      {mass[c.key]?.done ? <Check className="size-4 shrink-0 text-sage" aria-label="già pregata" /> : <ChevronRight className="size-4 shrink-0 text-muted" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <p className="mt-4 text-xs leading-relaxed text-muted">Calendario calcolato secondo l'uso della Chiesa in Italia: domeniche, feste di precetto, Ceneri, Triduo pasquale e commemorazione dei defunti. Le feste del patrono e della propria diocesi possono cambiare qualche domenica.</p>
      </Page>
    </>
  );
}
