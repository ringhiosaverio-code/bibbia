/**
 * Modello dei contenuti di LA PAROLA.
 *
 * Regola fondamentale: i testi biblici NON sono mai scritti a mano nei contenuti.
 * I contenuti contengono solo riferimenti (es. "ISA 41:10"); il testo viene preso
 * dalla Bibbia Riveduta (Luzzi 1924, dominio pubblico) convertita in public/bible.
 * Così ogni citazione è verificabile e non può essere inventata.
 */

/** Riferimento biblico canonico: "<ID libro> <capitolo>:<versetto>[-<versetto finale>]", es. "ISA 41:10" o "PSA 23:1-4". */
export type Ref = string;

/** Passaggio da mostrare/aprire (anche su più capitoli): es. "GEN 37-50", "LUK 15:11-32". */
export type Passage = string;

export type SceneName =
  | 'dawn'
  | 'night'
  | 'sea'
  | 'storm'
  | 'mountain'
  | 'path'
  | 'olive'
  | 'dove'
  | 'lamp'
  | 'rainbow'
  | 'desert'
  | 'city'
  | 'garden'
  | 'well'
  | 'cross'
  | 'tomb'
  | 'fire'
  | 'field'
  | 'star'
  | 'river'
  // scene dei video-racconti
  | 'cave'
  | 'broom'
  | 'bush'
  | 'flock'
  | 'valley'
  | 'prison'
  | 'egypt'
  | 'winepress'
  | 'torches'
  | 'walls'
  | 'sycamore'
  | 'palace'
  | 'tent'
  | 'house'
  | 'ashes'
  | 'shore'
  | 'courtyard'
  | 'ladder'
  | 'bones'
  | 'pool'
  | 'lions'
  | 'furnace'
  | 'temple'
  | 'ruins'
  | 'gethsemane'
  | 'touch'
  | 'waves'
  | 'deep'
  | 'chariots'
  | 'redsea'
  | 'loaves'
  | 'jar'
  | 'table'
  | 'ark'
  // ambientazioni delle storie aggiunte
  | 'redshore'
  | 'stable'
  | 'shepherds'
  | 'moriah'
  | 'jabbok'
  | 'manna'
  | 'rephidim'
  | 'sanctuary'
  | 'jericho'
  | 'roof'
  | 'upperroom';

/** Nomi delle icone (lucide) usate nei contenuti; la mappa è in components/ContentIcon.tsx */
export type IconName =
  | 'cloud-rain'
  | 'user'
  | 'shield'
  | 'wind'
  | 'sprout'
  | 'heart'
  | 'flag'
  | 'mountain'
  | 'sunrise'
  | 'flame'
  | 'zap'
  | 'undo'
  | 'scale'
  | 'refresh'
  | 'handshake'
  | 'cloud-lightning'
  | 'star'
  | 'sun'
  | 'sparkles'
  | 'signpost'
  | 'feather'
  | 'moon'
  | 'bed'
  | 'trophy'
  | 'book-open'
  | 'target'
  | 'home'
  | 'users'
  | 'gift'
  | 'activity'
  | 'compass'
  | 'anchor'
  | 'hourglass'
  | 'leaf'
  | 'cross'
  | 'dove'
  | 'candle'
  | 'briefcase';

/** Versetto annotato della libreria: base per Momenti, versetto del giorno, assistente, temi. */
export interface VerseEntry {
  ref: Ref;
  /** Spiegazione semplice: che cosa dice il versetto, nel suo contesto. */
  explanation: string;
  /** Significato spirituale. */
  meaning: string;
  /** Applicazione concreta nella vita di ogni giorno. */
  application: string;
  topics: string[];
}

export interface Moment {
  id: string;
  title: string;
  short: string;
  icon: IconName;
  scene: SceneName;
  intro: string;
  /** 5-10 riferimenti presenti nella libreria dei versetti */
  verses: Ref[];
  stories: string[];
  psalms: number[];
  prayers: string[];
  reflection: string[];
  encouragement: string;
  prayer: string[];
  /** Parole chiave (radici, senza accenti) per l'assistente "Parla con la Parola" */
  keywords: string[];
}

/** Blocco del racconto: paragrafo in parafrasi oppure citazione testuale della Scrittura. */
export type StoryBlock = string | { v: Ref };

export interface KeyPassage {
  ref: Ref;
  title: string;
  text: string;
}

export interface VideoLink {
  /** ID di un video YouTube verificato (incorporato con youtube-nocookie). */
  youtubeId: string;
  title: string;
  channel: string;
  /** Data della verifica manuale dell'esistenza e della pertinenza del video. */
  verifiedAt: string;
}

/** Emozioni con cui si può cercare una storia («mi sento…»). */
export type Emotion =
  | 'paura'
  | 'ansia'
  | 'solitudine'
  | 'tristezza'
  | 'scoraggiamento'
  | 'dubbio'
  | 'colpa'
  | 'rabbia'
  | 'stanchezza'
  | 'smarrimento'
  | 'speranza'
  | 'fiducia'
  | 'coraggio'
  | 'gratitudine'
  | 'gioia'
  | 'pace'
  | 'amore'
  | 'perdono';

/** Quello che di una storia serve a elenchi, filtri, personaggi e Home. */
export interface StoryHead {
  id: string;
  title: string;
  testament: 'AT' | 'NT';
  period: string;
  characters: string[];
  teachings: string[];
  scene: SceneName;
  passage: Passage;
  summary: string;
  keyVerse: Ref;
  /** emozioni per cui la storia può aiutare (ricerca per emozione) */
  emotions?: Emotion[];
}

/** La storia completa: si carica quando si apre (src/content/loadStory.ts). */
export interface Story extends StoryHead {
  context: string[];
  narrative: StoryBlock[];
  keyPassages: KeyPassage[];
  meaning: string[];
  lessons: string[];
  application: string[];
  prayer: string[];
  videos?: VideoLink[];
  /** «In parole semplici»: spiegazione per chi non conosce la Bibbia */
  simple?: string[];
  /** versetti collegati (oltre al versetto chiave e alle citazioni del racconto) */
  related?: Ref[];
  /** domande di riflessione personale */
  questions?: string[];
  /** quando è avvenuta, in modo prudente («XIX–XVIII sec. a.C., date discusse») */
  when?: string;
}

/** La versione leggera, generata da scripts/build-light.mjs: i dati per gli elenchi e le quattro righe della storia del giorno. */
export interface StoryLight extends StoryHead {
  /** il file con la storia completa e i suoi versetti */
  file: string;
}

/** Parti della scheda aggiunte alle storie scritte prima (src/content/storyExtras.ts). */
export type StoryExtra = Required<Pick<Story, 'simple' | 'related' | 'questions' | 'emotions' | 'when'>>;

/** Una voce del catalogo: l'id di una storia, oppure l'id con il titolo con cui la presenta quella categoria. */
export type CatalogItem = string | { id: string; as: string };

/** Categoria del catalogo degli episodi (Antico e Nuovo Testamento, in ordine cronologico). */
export interface CatalogCategory {
  id: string;
  testament: 'AT' | 'NT';
  title: string;
  description: string;
  scene: SceneName;
  items: CatalogItem[];
}

/** Personaggio del catalogo: la stessa figura (aspetto, abiti) compare in tutte le scene e in tutti gli stili. */
export interface Character {
  /** identificativo nell'indirizzo della pagina (/personaggi/<id>) */
  id: string;
  /** nome con cui si presenta il personaggio */
  name: string;
  /** altri modi in cui compare nel campo `characters` delle storie («Simon Pietro», «Pietro»): servono ad associare le storie */
  aliases?: string[];
  /** chi è, in una riga, secondo il testo biblico (ciò che è tradizione o ipotesi è detto) */
  role: string;
  /** aspetto nelle animazioni (chiave di LOOKS in components/Figures.tsx); senza chiave si mostra l'iniziale */
  look?: string;
  /** dove compare (alcune figure, come l'angelo del Signore, stanno in entrambi) */
  testament: 'AT' | 'NT' | 'AT+NT';
  /** persona (default), gruppo di persone o figura di una parabola (racconto di Gesù, non un fatto di cronaca) */
  kind?: 'persona' | 'gruppo' | 'parabola';
}

/** Argomenti per cui si cercano i salmi (un salmo ne ha uno o più). */
export type PsalmTopic =
  | 'protezione'
  | 'fiducia'
  | 'coraggio'
  | 'ansia'
  | 'paura'
  | 'solitudine'
  | 'sofferenza'
  | 'pentimento'
  | 'gratitudine'
  | 'lode'
  | 'speranza'
  | 'pace'
  | 'perdono'
  | 'giustizia';

export interface Psalm {
  number: number;
  title: string;
  /** argomenti per la ricerca; il primo è il principale */
  topics: PsalmTopic[];
  /** spiegazione semplice, in una o due frasi */
  summary: string;
  keyVerse: Ref;
  /** approfondimento: il salmo letto con calma */
  explanation: string[];
  context?: string;
  why?: string;
  when: string[];
  reflection?: string[];
  prayer: string[];
  featured?: boolean;
}

/** Quanto serve negli elenchi (vedi scripts/build-light.mjs). */
export type PsalmLight = Pick<Psalm, 'number' | 'title' | 'topics' | 'summary' | 'keyVerse' | 'featured'>;

export type PrayerCategory =
  | 'mattino'
  | 'sera'
  | 'notte'
  | 'ansia'
  | 'protezione'
  | 'famiglia'
  | 'figli'
  | 'salute'
  | 'difficolta'
  | 'paura'
  | 'serenita'
  | 'perdono'
  | 'grazie'
  | 'partita'
  | 'esame'
  | 'lavoro'
  | 'coraggio'
  | 'ripartire'
  | 'dubbi';

/** Come si sente chi prega: serve a proporre la preghiera più vicina a quel momento. */
export type FeelingId =
  | 'nervoso'
  | 'pensieri'
  | 'fallire'
  | 'altezza'
  | 'deludere'
  | 'pressione'
  | 'insicurezza'
  | 'confronto'
  | 'solitudine'
  | 'vuoto'
  | 'tristezza'
  | 'stanchezza'
  | 'colpa'
  | 'delusione'
  | 'rabbia'
  | 'gratitudine'
  | 'speranza';

/** Tratti del carattere scelti da chi usa l'app (restano sul dispositivo). */
export type TraitId = 'sensibile' | 'esigente' | 'tenace' | 'riservato' | 'generoso' | 'impulsivo' | 'pensieroso' | 'responsabile';

export interface Prayer {
  id: string;
  title: string;
  icon: IconName;
  group: PrayerCategory;
  intro: string;
  verses: Ref[];
  text: string[];
  /** per chi si sente così */
  feelings?: FeelingId[];
  /** per chi è fatto così */
  traits?: TraitId[];
  /** preghiera brevissima, da dire in pochi secondi */
  short?: boolean;
  /** giorno della settimana a cui è legata (0 = domenica): negli altri giorni non viene proposta */
  weekday?: number;
  /** presuppone un fatto preciso (una sconfitta, un infortunio…): si trova nell'elenco, ma non viene proposta per prima */
  occasion?: boolean;
}

export interface Theme {
  id: string;
  title: string;
  icon: IconName;
  scene: SceneName;
  intro: string;
  verses: Ref[];
  stories: string[];
  explanation: string[];
  reflection: string[];
  /** Messaggio realistico: cosa la fede non promette e cosa offre. */
  realism: string;
  practice: string;
  prayer: string[];
}

export interface PathDay {
  title: string;
  ref: Ref;
  explanation: string;
  reflection: string;
  prayer: string;
  exercise: string;
}

export interface SpiritualPath {
  id: string;
  title: string;
  subtitle: string;
  icon: IconName;
  scene: SceneName;
  description: string;
  days: PathDay[];
}

export interface Thought {
  text: string;
  ref?: Ref;
}

export interface PsalmTopicInfo {
  id: PsalmTopic;
  title: string;
  description: string;
  icon: IconName;
}

/** Approfondimento di un salmo (es. Salmo 91). */
export interface PsalmStudy {
  number: number;
  title: string;
  intro: string[];
  sections: { title: string; refs: Ref[]; text: string[] }[];
  cautions: { title: string; text: string }[];
  practice: string[];
  prayer: string[];
}

export interface PrayerGroupInfo {
  id: PrayerCategory;
  title: string;
  description: string;
  icon: IconName;
}

/* ---------- Video-racconti ---------- */

export type VideoTheme = 'solitudine' | 'motivazione' | 'difficolta' | 'insicurezza';

/**
 * Tipo di scena di un video-racconto, mostrato sullo schermo:
 * - intro: apertura rivolta a chi guarda
 * - story: racconto semplice e fedele (parafrasi, NON testo biblico)
 * - word: citazione testuale della Riveduta (solo `ref`, il testo viene dalla Bibbia)
 * - message: il messaggio per oggi (interpretazione)
 * - prayer: preghiera originale di La Parola
 */
export type VideoSceneKind = 'intro' | 'story' | 'word' | 'message' | 'prayer';

export type VideoMotion = 'in' | 'out' | 'left' | 'right';

export interface VideoScene {
  kind: VideoSceneKind;
  scene: SceneName;
  /** testo narrato e mostrato come sottotitolo (tutte le scene tranne `word`) */
  text?: string;
  /** solo per `word`: riferimento del versetto citato */
  ref?: Ref;
  /** movimento dell'inquadratura; se assente si alterna automaticamente */
  motion?: VideoMotion;
}

/** Quello che di un video serve a elenchi, schede e ricerca. */
export interface VideoHead {
  id: string;
  /** storia dell'app collegata (pagina "Storie bibliche"), se esiste */
  storyId?: string;
  title: string;
  /** "Quando ti senti…" */
  tagline: string;
  theme: VideoTheme;
  /** momenti dell'app in cui proporre il video */
  moments: string[];
  passage: Passage;
  /** nota di attenzione mostrata sotto il video (es. pensieri di morte) */
  care?: string;
}

/** Il racconto completo, scena per scena (src/content/videos.ts): lo usa solo la versione illustrata. */
export interface VideoStory extends VideoHead {
  scenes: VideoScene[];
}

/** La versione leggera, generata da scripts/build-light.mjs. */
export interface VideoLight extends VideoHead {
  /** impronta del copione: il cartone vale solo se è stato fatto con questo testo */
  hash: string;
  /** durata della narrazione in minuti */
  minutes: number;
  /** l'ambiente che più distingue la storia */
  cover: SceneName;
}
