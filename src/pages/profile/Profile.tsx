import { Bookmark, CalendarDays, Compass, Download, History, Info, NotebookPen, PenLine, Settings, Share, SquarePlus } from 'lucide-react';
import { Link } from 'react-router';
import { TopBar, Page } from '@/components/layout/TopBar';
import { RowLink, Section } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { useTitle } from '@/lib/hooks';
import { activeDays, currentStreak } from '@/lib/stats';
import { isIos, isStandalone, promptInstall, useInstall } from '@/lib/install';
import { useUser } from '@/store/userStore';

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="text-center">
      <p className="font-display text-3xl font-semibold text-gold">{value}</p>
      <p className="text-[0.7rem] text-muted">{label}</p>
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
        className="card flex w-full items-center gap-3 p-4 text-left transition hover:border-gold-soft"
      >
        <div className="grid size-11 place-items-center rounded-xl bg-gold-bg text-gold">
          <Download className="size-5" />
        </div>
        <div>
          <p className="font-medium">Installa La Parola</p>
          <p className="text-sm text-muted">Aprila dalla schermata Home, anche offline.</p>
        </div>
      </button>
    );
  if (isIos())
    return (
      <div className="card p-4">
        <p className="font-medium">Installa La Parola su iPhone</p>
        <ol className="mt-2 space-y-1.5 text-sm text-ink-soft">
          <li className="flex items-center gap-2">
            1. In Safari tocca <Share className="inline size-4 text-gold" /> <strong>Condividi</strong>
          </li>
          <li className="flex items-center gap-2">
            2. Scegli <SquarePlus className="inline size-4 text-gold" /> <strong>Aggiungi alla schermata Home</strong>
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
        <div className="flex items-center gap-4 px-1">
          <div className="grid size-16 place-items-center rounded-full bg-night font-display text-3xl font-semibold text-gold-soft">{name ? name[0].toUpperCase() : 'L'}</div>
          <div>
            <h1 className="title-display text-3xl">{name || 'Il tuo spazio'}</h1>
            <Link to="/profilo/impostazioni" className="text-sm font-medium text-gold">
              {name ? 'Modifica profilo' : 'Aggiungi il tuo nome'}
            </Link>
          </div>
        </div>

        <div className="card mt-5 grid grid-cols-3 gap-2 p-4">
          <Stat value={currentStreak(activity)} label="giorni di fila" />
          <Stat value={activeDays(activity)} label="giorni con Dio" />
          <Stat value={pathDays} label="tappe di percorso" />
        </div>

        <div className="mt-5">
          <InstallCard />
        </div>

        <Section eyebrow="Il mio cammino">
          <div className="card divide-y divide-line overflow-hidden">
            <RowLink to="/profilo/preferiti" icon={<Bookmark className="size-5" />} title="Preferiti" subtitle={`${favorites.length} salvati`} />
            <RowLink to="/profilo/diario" icon={<PenLine className="size-5" />} title="Diario spirituale" subtitle={`${journal.length} ${journal.length === 1 ? 'pagina' : 'pagine'}`} />
            <RowLink
              to="/profilo/note"
              icon={<NotebookPen className="size-5" />}
              title="Note ed evidenziazioni"
              subtitle={`${Object.keys(notes).length} note · ${Object.keys(highlights).length} evidenziati`}
            />
            <RowLink to="/profilo/calendario" icon={<CalendarDays className="size-5" />} title="Calendario spirituale" subtitle="Attività, tempi liturgici e feste" />
            <RowLink to="/profilo/cronologia" icon={<History className="size-5" />} title="Cronologia di lettura" />
            <RowLink to="/percorsi" icon={<Compass className="size-5" />} title="Percorsi spirituali" />
          </div>
        </Section>

        <Section eyebrow="App">
          <div className="card divide-y divide-line overflow-hidden">
            <RowLink to="/profilo/impostazioni" icon={<Settings className="size-5" />} title="Impostazioni" subtitle="Tema, testo, voce, promemoria, offline, backup" />
            <RowLink to="/info" icon={<Info className="size-5" />} title="Informazioni e fonti" subtitle="Traduzione, licenze, avvertenze" />
          </div>
        </Section>

        <p className="mt-8 px-1 text-center text-xs text-muted">I tuoi dati restano solo su questo dispositivo. Puoi farne un backup dalle Impostazioni.</p>
      </Page>
    </>
  );
}
