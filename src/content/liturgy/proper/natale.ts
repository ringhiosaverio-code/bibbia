import type { MassProper } from '@/types/liturgy';

/** Tempo di Natale: testi originali. Chiave = celebrazione, con "-A/-B/-C" se cambia con l'anno. */
export const PROPER_NATALE: Record<string, MassProper> = {
  'natale-notte': {
    theme: 'Una luce nella notte',
    opening: ['Padre, questa notte il buio fa meno paura: hai acceso una luce che nessuno può spegnere.', "Fammi stare tra i pastori, senza titoli e senza meriti, con gli occhi pieni di stupore. Per Cristo nostro Signore."],
    reflection: [
      "Tutto comincia con un censimento: un potente che conta le persone. In mezzo a quella folla di numeri c'è una coppia che non trova posto, e un bambino avvolto nelle fasce, messo in una mangiatoia. Dio entra nel mondo dalla porta di servizio.",
      "L'annuncio non arriva ai palazzi. Arriva a chi lavora di notte, ai pastori, e la prima cosa che l'angelo dice è di non temere. Isaia lo aveva visto da lontano: un popolo che cammina nelle tenebre e vede una gran luce.",
      'Forse anche tu hai una notte: una preoccupazione, una solitudine, uno sbaglio che non ti lascia. Il Natale non ti chiede di uscirne prima, per meritare la luce. Ti dice che la luce è venuta proprio lì.',
    ],
    intentions: [
      'Per la Chiesa: sappia stare dalla parte di chi non trova posto.',
      'Per chi stanotte lavora, per chi è in viaggio, per chi è in ospedale.',
      'Per i bambini che nascono sotto le bombe o in una casa senza amore.',
      'Per chi passa il Natale con una sedia vuota a tavola.',
    ],
    step: "Prima di dormire, fermati un minuto davanti al presepe o a una luce accesa, e di' a Gesù una cosa che non hai detto a nessuno.",
  },
  'natale-aurora': {
    theme: 'Andiamo a vedere',
    opening: ['Signore, all\'alba i pastori si misero in cammino in fretta, con quello che avevano addosso.', 'Dammi la loro prontezza: che io non rimandi più il momento di venirti incontro. Tu che vivi e regni nei secoli dei secoli.'],
    reflection: [
      'I pastori non restano a discutere se quello che hanno sentito sia possibile. Si dicono l\'un l\'altro di andare a vedere, e vanno. Trovano esattamente ciò che era stato detto: Maria, Giuseppe, un bambino. Niente di straordinario agli occhi, tutto per il cuore.',
      'Poi tornano al loro lavoro. Non cambiano mestiere, non cambiano città: ma tornano lodando Dio. È la stessa vita, guardata da dentro una gioia nuova.',
      'E Maria? Tiene tutto dentro e ci pensa. Non ha capito ogni cosa, ma la custodisce. Anche la tua fede può essere così: qualche volta corre come i pastori, qualche volta sta in silenzio come Maria. Vanno bene tutte e due.',
    ],
    intentions: [
      'Per chi annuncia il Vangelo con parole semplici.',
      'Per chi fa i lavori che nessuno vede.',
      'Per le madri e i padri che non capiscono tutto dei loro figli, ma restano.',
      'Per noi, perché torniamo alle cose di ogni giorno con un cuore grato.',
    ],
    step: 'Vai a trovare oggi, anche solo per dieci minuti, qualcuno che non se lo aspetta.',
  },
  natale: {
    theme: 'La Parola si è fatta carne',
    opening: ['Padre, avevi tante cose da dirci, e hai scelto di dircele con una vita: quella di tuo Figlio.', 'Aiutami ad ascoltarla non solo oggi, ma in tutti i giorni normali che verranno. Per Cristo nostro Signore.'],
    reflection: [
      "Il Vangelo di oggi non racconta la grotta né i pastori: va ancora più indietro, a prima di ogni cosa. In principio c'era la Parola, e quella Parola era Dio. Poi, in poche righe, l'annuncio che sembra impossibile: si è fatta carne ed è venuta ad abitare in mezzo a noi.",
      'Carne vuol dire stanchezza, fame, freddo, lacrime, un corpo che cresce piano. Dio non ha mandato un messaggio: è venuto lui. E non tutti lo hanno accolto, dice Giovanni, senza addolcire nulla.',
      'Ma a chi lo accoglie dona di diventare figlio di Dio. Non è un titolo che si conquista con una vita perfetta: è un regalo. Oggi puoi smettere per un momento di dimostrare qualcosa, e riceverlo.',
    ],
    intentions: [
      'Per la Chiesa: sia per tutti una casa con la porta aperta.',
      'Per i popoli in guerra, perché tacciano le armi.',
      'Per chi oggi non ha nessuno a cui dire buon Natale.',
      'Per le nostre famiglie, con le loro gioie e le loro fatiche.',
    ],
    step: 'A tavola, oggi, chiedi a qualcuno come sta davvero, e ascolta la risposta fino in fondo.',
  },
  'famiglia-B': {
    theme: 'Fidarsi delle promesse',
    opening: ['Padre, tu hai affidato tuo Figlio alle braccia di Maria e di Giuseppe.', 'Guarda la mia famiglia, così com\'è: guarisci quello che è ferito, custodisci quello che è bello, e insegnaci la pazienza. Per Cristo nostro Signore.'],
    reflection: [
      'Abramo conta le stelle e non ha ancora un figlio. Simeone è vecchio e aspetta da una vita. Anna prega nel tempio da tantissimi anni. La Bibbia è piena di persone che tengono in mano una promessa e ancora non vedono niente.',
      'Poi arrivano due giovani genitori con un neonato e l\'offerta dei poveri. Nessuno li nota. Simeone sì: prende il bambino in braccio e sa che può andare in pace. A Maria dice anche una parola dura, una spada che le attraverserà l\'anima. La famiglia di Gesù è santa, non facile.',
      'Forse anche a casa tua ci sono attese lunghe e parole che fanno male. Non è il segno che Dio se n\'è andato. Il bambino, dice Luca, cresceva e si fortificava: le cose di Dio crescono così, un giorno dopo l\'altro, spesso senza rumore.',
    ],
    intentions: [
      'Per le famiglie: trovino il tempo di parlarsi e il coraggio di perdonarsi.',
      'Per gli anziani, perché qualcuno ascolti quello che hanno visto.',
      'Per chi desidera un figlio e per chi un figlio lo ha perso.',
      'Per chi in casa si sente solo, giudicato o non capito.',
    ],
    step: 'Di\' a una persona della tua famiglia una cosa bella di lei che finora hai solo pensato.',
  },
  'famiglia-C': {
    theme: 'Cercarsi e ritrovarsi',
    opening: ['Padre, anche Maria e Giuseppe hanno conosciuto l\'angoscia di cercare e non trovare.', 'Insegnaci a cercarci tra noi quando ci perdiamo, e a cercare te prima di ogni altra cosa. Per Cristo nostro Signore.'],
    reflection: [
      'Gesù ha dodici anni e i suoi lo perdono per tre giorni. Lo trovano nel tempio, seduto tra i maestri, che ascolta e fa domande. Maria gli dice tutta la sua angoscia. La risposta di Gesù non la capiscono: Luca lo scrive chiaramente.',
      'È una pagina che consola. Anche nella famiglia più santa della storia ci si può spaventare, ci si può non capire. Eppure nessuno se ne va sbattendo la porta: tornano a casa insieme, e Maria custodisce tutto nel cuore.',
      'Anna, nella prima lettura, aveva pianto per avere Samuele, e poi lo offre al Signore. I figli, i genitori, le persone che amiamo non sono nostri: ci sono affidati. Amare è anche questo, lasciare che l\'altro sia ciò che Dio gli chiede di essere.',
    ],
    intentions: [
      'Per i genitori che non riescono più a parlare con i loro figli.',
      'Per i ragazzi, perché trovino adulti che sappiano ascoltarli.',
      'Per chi è scappato di casa e per chi lo sta cercando.',
      'Per le nostre famiglie, perché imparino a chiedersi scusa.',
    ],
    step: 'Se con qualcuno di casa c\'è un silenzio che dura da troppo, fai tu il primo passo.',
  },
  'famiglia-A': {
    theme: 'Alzarsi nella notte',
    opening: ['Padre, hai affidato la vita di tuo Figlio al coraggio silenzioso di Giuseppe.', 'Rendimi una persona su cui si può contare, che protegge senza farlo pesare. Per Cristo nostro Signore.'],
    reflection: [
      'Giuseppe non dice una parola in tutto il Vangelo. Però ogni volta che Dio gli parla, si alza. Di notte prende il bambino e sua madre e scappa in Egitto: la famiglia di Gesù diventa una famiglia di profughi.',
      'Poi, quando il pericolo passa, torna; e quando capisce che c\'è ancora da temere, cambia strada e va a Nazareth. Giuseppe ha paura, ma la sua paura non lo ferma: gli serve per proteggere meglio.',
      'Paolo ai Colossesi elenca gli abiti da indossare in casa: compassione, bontà, umiltà, mansuetudine, pazienza. Non sono sentimenti che vengono da soli: si indossano ogni mattina, come si fa con i vestiti.',
    ],
    intentions: [
      'Per le famiglie in fuga dalla guerra e dalla fame.',
      'Per i padri, perché trovino la forza della tenerezza.',
      'Per chi si prende cura di un genitore anziano.',
      'Per le nostre case, perché siano un rifugio e non un campo di battaglia.',
    ],
    step: 'Fai in casa un lavoro che di solito tocca a un altro, senza farlo notare.',
  },
  madre: {
    theme: 'Un anno che comincia con una benedizione',
    opening: ['Signore, ti affido questo anno nuovo: è tutto da scrivere, e non so che cosa ci sarà dentro.', 'Metti il tuo nome su ogni suo giorno, e fammi camminare con la fiducia di Maria. Per Cristo nostro Signore.'],
    reflection: [
      'La prima parola che la liturgia mette sul nuovo anno non è un augurio, è una benedizione: il Signore ti benedica e ti guardi. Dio l\'ha insegnata a Mosè perché la mettesse sul popolo, come una coperta sulle spalle.',
      'I pastori vanno in fretta e raccontano. Maria invece serba tutte quelle cose e le medita in cuor suo. Ha appena partorito in una stalla, ha un futuro incerto davanti, e non pretende di avere già tutte le spiegazioni.',
      'Anche tu puoi cominciare così: senza sapere come andrà. Ci saranno prove, attese, forse sconfitte. Ma prima di tutto questo, prima che tu faccia qualsiasi cosa, c\'è un volto che risplende su di te.',
    ],
    intentions: [
      'Per la pace nel mondo: chi governa abbia il coraggio di cercarla.',
      'Per le madri, soprattutto quelle sole.',
      'Per chi comincia l\'anno con la paura del futuro.',
      'Per noi, perché ogni giorno dell\'anno sia vissuto e non soltanto attraversato.',
    ],
    step: 'Scrivi una preghiera breve per questo anno e mettila in un posto dove la ritroverai a dicembre.',
  },
  natale2: {
    theme: 'Ha messo la tenda tra noi',
    opening: ['Padre, prima che il mondo fosse, tu ci hai pensati e ci hai voluto bene.', 'Aprimi gli occhi del cuore, perché capisca a quale speranza mi hai chiamato. Per Cristo nostro Signore.'],
    reflection: [
      'La Chiesa ci fa rileggere il prologo di Giovanni, come si fa con le lettere importanti. La luce splende nelle tenebre, e le tenebre non l\'hanno vinta. Giovanni non dice che le tenebre non esistono: dice che non hanno vinto.',
      'La prima lettura parla della sapienza di Dio che cerca un posto dove piantare la tenda. La tenda è la casa di chi è in cammino: si monta dove si è arrivati, anche se il terreno è duro.',
      'Paolo aggiunge una cosa enorme: Dio ci ha scelti prima della fondazione del mondo. Prima dei tuoi risultati, prima dei tuoi errori, prima ancora che qualcuno potesse confrontarti con altri. Se oggi ti senti di troppo, ricordati da dove vieni.',
    ],
    intentions: [
      'Per chi cerca Dio e non sa da dove cominciare.',
      'Per i popoli che vivono al buio della guerra.',
      'Per chi si sente una persona di troppo.',
      'Per noi, perché siamo una luce discreta per chi ci sta vicino.',
    ],
    step: 'Rileggi oggi i primi diciotto versetti del Vangelo di Giovanni e sottolinea la frase che senti più tua.',
  },
  epifania: {
    theme: 'Seguire la stella',
    opening: ['Signore, hai acceso una stella per gente che veniva da lontano.', 'Accendine una anche per me quando perdo la direzione, e dammi il coraggio di partire. Per Cristo nostro Signore.'],
    reflection: [
      'I Magi non sanno molto. Hanno visto una stella e si sono messi in viaggio. Quelli che invece sanno tutto, gli esperti di Gerusalemme, citano il profeta alla perfezione e non fanno un passo. Sapere le cose su Dio non è ancora muoversi verso di lui.',
      'Quando la stella ricompare, i Magi provano una grandissima gioia. Entrano, vedono un bambino con sua madre, e si inginocchiano. Avevano cercato un re in un palazzo: lo trovano in una casa.',
      'E poi tornano per un\'altra strada. Chi incontra davvero Gesù non rifà il percorso di prima. A volte la strada nuova è un piccolo cambiamento: un modo diverso di guardare sé stessi, o quella persona che non sopporti.',
    ],
    intentions: [
      'Per chi cerca la verità, anche fuori dalle nostre chiese.',
      'Per chi lascia la propria terra seguendo una speranza.',
      'Per i bambini di tutto il mondo e per chi porta loro il Vangelo.',
      'Per chi ha perso la direzione e aspetta un segno.',
    ],
    step: 'Porta un dono a Gesù in una persona concreta: un po\' di tempo, un aiuto, una parola che le serve.',
  },
  'battesimo-B': {
    theme: 'Amati prima di ogni risultato',
    opening: ['Padre, sul Giordano hai detto a Gesù quanto lo amavi, prima ancora che facesse un solo miracolo.', 'Fammi sentire che nel Battesimo hai detto qualcosa di simile anche a me. Per Cristo nostro Signore.'],
    reflection: [
      'Gesù arriva da Nazareth, un paese che nessuno nomina, e si mette in fila con i peccatori. Non ha ancora guarito nessuno, non ha ancora detto una parabola. Esce dall\'acqua, e i cieli si aprono.',
      'La voce dice: «Tu sei il mio diletto Figliuolo; in te mi sono compiaciuto» (Marco 1:11). È detta all\'inizio, non alla fine. Il Padre non gli dà un voto dopo la gara: gli dà un nome prima di cominciare.',
      'Noi spesso facciamo il contrario: prima devo riuscire, poi potrò volermi bene. Isaia oggi chiama chi ha sete e non ha denaro: venite lo stesso. L\'amore di Dio non si compra con le prestazioni. Da lì si parte, non lì si arriva.',
    ],
    intentions: [
      'Per chi riceve il Battesimo in questi mesi, piccolo o adulto.',
      'Per i genitori, i padrini e le madrine: trasmettano la fede con la vita.',
      'Per chi pensa di valere solo quando vince.',
      'Per noi, perché ci ricordiamo ogni giorno di essere figli.',
    ],
    step: 'Cerca la data del tuo Battesimo, segnala sul calendario e ringrazia chi ti ci ha portato. Se non hai ricevuto il Battesimo, chiediti che cosa ti direbbe oggi quella voce.',
  },
};
