import type { LiturgicalTime, MassProper } from '@/types/liturgy';

/**
 * Testi originali per tempo liturgico: si usano nelle celebrazioni che non hanno ancora
 * un formulario scritto apposta. La riflessione è un metodo per leggere da soli il Vangelo
 * del giorno, senza commenti generici spacciati per specifici.
 */
const LECTIO = [
  'Torna sul Vangelo che hai appena ascoltato e rileggilo piano, come se fosse la prima volta. Guarda la scena: dove si trova Gesù, chi ha davanti, che cosa succede prima e dopo le sue parole.',
  "Poi chiediti: con chi mi trovo io, in questa pagina? Con chi cerca, con chi ha paura, con chi giudica, con chi ringrazia? Non c'è una risposta giusta: c'è la tua, quella di oggi.",
  'Infine scegli una sola parola e portala con te. Una parola ascoltata davvero vale più di cento parole capite a metà.',
];

export const SEASON_PROPER: Record<LiturgicalTime, MassProper[]> = {
  avvento: [
    {
      theme: 'Tenere accesa la speranza',
      opening: ['Signore, tu vieni sempre, anche quando noi abbiamo smesso di aspettare.', "In questi giorni di Avvento riaccendi in me la speranza: aiutami a preparare un posto per te, tra le cose da fare e i pensieri che pesano. Tu che vivi e regni nei secoli dei secoli."],
      reflection: LECTIO,
      intentions: [
        'Per la Chiesa: sappia aspettare il Signore con le mani operose e il cuore semplice.',
        "Per chi vive l'attesa come un'angoscia, davanti a una diagnosi, a un lavoro che non arriva, a una risposta che tarda.",
        'Per le famiglie che in questo Natale sentiranno di più una mancanza.',
        'Per noi, perché prepariamo la strada al Signore con un gesto concreto e non solo con le parole.',
      ],
      step: 'Scegli una persona che aspetta qualcosa da te (una risposta, una visita, una scusa) e non farla aspettare oltre questa settimana.',
    },
  ],
  natale: [
    {
      theme: 'Dio si è fatto vicino',
      opening: ['Padre, in Gesù ci hai detto che non siamo soli.', 'Fammi riconoscere la tua presenza nelle cose semplici di questi giorni, e insegnami a stare vicino agli altri come tu sei stato vicino a noi. Per Cristo nostro Signore.'],
      reflection: LECTIO,
      intentions: [
        'Per la Chiesa: porti a tutti la gioia semplice dei pastori.',
        "Per i bambini che nascono dove c'è guerra, fame o solitudine.",
        'Per chi in questi giorni di festa si sente fuori posto.',
        'Per le nostre case, perché ci sia più ascolto e meno fretta.',
      ],
      step: 'Fai sentire la tua vicinanza a qualcuno che passa questi giorni da solo: una telefonata vera vale più di un messaggio.',
    },
  ],
  ordinario: [
    {
      theme: 'Un passo dietro a Gesù',
      opening: ['Padre, eccomi davanti a te con la settimana che finisce e quella che comincia.', "Fa' silenzio dentro di me, perché possa sentire la tua parola, e dammi il coraggio di metterne in pratica almeno una. Per Cristo nostro Signore."],
      reflection: LECTIO,
      intentions: [
        'Per la Chiesa: annunci il Vangelo prima di tutto con la vita.',
        'Per chi ha responsabilità di governo: cerchi il bene di tutti, a cominciare dai più deboli.',
        'Per chi è scoraggiato e pensa di non valere abbastanza.',
        'Per noi, perché quello che abbiamo ascoltato diventi un gesto.',
      ],
      step: 'Scrivi su un foglio la parola del Vangelo che ti è rimasta e mettila dove la vedrai ogni mattina.',
    },
    {
      theme: 'La parola che rimette in piedi',
      opening: ['Signore, tu conosci la mia stanchezza prima ancora che te la racconti.', 'Parlami come si parla a un amico, e rimettimi in cammino. Per Cristo nostro Signore.'],
      reflection: LECTIO,
      intentions: [
        'Per chi annuncia il Vangelo dove è pericoloso farlo.',
        'Per i malati e per chi li assiste, spesso senza dormire.',
        'Per i giovani che si sentono sempre sotto esame.',
        'Per i nostri morti, che affidiamo alla tua misericordia.',
      ],
      step: 'Questa settimana, prima di rispondere a chi ti provoca, conta fino a dieci e chiediti che cosa farebbe Gesù.',
    },
    {
      theme: 'Fidarsi nelle cose di ogni giorno',
      opening: ['Padre, tu che vesti i gigli del campo e conti i capelli del nostro capo,', 'insegnami a fidarmi di te nelle cose piccole, perché sappia farlo anche in quelle grandi. Per Cristo nostro Signore.'],
      reflection: LECTIO,
      intentions: [
        'Per le comunità cristiane, perché nessuno vi si senta un estraneo.',
        'Per chi lavora di domenica, di notte, lontano da casa.',
        'Per chi porta un peso che non riesce a raccontare a nessuno.',
        'Per noi, perché impariamo a dire grazie.',
      ],
      step: 'Ogni sera di questa settimana scrivi tre cose per cui ringraziare: anche piccole, ma vere.',
    },
  ],
  quaresima: [
    {
      theme: 'Tornare a casa',
      opening: ['Padre, tu non ti stanchi di aspettarmi.', "In questi quaranta giorni aiutami a lasciare ciò che mi appesantisce e a tornare all'essenziale: la tua parola, una preghiera vera, qualcuno da amare. Per Cristo nostro Signore."],
      reflection: LECTIO,
      intentions: [
        'Per la Chiesa: abbia il coraggio di convertirsi per prima.',
        'Per chi si sente in colpa e pensa di non meritare il perdono.',
        'Per chi ha fame, mentre noi abbiamo troppo.',
        'Per noi, perché questa Quaresima lasci un segno.',
      ],
      step: 'Scegli una rinuncia piccola ma vera, e dai a qualcuno il tempo o i soldi che risparmi.',
    },
  ],
  pasqua: [
    {
      theme: 'Vivi, perché lui è vivo',
      opening: ['Padre, hai risuscitato Gesù e niente è più come prima.', 'Fai entrare la luce di Pasqua anche nelle mie stanze chiuse, e fammi vivere da persona risorta. Per Cristo nostro Signore.'],
      reflection: LECTIO,
      intentions: [
        "Per la Chiesa: annunci con gioia che l'amore è più forte della morte.",
        'Per i cristiani perseguitati e per chi soffre a causa della giustizia.',
        'Per chi piange una persona cara e fatica a sperare.',
        'Per noi, perché portiamo pace dove viviamo.',
      ],
      step: 'Porta una buona notizia a qualcuno che da tempo ne riceve solo di cattive.',
    },
  ],
  triduo: [
    {
      theme: 'Amati fino alla fine',
      opening: ['Signore Gesù, in questi giorni santi voglio starti vicino.', 'Non capisco tutto, ma resto: insegnami ad amare come hai amato tu. Tu che vivi e regni nei secoli dei secoli.'],
      reflection: LECTIO,
      intentions: [
        'Per la Chiesa, nata dal tuo amore.',
        'Per chi soffre senza colpa.',
        'Per chi tradisce e per chi è tradito.',
        'Per noi, perché impariamo a servire.',
      ],
      step: 'Fai un servizio che nessuno vedrà, e non raccontarlo.',
    },
  ],
};
