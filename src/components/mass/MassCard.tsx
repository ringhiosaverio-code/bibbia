import { Fragment } from 'react';
import { Link } from 'react-router';
import { Church } from 'lucide-react';
import { SceneImage } from '@/components/SceneImage';
import { gospelInfo, massDate, massNoun, whenLabel } from '@/lib/massInfo';
import { celebrationsOn, nextCelebration, readingsOf } from '@/lib/liturgy';
import type { Celebration } from '@/types/liturgy';

/** In Home: la Messa di oggi o la prossima, con il Vangelo e le letture. */
export function MassCard() {
  const now = new Date();
  const c = nextCelebration(now);
  const r = readingsOf(c.id, c.year);
  const gospel = gospelInfo(c.id, c.year);
  const when = whenLabel(c.date, now);
  return (
    <div className={`lit-${c.color} card overflow-hidden`}>
      <Link to="/messa" className="relative block h-44 overflow-hidden">
        <SceneImage scene={gospel.scene} className="absolute inset-0 h-full w-full" />
        <span className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--lit-band)_10%,transparent)_20%,color-mix(in_srgb,var(--lit-band)_88%,#000_12%))]" />
        <span className="su-foto absolute inset-x-0 bottom-0 block p-5 text-white">
          <span className="block text-[0.8rem] font-semibold">
            {massDate(c.date)}
            {when && ` · ${when.charAt(0).toLowerCase()}${when.slice(1)}`}
          </span>
          <span className="mt-0.5 block font-display text-[1.3rem] leading-tight font-bold tracking-[-0.02em] text-balance">{c.name}</span>
          {c.detail && <span className="mt-0.5 block text-[0.85rem] text-white/90">{c.detail}</span>}
        </span>
      </Link>
      <div className="p-5">
        <p className="font-semibold">{gospel.title}</p>
        <p className="mt-1 text-[0.87rem] leading-relaxed text-muted">
          {[r.first.label, r.psalm.label, r.second.label].map((l) => (
            <Fragment key={l}>
              <span className="whitespace-nowrap">{l} ·</span>{' '}
            </Fragment>
          ))}
          <span className="font-semibold whitespace-nowrap text-ink-soft">{r.gospel.label}</span>
        </p>
        <div className="mt-4 flex gap-2">
          <Link to={`/messa/${c.key}?passo=${firstStep(c)}`} className="btn-primary flex-1">
            <Church className="size-[1.15rem]" />
            Segui la {massNoun(c)}
          </Link>
          <Link to="/messa" className="btn-ghost">
            Letture
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Il primo passo della celebrazione guidata. */
const firstStep = (c: Celebration) => (c.id === 'venerdi' ? 'silenzio-iniziale' : c.id === 'veglia' ? 'luce' : 'segno');

/** Collegamento alla Messa di un giorno preciso (calendario, contenuti del giorno). */
export function MassDayLinks({ date }: { date: Date }) {
  const list = celebrationsOn(date);
  if (!list.length) return null;
  return (
    <div className="mt-4 space-y-2">
      {list.map((c) => (
        <Link key={c.key} to={`/messa/${c.key}`} className={`lit-${c.color} flex items-center gap-3 rounded-2xl bg-[var(--lit-bg)] p-3.5`}>
          <Church className="size-5 shrink-0 text-[var(--lit)]" />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-ink">
              {c.id === 'venerdi' ? 'Celebrazione della Passione' : 'Santa Messa'} · {c.name}
            </span>
            <span className="block text-sm text-muted">
              {gospelInfo(c.id, c.year).title} ({readingsOf(c.id, c.year).gospel.label})
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
