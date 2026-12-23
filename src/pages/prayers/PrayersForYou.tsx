import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ArrowRight, NotebookPen, Shuffle, SlidersHorizontal, Sparkles } from 'lucide-react';
import { TopBar, Page } from '@/components/layout/TopBar';
import { PrayerBlock } from '@/components/blocks';
import { PrayerRow } from '@/components/PrayerRow';
import { VerseCard } from '@/components/VerseCard';
import { ShareButton } from '@/components/ShareSheet';
import { ContentIcon } from '@/components/ContentIcon';
import { Section } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { FEELINGS, FEELING_LABEL, TRAITS, TRAIT_LABEL } from '@/content/prayerTags';
import type { PrayerMoment } from '@/content/prayerBlocks';
import { MOMENTS_OF_DAY, composePrayer, matchPrayers, momentNow } from '@/lib/prayerMatch';
import { useLastOpened } from '@/lib/lastOpened';
import { useTitle } from '@/lib/hooks';
import { useUser } from '@/store/userStore';
import type { FeelingId, TraitId } from '@/types/content';

const FIRST = 8;

function toggle<T>(list: T[], x: T): T[] {
  return list.includes(x) ? list.filter((y) => y !== x) : [...list, x];
}

/** Le scelte personali: stati d'animo, carattere, nome. Restano sul dispositivo. */
function ProfileEditor({ onClose }: { onClose: () => void }) {
  const profile = useUser((s) => s.prayerProfile);
  const setProfile = useUser((s) => s.setPrayerProfile);
  const name = useUser((s) => s.settings.name);
  const updateSettings = useUser((s) => s.updateSettings);
  return (
    <div className="mt-4 space-y-5">
      <div>
        <h3 className="eyebrow mb-2">Come ti senti in questo periodo</h3>
        <div className="flex flex-wrap gap-2">
          {FEELINGS.map((f) => (
            <button key={f.id} onClick={() => setProfile({ feelings: toggle<FeelingId>(profile.feelings, f.id) })} className={`chip ${profile.feelings.includes(f.id) ? 'chip-active' : ''}`} aria-pressed={profile.feelings.includes(f.id)}>
              <ContentIcon name={f.icon} className="size-3.5" />
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="eyebrow mb-2">Il tuo carattere</h3>
        <div className="flex flex-wrap gap-2">
          {TRAITS.map((t) => (
            <button key={t.id} onClick={() => setProfile({ traits: toggle<TraitId>(profile.traits, t.id) })} className={`chip ${profile.traits.includes(t.id) ? 'chip-active' : ''}`} aria-pressed={profile.traits.includes(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className="eyebrow mb-2 block">Il tuo nome (se vuoi sentirlo nella preghiera)</span>
        <input className="input" value={name} onChange={(e) => updateSettings({ name: e.target.value.slice(0, 40) })} placeholder="Facoltativo" autoComplete="given-name" />
      </label>
      <button onClick={onClose} className="btn-primary w-full justify-center">
        Fatto
      </button>
    </div>
  );
}

export function PrayersForYou() {
  useTitle('Preghiere per te');
  const [params, setParams] = useSearchParams();
  const asked = params.get('momento') as PrayerMoment | null;
  const moment: PrayerMoment = MOMENTS_OF_DAY.some((m) => m.id === asked) ? asked! : momentNow();
  const profile = useUser((s) => s.prayerProfile);
  const name = useUser((s) => s.settings.name);
  const saveJournal = useUser((s) => s.saveJournal);
  const navigate = useNavigate();
  const lastOpened = useLastOpened();
  const [editing, setEditing] = useState(false);
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState(0);
  const [all, setAll] = useState(false);

  // l'ordine si ricalcola solo quando cambiano le scelte, non mentre si legge
  const matches = useMemo(() => matchPrayers(profile, moment, lastOpened), [profile, moment]); // eslint-disable-line react-hooks/exhaustive-deps
  const custom = useMemo(() => composePrayer(profile, moment, name, turn), [profile, moment, name, turn]);
  const current = matches[index % matches.length];
  const p = current.prayer;
  const why = [...current.feelings.map((f) => FEELING_LABEL.get(f)), ...current.traits.map((t) => TRAIT_LABEL.get(t))].slice(0, 3);
  const rest = matches.filter((m) => m !== current);
  const chosen = [...profile.feelings.map((f) => FEELING_LABEL.get(f)), ...profile.traits.map((t) => TRAIT_LABEL.get(t))];

  const setMoment = (m: PrayerMoment) => {
    setParams({ momento: m }, { replace: true });
    setIndex(0);
    setAll(false);
  };

  return (
    <>
      <TopBar title="Preghiere per te" back="/preghiere" />
      <Page>
        <h1 className="title-display px-1 text-[2.2rem] leading-tight">Preghiere per te</h1>
        <p className="reading mt-1 px-1">Scegli il momento e come stai: trovi prima le preghiere scritte per chi si sente così. Le tue scelte restano su questo dispositivo.</p>

        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Momento">
          {MOMENTS_OF_DAY.map((m) => (
            <button key={m.id} onClick={() => setMoment(m.id)} className={`chip shrink-0 ${moment === m.id ? 'chip-active' : ''}`} aria-pressed={moment === m.id}>
              {m.label}
            </button>
          ))}
        </div>

        <section className="card mt-4 p-4" aria-label="Le tue scelte">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow">Tenendo conto di</p>
            <button onClick={() => setEditing(!editing)} className="flex items-center gap-1.5 text-sm font-medium text-gold" aria-expanded={editing}>
              <SlidersHorizontal className="size-4" />
              {editing ? 'Chiudi' : 'Modifica'}
            </button>
          </div>
          {editing ? (
            <ProfileEditor onClose={() => setEditing(false)} />
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{chosen.length ? chosen.join(' · ') : 'Nessuna scelta: la proposta è generale.'}</p>
          )}
        </section>

        <Section eyebrow={`Per te · ${(index % matches.length) + 1} di ${matches.length}`} title="Da pregare adesso" action={
          <button onClick={() => setIndex((i) => i + 1)} className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-gold">
            <Shuffle className="size-4" />
            Un'altra
          </button>
        }>
          {why.length > 0 && <p className="mb-3 px-1 text-sm text-muted">Te la propongo per: {why.join(' · ').toLowerCase()}.</p>}
          <PrayerBlock key={p.id} id={p.id} title={p.title} paragraphs={p.text} fav={{ key: `prayer:${p.id}`, type: 'prayer', title: p.title, subtitle: p.intro, href: `/preghiere/${p.id}` }} />
          <div className="mt-3">
            <VerseCard refId={p.verses[0]} label="La Parola che la ispira" />
          </div>
          <div className="mt-3 flex justify-end">
            <Link to={`/preghiere/${p.id}`} className="flex items-center gap-1 text-sm font-medium text-gold">
              Apri la pagina della preghiera
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </Section>

        <Section id="su-misura" eyebrow="Composta sulle tue scelte" title="Su misura" action={
          <button onClick={() => setTurn((t) => t + 1)} className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-gold">
            <Sparkles className="size-4" />
            Componine un'altra
          </button>
        }>
          <PrayerBlock key={custom.key} id={`su-misura-${custom.key}`} title={custom.title} paragraphs={custom.paragraphs} />
          <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
            <button
              className="btn-ghost"
              onClick={() => {
                const id = saveJournal({ title: custom.title, text: custom.paragraphs.join('\n\n'), ref: custom.verses[0] });
                toast('Salvata nel tuo diario');
                navigate(`/profilo/diario/${id}`);
              }}
            >
              <NotebookPen className="size-4" />
              Salva nel diario
            </button>
            <ShareButton compact={false} title={custom.title} text={`${custom.paragraphs.join('\n\n')}\n\n— Preghiera composta con «La Parola»`} />
          </div>
          {custom.verses.length > 0 && (
            <div className="mt-3 grid gap-3">
              {custom.verses.slice(0, 2).map((r) => (
                <VerseCard key={r} refId={r} label="Una Parola per quello che provi" />
              ))}
            </div>
          )}
          <p className="mt-3 px-1 text-xs text-muted">
            È composta qui, sul tuo dispositivo, unendo frasi originali scritte per l'app: non è un testo biblico e non è scritta da un'intelligenza artificiale. Cambiala pure con parole tue.
          </p>
        </Section>

        {moment === 'ansia' && (
          <p className="card mt-6 p-4 text-sm text-ink-soft">
            Se l'ansia torna spesso, toglie il sonno o ti impedisce di vivere le tue giornate, parlane con una persona di fiducia e con il tuo medico. Chiedere aiuto non è mancanza di fede.
          </p>
        )}

        <Section eyebrow={`${rest.length} preghiere`} title="Altre, dalla più vicina a te">
          <div className="card divide-y divide-line overflow-hidden">
            {(all ? rest : rest.slice(0, FIRST)).map((m) => (
              <PrayerRow key={m.prayer.id} prayer={m.prayer} />
            ))}
          </div>
          {!all && rest.length > FIRST && (
            <button onClick={() => setAll(true)} className="btn-ghost mx-auto mt-3 flex">
              Mostra tutte ({rest.length})
            </button>
          )}
        </Section>
      </Page>
    </>
  );
}
