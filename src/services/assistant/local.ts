import { MOMENTS, MOMENT_BY_ID, PATH_BY_ID, PRAYER_BY_ID, PSALM_BY_NUMBER, STORY_BY_ID, THEME_BY_ID, VERSE_BY_REF } from '@/content';
import { hashString, normalize } from '@/lib/text';
import type { Moment } from '@/types/content';
import type { AssistantLink, AssistantProvider, AssistantResponse, CrisisInfo } from './types';

/**
 * Motore locale di "Parla con la Parola".
 * Riconosce il tema del messaggio con parole chiave (radici normalizzate, senza accenti),
 * poi compone una risposta solo con contenuti verificati dell'app:
 * versetti della Riveduta già spiegati, storie, preghiere originali, messaggi di speranza.
 * Non genera testo biblico e non si presenta come Dio, Gesù o un sacerdote.
 */

// ——— Segnali di pericolo: la risposta mostra subito i contatti di aiuto ———
const CRISIS_PATTERNS = [
  'suicid', 'uccidermi', 'ammazzarmi', 'togliermi la vita', 'farla finita', 'non voglio piu vivere', 'voglio morire', 'vorrei morire',
  'meglio se morissi', 'meglio morto', 'meglio morta', 'farmi del male', 'mi faccio del male', 'tagliarmi', 'mi taglio', 'autolesion',
  'non ce la faccio piu a vivere', 'sparire per sempre', 'non svegliarmi piu', 'mi picchia', 'mi picchiano', 'mi violenta', 'abusa di me',
  'abusano di me', 'mi maltratta', 'violenza domestica',
];

export const CRISIS_INFO: CrisisInfo = {
  message:
    'Quello che scrivi è importante e merita l\'aiuto di una persona reale, adesso. Non sei solo e non devi affrontarlo da solo. Se sei in pericolo o pensi di farti del male, chiama subito il numero di emergenza. Puoi anche parlare con qualcuno di fiducia vicino a te: un familiare, un amico, un medico, un sacerdote o un pastore.',
  contacts: [
    { label: 'Emergenza', number: '112', note: 'Numero unico di emergenza, gratuito, 24 ore su 24.' },
    { label: 'Telefono Amico Italia', number: '0223272327', note: 'Ascolto per chi vive un momento di difficoltà o solitudine.' },
    { label: 'Telefono Azzurro', number: '19696', note: 'Per bambini e ragazzi, gratuito, 24 ore su 24.' },
    { label: 'Antiviolenza e stalking', number: '1522', note: 'Per chi subisce violenza, gratuito, 24 ore su 24.' },
  ],
};

export function detectCrisis(text: string): boolean {
  const n = ` ${normalize(text)} `;
  return CRISIS_PATTERNS.some((p) => n.includes(p));
}

// ——— Collegamenti contestuali (preghiere, percorsi, salmi, temi) ———
interface ExtraRule {
  match: string[];
  prayer?: string;
  path?: string;
  psalm?: number;
  theme?: string;
  /** spinge un Momento quando la parola compare */
  moment?: string;
}
const EXTRA_RULES: ExtraRule[] = [
  { match: ['partita', 'gara', 'torneo', 'competizion', 'campionato', 'allenament', 'squadra'], prayer: 'partita', moment: 'paura-di-fallire' },
  { match: ['esame', 'esami', 'interrogazion', 'verifica', 'maturita', 'test di ingresso', 'concorso', 'laurea', 'tesi'], prayer: 'esame', moment: 'paura-di-fallire' },
  { match: ['colloquio', 'nuovo lavoro', 'provino', 'presentazion'], prayer: 'sfida' },
  { match: ['fede', 'credere', 'dubbi', 'dubito', 'dio esiste', 'lontano da dio', 'non prego piu'], prayer: 'ritrovare-la-fede', path: 'fede-7', moment: 'presenza' },
  { match: ['malatti', 'malato', 'malata', 'ospedale', 'diagnosi', 'operazion', 'intervento', 'cura', 'terapia', 'tumore', 'cancro'], prayer: 'salute', psalm: 6 },
  { match: ['dormire', 'insonni', 'notte', 'incubo', 'incubi'], prayer: 'prima-di-dormire', psalm: 121 },
  { match: ['famiglia', 'genitori', 'mamma', 'papa', 'madre', 'padre', 'fratell', 'sorell', 'figli', 'marito', 'moglie'], prayer: 'famiglia' },
  { match: ['lutto', 'e morto', 'e morta', 'morte di', 'funerale', 'perso mio', 'perso mia', 'scomparso', 'scomparsa'], psalm: 23, moment: 'triste' },
  { match: ['arrendermi', 'mollare', 'mollo', 'non arrendermi'], theme: 'non-arrendersi' },
  { match: ['sconfitta', 'ho perso', 'abbiamo perso', 'bocciat', 'rialzarmi'], theme: 'rialzarsi' },
  { match: ['pazienza', 'aspettare', 'aspetto', 'attesa'], theme: 'pazienza' },
  { match: ['confronto', 'confrontarmi', 'mi confronto', 'social', 'invidia', 'gli altri sono meglio'], theme: 'non-confrontarsi' },
  { match: ['limiti', 'non sono capace', 'difetti'], theme: 'accettare-i-limiti' },
  { match: ['incertezza', 'incerto', 'incerta', 'futuro', 'non so cosa succedera'], theme: 'incertezza' },
  { match: ['tempi di dio', 'quando arrivera', 'perche dio non risponde', 'tarda'], theme: 'tempi-di-dio' },
  { match: ['grazie', 'ringraziare', 'gratitudine', 'riconoscente'], theme: 'gratitudine', prayer: 'ringraziamento' },
  { match: ['perdonare', 'perdono', 'rancore'], theme: 'perdonare' },
  { match: ['protezione', 'proteggi', 'viaggio', 'pericolo'], prayer: 'protezione', psalm: 91 },
  { match: ['coraggio', 'forza'], prayer: 'forza-e-coraggio', path: 'coraggio-7' },
  { match: ['paura', 'spavent', 'terror'], path: 'paura-7' },
  { match: ['pace', 'calma', 'serenita'], path: 'pace-7' },
  { match: ['solo', 'sola', 'solitudine'], prayer: 'solitudine' },
  { match: ['strada', 'futuro', 'cosa fare della mia vita', 'vocazione', 'universita', 'facolta'], prayer: 'strada' },
];

function matches(textN: string, tokensN: string[], key: string): boolean {
  if (key.includes(' ')) return textN.includes(key);
  return tokensN.some((t) => t.startsWith(key));
}

function scoreMoment(m: Moment, textN: string, tokensN: string[]): number {
  let s = 0;
  for (const k of m.keywords) if (matches(textN, tokensN, k)) s += Math.max(1, k.length / 4);
  return s;
}

const OPENINGS: Record<string, string> = {
  triste: 'Mi dispiace che tu stia attraversando un momento di tristezza. Non devi nasconderla: anche nella Bibbia tante persone hanno pianto davanti a Dio.',
  solo: 'Sentirsi soli fa male. Ma anche se in questo momento ti sembra di non avere nessuno accanto, Dio non si è dimenticato di te.',
  paura: 'Avere paura è umano, non è una colpa. La Bibbia è piena di persone che hanno avuto paura e hanno trovato forza in Dio.',
  ansia: 'Quando l\'ansia occupa la mente, tutto sembra più pesante. Prova a fermarti un momento e a respirare: non devi risolvere tutto adesso.',
  'fiducia-in-me': 'Quando perdiamo fiducia in noi stessi, rischiamo di dimenticare quanto valiamo agli occhi di Dio.',
  'non-abbastanza': 'Sentirsi "non abbastanza" è una ferita che molti portano dentro. Agli occhi di Dio il tuo valore non è in discussione.',
  'paura-di-fallire': 'È normale sentire tensione prima di una prova importante. La fede non garantisce il risultato, ma ti accompagna qualunque cosa accada.',
  sfida: 'Davanti a una sfida difficile è normale sentirsi piccoli. Non devi affrontarla da solo.',
  scoraggiato: 'Quando ci si sente scoraggiati, anche i piccoli passi sembrano enormi. Va bene essere stanchi: Dio conosce la tua fatica.',
  coraggio: 'Il coraggio non è l\'assenza di paura, ma la decisione di andare avanti sapendo di non essere soli.',
  arrabbiato: 'La rabbia è un\'emozione forte, e non è sbagliato provarla. Puoi portarla davanti a Dio senza paura, prima di decidere che cosa farne.',
  errore: 'Sbagliare fa parte della vita di tutti. Il fatto che tu ci stia pensando dice che ti importa di fare il bene.',
  colpa: 'Il senso di colpa può pesare molto. La Bibbia parla di un Dio che perdona davvero e restituisce la pace.',
  ricominciare: 'Desiderare di ricominciare è già un primo passo. Con Dio c\'è sempre la possibilità di un nuovo inizio.',
  perdonare: 'Perdonare è una delle cose più difficili. Non significa dimenticare o giustificare: è un cammino, e puoi farlo con Dio.',
  'momento-difficile': 'Mi dispiace per quello che stai vivendo. Nei momenti difficili non servono risposte facili, ma una presenza: Dio è con te.',
  speranza: 'Quando la speranza si affievolisce, tutto sembra più buio. Ma la luce di Dio non si spegne.',
  gratitudine: 'Che bello! La gioia è un dono da condividere, anche con Dio.',
  presenza: 'Il desiderio di sentire Dio vicino è già una forma di preghiera. Anche quando sembra lontano, Lui ti cerca.',
  decisione: 'Le decisioni importanti possono mettere ansia. Non devi decidere da solo: puoi chiedere luce a Dio e consiglio a persone sagge.',
  pace: 'Quando dentro c\'è agitazione, la pace sembra lontana. Gesù ha promesso una pace che il mondo non può dare.',
};

function pickVerses(m: Moment, seed: string): string[] {
  const vs = m.verses;
  if (vs.length <= 3) return vs;
  // i primi due versetti sono i più rappresentativi; il terzo varia per non ripetersi sempre
  const rest = vs.slice(2);
  return [vs[0], vs[1], rest[hashString(seed) % rest.length]];
}

export function localRespond(input: string): AssistantResponse {
  const text = input.trim();
  const textN = ` ${normalize(text)} `;
  const tokensN = normalize(text).split(' ').filter(Boolean);
  const crisis = detectCrisis(text) ? CRISIS_INFO : undefined;

  const extras = EXTRA_RULES.filter((r) => r.match.some((k) => matches(textN, tokensN, k)));

  const scores = new Map<string, number>();
  for (const m of MOMENTS) scores.set(m.id, scoreMoment(m, textN, tokensN));
  for (const e of extras) if (e.moment) scores.set(e.moment, (scores.get(e.moment) ?? 0) + 1.5);
  if (crisis) scores.set('speranza', (scores.get('speranza') ?? 0) + 2);

  const ranked = [...scores.entries()].filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);

  if (!ranked.length) {
    return {
      kind: 'unclear',
      opening:
        'Grazie per avermi scritto. Non sono sicuro di aver capito bene come ti senti: puoi raccontarmi qualcosa in più, oppure scegliere qui sotto la situazione più vicina alla tua.',
      alternatives: MOMENTS.slice(0, 8).map((m) => ({ id: m.id, title: m.title })),
      verses: [{ ref: 'MAT 11:28-30', explanation: VERSE_BY_REF.get('MAT 11:28-30')?.explanation ?? '' }],
      related: [],
      crisis,
    };
  }

  const best = MOMENT_BY_ID.get(ranked[0][0])!;
  const alternatives = ranked
    .slice(1, 4)
    .filter(([, s]) => s >= ranked[0][1] * 0.4)
    .map(([id]) => ({ id, title: MOMENT_BY_ID.get(id)!.title }));
  return buildAnswer(best, text, extras, alternatives, crisis);
}

function buildAnswer(best: Moment, seed: string, extras: ExtraRule[], alternatives: { id: string; title: string }[], crisis?: CrisisInfo): AssistantResponse {
  const verses = pickVerses(best, seed).map((ref) => ({ ref, explanation: VERSE_BY_REF.get(ref)?.explanation ?? '' }));

  const story = STORY_BY_ID.get(best.stories[0]);

  const related: AssistantLink[] = [];
  const seen = new Set<string>();
  const add = (l: AssistantLink | undefined) => {
    if (l && !seen.has(l.href)) {
      seen.add(l.href);
      related.push(l);
    }
  };
  for (const e of extras) {
    if (e.prayer) {
      const p = PRAYER_BY_ID.get(e.prayer);
      if (p) add({ title: p.title, subtitle: 'Preghiera', href: `/preghiere/${p.id}` });
    }
  }
  for (const id of best.prayers.slice(0, 2)) {
    const p = PRAYER_BY_ID.get(id);
    if (p) add({ title: p.title, subtitle: 'Preghiera', href: `/preghiere/${p.id}` });
  }
  for (const e of extras) {
    if (e.theme) {
      const t = THEME_BY_ID.get(e.theme);
      if (t) add({ title: t.title, subtitle: 'Motivazione e fede', href: `/motivazione/${t.id}` });
    }
    if (e.path) {
      const p = PATH_BY_ID.get(e.path);
      if (p) add({ title: p.title, subtitle: 'Percorso', href: `/percorsi/${p.id}` });
    }
    if (e.psalm) {
      const ps = PSALM_BY_NUMBER.get(e.psalm);
      if (ps) add({ title: `Salmo ${ps.number}: ${ps.title}`, subtitle: 'Salmo', href: `/salmi/${ps.number}` });
    }
  }
  const ps = PSALM_BY_NUMBER.get(best.psalms[0]);
  if (ps) add({ title: `Salmo ${ps.number}: ${ps.title}`, subtitle: 'Salmo', href: `/salmi/${ps.number}` });
  add({ title: best.title, subtitle: 'Tutti i versetti e le riflessioni per questo momento', href: `/momenti/${best.id}` });

  return {
    kind: 'answer',
    opening: OPENINGS[best.id] ?? best.intro,
    topic: { id: best.id, title: best.title },
    alternatives,
    verses,
    story: story && { title: story.title, subtitle: story.passage, href: `/storie/${story.id}`, summary: story.summary },
    prayer: { title: `Una preghiera ${best.title.charAt(0).toLowerCase()}${best.title.slice(1)}`, text: best.prayer, href: `/momenti/${best.id}#preghiera` },
    hope: best.encouragement,
    related: related.slice(0, 6),
    crisis,
  };
}

/** Risposta per un Momento scelto esplicitamente dall'utente. */
export function respondForMoment(id: string): AssistantResponse {
  const m = MOMENT_BY_ID.get(id);
  if (!m) return localRespond('');
  return buildAnswer(m, id, [], []);
}

export const localProvider: AssistantProvider = {
  id: 'local',
  name: 'Motore locale (offline)',
  remote: false,
  respond: async (input) => localRespond(input),
};
