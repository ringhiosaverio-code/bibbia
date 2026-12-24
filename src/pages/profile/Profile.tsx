import { Bookmark, CalendarDays, Compass, Download, History, Info, NotebookPen, PenLine, Settings, Share, SquarePlus, UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { TopBar, Page } from '@/components/layout/TopBar';
import { WeekStrip } from '@/components/home/WeekStrip';
import { RowLink, Section } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { useTitle } from '@/lib/hooks';
import { activeDays, currentStreak } from '@/lib/stats';
import { isIos, isStandalone, promptInstall, useInstall } from '@/lib/install';
import { useUser } from '@/store/userStore';

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-2xl bg-card-2 px-2 py-3.5 text-center">
      <p className="title-display text-[1.7rem] leading-none tabular-nums">{value}</p>
      <p className="mt-1.5 text-[0.76rem] leading-tight font-medium text-muted">{label}</p>
    </div>
  );
}

function InstallCard() {
  const promptEvent = useInstall((s) => s.promptEvent);
  const installed = useInstall((s) => s.installed);
  if (isStandalone() || installed) return null;
  if (promptEvent)
    return (
      <button
        onClick={async () => {
          const ok = await promptInstall();
          toast(ok ? 'App installata' : 'Installazione annullata', ok ? 'ok' : 'info');
        }}
        className="card-tap flex w-full items-center gap-3 p-4 text-left"
      >
        <span className="ico tinta">
          <Download className="size-5" />
        </span>
        <span>
          <span className="block font-semibold">Installa La Parola</span>
          <span className="block text-[0.87rem] text-muted">Aprila dalla schermata Home, anche offline.</span>
        </span>
      </button>
    );
  if (isIos())
    return (
      <div className="card p-4">
        <p className="font-medium">Installa La Parola su iPhone</p>
        <ol className="mt-2 space-y-1.5 text-sm text-ink-soft">
          <li className="flex items-center gap-2">
            1. In Safari tocca <Share className="inline size-4 text-accent" /> <strong>Condividi</strong>
          </li>
          <li className="flex items-center gap-2">
            2. Scegli <SquarePlus className="inline size-4 text-accent" /> <strong>Aggiungi alla schermata Home</strong>
          </li>
          <li>3. Conferma con «Aggiungi»: l'app si aprirà a tutto schermo.</li>
        </ol>
      </div>
    );
  return null;
}

export function ProfilePage() {
  useTitle('Profilo');
  const { favorites, journal, notes, highlights, activity, paths, settings } = useUser();
  const name = settings.name.trim();
  const pathDays = Object.values(paths).reduce((a, p) => a + p.completed.length, 0);
  return (
    <>
      <TopBar title="Profilo" back={false} />
      <Page>
        <div className="card p-4">
          <div className="flex items-center gap-4">
            <div className="grid size-16 shrink-0 place-items-center rounded-full bg-brand font-display text-[1.6rem] font-bold text-brand-ink">{name ? name[0].toUpperCase() : <UserRound className="size-7" />}</div>
            <div className="min-w-0">
              <h2 className="title-display truncate text-[1.45rem]">{name || 'Il tuo spazio'}</h2>
              <Link to="/profilo/impostazioni" className="-my-1 inline-flex min-h-9 items-center text-[0.93rem] font-semibold text-accent">
                {name ? 'Modifica profilo' : 'Aggiungi il tuo nome'}
              </Link>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Stat value={currentStreak(activity)} label="giorni di fila" />
            <Stat value={activeDays(activity)} label="giorni con Dio" />
            <Stat value={pathDays} label="tappe di percorso" />
          </div>
          <div className="mt-4">
            <WeekStrip onPhoto={false} />
          </div>
        </div>

        <div className="mt-5">
          <InstallCard />
        </div>

        <Section title="Il mio cammino">
          <div className="card divide-y divide-line overflow-hidden">
            <RowLink to="/profilo/preferiti" tinta="tinta-cartoni" icon={<Bookmark className="size-5" />} title="Preferiti" subtitle={`${favorites.length} salvati`} />
            <RowLink to="/profilo/diario" tinta="tinta-preghiere" icon={<PenLine className="size-5" />} title="Diario spirituale" subtitle={`${journal.length} ${journal.length === 1 ? 'pagina' : 'pagine'}`} />
            <RowLink
              to="/profilo/note"
              tinta="tinta-storie"
              icon={<NotebookPen className="size-5" />}
              title="Note ed evidenziazioni"
              subtitle={`${Object.keys(notes).length} note · ${Object.keys(highlights).length} evidenziati`}
            />
            <RowLink to="/profilo/calendario" tinta="tinta-bibbia" icon={<CalendarDays className="size-5" />} title="Calendario spirituale" subtitle="Attività, tempi liturgici e feste" />
            <RowLink to="/profilo/cronologia" tinta="tinta-cammino" icon={<History className="size-5" />} title="Cronologia di lettura" />
            <RowLink to="/percorsi" tinta="tinta-percorsi" icon={<Compass className="size-5" />} title="Percorsi spirituali" />
          </div>
        </Section>

        <Section title="App">
          <div className="card divide-y divide-line overflow-hidden">
            <RowLink to="/profilo/impostazioni" tinta="tinta-cammino" icon={<Settings className="size-5" />} title="Impostazioni" subtitle="Tema, testo, voce, promemoria, offline, backup" />
            <RowLink to="/info" tinta="tinta-salmi" icon={<Info className="size-5" />} title="Informazioni e fonti" subtitle="Traduzione, licenze, avvertenze" />
          </div>
        </Section>

        <p className="mt-8 text-center text-[0.82rem] leading-relaxed text-muted">I tuoi dati restano solo su questo dispositivo. Puoi farne un backup dalle Impostazioni.</p>
      </Page>
    </>
  );
}
