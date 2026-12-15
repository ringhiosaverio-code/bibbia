import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BookOpen, ChevronRight, Info, LifeBuoy, Phone, SendHorizontal, Sparkles } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { PrayerBlock } from '@/components/blocks';
import { VerseCard } from '@/components/VerseCard';
import { SourceBadge } from '@/components/ui/primitives';
import { assistant, respondForMoment, type AssistantResponse } from '@/services/assistant';
import { formatPassage } from '@/lib/bible/reference';
import { MOMENT_BY_ID } from '@/content';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';

type NewMsg = { role: 'user'; text: string } | { role: 'assistant'; res: AssistantResponse };
type Msg = NewMsg & { id: number };

const SUGGESTIONS = [
  'Ho paura di non essere all’altezza della partita di domani',
  'Mi sento solo e nessuno mi capisce',
  'Domani ho un esame e sono in ansia',
  'Ho sbagliato e mi sento in colpa',
  'Non riesco a perdonare una persona',
  'Devo prendere una decisione importante',
  'Mi sento lontano da Dio',
  'Voglio ringraziare Dio per una cosa bella',
];

let msgId = 0;

export function AssistantPage() {
  useTitle('Parla con la Parola');
  const [params, setParams] = useSearchParams();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const handledParam = useRef(false);
  const addHistory = useUser((s) => s.addHistory);

  const push = (m: NewMsg) => setMessages((list) => [...list, { ...m, id: ++msgId }]);

  const remember = (res: AssistantResponse) => {
    // nella cronologia si salva solo il tema riconosciuto, mai il testo scritto dall'utente
    if (res.topic) addHistory({ key: `assistant:${res.topic.id}`, type: 'assistant', title: `Parla con la Parola · ${res.topic.title}`, href: `/parla?momento=${res.topic.id}` });
  };

  const chooseMoment = (id: string) => {
    const m = MOMENT_BY_ID.get(id);
    if (!m) return;
    push({ role: 'user', text: m.title });
    const res = respondForMoment(id);
    push({ role: 'assistant', res });
    remember(res);
  };

  useEffect(() => {
    const id = params.get('momento');
    if (handledParam.current) return;
    handledParam.current = true;
    if (id && MOMENT_BY_ID.has(id)) {
      chooseMoment(id);
      setParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (messages.length) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [messages.length]);

  const send = async (input: string) => {
    const t = input.trim();
    if (!t || busy) return;
    setText('');
    push({ role: 'user', text: t });
    setBusy(true);
    try {
      const res = await assistant.respond(t);
      push({ role: 'assistant', res });
      remember(res);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(text);
  };

  const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');

  return (
    <>
      <TopBar title="Parla con la Parola" back="/momenti" />
      <Page className="pb-52">
        {messages.length === 0 && (
          <div className="animate-fade-up">
            <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-gold-bg text-gold">
              <Sparkles className="size-7" />
            </div>
            <h1 className="title-display text-[2.1rem] leading-tight">Come stai, oggi?</h1>
            <p className="reading mt-2">
              Racconta con parole tue che cosa vivi o che cosa senti. Riceverai alcuni versetti spiegati, una storia biblica, una preghiera e un messaggio di speranza.
            </p>
            <div className="card mt-4 flex gap-3 p-4 text-sm text-ink-soft">
              <Info className="mt-0.5 size-5 shrink-0 text-gold" />
              <div className="space-y-1.5">
                <p>
                  <strong>Chi ti risponde?</strong> Non Dio, non Gesù e non un sacerdote: è uno strumento che sceglie passi della Bibbia (Riveduta), riflessioni e preghiere scritte per quest'app. Ogni testo è
                  etichettato.
                </p>
                <p>Non sostituisce un medico, uno psicologo o un accompagnatore spirituale. Funziona sul tuo dispositivo: ciò che scrivi non viene inviato a nessun server e non viene salvato.</p>
              </div>
            </div>
            <p className="eyebrow mt-6 mb-2">Puoi iniziare così</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => void send(s)} className="chip text-left">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-5">
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="flex justify-end">
                <p className="max-w-[85%] rounded-3xl rounded-br-lg bg-night px-4 py-3 text-[0.95rem] text-[#f3ebdd] dark:bg-gold dark:text-night">{m.text}</p>
              </div>
            ) : (
              <div key={m.id} ref={m === lastAssistant ? endRef : undefined} className="scroll-mt-20">
                <Answer res={m.res} onChoose={chooseMoment} />
              </div>
            ),
          )}
          {busy && <div className="size-6 animate-spin rounded-full border-2 border-gold-soft border-t-transparent" />}
        </div>
      </Page>

      <form onSubmit={onSubmit} className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.1rem)] z-40 px-3">
        <div className="mx-auto flex max-w-2xl items-end gap-2 rounded-3xl border border-line bg-card p-2 shadow-soft">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void send(text);
              }
            }}
            rows={1}
            maxLength={600}
            placeholder="Scrivi come ti senti…"
            aria-label="Scrivi come ti senti"
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-[0.95rem] text-ink placeholder:text-muted focus:outline-none"
          />
          <button type="submit" disabled={!text.trim() || busy} className="grid size-11 shrink-0 place-items-center rounded-full bg-night text-[#f3ebdd] transition disabled:opacity-40 dark:bg-gold dark:text-night" aria-label="Invia">
            <SendHorizontal className="size-5" />
          </button>
        </div>
      </form>
    </>
  );
}

function Answer({ res, onChoose }: { res: AssistantResponse; onChoose: (id: string) => void }) {
  return (
    <div className="space-y-4">
      {res.crisis && (
        <section className="card border-rose/50 bg-rose/10 p-5" role="alert">
          <div className="mb-2 flex items-center gap-2 text-rose">
            <LifeBuoy className="size-5" />
            <h2 className="font-semibold">Chiedi aiuto adesso</h2>
          </div>
          <p className="reading">{res.crisis.message}</p>
          <ul className="mt-3 space-y-2">
            {res.crisis.contacts.map((c) => (
              <li key={c.number}>
                <a href={`tel:${c.number}`} className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3 transition hover:bg-card-2">
                  <Phone className="size-5 shrink-0 text-rose" />
                  <span className="flex-1">
                    <span className="block font-semibold">
                      {c.label} · {c.number}
                    </span>
                    <span className="block text-xs text-muted">{c.note}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="card p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {res.topic && <span className="eyebrow">{res.topic.title}</span>}
          <SourceBadge kind="riflessione" />
        </div>
        <p className="reading">{res.opening}</p>
      </div>

      {res.kind === 'unclear' && (
        <div className="flex flex-wrap gap-2">
          {res.alternatives.map((a) => (
            <button key={a.id} onClick={() => onChoose(a.id)} className="chip">
              {a.title}
            </button>
          ))}
          <Link to="/momenti" className="chip">
            Tutti i momenti…
          </Link>
        </div>
      )}

      {res.verses.length > 0 && (
        <div className="space-y-3">
          <p className="eyebrow px-1">{res.verses.length > 1 ? 'Versetti per te' : 'Un versetto per te'}</p>
          {res.verses.map((v) => (
            <VerseCard key={v.ref} refId={v.ref}>
              {v.explanation && (
                <div className="mt-4 border-t border-line pt-3">
                  <div className="mb-1.5">
                    <SourceBadge kind="riflessione" />
                  </div>
                  <p className="reading">{v.explanation}</p>
                </div>
              )}
            </VerseCard>
          ))}
        </div>
      )}

      {res.story && (
        <Link to={res.story.href} className="card flex gap-3 p-4 transition hover:border-gold-soft">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-bg text-gold">
            <BookOpen className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">Una storia della Bibbia · {res.story.subtitle ? formatPassage(res.story.subtitle) : ''}</p>
            <p className="font-display text-xl font-semibold">{res.story.title}</p>
            <p className="mt-1 text-sm text-ink-soft">{res.story.summary}</p>
          </div>
          <ChevronRight className="size-5 shrink-0 self-center text-muted" />
        </Link>
      )}

      {res.prayer && <PrayerBlock id={`assistant-${res.topic?.id ?? 'x'}`} title={res.prayer.title} paragraphs={res.prayer.text} />}

      {res.hope && (
        <div className="card bg-gold-bg/70 p-5">
          <div className="mb-2 flex items-center gap-2">
            <span className="eyebrow">Un messaggio di speranza</span>
            <SourceBadge kind="riflessione" />
          </div>
          <p className="font-display text-[1.35rem] leading-snug">{res.hope}</p>
        </div>
      )}

      {res.related.length > 0 && (
        <div>
          <p className="eyebrow mb-2 px-1">Per continuare</p>
          <div className="card divide-y divide-line overflow-hidden">
            {res.related.map((l) => (
              <Link key={l.href} to={l.href} className="flex items-center gap-3 px-4 py-3 transition hover:bg-card-2">
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted">{l.subtitle}</span>
                  <span className="block truncate font-medium">{l.title}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {res.kind === 'answer' && res.alternatives.length > 0 && (
        <div>
          <p className="mb-2 px-1 text-sm text-muted">Forse ti riconosci anche in:</p>
          <div className="flex flex-wrap gap-2">
            {res.alternatives.map((a) => (
              <button key={a.id} onClick={() => onChoose(a.id)} className="chip">
                {a.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
