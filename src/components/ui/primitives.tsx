import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronRight, BookOpen, PenLine, HandHeart, Lightbulb } from 'lucide-react';

export function Section({ title, eyebrow, action, children, className = '', id }: { title?: string; eyebrow?: string; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`mt-8 scroll-mt-20 ${className}`}>
      {(title || eyebrow) && (
        <div className="mb-3 flex items-end justify-between gap-3 px-1">
          <div>
            {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
            {title && <h2 className="title-display text-[1.65rem] leading-tight">{title}</h2>}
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
    <Link to={to} className="flex shrink-0 items-center gap-0.5 text-sm font-medium text-gold">
      {label}
      <ChevronRight className="size-4" />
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
      <div className="mb-3 grid size-14 place-items-center rounded-full bg-gold-bg text-gold">{icon}</div>
      <h3 className="title-display text-xl">{title}</h3>
      <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function RowLink({ to, icon, title, subtitle, right }: { to: string; icon?: ReactNode; title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <Link to={to} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-card-2">
      {icon && <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-gold-bg text-gold">{icon}</div>}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink">{title}</p>
        {subtitle && <p className="truncate text-sm text-muted">{subtitle}</p>}
      </div>
      {right ?? <ChevronRight className="size-4 shrink-0 text-muted" />}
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
          <span className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-gold" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
