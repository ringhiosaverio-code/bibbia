import type { FeelingId, Ref, TraitId } from '@/types/content';

/**
 * Frasi originali con cui l'app compone la «preghiera su misura» (src/lib/composePrayer.ts).
 * Sono scritte a mano: l'app le sceglie e le mette in ordine sul dispositivo, senza intelligenza
 * artificiale e senza inviare nulla. Ogni stato d'animo ha un versetto della Riveduta collegato.
 */

export type PrayerMoment = 'mattino' | 'sera' | 'ansia' | 'partita' | 'sempre';

export const OPENINGS: Record<PrayerMoment, string[]> = {
  mattino: [
    'Signore, buongiorno. Prima che la giornata mi porti via, mi fermo qui con te.',
    'Padre, comincia un giorno nuovo e la prima parola la voglio dire a te.',
    'Gesù, apro gli occhi e ti cerco. Prima degli impegni, prima delle notizie, prima di tutto.',
  ],
  sera: [
    'Signore, la giornata si chiude. Appoggio tutto e vengo da te come si torna a casa.',
    'Padre, è sera. Le voci si abbassano e finalmente posso dirti come sto.',
    'Gesù, prima di dormire mi siedo accanto a te, senza fretta.',
  ],
  ansia: [
    'Signore, vengo da te così, con il respiro corto e la testa piena.',
    'Padre, da qui non riesco a calmarmi: allora mi avvicino a te.',
    'Gesù, sei la prima persona a cui lo dico: adesso non sto bene.',
  ],
  partita: [
    'Signore, tra poco si gioca. Prima di tutto il resto, passo da te.',
    'Padre, sento già il cuore che accelera. Fermiamoci un momento, tu e io.',
    'Gesù, prima che cominci ti affido questa gara e chi la giocherà.',
  ],
  sempre: [
    'Signore, mi fermo un momento. Non ho preparato un discorso: ti parlo e basta.',
    'Padre, eccomi. Ti racconto come sto, senza aggiustare niente.',
    'Gesù, in mezzo alla giornata cerco un angolo per stare con te.',
  ],
};

/** Con il nome scritto nelle impostazioni (resta sul dispositivo). */
export const WITH_NAME: ((name: string) => string)[] = [
  (n) => `Sono ${n}, e il mio nome lo conosci già.`,
  (n) => `Sono ${n}: tu mi chiami per nome da prima che io imparassi a dirlo.`,
  (n) => `Sono ${n}, e con te non devo presentarmi due volte.`,
];

export const TRAIT_LINES: Record<TraitId, string[]> = {
  sensibile: [
    'Tu sai che sento tutto molto forte: le parole, gli sguardi, i silenzi. Fa\' che questa sensibilità sia una porta e non una ferita.',
    'Mi hai dato un cuore che registra ogni cosa. A volte mi pesa: aiutami a custodirlo senza chiuderlo.',
  ],
  esigente: [
    'Da me pretendo molto, e raramente mi dico che basta. Insegnami la misura che usi tu.',
    'Conosci l\'asticella che metto sempre un po\' più in alto. Aiutami a guardare anche la strada già fatta.',
  ],
  tenace: [
    'Non mollo facilmente, e di questo ti ringrazio. Insegnami però che anche fermarsi, a volte, è un modo di andare avanti.',
    'Mi hai dato la testa dura: fa\' che diventi costanza e mai ostinazione.',
  ],
  riservato: [
    'Le cose importanti le tengo dentro, e spesso chi mi vuole bene non se ne accorge. A te le dico.',
    'Faccio fatica a raccontarmi. Grazie perché con te posso farlo anche in silenzio.',
  ],
  generoso: [
    'Penso prima agli altri e mi ricordo di me alla fine. Fa\' che io sappia anche ricevere.',
    'Mi viene facile dare e difficile chiedere. Aiutami a imparare tutte e due le cose.',
  ],
  impulsivo: [
    'Mi accendo in fretta, tu lo sai. Metti un respiro tra quello che sento e quello che faccio.',
    'Ho un fuoco dentro: custodiscilo tu, perché scaldi e non bruci.',
  ],
  pensieroso: [
    'Penso e ripenso, e giro intorno alle cose finché mi perdo. Dammi un punto fermo: tu.',
    'La mia testa vuole capire tutto prima di muoversi. Insegnami a camminare anche con qualche domanda aperta.',
  ],
  responsabile: [
    'Mi sento responsabile di tutto e di tutti. Ricordami che il mondo lo reggi tu.',
    'Prendo sul serio quello che mi affidano. Fa\' che lo porti con impegno, e non come una condanna.',
  ],
};

export const FEELING_LINES: Record<FeelingId, { lines: string[]; ref: Ref }> = {
  nervoso: {
    ref: '1PE 5:7',
    lines: [
      'Ho i nervi tesi e il corpo che non si mette tranquillo. Prendi questa energia che trema e trasformala in attenzione.',
      'Dentro di me c\'è agitazione. Abbassa il volume, una tacca alla volta, finché torno a sentire la tua voce.',
    ],
  },
  pensieri: {
    ref: 'PSA 94:19',
    lines: [
      'I pensieri corrono più veloci di me. Fermane uno, il più rumoroso, e tienilo tu.',
      'Nella mia testa parlano in troppi. Fa\' silenzio, e lascia una certezza sola: tu sei con me.',
    ],
  },
  fallire: {
    ref: 'PSA 37:23-24',
    lines: [
      'Ho paura di fallire. Non ti chiedo la garanzia di riuscire: ti chiedo il coraggio di provarci, e una mano se cado.',
      'La parola fallimento mi gira intorno. Ricordami che una prova andata male è qualcosa che succede, non qualcosa che sono.',
    ],
  },
  altezza: {
    ref: '2CO 12:9',
    lines: [
      'Mi sembra di non essere all\'altezza. Tante volte hai chiamato persone che si sentivano piccole: allora forse sono nel posto giusto.',
      'Una voce mi dice che non basto. Fammi sentire la tua, più forte: la tua grazia mi basta.',
    ],
  },
  deludere: {
    ref: 'ISA 43:4',
    lines: [
      'Ho paura di deludere le persone che amo. Fammi credere che il loro bene non è un premio da meritare ogni volta.',
      'Penso agli occhi di chi conta su di me, e mi si stringe lo stomaco. Fa\' che io dia loro la mia sincerità prima dei miei risultati.',
    ],
  },
  pressione: {
    ref: 'MAT 11:28-30',
    lines: [
      'Sento la pressione da tutte le parti. Fammi fare una cosa per volta, la prossima, e lascia fuori il resto.',
      'Il peso delle attese mi schiaccia le spalle. Mettiti sotto anche tu: in due si porta meglio.',
    ],
  },
  insicurezza: {
    ref: 'PSA 139:14',
    lines: [
      'Dubito di me, anche quando non ce n\'è motivo. Dammi una fiducia tranquilla, che non ha bisogno di alzare la voce.',
      'Faccio fatica a fidarmi di me. Ricordami di chi sono le mani che mi hanno fatto.',
    ],
  },
  confronto: {
    ref: 'GAL 6:4',
    lines: [
      'Continuo a misurarmi con gli altri, e il conto non torna mai. Riportami alla mia strada: è lì che mi aspetti.',
      'Guardo la vita degli altri e la mia mi sembra più piccola. Insegnami a gioire per loro senza scomparire io.',
    ],
  },
  solitudine: {
    ref: 'ISA 41:10',
    lines: [
      'La solitudine pesa. Siediti qui, e mandami una persona con cui dividere una parola vera.',
      'C\'è un posto vuoto accanto a me, e lo sento. Occupalo tu, e intanto aiutami a fare un passo verso qualcuno.',
    ],
  },
  vuoto: {
    ref: 'ISA 42:3',
    lines: [
      'Non trovo la voglia, e mi dispiace. Accendi una luce piccola: mi basta per il prossimo passo.',
      'Le cose che mi piacevano si sono spente. Soffia piano sulla brace: so che sotto c\'è ancora fuoco.',
    ],
  },
  tristezza: {
    ref: 'PSA 34:18',
    lines: [
      'C\'è una tristezza che non so spiegare. Non ti chiedo di cancellarla: ti chiedo di non lasciarmi qui senza di te.',
      'Ho il cuore pesante. Tu che stai vicino a chi ha il cuore spezzato, stai vicino anche a me.',
    ],
  },
  stanchezza: {
    ref: 'ISA 40:29-31',
    lines: [
      'Le forze sono poche. Dammi quelle che bastano, e il permesso di riposare quando finiscono.',
      'Sento la fatica fin nelle ossa. Fammi appoggiare a te come ci si appoggia a un muro scaldato dal sole.',
    ],
  },
  colpa: {
    ref: 'ROM 8:1',
    lines: [
      'Continuo a rimproverarmi una cosa che non posso più cambiare. Se tu perdoni, insegnami a posare la pietra che tengo contro di me.',
      'Ho sbagliato e mi porto dietro il peso. Mostrami che cosa posso riparare; tutto il resto lo lascio alla tua misericordia.',
    ],
  },
  delusione: {
    ref: 'PSA 30:5',
    lines: [
      'Avevo sperato in altro, e fa male. Aiutami a non chiudere il cuore per paura di sperare ancora.',
      'Le cose non sono andate come volevo. Non capisco ancora il perché: tienimi per mano intanto che cerco di capirlo.',
    ],
  },
  rabbia: {
    ref: 'PRO 16:32',
    lines: [
      'Ho rabbia, e non voglio fingere di no. Te la consegno prima che scelga lei le mie parole.',
      'Qualcosa mi brucia dentro. Fa\' che diventi forza per fare il bene, e non pietre da lanciare.',
    ],
  },
  gratitudine: {
    ref: 'PSA 103:2',
    lines: [
      'C\'è anche un grazie che voglio dirti: per le persone, per le cose piccole, per quello che do per scontato.',
      'Ho motivi per sorridere, e non voglio tenerli per me: grazie, vengono da te.',
    ],
  },
  speranza: {
    ref: 'ISA 43:19',
    lines: [
      'Sento voglia di ricominciare. Benedici questo inizio, anche se è piccolo.',
      'C\'è una speranza che spunta, piccola come un germoglio. Proteggila tu dal freddo e dalla mia fretta.',
    ],
  },
};

export const CLOSINGS: Record<PrayerMoment, string[]> = {
  mattino: [
    'Adesso comincio. Qualunque cosa mi aspetti, tu ci sei già. Amen.',
    'Cammina con me oggi, e stasera ti racconto com\'è andata. Amen.',
    'Metti una mano su questa giornata e l\'altra sulla mia spalla. Amen.',
  ],
  sera: [
    'Adesso spengo la luce. Veglia tu: io posso dormire. Amen.',
    'Quello che è rimasto a metà lo lascio nelle tue mani. Buonanotte, Signore. Amen.',
    'Custodisci questa notte chi amo, e chi non ha nessuno che lo ricordi nella preghiera. Amen.',
  ],
  ansia: [
    'Resto qui finché il respiro torna lento. Tu non hai fretta. Amen.',
    'Non è ancora passata, ma non la attraverso senza di te. Amen.',
    'Se avrò bisogno di aiuto, dammi il coraggio di chiederlo. Grazie perché ci sei. Amen.',
  ],
  partita: [
    'Comunque finisca, che io esca dal campo a testa alta e con il cuore pulito. Amen.',
    'Proteggi tutti quelli che giocheranno. E adesso andiamo. Amen.',
    'Non ti chiedo di vincere: ti chiedo di giocare come so, con lealtà e con gioia. Amen.',
  ],
  sempre: [
    'Riprendo quello che stavo facendo, ma con te accanto. Amen.',
    'Grazie perché ascolti sempre. Resta con me. Amen.',
    'Il resto lo sai già, anche quello che non ho detto. Amen.',
  ],
};
