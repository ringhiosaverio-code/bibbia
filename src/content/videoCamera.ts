/**
 * Regia scritta a mano per alcuni video-racconti (indice della scena → movimenti di camera).
 * Le scene non elencate qui usano la regia automatica (src/lib/camera.ts, autoSpec), che sceglie
 * l'inquadratura dai personaggi della scena e da chi viene nominato nel testo.
 * Sintassi: vedi il commento all'inizio di src/lib/camera.ts.
 */
export const VIDEO_CAMERA: Record<string, Record<number, string>> = {
  'davide-e-golia': {
    // 1. la valle: dall'alto verso il campo di battaglia
    0: 'crane',
    // Davide pastore, poi Isai, Samuele ed Eliab
    1: 'push davide full>medium @.32, group isai samuele eliab',
    2: 'push samuele full>medium',
    // Davide arriva di corsa ed è unto da Samuele
    3: 'group @.5, two samuele davide',
    // 2. il gigante: i due eserciti, la statura di Golia, la paura dei soldati
    4: 'wide @.28, tilt golia @.72, push soldato full>medium',
    // 3. Davide: arriva al campo e parla con Saul
    5: 'track davide full @.55, two davide saul',
    6: 'push davide medium>close',
    7: 'two saul davide @.45, push davide full>medium',
    // 4. il confronto
    8: 'push davide medium>close @.45, two davide golia',
    // 5. il finale: la corsa, la pietra, il gigante a terra, la camera si allontana
    9: 'track davide full @.38, push golia full @.8, pull golia full',
    // 6. il significato: immagini più tranquille (regia automatica: verso la luce)
  },
  zaccheo: {
    // la folla che gli impedisce di vedere, la corsa, Zaccheo sul sicomoro
    2: 'group @.52, track zaccheo full @.62, on zaccheo full',
  },
  gerico: {
    // il grido e le trombe, poi le mura che crollano
    6: 'group @.42, push mura full @.62, on mura full',
  },
  risurrezione: {
    // la luce, la pietra rotolata, l'angelo seduto, le guardie a terra
    4: 'light @.42, group',
  },
  ester: {
    // Ester nel cortile e il re che le tende lo scettro
    8: 'two ester assuero',
  },
  giuseppe: {
    // i fratelli, i mercanti, Giuseppe portato in Egitto
    2: 'group @.68, track giuseppe full',
    // Giuseppe e il coppiere; il coppiere se ne va e lo dimentica
    6: 'two giuseppe coppiere @.66, push giuseppe full>medium',
    // Giuseppe spiega i sogni e si inchina davanti al faraone
    7: 'two giuseppe faraone',
  },
  rut: {
    // Naomi, poi le due nuore rimaste vedove; infine Naomi sola
    2: 'group @.6, push naomi full>close',
  },
  'giacobbe-betel': {
    // Esaù che lo odia, la madre che gli dice di fuggire, la fuga
    1: 'group @.6, track giacobbe full',
  },
  getsemani: {
    // Giuda e i soldati, l'arresto, i discepoli che fuggono
    9: 'group @.64, track pietro full',
  },
  'maria-maddalena': {
    // Maria al sepolcro aperto, la corsa da Pietro e Giovanni, i due che arrivano
    2: 'two maddalena pietratomba @.5, track maddalena full @.7, group',
  },
  lazzaro: {
    1: 'group',
  },
  'paolo-e-sila': {
    // il terremoto: le porte che si aprono, i ceppi che cadono
    5: 'group',
  },
  'pietro-rinnegamento': {
    // l'arresto, poi Pietro che segue da lontano e si siede al fuoco
    4: 'track soldato full @.45, track pietro full',
    // lo sguardo di Gesù, poi Pietro che piange
    6: 'two gesu pietro @.5, push pietro full>close',
  },
  tommaso: {
    1: 'push gesu full>medium @.38, group',
  },
  'mar-rosso': {
    // Mosè stende la mano, poi le acque che si dividono e il popolo che passa
    6: 'push mose full>medium @.3, wide',
    // le acque che si richiudono sui carri, poi il popolo salvo
    7: 'wide @.62, two folla mose',
  },
  'pietro-carcere': {
    // l'angelo nella cella, l'angelo che sveglia Pietro, le catene che cadono
    4: 'on angelo full @.35, two angelo pietro @.78, on pietro full',
    // Rode e gli altri increduli, poi Pietro che entra
    8: 'two rode folla @.48, group',
  },
  // storie nuove del Nuovo Testamento: campo largo dove entra o si muove qualcuno
  'annuncio-a-maria': { 0: 'wide', 4: 'wide' },
  tentazioni: { 7: 'wide' },
  'nozze-di-cana': { 4: 'wide' },
  'buon-samaritano': { 3: 'wide', 6: 'wide' },
  'donna-che-tocca-il-mantello': { 2: 'wide' },
  seminatore: { 0: 'wide' },
  crocifissione: { 1: 'wide', 2: 'wide' },
};

/**
 * Atmosfera della musica scritta a mano per alcune scene (le altre si ricavano dal tipo di scena e da ciò
 * che fanno i personaggi: src/lib/soundtrack.ts, sceneMood).
 */
export const VIDEO_MUSIC: Record<string, Record<number, import('@/lib/soundtrack').Mood>> = {
  'davide-e-golia': { 0: 'tension', 3: 'wonder', 4: 'tension', 5: 'tension', 8: 'tension', 9: 'triumph' },
};
