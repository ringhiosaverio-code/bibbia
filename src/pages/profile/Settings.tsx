import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Bell, CalendarPlus, Download, HardDriveDownload, Monitor, Moon, Plus, Sun, Trash2, Upload, Volume2, X } from 'lucide-react';
import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { ToggleRow } from '@/components/ui/ToggleRow';
import { toast } from '@/components/ui/toast';
import { useTitle } from '@/lib/hooks';
import { italianVoices, ttsSupported, useTts } from '@/lib/tts';
import { downloadFile } from '@/lib/ics';
import { BOOKS } from '@/lib/bible/books';
import { cachedBookIds, downloadWholeBible } from '@/lib/bible/loader';
import { exportRemindersIcs, notificationPermission, requestNotificationPermission, showNotification, startReminderScheduler } from '@/services/reminders';
import { isIos, isStandalone } from '@/lib/install';
import { exportUserData, useUser, type UserData } from '@/store/userStore';
import { dayKey } from '@/lib/date';

function Group({ title, children, hint }: { title: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="title-display mb-3 text-[1.2rem]">{title}</h2>
      <div className="space-y-2.5">{children}</div>
      {hint && <div className="mt-3 text-[0.82rem] leading-relaxed text-muted">{hint}</div>}
    </section>
  );
}

function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => italianVoices());
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const update = () => setVoices(italianVoices());
    window.speechSynthesis.addEventListener('voiceschanged', update);
    update();
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update);
  }, []);
  return voices;
}

export function SettingsPage() {
  useTitle('Impostazioni');
  const settings = useUser((s) => s.settings);
  const updateSettings = useUser((s) => s.updateSettings);
  const importData = useUser((s) => s.importData);
  const resetAll = useUser((s) => s.resetAll);
  const voices = useVoices();
  const play = useTts((s) => s.play);
  const [perm, setPerm] = useState(notificationPermission());
  const [offline, setOffline] = useState<number | null>(null);
  const [dl, setDl] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    cachedBookIds().then((s) => setOffline(s.size));
  }, []);

  const enableReminder = async (kind: 'dailyVerse' | 'prayerReminder', on: boolean) => {
    if (on) {
      const p = await requestNotificationPermission();
      setPerm(p);
      if (p !== 'granted') {
        toast(p === 'unsupported' ? 'Notifiche non supportate: usa il Calendario' : 'Permesso negato: puoi usare il Calendario', 'info');
      }
    }
    if (kind === 'dailyVerse') updateSettings({ dailyVerse: { ...settings.dailyVerse, enabled: on } });
    else updateSettings({ prayerReminder: { ...settings.prayerReminder, enabled: on } });
    if (on) startReminderScheduler();
  };

  const setPrayerTime = (i: number, t: string) => {
    const times = [...settings.prayerReminder.times];
    times[i] = t;
    // l'orario cambiato potrà notificare di nuovo oggi
    const lastNotified = { ...settings.lastNotified };
    delete lastNotified[`prayer-${t}`];
    updateSettings({ prayerReminder: { ...settings.prayerReminder, times }, lastNotified });
  };

  const downloadBible = async () => {
    setDl(0);
    try {
      await downloadWholeBible((d, t) => setDl(Math.round((d / t) * 100)));
      toast('Bibbia completa salvata sul dispositivo');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Download non riuscito', 'info');
    } finally {
      setDl(null);
      cachedBookIds().then((s) => setOffline(s.size));
    }
  };

  const onImport = async (file: File) => {
    try {
      const data = JSON.parse(await file.text()) as Partial<UserData> & { app?: string };
      if (data.app !== 'la-parola') throw new Error('formato');
      if (!window.confirm('Importare il backup? I dati attuali verranno sostituiti da quelli del file.')) return;
      importData(data);
      toast('Backup importato');
    } catch {
      toast('File non valido: scegli un backup esportato da La Parola', 'info');
    }
  };

  return (
    <>
      <TopBar title="Impostazioni" back="/profilo" search={false} />
      <Page>
        <PageTitle title="Impostazioni" />
        <Group title="Profilo">
          <label className="block">
            <span className="sr-only">Nome</span>
            <input className="input" value={settings.name} onChange={(e) => updateSettings({ name: e.target.value.slice(0, 40) })} placeholder="Il tuo nome (per il saluto in Home)" />
          </label>
        </Group>

        <Group title="Aspetto">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['system', 'Automatico', Monitor],
                ['light', 'Chiaro', Sun],
                ['dark', 'Scuro', Moon],
              ] as const
            ).map(([id, label, Icon]) => (
              <button key={id} onClick={() => updateSettings({ theme: id })} className={`flex min-h-[4.75rem] flex-col items-center justify-center gap-1.5 rounded-3xl text-[0.9rem] font-semibold transition active:scale-95 ${settings.theme === id ? 'bg-brand text-brand-ink' : 'border border-line bg-card text-ink-soft'}`} aria-pressed={settings.theme === id}>
                <Icon className="size-5" />
                {label}
              </button>
            ))}
          </div>
          <label className="card block px-4 py-3">
            <span className="text-sm font-medium">Dimensione del testo · {Math.round(settings.fontScale * 100)}%</span>
            <input type="range" min={0.85} max={1.5} step={0.05} value={settings.fontScale} onChange={(e) => updateSettings({ fontScale: Number(e.target.value) })} className="mt-2 w-full accent-[var(--accent)]" />
            <p className="reading mt-1">«La tua parola è una lampada al mio piè ed una luce sul mio sentiero.» — Salmo 119:105</p>
          </label>
          <ToggleRow label="Numeri dei versetti" checked={settings.showVerseNumbers} onChange={(v) => updateSettings({ showVerseNumbers: v })} />
          <ToggleRow label="Titoletti nella Bibbia" hint="Titoli redazionali dei paragrafi" checked={settings.showHeadings} onChange={(v) => updateSettings({ showHeadings: v })} />
        </Group>

        <Group
          title="Lettura vocale"
          hint={
            <>
              Video-racconti, storie, preghiere, salmi dell'app e versetti del giorno hanno una voce registrata (sintetica, italiana): si sente su ogni telefono e viene salvata per l'offline
              dopo il primo ascolto. Il resto della Bibbia usa la sintesi vocale del dispositivo: la voce scelta qui vale solo per quella. La velocità vale per entrambe. Se non senti nulla,
              controlla il volume e, su iPhone, che l'interruttore del silenzioso sia spento.
            </>
          }
        >
          {ttsSupported() ? (
            <>
              <label className="card block px-4 py-3">
                <span className="text-sm font-medium">Voce</span>
                <select className="mt-2 w-full rounded-xl border border-line bg-card px-3 py-2 text-sm" value={settings.ttsVoice ?? ''} onChange={(e) => updateSettings({ ttsVoice: e.target.value || undefined })}>
                  <option value="">Automatica (italiano)</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} {v.localService ? '' : '(online)'}
                    </option>
                  ))}
                </select>
                {voices.length === 0 && <p className="mt-1 text-xs text-muted">Nessuna voce italiana trovata: il dispositivo userà la voce predefinita.</p>}
              </label>
              <label className="card block px-4 py-3">
                <span className="text-sm font-medium">Velocità · {settings.ttsRate.toFixed(2)}×</span>
                <input type="range" min={0.6} max={1.4} step={0.05} value={settings.ttsRate} onChange={(e) => updateSettings({ ttsRate: Number(e.target.value) })} className="mt-2 w-full accent-[var(--accent)]" />
              </label>
              <button className="btn-ghost" onClick={() => play('test-voice', 'Prova voce', [{ id: '0', text: "L'Eterno è il mio pastore, nulla mi mancherà." }])}>
                <Volume2 className="size-4" /> Prova la voce
              </button>
            </>
          ) : (
            <p className="card px-4 py-3 text-sm text-muted">La sintesi vocale non è disponibile su questo browser.</p>
          )}
        </Group>

        <Group
          title="Promemoria"
          hint={
            <>
              <p>
                <strong>Come funzionano:</strong> senza un server di notifiche, un'app web non può avvisarti quando è completamente chiusa. Le notifiche arrivano all'orario scelto se l'app è aperta o
                in background (o appena la riapri, entro 3 ore).
                {isIos() && !isStandalone() && ' Su iPhone le notifiche web funzionano solo dopo aver installato l\'app nella schermata Home (iOS 16.4 o successivo).'}
              </p>
              <p className="mt-1">
                <strong>Per un promemoria sempre affidabile</strong> aggiungi gli orari al Calendario del telefono: riceverai un avviso ogni giorno, anche ad app chiusa.
              </p>
            </>
          }
        >
          <div className="card px-4 py-3 text-sm">
            <p className="flex items-center gap-2">
              <Bell className="size-4 text-accent" />
              Notifiche:{' '}
              <strong>{perm === 'granted' ? 'consentite' : perm === 'denied' ? 'bloccate (modificabili dalle impostazioni del browser)' : perm === 'unsupported' ? 'non supportate da questo browser' : 'da autorizzare'}</strong>
            </p>
          </div>
          <ToggleRow label="Versetto del giorno" hint="Una notifica con il versetto di oggi" checked={settings.dailyVerse.enabled} onChange={(v) => void enableReminder('dailyVerse', v)} />
          {settings.dailyVerse.enabled && (
            <label className="card flex items-center justify-between px-4 py-3 text-sm">
              Orario
              <input
                type="time"
                value={settings.dailyVerse.time}
                onChange={(e) => {
                  const lastNotified = { ...settings.lastNotified };
                  delete lastNotified.verse;
                  updateSettings({ dailyVerse: { ...settings.dailyVerse, time: e.target.value || '08:00' }, lastNotified });
                }}
                className="rounded-lg border border-line bg-card px-2 py-1"
              />
            </label>
          )}
          <ToggleRow label="Promemoria di preghiera" hint="Fino a 3 momenti al giorno" checked={settings.prayerReminder.enabled} onChange={(v) => void enableReminder('prayerReminder', v)} />
          {settings.prayerReminder.enabled && (
            <div className="card space-y-2 px-4 py-3 text-sm">
              {settings.prayerReminder.times.map((t, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span>Promemoria {i + 1}</span>
                  <span className="flex items-center gap-1">
                    <input type="time" value={t} onChange={(e) => setPrayerTime(i, e.target.value || t)} className="rounded-lg border border-line bg-card px-2 py-1" />
                    {settings.prayerReminder.times.length > 1 && (
                      <button
                        onClick={() => updateSettings({ prayerReminder: { ...settings.prayerReminder, times: settings.prayerReminder.times.filter((_, j) => j !== i) } })}
                        className="rounded-full p-1 text-muted hover:text-rose"
                        aria-label={`Rimuovi promemoria ${i + 1}`}
                      >
                        <X className="size-4" />
                      </button>
                    )}
                  </span>
                </div>
              ))}
              {settings.prayerReminder.times.length < 3 && (
                <button onClick={() => updateSettings({ prayerReminder: { ...settings.prayerReminder, times: [...settings.prayerReminder.times, '13:00'] } })} className="flex items-center gap-1 font-medium text-accent">
                  <Plus className="size-4" /> Aggiungi orario
                </button>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              className="btn-ghost"
              onClick={() => {
                if (exportRemindersIcs()) toast('File calendario creato: aprilo per aggiungere i promemoria');
              }}
            >
              <CalendarPlus className="size-4" /> Aggiungi al Calendario
            </button>
            {perm === 'granted' && (
              <button
                className="btn-ghost"
                onClick={async () => {
                  const ok = await showNotification('La Parola', 'Le notifiche funzionano. Buona giornata con Dio!', '/');
                  toast(ok ? 'Notifica inviata' : 'Notifica non riuscita', ok ? 'ok' : 'info');
                }}
              >
                <Bell className="size-4" /> Prova notifica
              </button>
            )}
          </div>
        </Group>

        <Group
          title="Offline"
          hint="Momenti, storie, salmi, preghiere e percorsi funzionano già senza connessione dopo la prima apertura. I libri della Bibbia si salvano quando li leggi; qui puoi scaricarli tutti insieme (circa 4 MB)."
        >
          <div className="card px-4 py-3">
            <p className="text-sm">
              Libri salvati sul dispositivo: <strong>{offline ?? '…'}</strong> su {BOOKS.length}
            </p>
            {dl !== null && (
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-card-2">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${dl}%` }} />
              </div>
            )}
            <button className="btn-primary mt-3" disabled={dl !== null || offline === BOOKS.length} onClick={downloadBible}>
              <HardDriveDownload className="size-4" />
              {offline === BOOKS.length ? 'Bibbia completa disponibile offline' : dl !== null ? `Download… ${dl}%` : 'Scarica tutta la Bibbia'}
            </button>
          </div>
        </Group>

        <Group title="I tuoi dati" hint="Preferiti, diario, note, evidenziazioni, percorsi e impostazioni sono salvati solo su questo dispositivo. Fai un backup per conservarli o spostarli su un altro dispositivo.">
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => (downloadFile(exportUserData(), `la-parola-backup-${dayKey()}.json`, 'application/json'), toast('Backup esportato'))}>
              <Download className="size-4" /> Esporta backup
            </button>
            <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
              <Upload className="size-4" /> Importa backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onImport(f);
                e.target.value = '';
              }}
            />
          </div>
          <button
            className="btn-ghost text-rose"
            onClick={() => {
              if (window.confirm('Eliminare tutti i tuoi dati (preferiti, diario, note, progressi, impostazioni)? L\'operazione non si può annullare.')) {
                resetAll();
                toast('Dati eliminati', 'info');
              }
            }}
          >
            <Trash2 className="size-4" /> Elimina tutti i dati
          </button>
        </Group>

        <p className="mt-10 text-center text-xs text-muted">
          <Link to="/info" className="text-accent">
            Informazioni, fonti e licenze
          </Link>
        </p>
      </Page>
    </>
  );
}
