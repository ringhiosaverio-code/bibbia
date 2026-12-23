import { DEUTERO } from '@/content/liturgy/deutero';
import {
  AFTER_COMMUNION,
  AGNUS_LA,
  ANIMA_CHRISTI,
  CREED,
  GLORIA_IT,
  GLORIA_LA,
  OFFERING,
  PADRE_NOSTRO,
  PENITENTIAL,
  PRAYER_RESPONSE,
  SANCTUS_LA,
  SEQUENCE_EASTER,
  SEQUENCE_PENTECOST,
  SILENCE_AFTER_WORD,
  SPIRITUAL_COMMUNION,
  THANKSGIVING,
} from '@/content/liturgy/ordinary';
import { PROPERS } from '@/content/liturgy/proper';
import { SEASON_PROPER } from '@/content/liturgy/seasonal';
import { PALM_ENTRANCE, readingIntro, readingsOf } from '@/lib/liturgy';
import type { Celebration, MassBlock, MassPart, MassProper, MassReading, MassStep, Posture } from '@/types/liturgy';

/**
 * Costruisce la celebrazione passo per passo: riti, letture, preghiere, silenzi.
 * Le letture arrivano dal Lezionario (src/content/liturgy/lectionary.json), i testi originali
 * dai formulari della domenica o, se non ci sono ancora, da quelli del tempo liturgico.
 */

export const PART_TITLE: Record<MassPart, string> = {
  inizio: 'Riti di introduzione',
  parola: 'Liturgia della Parola',
  eucaristia: 'Liturgia eucaristica',
  comunione: 'Riti di comunione',
  congedo: 'Riti di conclusione',
};

/** Numero della settimana: fa ruotare i testi del tempo liturgico senza ripetizioni vicine. */
const weekIndex = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / (7 * 86400000));
const pick = <T,>(list: T[], n: number): T => list[((n % list.length) + list.length) % list.length];

export function properOf(c: Celebration): { proper: MassProper; own: boolean } {
  const own = PROPERS[`${c.id}-${c.year}`] ?? PROPERS[c.id];
  if (own) return { proper: own, own: true };
  return { proper: pick(SEASON_PROPER[c.time], weekIndex(c.date)), own: false };
}

const NO_GLORIA = new Set(['ceneri', 'venerdi', 'defunti']);
const NO_CREED = new Set(['ceneri', 'giovedi', 'venerdi', 'veglia', 'defunti']);

export const hasGloria = (c: Celebration) => !NO_GLORIA.has(c.id) && c.time !== 'quaresima' && (c.time !== 'avvento' || c.id === 'immacolata');
export const hasCreed = (c: Celebration) => !NO_CREED.has(c.id);
export const hasAlleluia = (c: Celebration) => c.time !== 'quaresima' && c.id !== 'giovedi' && c.id !== 'venerdi';

const step = (id: string, part: MassPart, title: string, posture: Posture | undefined, blocks: MassBlock[]): MassStep => ({ id, part, title, posture, blocks });
const said = (...lines: [who: 'guida' | 'tutti', text: string][]): MassBlock => ({ kind: 'dialogo', lines: lines.map(([who, text]) => ({ who, text })) });
const GREETING: [who: 'guida' | 'tutti', text: string][] = [
  ['guida', 'Il Signore sia con voi.'],
  ['tutti', 'E con il tuo spirito.'],
];

function readingStep(id: string, title: string, r: MassReading): MassStep {
  return step(id, 'parola', title, 'seduti', [
    {
      kind: 'lettura',
      intro: readingIntro(r),
      reading: r,
      close: [
        { who: 'guida', text: 'Parola di Dio.' },
        { who: 'tutti', text: 'Rendiamo grazie a Dio.' },
      ],
    },
  ]);
}

function opening(c: Celebration, proper: MassProper): MassStep {
  return step('colletta', 'inizio', 'Preghiera iniziale', 'in piedi', [
    said(['guida', 'Preghiamo.']),
    { kind: 'silenzio', text: 'Un attimo di silenzio: metti davanti a Dio la persona o la cosa che ti sta più a cuore.', seconds: 20 },
    { kind: 'testo', paragraphs: proper.opening, source: 'originale', who: 'guida' },
    ...(c.id === 'venerdi' ? [] : [said(['tutti', 'Amen.'])]),
  ]);
}

function introduction(c: Celebration, proper: MassProper): MassStep[] {
  const n = weekIndex(c.date);
  const out: MassStep[] = [
    step('segno', 'inizio', 'Nel nome del Padre', 'in piedi', [
      { kind: 'nota', text: 'Fermati un momento. Lascia fuori la fretta: sei davanti a Dio, così come sei oggi. Fai con calma il segno della croce.', ascolto: true },
      said(
        ['guida', 'Nel nome del Padre e del Figlio e dello Spirito Santo.'],
        ['tutti', 'Amen.'],
        ['guida', "La grazia del Signor Gesù Cristo e l'amore di Dio e la comunione dello Spirito Santo siano con tutti voi."],
        ['tutti', 'E con il tuo spirito.'],
      ),
    ]),
  ];
  if (c.id === 'palme')
    out.push(
      step('ingresso', 'inizio', 'Gesù entra a Gerusalemme', 'in piedi', [
        { kind: 'nota', text: "Oggi, prima della Messa, si benedicono i rami d'ulivo e di palma e si cammina insieme verso la chiesa. Se hai un ramo, tienilo in mano.", ascolto: true },
        { kind: 'lettura', intro: readingIntro(PALM_ENTRANCE[c.year]), reading: PALM_ENTRANCE[c.year], close: [{ who: 'guida', text: 'Parola del Signore.' }, { who: 'tutti', text: 'Lode a te, o Cristo.' }] },
      ]),
    );
  if (c.id !== 'ceneri') {
    const [a, b, d] = pick(PENITENTIAL[c.time], n);
    out.push(
      step('perdono', 'inizio', 'Chiediamo perdono', 'in piedi', [
        { kind: 'silenzio', text: 'Ripensa alla settimana passata, senza scuse e senza accusarti più di quanto faccia Dio.', seconds: 30 },
        said(
          ['guida', `${a}, abbi pietà di noi.`],
          ['tutti', 'Signore, pietà.'],
          ['guida', `${b}, abbi pietà di noi.`],
          ['tutti', 'Cristo, pietà.'],
          ['guida', `${d}, abbi pietà di noi.`],
          ['tutti', 'Signore, pietà.'],
          ['guida', 'Dio onnipotente abbia misericordia di noi, ci perdoni i peccati e ci porti alla vita eterna.'],
          ['tutti', 'Amen.'],
        ),
        { kind: 'nota', text: "Se lo sai a memoria, qui puoi dire il «Confesso a Dio onnipotente». In greco si canta «Kyrie, eleison»: Signore, abbi pietà. Questa preghiera non sostituisce la Confessione." },
      ]),
    );
  }
  if (hasGloria(c))
    out.push(
      step('gloria', 'inizio', 'Gloria a Dio', 'in piedi', [
        { kind: 'testo', paragraphs: GLORIA_IT, source: 'tradizione', who: 'tutti', note: 'Inno antichissimo (almeno IV secolo), qui in una traduzione letterale dal latino: in chiesa si usa il testo del Messale.' },
        { kind: 'latino', title: 'In latino', text: GLORIA_LA },
      ]),
    );
  out.push(opening(c, proper));
  return out;
}

function vigilOpening(proper: MassProper, c: Celebration): MassStep[] {
  return [
    step('luce', 'inizio', 'La luce nella notte', 'in piedi', [
      { kind: 'nota', text: 'La Veglia comincia al buio, attorno a un fuoco: da lì si accende il cero pasquale, e la luce passa di candela in candela. Se puoi, spegni la lampada e accendi una candela.', ascolto: true },
      said(['guida', 'Cristo, luce del mondo.'], ['tutti', 'Rendiamo grazie a Dio.']),
      {
        kind: 'testo',
        source: 'tradizione',
        who: 'guida',
        paragraphs: [
          'Esulti ormai il coro degli angeli nei cieli, esultino i misteri di Dio, e la tromba annunci la salvezza per la vittoria di un così grande Re.',
          "O notte davvero beata, la sola che ha conosciuto il tempo e l'ora in cui Cristo è risorto dai morti! O felice colpa, che ha meritato un Redentore così grande! O notte in cui il cielo si unisce alla terra, Dio all'uomo!",
        ],
        note: "Alcune righe dell'Exsultet, l'annuncio pasquale cantato dalla Chiesa da più di millequattrocento anni: traduzione dal latino.",
      },
    ]),
    opening(c, proper),
    { ...readingStep('veglia1', 'La creazione', { label: 'Gen 1,1–2,2', refs: ['GEN 1:1-31', 'GEN 2:1-2'] }) },
    { ...readingStep('veglia2', 'Il sacrificio di Isacco', { label: 'Gen 22,1-18', refs: ['GEN 22:1-18'] }) },
    { ...readingStep('veglia3', 'Il passaggio del mare', { label: 'Es 14,15–15,1', refs: ['EXO 14:15-31', 'EXO 15:1'] }) },
    step('gloria', 'parola', 'Gloria a Dio', 'in piedi', [
      { kind: 'nota', text: "Nella Veglia le letture dell'Antico Testamento sono sette, ciascuna con il suo salmo: qui ne trovi tre, compresa quella dell'Esodo, che non si omette mai. Ora suonano le campane, mute da giovedì." },
      { kind: 'testo', paragraphs: GLORIA_IT, source: 'tradizione', who: 'tutti' },
      { kind: 'latino', title: 'In latino', text: GLORIA_LA },
    ]),
  ];
}

function gospelStep(c: Celebration, gospel: MassReading, acclamation: string[]): MassStep {
  const passion = c.id === 'palme' || c.id === 'venerdi';
  const cry = hasAlleluia(c) ? 'Alleluia, alleluia.' : 'Lode e onore a te, Signore Gesù!';
  return step('vangelo', 'parola', passion ? 'La Passione del Signore' : 'Vangelo', 'in piedi', [
    said(['tutti', cry]),
    { kind: 'versetto', refs: acclamation },
    said(['tutti', cry], ...(passion ? [] : ([...GREETING, ['guida', `${readingIntro(gospel)}.`], ['tutti', 'Gloria a te, o Signore.']] as ['guida' | 'tutti', string][]))),
    ...(passion ? [{ kind: 'nota', text: 'Il racconto è lungo: leggilo con calma, anche in più momenti. Quando arrivi alla morte di Gesù, fermati in silenzio.', ascolto: true } as MassBlock] : []),
    {
      kind: 'lettura',
      intro: passion ? `${readingIntro(gospel)} · Passione di nostro Signore Gesù Cristo` : readingIntro(gospel),
      reading: gospel,
      close: [
        { who: 'guida', text: 'Parola del Signore.' },
        { who: 'tutti', text: 'Lode a te, o Cristo.' },
      ],
    },
  ]);
}

function word(c: Celebration, proper: MassProper, own: boolean): MassStep[] {
  const r = readingsOf(c.id, c.year);
  const out: MassStep[] = [];
  if (c.id === 'veglia') {
    out.push(readingStep('seconda', 'Epistola', r.second));
    out.push(step('salmo', 'parola', 'Salmo pasquale', 'in piedi', [{ kind: 'salmo', psalm: r.psalm }]));
  } else {
    out.push(readingStep('prima', 'Prima lettura', r.first));
    out.push(step('salmo', 'parola', 'Salmo responsoriale', 'seduti', [{ kind: 'salmo', psalm: r.psalm }]));
    out.push(readingStep('seconda', 'Seconda lettura', r.second));
  }
  const seq = c.id === 'pasqua' ? SEQUENCE_EASTER : c.id === 'pentecoste' ? SEQUENCE_PENTECOST : null;
  if (seq)
    out.push(
      step('sequenza', 'parola', 'Sequenza', 'seduti', [
        { kind: 'testo', paragraphs: seq.italian, source: 'tradizione', who: 'tutti', note: `«${seq.title}», canto medievale: traduzione dal latino.` },
        { kind: 'latino', title: 'In latino', text: seq.latin },
      ]),
    );
  out.push(gospelStep(c, r.gospel, r.acclamation));
  out.push(
    step('riflessione', 'parola', own ? proper.theme : 'Fermati sul Vangelo', 'seduti', [
      { kind: 'testo', paragraphs: proper.reflection, source: 'originale' },
      { kind: 'silenzio', text: pick(SILENCE_AFTER_WORD, weekIndex(c.date)), seconds: 60 },
    ]),
  );
  if (c.id === 'ceneri')
    out.push(
      step('ceneri', 'parola', 'Le ceneri', 'in piedi', [
        { kind: 'nota', text: 'In chiesa ricevi un po\' di cenere sul capo, con una di queste due frasi della Bibbia. Se oggi non puoi andarci, leggile lentamente e chiedi perdono.', ascolto: true },
        { kind: 'versetto', refs: ['MRK 1:15'] },
        { kind: 'versetto', refs: ['GEN 3:19'] },
      ]),
    );
  if (c.id === 'giovedi')
    out.push(
      step('lavanda', 'parola', 'La lavanda dei piedi', 'seduti', [
        { kind: 'nota', text: 'In questo momento il sacerdote lava i piedi ad alcune persone, come fece Gesù. Pensa a chi ha bisogno che tu ti chini.', ascolto: true },
        { kind: 'versetto', refs: ['JHN 13:14-15'] },
        { kind: 'silenzio', text: 'A chi potresti «lavare i piedi» in questi giorni, e chi lasceresti fare con te?', seconds: 60 },
      ]),
    );
  if (c.id === 'veglia')
    out.push(
      step('promesse', 'parola', 'Le promesse del Battesimo', 'in piedi', [
        { kind: 'nota', text: 'Questa notte si rinnovano le promesse del Battesimo, con la candela accesa. Dillo con parole tue: rinuncio al male, voglio vivere da figlio di Dio. Poi professa la fede.', ascolto: true },
        { kind: 'testo', paragraphs: CREED, source: 'tradizione', who: 'tutti', note: 'Simbolo degli Apostoli, nella forma del Catechismo di san Pio X.' },
      ]),
    );
  if (hasCreed(c))
    out.push(
      step('credo', 'parola', 'Professione di fede', 'in piedi', [
        { kind: 'testo', paragraphs: CREED, source: 'tradizione', who: 'tutti', note: 'Simbolo degli Apostoli, nella forma del Catechismo di san Pio X. In chiesa di solito si dice il Credo più lungo, quello di Nicea e Costantinopoli.' },
      ]),
    );
  out.push(
    step('fedeli', 'parola', c.id === 'venerdi' ? 'Preghiera universale' : 'Preghiera dei fedeli', 'in piedi', [
      { kind: 'intenzioni', items: proper.intentions, response: PRAYER_RESPONSE[c.time] },
    ]),
  );
  return out;
}

function eucharist(c: Celebration): MassStep[] {
  const n = weekIndex(c.date);
  const supper: MassReading = c.id === 'giovedi' ? { label: 'Lc 22,14-20', refs: ['LUK 22:14-20'] } : { label: '1Cor 11,23-26', refs: ['1CO 11:23-26'] };
  return [
    step('offerta', 'eucaristia', 'Il pane e il vino', 'seduti', [
      { kind: 'nota', text: "All'altare vengono portati il pane e il vino. È il momento di mettere lì anche la tua vita.", ascolto: true },
      { kind: 'testo', paragraphs: pick([OFFERING[c.time]].flatMap((l) => l.map((t) => [t])), n), source: 'originale', who: 'tutti' },
      { kind: 'silenzio', text: 'Che cosa vuoi offrire oggi? Una fatica, una persona, un grazie.', seconds: 30 },
    ]),
    step('grazie', 'eucaristia', 'Rendiamo grazie', 'in piedi', [
      said(
        ...GREETING,
        ['guida', 'In alto i nostri cuori.'],
        ['tutti', 'Sono rivolti al Signore.'],
        ['guida', 'Rendiamo grazie al Signore, nostro Dio.'],
        ['tutti', 'È cosa buona e giusta.'],
      ),
      { kind: 'testo', paragraphs: [pick(THANKSGIVING[c.time], n)], source: 'originale', who: 'guida' },
      { kind: 'versetto', refs: ['ISA 6:3'], label: 'Il canto degli angeli' },
      { kind: 'versetto', refs: ['MAT 21:9'], label: "Il canto della folla" },
      { kind: 'latino', title: 'Il Santo in latino', text: SANCTUS_LA },
    ]),
    step('cena', 'eucaristia', "Il racconto dell'ultima cena", 'in ginocchio', [
      { kind: 'nota', text: "Nella Messa è il momento più grande: il sacerdote ripete le parole e i gesti di Gesù, e il pane e il vino diventano il suo Corpo e il suo Sangue. Solo la Chiesa, con un sacerdote, può farlo. Qui ascoltiamo il racconto della Bibbia e adoriamo in silenzio.", ascolto: true },
      { kind: 'lettura', intro: readingIntro(supper), reading: supper, close: [] },
      said(['guida', 'Mistero della fede.'], ['tutti', 'Annunciamo la tua morte, Signore, proclamiamo la tua risurrezione, finché tu venga.']),
      {
        kind: 'testo',
        source: 'originale',
        who: 'guida',
        paragraphs: [
          'Ricordati, Padre, della tua Chiesa sparsa in tutto il mondo, del Papa, dei vescovi e di chi ti serve in silenzio.',
          'Ricordati di chi amo e di chi faccio fatica ad amare. Ricordati di chi è morto: accoglilo nella tua luce. Un giorno riuniscici tutti, con Maria, gli apostoli e i santi, alla tua tavola.',
        ],
      },
      { kind: 'silenzio', text: 'Pronuncia dentro di te i nomi delle persone che vuoi affidare a Dio, vive e defunte.', seconds: 40 },
    ]),
  ];
}

function communion(c: Celebration): MassStep[] {
  const n = weekIndex(c.date);
  const good = c.id === 'venerdi';
  const out: MassStep[] = [
    step('padre', 'comunione', 'Padre nostro', 'in piedi', [
      said(['guida', 'Gesù ci ha insegnato a chiamare Dio Padre. Con la sua fiducia diciamo insieme:']),
      { kind: 'testo', paragraphs: [PADRE_NOSTRO], source: 'tradizione', who: 'tutti', note: 'La preghiera è nel Vangelo di Matteo (6,9-13); questa è la forma che si recita oggi in Italia.' },
    ]),
  ];
  if (!good)
    out.push(
      step('pace', 'comunione', 'La pace', 'in piedi', [
        { kind: 'versetto', refs: ['JHN 14:27'] },
        said(['guida', 'La pace del Signore sia sempre con voi.'], ['tutti', 'E con il tuo spirito.']),
        { kind: 'nota', text: 'Pensa a una persona con cui non sei in pace. Non devi risolvere tutto adesso: puoi cominciare augurandole il bene davanti a Dio.', ascolto: true },
      ]),
      step('agnello', 'comunione', 'Agnello di Dio', 'in ginocchio', [
        said(
          ['tutti', 'Agnello di Dio, che togli i peccati del mondo, abbi pietà di noi.'],
          ['tutti', 'Agnello di Dio, che togli i peccati del mondo, abbi pietà di noi.'],
          ['tutti', 'Agnello di Dio, che togli i peccati del mondo, dona a noi la pace.'],
        ),
        { kind: 'latino', title: 'In latino', text: AGNUS_LA },
        { kind: 'versetto', refs: ['JHN 1:29'], label: 'Le parole del Battista' },
        { kind: 'versetto', refs: ['MAT 8:8'], label: 'Le parole del centurione' },
      ]),
    );
  out.push(
    step('comunione', 'comunione', 'Comunione spirituale', 'in ginocchio', [
      { kind: 'nota', text: 'Se sei a casa, o in chiesa non puoi ricevere la comunione, puoi unirti a Gesù con il desiderio. È una preghiera antica, e Dio la prende sul serio.', ascolto: true },
      { kind: 'testo', paragraphs: SPIRITUAL_COMMUNION, source: 'tradizione', who: 'tutti', note: "Di sant'Alfonso Maria de' Liguori (XVIII secolo)." },
      { kind: 'silenzio', text: 'Resta in silenzio con Gesù. Non serve dire niente.', seconds: 120 },
      ...(n % 2 === 0 ? [{ kind: 'testo', paragraphs: ANIMA_CHRISTI, source: 'tradizione', who: 'tutti', note: '«Anima Christi», preghiera del XIV secolo.' } as MassBlock] : []),
      { kind: 'testo', paragraphs: [pick(AFTER_COMMUNION[c.time], n)], source: 'originale', who: 'guida' },
      said(['tutti', 'Amen.']),
    ]),
  );
  return out;
}

function conclusion(c: Celebration, proper: MassProper): MassStep[] {
  const week = step('impegno', 'congedo', c.sunday ? 'La Messa continua nella settimana' : 'Porta con te questa giornata', undefined, [
    { kind: 'testo', paragraphs: [proper.step], source: 'originale' },
  ]);
  if (c.id === 'venerdi')
    return [
      step('silenzio', 'congedo', 'Nel silenzio', undefined, [
        { kind: 'nota', text: 'Il Venerdì Santo non c\'è benedizione finale: si esce in silenzio, e la Chiesa aspetta. Resta un momento così.', ascolto: true },
        { kind: 'silenzio', text: 'Un minuto di silenzio davanti alla croce.', seconds: 60 },
      ]),
      week,
    ];
  return [
    step('benedizione', 'congedo', 'Benedizione', 'in piedi', [
      ...(c.id === 'giovedi' ? [{ kind: 'nota', text: 'Stasera la celebrazione non si conclude: l\'Eucaristia viene portata in processione a un altare preparato, e chi può resta a pregare. Queste parole sono per il cammino verso casa.' } as MassBlock] : []),
      { kind: 'versetto', refs: ['NUM 6:24-26'] },
      said(
        ['guida', 'Ci benedica Dio onnipotente, Padre e Figlio e Spirito Santo.'],
        ['tutti', 'Amen.'],
        ['guida', c.time === 'pasqua' && (c.id === 'pasqua' || c.id === 'pentecoste' || c.id === 'veglia') ? 'Andiamo in pace. Alleluia, alleluia.' : 'Andiamo in pace.'],
        ['tutti', c.time === 'pasqua' && (c.id === 'pasqua' || c.id === 'pentecoste' || c.id === 'veglia') ? 'Rendiamo grazie a Dio. Alleluia, alleluia.' : 'Rendiamo grazie a Dio.'],
      ),
    ]),
    week,
  ];
}

export function buildMass(c: Celebration): MassStep[] {
  const { proper, own } = properOf(c);
  if (c.id === 'venerdi')
    return [
      step('silenzio-iniziale', 'inizio', 'Davanti alla croce', 'in ginocchio', [
        { kind: 'nota', text: 'Oggi la Chiesa non celebra la Messa: ricorda la Passione di Gesù. Si comincia in silenzio, senza canti e senza saluto. Mettiti davanti a una croce, se ne hai una.', ascolto: true },
        { kind: 'silenzio', text: 'Resta in silenzio, in ginocchio se puoi.', seconds: 60 },
      ]),
      opening(c, proper),
      ...word(c, proper, own),
      step('croce', 'eucaristia', "L'adorazione della croce", 'in ginocchio', [
        said(['guida', "Ecco il legno della croce, a cui fu appeso il Salvatore del mondo."], ['tutti', 'Venite, adoriamo.']),
        { kind: 'versetto', refs: ['PHP 2:8'] },
        { kind: 'silenzio', text: 'Guarda la croce. Affida a Gesù la tua, e quella di una persona che soffre.', seconds: 120 },
      ]),
      ...communion(c),
      ...conclusion(c, proper),
    ];
  return [...(c.id === 'veglia' ? vigilOpening(proper, c) : introduction(c, proper)), ...word(c, proper, own), ...eucharist(c), ...communion(c), ...conclusion(c, proper)];
}

/** Durata indicativa in minuti (lettura calma e silenzi). */
export function massMinutes(steps: MassStep[], words: number): number {
  const silence = steps.flatMap((s) => s.blocks).reduce((t, b) => t + (b.kind === 'silenzio' ? b.seconds : 0), 0);
  return Math.round(words / 120 + silence / 60);
}

export const deuteroOf = (id: string) => DEUTERO[id];
