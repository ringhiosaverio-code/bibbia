import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { PenLine, Plus, Trash2 } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { EmptyState } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { useTitle } from '@/lib/hooks';
import { formatFullDate, formatShortDate } from '@/lib/date';
import { formatRef, parseUserReference, readerHref } from '@/lib/bible/reference';
import { hashString } from '@/lib/text';
import { useUser } from '@/store/userStore';

const MOODS = ['Grato', 'Sereno', 'Speranzoso', 'Pensieroso', 'Stanco', 'Triste', 'Preoccupato', 'In cerca'];

const PROMPTS = [
  'Per che cosa voglio ringraziare Dio oggi?',
  'Quale parola della Bibbia mi ha colpito di più in questi giorni, e perché?',
  'Che cosa mi pesa nel cuore e voglio affidare a Dio?',
  'Dove ho visto un segno di bene oggi, anche piccolo?',
  'C’è qualcuno da perdonare, o a cui chiedere scusa?',
  'Che passo concreto posso fare domani per vivere ciò che ho letto?',
  'Se scrivessi una lettera a Dio, come inizierebbe?',
];

export function JournalPage() {
  useTitle('Diario spirituale');
  const journal = useUser((s) => s.journal);
  const sorted = [...journal].sort((a, b) => b.createdAt - a.createdAt);
  return (
    <>
      <TopBar
        title="Diario spirituale"
        back="/profilo"
        actions={
          <Link to="/profilo/diario/nuovo" className="rounded-full p-2 text-gold hover:bg-card-2" aria-label="Nuova pagina">
            <Plus className="size-6" />
          </Link>
        }
      />
      <Page>
        {sorted.length === 0 ? (
          <EmptyState
            icon={<PenLine className="size-6" />}
            title="Il tuo diario è vuoto"
            text="Scrivi ciò che vivi, ciò che preghi e ciò che la Parola ti suggerisce. Resta solo su questo dispositivo."
            action={
              <Link to="/profilo/diario/nuovo" className="btn-primary">
                <Plus className="size-4" />
                Scrivi la prima pagina
              </Link>
            }
          />
        ) : (
          <>
            <Link to="/profilo/diario/nuovo" className="btn-primary w-full">
              <Plus className="size-4" />
              Nuova pagina
            </Link>
            <ul className="mt-5 space-y-3">
              {sorted.map((j) => (
                <li key={j.id}>
                  <Link to={`/profilo/diario/${j.id}`} className="card block p-4 transition hover:border-gold-soft">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-muted capitalize">{formatFullDate(new Date(j.createdAt))}</p>
                      {j.mood && <span className="label-badge bg-gold-bg text-gold">{j.mood}</span>}
                    </div>
                    <p className="mt-1 font-display text-xl font-semibold">{j.title || 'Senza titolo'}</p>
                    <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-ink-soft">{j.text}</p>
                    {j.ref && <p className="mt-2 text-xs font-semibold text-gold">{formatRef(j.ref)}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Page>
    </>
  );
}

/** Converte l'input dell'utente in un riferimento canonico ("JHN 3:16", "JHN 3"). */
function toCanonical(input: string): string | null {
  const q = parseUserReference(input);
  if (!q?.chapter) return null;
  if (!q.verse) return `${q.book} ${q.chapter}`;
  return `${q.book} ${q.chapter}:${q.verse}${q.verseEnd && q.verseEnd !== q.verse ? `-${q.verseEnd}` : ''}`;
}

export function JournalEditPage() {
  const { id = 'nuovo' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const isNew = id === 'nuovo';
  const entry = useUser((s) => s.journal.find((j) => j.id === id));
  const saveJournal = useUser((s) => s.saveJournal);
  const deleteJournal = useUser((s) => s.deleteJournal);
  useTitle(isNew ? 'Nuova pagina' : 'Diario');

  const initialRef = entry?.ref ?? params.get('ref') ?? '';
  const [title, setTitle] = useState(entry?.title ?? params.get('titolo') ?? '');
  const [text, setText] = useState(entry?.text ?? '');
  const [mood, setMood] = useState<string | undefined>(entry?.mood);
  const [refInput, setRefInput] = useState(initialRef ? formatRef(initialRef) : '');
  const [refError, setRefError] = useState('');
  const prompt = useMemo(() => PROMPTS[hashString(String(new Date().getDate()) + id) % PROMPTS.length], [id]);

  if (!isNew && !entry)
    return (
      <>
        <TopBar title="Diario" back="/profilo/diario" />
        <Page>
          <EmptyState icon={<PenLine className="size-6" />} title="Pagina non trovata" text="Potrebbe essere stata eliminata." action={<Link to="/profilo/diario" className="btn-primary">Torna al diario</Link>} />
        </Page>
      </>
    );

  const save = () => {
    if (!text.trim() && !title.trim()) {
      toast('Scrivi qualcosa prima di salvare', 'info');
      return;
    }
    let ref: string | undefined;
    if (refInput.trim()) {
      const c = toCanonical(refInput);
      if (!c) {
        setRefError('Riferimento non riconosciuto (es. «Salmo 23» o «Giovanni 3:16»).');
        return;
      }
      ref = c;
    }
    saveJournal({ id: isNew ? undefined : id, title: title.trim(), text: text.trim(), mood, ref });
    toast('Pagina salvata');
    navigate('/profilo/diario');
  };

  return (
    <>
      <TopBar title={isNew ? 'Nuova pagina' : 'Modifica pagina'} back="/profilo/diario" search={false} />
      <Page>
        {entry && <p className="mb-3 px-1 text-xs text-muted">Scritta il {formatShortDate(entry.createdAt)}{entry.updatedAt !== entry.createdAt ? ` · modificata il ${formatShortDate(entry.updatedAt)}` : ''}</p>}
        <input className="input font-display text-xl" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titolo" aria-label="Titolo" />
        <p className="mt-4 mb-1 px-1 text-sm text-muted italic">{prompt}</p>
        <textarea className="input min-h-64 resize-y leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} placeholder="Scrivi qui…" aria-label="Testo" />

        <p className="eyebrow mt-5 mb-2 px-1">Come ti senti?</p>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button key={m} onClick={() => setMood(mood === m ? undefined : m)} className={`chip ${mood === m ? 'chip-active' : ''}`}>
              {m}
            </button>
          ))}
        </div>

        <label className="mt-5 block">
          <span className="eyebrow mb-2 block px-1">Versetto collegato (facoltativo)</span>
          <input
            className="input"
            value={refInput}
            onChange={(e) => {
              setRefInput(e.target.value);
              setRefError('');
            }}
            placeholder="es. Salmo 23 o Giovanni 3:16"
          />
        </label>
        {refError && <p className="mt-1 px-1 text-sm text-rose">{refError}</p>}
        {!refError && refInput && toCanonical(refInput) && (
          <Link to={readerHref(toCanonical(refInput)!)} className="mt-1 inline-block px-1 text-sm font-medium text-gold">
            Apri {formatRef(toCanonical(refInput)!)}
          </Link>
        )}

        <div className="mt-8 flex gap-2">
          <button onClick={save} className="btn-primary flex-1 py-3">
            Salva
          </button>
          {!isNew && (
            <button
              onClick={() => {
                if (window.confirm('Eliminare questa pagina del diario?')) {
                  deleteJournal(id);
                  toast('Pagina eliminata', 'info');
                  navigate('/profilo/diario');
                }
              }}
              className="btn-ghost"
              aria-label="Elimina"
            >
              <Trash2 className="size-4" />
              Elimina
            </button>
          )}
        </div>
      </Page>
    </>
  );
}
