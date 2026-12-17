/**
 * Numerazione dei Salmi.
 *
 * La Riveduta (come la Bibbia ebraica e le Bibbie protestanti) usa la numerazione ebraica.
 * La Bibbia greca (Settanta), la Vulgata e la liturgia cattolica tradizionale ne usano un'altra:
 * dal Salmo 10 al 146 il numero è spesso più basso di uno. Questo aiuto serve a non confondersi.
 */

/** Numero (o numeri) del salmo nella numerazione greco-latina; `null` se coincide con quella ebraica. */
export function greekPsalmNumber(n: number): string | null {
  if (n <= 8 || n >= 148) return null;
  if (n === 9 || n === 10) return '9';
  if (n >= 11 && n <= 113) return String(n - 1);
  if (n === 114 || n === 115) return '113';
  if (n === 116) return '114-115';
  if (n >= 117 && n <= 146) return String(n - 1);
  if (n === 147) return '146-147';
  return null;
}

/** Frase da mostrare in ogni scheda. */
export function psalmNumberingNote(n: number): string {
  const g = greekPsalmNumber(n);
  if (!g) return `Numerazione ebraica (quella della Riveduta). Per questo salmo coincide con la numerazione greco-latina della liturgia cattolica.`;
  return `Numerazione ebraica (quella della Riveduta). Nella numerazione greco-latina, usata dalla liturgia cattolica, è il Salmo ${g}.`;
}

/** Spiegazione generale, per la pagina dell'elenco. */
export const PSALM_NUMBERING_INTRO =
  'In questa app i Salmi seguono la numerazione ebraica, la stessa della Bibbia Riveduta e delle Bibbie protestanti. Nelle Bibbie cattoliche e nella liturgia tradizionale (numerazione greco-latina) dal Salmo 10 al 146 il numero è di solito più basso di uno: nel Salmo 23 della Riveduta, per esempio, è il Salmo 22. In ogni scheda trovi indicato anche l\'altro numero.';
