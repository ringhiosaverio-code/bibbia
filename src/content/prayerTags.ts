import type { FeelingId, IconName, TraitId } from '@/types/content';

/**
 * Stati d'animo e tratti del carattere per le preghiere su misura.
 * Le frasi sono in prima persona e non danno per scontato chi le legge.
 */
export const FEELINGS: { id: FeelingId; label: string; icon: IconName }[] = [
  { id: 'nervoso', label: 'Nervosismo', icon: 'zap' },
  { id: 'altezza', label: 'Paura di non essere all\'altezza', icon: 'mountain' },
  { id: 'fallire', label: 'Paura di fallire', icon: 'target' },
  { id: 'deludere', label: 'Paura di deludere chi amo', icon: 'heart' },
  { id: 'pressione', label: 'Pressione addosso', icon: 'anchor' },
  { id: 'pensieri', label: 'Troppi pensieri', icon: 'wind' },
  { id: 'insicurezza', label: 'Insicurezza', icon: 'feather' },
  { id: 'confronto', label: 'Mi confronto con gli altri', icon: 'users' },
  { id: 'colpa', label: 'Non riesco a perdonarmi', icon: 'undo' },
  { id: 'solitudine', label: 'Solitudine', icon: 'user' },
  { id: 'vuoto', label: 'Poca motivazione', icon: 'sprout' },
  { id: 'tristezza', label: 'Tristezza', icon: 'cloud-rain' },
  { id: 'stanchezza', label: 'Stanchezza', icon: 'bed' },
  { id: 'delusione', label: 'Delusione', icon: 'cloud-lightning' },
  { id: 'rabbia', label: 'Rabbia', icon: 'flame' },
  { id: 'gratitudine', label: 'Gratitudine', icon: 'gift' },
  { id: 'speranza', label: 'Voglia di ricominciare', icon: 'refresh' },
];

export const TRAITS: { id: TraitId; label: string }[] = [
  { id: 'sensibile', label: 'Sento tutto molto forte' },
  { id: 'esigente', label: 'Pretendo molto da me' },
  { id: 'pensieroso', label: 'Penso e ripenso' },
  { id: 'tenace', label: 'Non mollo facilmente' },
  { id: 'riservato', label: 'Tengo le cose dentro' },
  { id: 'generoso', label: 'Penso prima agli altri' },
  { id: 'responsabile', label: 'Mi sento responsabile di tutto' },
  { id: 'impulsivo', label: 'Mi accendo in fretta' },
];

export const FEELING_LABEL = new Map(FEELINGS.map((f) => [f.id, f.label]));
export const TRAIT_LABEL = new Map(TRAITS.map((t) => [t.id, t.label]));

/** Come sei e come ti senti: scelto da chi usa l'app, salvato solo sul dispositivo. */
export interface PrayerProfile {
  feelings: FeelingId[];
  traits: TraitId[];
}

/** Punto di partenza, sempre modificabile dalla pagina «Preghiere per te». */
export const DEFAULT_PROFILE: PrayerProfile = {
  feelings: ['nervoso', 'altezza', 'fallire', 'deludere'],
  traits: ['sensibile', 'esigente', 'pensieroso'],
};
