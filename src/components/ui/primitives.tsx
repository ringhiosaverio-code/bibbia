import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronRight, BookOpen, PenLine, HandHeart, Lightbulb } from 'lucide-react';

export function Section({ title, eyebrow, action, children, className = '', id }: { title?: string; eyebrow?: string; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`mt-9 scroll-mt-20 ${className}`}>
      {(title || eyebrow) && (
        <div className="mb-3.5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            {eyebrow && <p className="eyebrow mb-0.5">{eyebrow}</p>}
            {title && <h2 className="title-display text-[1.3rem] leading-tight text-balance">{title}</h2>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function SeeAll({ to, label = 'Vedi tutto' }: { to: string; label?: string }) {
  return (
    <Link to={to} className="-my-2 flex shrink-0 items-center gap-0.5 rounded-full py-2 pl-2 text-[0.88rem] font-semibold text-accent">
      {label}
      <ChevronRight className="size-4" strokeWidth={2.4} />
    </Link>
  );
}

export function Prose({ paragraphs, className = '' }: { paragraphs: string[]; className?: string }) {
  return (
    <div className={`reading ${className}`}>
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

/** Etichetta che distingue chiaramente il tipo di testo (regola di accuratezza dei contenuti). */
export function SourceBadge({ kind }: { kind: 'bibbia' | 'parafrasi' | 'interpretazione' | 'riflessione' | 'preghiera' }) {
  const cfg = {
    bibbia: { label: 'Testo biblico · Riveduta', cls: 'bg-gold-bg text-gold', Icon: BookOpen },
    interpretazione: { label: 'Interpretazione', cls: 'bg-card-2 text-muted', Icon: Lightbulb },
    riflessione: { label: 'Riflessione', cls: 'bg-card-2 text-muted', Icon: PenLine },
    preghiera: { label: 'Preghiera originale', cls: 'bg-card-2 text-sage', Icon: HandHeart },
    parafrasi: { label: 'Racconto in parafrasi', cls: 'bg-card-2 text-rose', Icon: PenLine },
  }[kind];
  return (
    <span className={`label-badge ${cfg.cls}`}>
      <cfg.Icon className="size-3" />
      {cfg.label}
    </span>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-4 grid size-16 place-items-center rounded-full bg-accent-bg text-accent">{icon}</div>
      <h3 className="title-display text-[1.15rem]">{title}</h3>
      <p className="mt-1.5 max-w-xs text-[0.93rem] leading-relaxed text-muted">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function RowLink({ to, icon, title, subtitle, right, tinta = 'tinta' }: { to: string; icon?: ReactNode; title: string; subtitle?: string; right?: ReactNode; tinta?: string }) {
  return (
    <Link to={to} className={`flex items-center gap-3.5 px-4 py-3 transition hover:bg-card-2 active:bg-card-2 ${tinta}`}>
      {icon && <span className="ico">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink">{title}</span>
        {subtitle && <span className="block truncate text-[0.85rem] text-muted">{subtitle}</span>}
      </span>
      {right ?? <ChevronRight className="size-5 shrink-0 text-muted" />}
    </Link>
  );
}

export function Divider() {
  return <div className="gold-rule my-6" />;
}

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="reading space-y-2">
      {items.map((t, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-[0.62em] size-1.5 shrink-0 rounded-full bg-gold-soft" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
