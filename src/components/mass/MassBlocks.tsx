import { Link } from 'react-router';
import { BookOpen } from 'lucide-react';
import { SilenceTimer } from './SilenceTimer';
import { formatRef, readerHref } from '@/lib/bible/reference';
import { passageLines, passageParagraphs, psalmStrophes, type PassageLine, type Verses } from '@/lib/massListen';
import { useUser } from '@/store/userStore';
import type { MassBlock, MassReading, MassSource, MassStep } from '@/types/liturgy';

const SOURCE: Record<MassSource, string> = {
  bibbia: 'Testo biblico · Riveduta',
  traduzione: "Traduzione dell'app dal greco",
  tradizione: 'Preghiera della tradizione',
  originale: "Testo originale dell'app",
};

const Source = ({ kind, children }: { kind: MassSource; children?: React.ReactNode }) => (
  <p className="mt-2.5 text-xs leading-relaxed text-muted">
    <span className="font-medium text-[var(--lit)]">{SOURCE[kind]}</span>
    {children}
  </p>
);

const AllLabel = ({ text = 'Tutti' }: { text?: string }) => <span className="mb-0.5 block font-sans text-[0.62rem] font-semibold tracking-[0.14em] text-[var(--lit)] uppercase">{text}</span>;

/** Versetti di un paragrafo, con i numeri piccoli. */
function Lines({ lines, dropCap = false }: { lines: PassageLine[]; dropCap?: boolean }) {
  return lines.map((l, i) => {
    const cap = dropCap && i === 0 ? /^[«"“‘']?[A-Za-zÀ-ÿ]/.exec(l.text)?.[0] : undefined;
    return (
      <span key={`${l.n}-${i}`}>
        {cap ? <span className="drop-cap">{cap}</span> : <sup className="mr-1 font-sans text-[0.62em] font-semibold text-[var(--lit)]">{l.n}</sup>}
        {cap ? l.text.slice(cap.length) : l.text}{' '}
      </span>
    );
  });
}

function ReadingBlock({ intro, reading, verses, on }: { intro: string; reading: MassReading; verses: Verses; on: (id: string) => string }) {
  const paragraphs = passageParagraphs(passageLines(reading, verses));
  return (
    <div>
      <div className={`mb-4 text-center ${on('intro')}`}>
        <p className="font-display text-[1.05rem] leading-snug font-semibold text-ink italic">{intro}</p>
        <p className="mt-0.5 text-sm font-medium text-[var(--lit)]">{reading.label}</p>
      </div>
      <div className="space-y-3">
        {paragraphs.map((p, k) => (
          <p key={k} className={`scripture ${on(String(k))}`}>
            {p[0]?.gap && <span className="mr-2 text-muted">[…]</span>}
            <Lines lines={p} dropCap={k === 0} />
          </p>
        ))}
      </div>
      {reading.deutero ? (
        <Source kind="traduzione">: la Riveduta non contiene questo libro, che fa parte della Bibbia cattolica. In chiesa ascolterai la versione della CEI.</Source>
      ) : (
        <Source kind="bibbia">
          {' · '}
          {reading.refs.map((r, i) => (
            <span key={r}>
              {i > 0 && ', '}
              <Link to={readerHref(r)} className="underline decoration-line underline-offset-2 hover:text-ink">
                {formatRef(r)}
              </Link>
            </span>
          ))}
        </Source>
      )}
    </div>
  );
}

function PsalmBlock({ psalm, verses, on }: { psalm: Extract<MassBlock, { kind: 'salmo' }>['psalm']; verses: Verses; on: (id: string) => string }) {
  const strophes = psalmStrophes(psalm, verses);
  return (
    <div>
      <p className="mb-3 text-center text-sm font-medium text-[var(--lit)]">{psalm.label}</p>
      <div className={`rounded-2xl bg-[var(--lit-bg)] p-4 ${on('r') || on('r0')}`}>
        <AllLabel text="Ritornello · tutti" />
        <p className="scripture font-medium italic">{psalm.refrain}</p>
      </div>
      {strophes.map((st, k) => (
        <div key={k} className="mt-4">
          <div className={`scripture ${on(String(k))}`}>
            {st.map((l) => (
              <p key={l.n}>
                <Lines lines={[l]} />
              </p>
            ))}
          </div>
          <p className={`mt-1.5 border-l-2 border-[var(--lit)] pl-3 font-serif text-[0.92rem] text-[var(--lit)] italic ${on(`r${k + 1}`)}`}>{psalm.refrain}</p>
        </div>
      ))}
      {psalm.deutero ? (
        <Source kind="traduzione">: questo cantico non è nella Riveduta.</Source>
      ) : (
        <Source kind="bibbia">
          {' · '}
          <Link to={readerHref(psalm.refs[0])} className="underline decoration-line underline-offset-2 hover:text-ink">
            {formatRef(psalm.refs[0])}
          </Link>
          {psalm.refrainRef && <> · ritornello da {formatRef(psalm.refrainRef)}</>}
        </Source>
      )}
    </div>
  );
}

function Intentions({ block, massKey, on }: { block: Extract<MassBlock, { kind: 'intenzioni' }>; massKey: string; on: (id: string) => string }) {
  const mine = useUser((s) => s.mass[massKey]?.intention ?? '');
  const setMassNote = useUser((s) => s.setMassNote);
  return (
    <div>
      <p className={`reading ${on('intro')}`}>
        Preghiamo insieme e diciamo: <strong className="font-semibold text-ink">{block.response}</strong>
      </p>
      <ol className="mt-3 space-y-3">
        {block.items.map((t, k) => (
          <li key={k}>
            <p className={`reading ${on(String(k))}`}>{t}</p>
            <p className={`mt-1 border-l-2 border-[var(--lit)] pl-3 font-serif text-[0.95rem] font-medium text-[var(--lit)] ${on(`r${k}`)}`}>{block.response}</p>
          </li>
        ))}
      </ol>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm font-medium text-ink">Aggiungi la tua intenzione</span>
        <textarea value={mine} onChange={(e) => setMassNote(massKey, { intention: e.target.value })} rows={2} className="input resize-y" placeholder="Per chi o per che cosa vuoi pregare oggi?" />
        <span className="mt-1 block text-xs text-muted">Resta solo su questo dispositivo.</span>
      </label>
      <Source kind="originale" />
    </div>
  );
}

export function MassBlockView({ block, index, step, verses, massKey, active }: { block: MassBlock; index: number; step: MassStep; verses: Verses; massKey: string; active: string | null }) {
  const on = (id: string) => (active === `${index}:${id}` ? 'tts-active' : '');
  switch (block.kind) {
    case 'dialogo':
      return (
        <div className="space-y-2.5">
          {block.lines.map((l, k) =>
            l.who === 'tutti' ? (
              <p key={k} className={`reading border-l-2 border-[var(--lit)] pl-3 font-semibold text-ink ${on(String(k))}`}>
                <AllLabel />
                {l.text}
              </p>
            ) : (
              <p key={k} className={`reading ${on(String(k))}`}>
                {l.text}
              </p>
            ),
          )}
        </div>
      );
    case 'testo':
      return (
        <div>
          {block.who === 'tutti' && <AllLabel text="Tutti insieme" />}
          <div className="space-y-3">
            {block.paragraphs.map((p, k) => (
              <p key={k} className={`reading ${block.who === 'tutti' ? 'text-ink' : ''} ${on(String(k))}`}>
                {p}
              </p>
            ))}
          </div>
          {step.id !== 'riflessione' && step.id !== 'impegno' && <Source kind={block.source}>{block.note && `. ${block.note}`}</Source>}
          {step.id === 'riflessione' && <Source kind="originale">: una riflessione per pregare, non un'omelia della Chiesa.</Source>}
        </div>
      );
    case 'latino':
      return (
        <details className="rounded-2xl border border-line px-4 py-2.5">
          <summary className="cursor-pointer text-sm font-medium text-[var(--lit)]">{block.title}</summary>
          <p className="reading mt-2 italic" lang="la">
            {block.text}
          </p>
        </details>
      );
    case 'nota':
      return <p className={`font-serif text-[0.93rem] leading-relaxed text-rose italic ${on('0')}`}>{block.text}</p>;
    case 'lettura':
      return (
        <div>
          <ReadingBlock intro={block.intro} reading={block.reading} verses={verses} on={on} />
          {block.close.length > 0 && (
            <div className="mt-4 space-y-2">
              {block.close.map((l, k) =>
                l.who === 'tutti' ? (
                  <p key={k} className={`reading border-l-2 border-[var(--lit)] pl-3 font-semibold text-ink ${on(`fine${k}`)}`}>
                    <AllLabel />
                    {l.text}
                  </p>
                ) : (
                  <p key={k} className={`reading font-medium ${on(`fine${k}`)}`}>
                    {l.text}
                  </p>
                ),
              )}
            </div>
          )}
        </div>
      );
    case 'salmo':
      return <PsalmBlock psalm={block.psalm} verses={verses} on={on} />;
    case 'versetto': {
      // versetto tagliato a metà frase: lo si vede dai puntini
      const words = block.refs.flatMap((r) => (verses[r] ?? []).map(([, t]) => t.trim())).join(' ');
      const starts = /^[a-zà-ÿ]/.test(words) ? '…' : '';
      const ends = /[.!?]["»”’')]*$/.test(words) ? '' : '…';
      return (
        <figure className={`rounded-2xl bg-[var(--lit-bg)] p-4 ${on('0')}`}>
          {block.label && <AllLabel text={block.label} />}
          <blockquote className="scripture italic">
            {starts}
            {ends ? words.replace(/[,;:]$/, '') : words}
            {ends}
          </blockquote>
          <figcaption className="mt-1.5 text-xs">
            {block.refs.map((r, i) => (
              <Link key={r} to={readerHref(r)} className="inline-flex items-center gap-1 font-medium text-[var(--lit)] hover:underline">
                {i > 0 && ', '}
                {i === 0 && <BookOpen className="size-3" />}
                {formatRef(r)}
              </Link>
            ))}
          </figcaption>
        </figure>
      );
    }
    case 'silenzio':
      return <SilenceTimer text={block.text} seconds={block.seconds} active={active === `${index}:0`} />;
    case 'intenzioni':
      return <Intentions block={block} massKey={massKey} on={on} />;
  }
}

export function MassStepBlocks({ step, verses, massKey, active }: { step: MassStep; verses: Verses; massKey: string; active: string | null }) {
  return (
    <div className="space-y-5">
      {step.blocks.map((b, i) => (
        <MassBlockView key={i} block={b} index={i} step={step} verses={verses} massKey={massKey} active={active} />
      ))}
    </div>
  );
}
