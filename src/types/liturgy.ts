import type { Ref } from './content';

/** Anno del Lezionario festivo: ogni anno un Vangelo diverso (A Matteo, B Marco, C Luca). */
export type YearLetter = 'A' | 'B' | 'C';

export type LiturgicalColor = 'verde' | 'viola' | 'bianco' | 'rosso' | 'rosa';
export type LiturgicalTime = 'avvento' | 'natale' | 'ordinario' | 'quaresima' | 'pasqua' | 'triduo';

/** Una lettura della Messa: citazione del Lezionario italiano e versetti della Riveduta da mostrare. */
export interface MassReading {
  /** citazione ufficiale, es. "Is 63,16b-17.19b; 64,2-7" */
  label: string;
  /** versetti (interi) nella numerazione della Riveduta */
  refs: Ref[];
  /** brano di un libro che la Riveduta non contiene: traduzione dell'app */
  deutero?: string;
}

export interface MassPsalm extends MassReading {
  refrain: string;
  refrainRef: Ref | null;
}

export interface MassReadings {
  first: MassReading;
  psalm: MassPsalm;
  second: MassReading;
  gospel: MassReading;
  /** versetto per l'acclamazione al Vangelo */
  acclamation: Ref[];
}

/** Una celebrazione in un giorno preciso. */
export interface Celebration {
  /** es. "2026-12-27", con suffisso se nello stesso giorno ce n'è più d'una */
  key: string;
  date: Date;
  /** chiave del Lezionario: "avv1", "to14", "natale"... */
  id: string;
  year: YearLetter;
  name: string;
  /** seconda riga del titolo, se serve */
  detail?: string;
  time: LiturgicalTime;
  color: LiturgicalColor;
  sunday: boolean;
}

/** Testi originali scritti per una celebrazione. */
export interface MassProper {
  /** il tema in poche parole */
  theme: string;
  /** preghiera iniziale (paragrafi) */
  opening: string[];
  /** riflessione sulle letture (paragrafi) */
  reflection: string[];
  /** intenzioni della preghiera dei fedeli */
  intentions: string[];
  /** un impegno concreto per la settimana */
  step: string;
}

export type MassPart = 'inizio' | 'parola' | 'eucaristia' | 'comunione' | 'congedo';
export type Posture = 'in piedi' | 'seduti' | 'in ginocchio';

/** Da dove viene un testo: serve a non confondere mai Bibbia, tradizione e testi dell'app. */
export type MassSource = 'bibbia' | 'traduzione' | 'tradizione' | 'originale';

export type MassBlock =
  /** parole dette da chi guida, da tutti o a cori alterni */
  | { kind: 'dialogo'; lines: { who: 'guida' | 'tutti'; text: string }[]; source?: MassSource }
  | { kind: 'testo'; paragraphs: string[]; source: MassSource; who?: 'tutti' | 'guida'; note?: string }
  | { kind: 'latino'; title: string; text: string }
  /** indicazione per chi prega; "ascolto" se va letta anche ad alta voce */
  | { kind: 'nota'; text: string; ascolto?: boolean }
  | { kind: 'lettura'; intro: string; reading: MassReading; close: { who: 'guida' | 'tutti'; text: string }[] }
  | { kind: 'salmo'; psalm: MassPsalm }
  | { kind: 'versetto'; refs: Ref[]; label?: string }
  | { kind: 'silenzio'; text: string; seconds: number }
  | { kind: 'intenzioni'; items: string[]; response: string };

export interface MassStep {
  id: string;
  part: MassPart;
  title: string;
  posture?: Posture;
  blocks: MassBlock[];
}
