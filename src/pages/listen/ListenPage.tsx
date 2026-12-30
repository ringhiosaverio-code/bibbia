import { Suspense, use, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Check, ChevronDown, Download, FileText, Pause, Play, Repeat, RotateCcw, Shuffle, SkipBack, SkipForward, Trash2 } from 'lucide-react';
import { Page, PageTitle, TopBar } from '@/components/layout/TopBar';
import { ContentIcon } from '@/components/ContentIcon';
import { toast } from '@/components/ui/toast';
import { Section } from '@/components/ui/primitives';
import { RATES, useAudiobook } from '@/lib/audiobook';
import { loadLibrary, type Collection, type Section as SectionId } from '@/lib/library';
import { canDownload, download, downloaded, isDownloaded, removeDownloads } from '@/lib/offlineAudio';
import { clock } from '@/lib/cartoons';

const SECTIONS: { id: SectionId; title: string }[] = [
  { id: 'tutto', title: 'Senza scegliere' },
  { id: 'preghiere', title: 'Preghiere' },
  { id: 'racconti', title: 'Racconti' },
  { id: 'bibbia', title: 'Dalla Bibbia' },
];

export function ListenPage() {
  return (
    <>
      <TopBar title="Ascolta" />
      <Page>
        <PageTitle title="Ascolta" text="Come un audiolibro: un brano dopo l’altro, in ordine o a caso, anche a schermo spento. Puoi scaricare le raccolte e ascoltarle senza rete." />
        <NowPlaying />
        <Resume />
        <Mode />
        <Suspense fallback={<p className="mt-8 text-center text-muted">Preparo le raccolte…</p>}>
          <Library />
        </Suspense>
      </Page>
    </>
  );
}

function NowPlaying() {
  const { queue, order, pos, status, time, duration, shuffle, repeat, rate, resume, pause, next, prev, seek, setShuffle, setRepeat, setRate } = useAudiobook();
  if (!queue || status === 'idle') return null;
  const t = queue.tracks[order[pos]];
  const toggle = (on: boolean) => `grid size-11 place-items-center rounded-full ${on ? 'bg-gold-soft text-night' : 'text-white/80 hover:bg-white/10'}`;
  return (
    <section aria-label="Ora in ascolto" className="mb-5 animate-fade-up rounded-[var(--radius-card)] bg-night p-5 text-white shadow-lift">
      <p className="text-[0.78rem] font-semibold text-gold-soft">
        {[t.kicker === queue.title ? '' : t.kicker, `${pos + 1} di ${queue.tracks.length}`, queue.title].filter(Boolean).join(' · ')}
      </p>
      <h2 className="mt-1 font-display text-xl font-bold leading-snug">{t.title}</h2>
      <input type="range" min={0} max={Math.max(1, Math.floor(duration))} value={Math.floor(time)} onChange={(e) => seek(Number(e.target.value))} aria-label="Posizione nel brano" className="mt-4 w-full accent-[var(--color-gold-soft)]" />
      <div className="flex justify-between text-[0.72rem] tabular-nums text-white/60">
        <span>{clock(time)}</span>
        <span>{clock(duration)}</span>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <button onClick={() => setShuffle(!shuffle)} className={toggle(shuffle)} aria-pressed={shuffle} aria-label="Casuale">
          <Shuffle className="size-5" />
        </button>
        <button onClick={prev} className="rounded-full p-3 hover:bg-white/10" aria-label="Brano precedente">
          <SkipBack className="size-6" />
        </button>
        <button onClick={status === 'playing' ? pause : resume} className="grid size-16 place-items-center rounded-full bg-gold-soft text-night active:scale-95" aria-label={status === 'playing' ? 'Pausa' : 'Riprendi'}>
          {status === 'playing' ? <Pause className="size-7" /> : <Play className="ml-0.5 size-7" />}
        </button>
        <button onClick={next} className="rounded-full p-3 hover:bg-white/10" aria-label="Brano successivo">
          <SkipForward className="size-6" />
        </button>
        <button onClick={() => setRepeat(!repeat)} className={toggle(repeat)} aria-pressed={repeat} aria-label="Ripeti la raccolta">
          <Repeat className="size-5" />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5" role="group" aria-label="Velocità">
          {RATES.map((r) => (
            <button key={r} onClick={() => setRate(r)} aria-pressed={rate === r} className={`rounded-full px-2.5 py-1 text-[0.75rem] font-semibold tabular-nums ${rate === r ? 'bg-white text-night' : 'bg-white/10 text-white/80'}`}>
              {String(r).replace('.', ',')}×
            </button>
          ))}
        </div>
        <Link to={t.href} className="inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-gold-soft">
          <FileText className="size-4" /> Leggi il testo
        </Link>
      </div>
    </section>
  );
}

function Resume() {
  const { status, saved, resumeSaved } = useAudiobook();
  if (status !== 'idle' || !saved) return null;
  const t = saved.queue.tracks[saved.order[saved.pos]];
  return (
    <button onClick={resumeSaved} className="card-tap mb-4 flex w-full items-center gap-3 p-4 text-left">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-brand-ink">
        <RotateCcw className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="eyebrow">Riprendi da dove eri · {saved.queue.title}</span>
        <span className="block truncate font-semibold">{t.title}</span>
      </span>
    </button>
  );
}

function Mode() {
  const { shuffle, setShuffle } = useAudiobook();
  return (
    <div className="flex gap-2" role="group" aria-label="Ordine di ascolto">
      <button onClick={() => setShuffle(false)} aria-pressed={!shuffle} className={`chip flex-1 justify-center ${shuffle ? '' : 'chip-active'}`}>
        In ordine
      </button>
      <button onClick={() => setShuffle(true)} aria-pressed={shuffle} className={`chip flex-1 justify-center ${shuffle ? 'chip-active' : ''}`}>
        <Shuffle className="size-4" /> Casuale
      </button>
    </div>
  );
}

function Library() {
  const collections = use(loadLibrary());
  const [params] = useSearchParams();
  const wanted = params.get('raccolta');
  const [open, setOpen] = useState<string | null>(null);
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const refresh = () => void downloaded().then(setKeys);
  useEffect(refresh, []);
  // dalle altre pagine si arriva a una sezione («Ascolta le preghiere»)
  useEffect(() => {
    if (wanted) document.getElementById(`ascolto-${wanted}`)?.scrollIntoView();
  }, [wanted]);
  return (
    <>
      {SECTIONS.map((s) => (
        <Section key={s.id} id={`ascolto-${s.id}`} title={s.title}>
          <ul className="space-y-2.5">
            {collections
              .filter((c) => c.section === s.id)
              .map((c) => (
                <Row key={c.id} c={c} open={open === c.id} onOpen={() => setOpen(open === c.id ? null : c.id)} keys={keys} refresh={refresh} />
              ))}
          </ul>
        </Section>
      ))}
    </>
  );
}

const length = (seconds: number) => {
  const min = Math.max(1, Math.round(seconds / 60));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`;
};

function Row({ c, open, onOpen, keys, refresh }: { c: Collection; open: boolean; onOpen: () => void; keys: Set<string>; refresh: () => void }) {
  const { play, queue, order, pos, status } = useAudiobook();
  const [busy, setBusy] = useState<number | null>(null);
  const seconds = c.tracks.reduce((n, t) => n + t.duration, 0);
  const have = c.tracks.filter((t) => isDownloaded(keys, t.src)).length;
  const all = have === c.tracks.length;
  const srcs = c.tracks.map((t) => t.src);
  const nowSrc = status !== 'idle' && queue ? queue.tracks[order[pos]].src : null;

  const save = async () => {
    if (!navigator.onLine) return toast('Serve la rete per scaricare', 'info');
    setBusy(have);
    const failed = await download(srcs, setBusy);
    setBusy(null);
    refresh();
    toast(failed ? `${failed} brani non scaricati: riprova più tardi` : `«${c.title}» si ascolta anche senza rete`, failed ? 'info' : 'ok');
  };
  const remove = async () => {
    if (!window.confirm(`Togliere «${c.title}» dai brani scaricati?`)) return;
    await removeDownloads(srcs);
    refresh();
  };

  return (
    <li className="card overflow-hidden">
      <div className="flex items-center gap-3 p-3">
        <button onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={open}>
          <span className="ico">
            <ContentIcon name={c.icon} />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1 font-semibold">
              <span className="truncate">{c.title}</span>
              <ChevronDown className={`size-4 shrink-0 text-muted transition ${open ? 'rotate-180' : ''}`} />
            </span>
            <span className="block text-[0.78rem] text-muted">
              {c.tracks.length} brani · {length(seconds)}
              {all ? ' · sul telefono' : ''}
            </span>
          </span>
        </button>
        {canDownload() &&
          (busy !== null ? (
            <span className="w-14 text-center text-[0.72rem] font-semibold tabular-nums text-accent" role="status">
              {busy}/{c.tracks.length}
            </span>
          ) : all ? (
            <button onClick={remove} className="rounded-full p-2 text-accent hover:bg-card-2" aria-label={`Scaricata: togli ${c.title}`}>
              <Check className="size-5" />
            </button>
          ) : (
            <button onClick={save} className="rounded-full p-2 text-muted hover:bg-card-2" aria-label={`Scarica ${c.title} per ascoltarla senza rete (circa ${Math.max(1, Math.round(seconds / 250))} MB)`}>
              <Download className="size-5" />
            </button>
          ))}
        <button onClick={() => play(c)} className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-brand-ink active:scale-95" aria-label={`Ascolta ${c.title}`}>
          <Play className="ml-0.5 size-5" />
        </button>
      </div>
      {open && (
        <div className="border-t border-line px-3 pb-3">
          {have > 0 && !all && (
            <button onClick={remove} className="mt-2 inline-flex items-center gap-1.5 text-[0.78rem] font-semibold text-muted">
              <Trash2 className="size-3.5" /> {have} brani sul telefono: togli
            </button>
          )}
          <ol className="mt-1 max-h-96 overflow-y-auto">
            {c.tracks.map((t, i) => (
              <li key={t.id}>
                <button onClick={() => play(c, i)} className={`flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left text-[0.9rem] hover:bg-card-2 ${nowSrc === t.src ? 'font-semibold text-accent' : ''}`}>
                  <span className="w-8 shrink-0 text-right text-[0.75rem] tabular-nums text-muted">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate">{t.title}</span>
                  {isDownloaded(keys, t.src) && <Check className="size-3.5 shrink-0 text-muted" aria-label="scaricato" />}
                  <span className="shrink-0 text-[0.72rem] tabular-nums text-muted">{clock(t.duration)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </li>
  );
}
