import type { Ref } from '@/types/content';

/**
 * Contratto dell'assistente "Parla con la Parola".
 * Oggi è implementato da un motore locale (nessun servizio esterno, funziona offline).
 * In futuro si potrà aggiungere un provider basato su AI che rispetti lo stesso formato:
 * la UI distingue sempre testo biblico, riflessione e preghiera originale.
 */
export interface AssistantVerse {
  ref: Ref;
  /** Spiegazione semplice (riflessione, non testo biblico). */
  explanation: string;
}

export interface AssistantLink {
  title: string;
  subtitle?: string;
  href: string;
}

export interface AssistantResponse {
  kind: 'answer' | 'unclear';
  /** Messaggio di vicinanza iniziale (riflessione). */
  opening: string;
  /** Tema riconosciuto (Momento). */
  topic?: { id: string; title: string };
  /** Altri temi possibili, per affinare la risposta. */
  alternatives: { id: string; title: string }[];
  verses: AssistantVerse[];
  story?: AssistantLink & { summary: string };
  /** Preghiera originale specifica. */
  prayer?: { title: string; text: string[]; href?: string };
  hope?: string;
  /** Contenuti collegati (preghiere, percorsi, salmi, temi). */
  related: AssistantLink[];
  /** Presente se nel testo ci sono segnali di pericolo: va mostrato per primo. */
  crisis?: CrisisInfo;
}

export interface CrisisInfo {
  message: string;
  contacts: { label: string; number: string; note: string }[];
}

export interface AssistantProvider {
  id: string;
  name: string;
  /** true se il provider richiede connessione/servizi esterni */
  remote: boolean;
  respond(input: string): Promise<AssistantResponse>;
}
