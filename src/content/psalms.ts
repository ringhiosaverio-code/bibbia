import type { Psalm, PsalmStudy, PsalmTopicInfo } from '@/types/content';

/**
 * Salmi per tema. Il testo integrale viene caricato dalla Bibbia Riveduta (dominio pubblico).
 * Le attribuzioni ("di Davide", ecc.) riportano i titoli presenti nel testo biblico,
 * che la tradizione ha conservato; gli studiosi ne discutono l'origine.
 */
export const PSALM_TOPICS: PsalmTopicInfo[] = [
  { id: 'protezione', title: 'Protezione', description: 'Per affidarsi a Dio quando ci si sente esposti, minacciati o fragili.', icon: 'shield' },
  { id: 'fiducia', title: 'Fiducia', description: 'Per imparare ad abbandonarsi a Dio, anche nell\'attesa e quando non arrivano risposte.', icon: 'anchor' },
  { id: 'coraggio', title: 'Coraggio', description: 'Per ritrovare forza nelle prove e andare avanti.', icon: 'mountain' },
  { id: 'paura', title: 'Paura', description: 'Per le notti agitate, le minacce e le ansie che non si lasciano spegnere.', icon: 'wind' },
  { id: 'sofferenza', title: 'Sofferenza', description: 'Per portare a Dio il dolore, le lacrime, il lutto e il silenzio.', icon: 'cloud-rain' },
  { id: 'pentimento', title: 'Pentimento', description: 'Per riconoscere i propri errori senza nascondersi e tornare a Dio.', icon: 'undo' },
  { id: 'gratitudine', title: 'Gratitudine', description: 'Per dire grazie e ricordare ciò che Dio ha fatto.', icon: 'gift' },
  { id: 'lode', title: 'Lode', description: 'Per cantare a Dio con gioia, anche con le parole di altri.', icon: 'sun' },
  { id: 'speranza', title: 'Speranza', description: 'Per attendere l\'alba quando è ancora buio.', icon: 'sunrise' },
  { id: 'pace', title: 'Pace', description: 'Per riposare in Dio e ritrovare quiete interiore.', icon: 'dove' },
  { id: 'perdono', title: 'Perdono', description: 'Per ricevere perdono e imparare a darlo.', icon: 'handshake' },
  { id: 'giustizia', title: 'Giustizia', description: 'Per chi subisce un torto e per chi desidera un mondo giusto.', icon: 'scale' },
];

export const PSALMS: Psalm[] = [
  {
    number: 23,
    title: 'Il Signore è il mio pastore',
    topics: ['fiducia', 'pace', 'protezione'],
    summary: 'Il salmo più amato: Dio come pastore che guida, nutre, accompagna anche nella valle oscura e accoglie nella sua casa.',
    keyVerse: 'PSA 23:1',
    explanation: [
      'Il salmista paragona Dio a un pastore. Nell\'antico Israele il pastore viveva con il gregge giorno e notte: cercava l\'erba e l\'acqua, difendeva le pecore dai predatori, conosceva ognuna. Dire "l\'Eterno è il mio pastore" significa affidarsi a qualcuno che conosce la strada e si prende cura di noi personalmente.',
      '"Nulla mi mancherà" non significa che non avremo mai difficoltà: il salmo stesso parla della "valle dell\'ombra della morte". Significa che, anche lì, non mancherà la cosa più importante: la presenza di Dio ("perché tu sei meco").',
      'Nella seconda parte l\'immagine cambia: Dio è un ospite generoso che prepara la mensa, unge il capo con olio (segno di onore e di gioia) e fa traboccare la coppa. Il salmo termina con la certezza che bontà e benignità accompagneranno tutta la vita.',
    ],
    context: 'Il titolo lo attribuisce a Davide, che da giovane era stato pastore a Betleem. Gesù riprende questa immagine quando dice: "Io sono il buon pastore" (Giovanni 10:11).',
    why: 'Perché in poche righe dice tutto ciò di cui abbiamo bisogno: guida, riposo, coraggio, consolazione e la certezza di non essere soli, anche nei momenti più bui.',
    when: ['Quando hai paura del futuro', 'Quando attraversi un lutto o una malattia', 'Prima di dormire, per affidare la notte a Dio', 'Quando ti senti smarrito e non sai che strada prendere'],
    reflection: [
      'Il salmo non promette una vita senza valli oscure. Promette compagnia dentro la valle. Qual è la "valle" che stai attraversando adesso?',
      'Prova a leggere lentamente il salmo sostituendo "il mio pastore" con la situazione concreta che vivi: Dio è il mio pastore anche lì.',
    ],
    prayer: [
      'Signore, tu sei il mio pastore. Quando cerco riposo, conducimi ad acque tranquille; quando sono stanco, ristora la mia anima.',
      'Se devo attraversare una valle oscura, ricordami che tu sei con me. Fa\' che io riconosca la tua bontà che mi accompagna ogni giorno. Amen.',
    ],
  },
  {
    number: 27,
    title: 'Il Signore è la mia luce',
    topics: ['coraggio', 'paura', 'fiducia'],
    summary: 'Un canto di fiducia che diventa supplica: Dio è luce e salvezza; il desiderio più grande è stare con Lui; e chi aspetta in Lui trova coraggio.',
    keyVerse: 'PSA 27:1',
    explanation: [
      'Il salmo si apre con due domande coraggiose: "di chi temerò? di chi avrò paura?". Il salmista non nega che ci siano nemici e pericoli, ma li guarda alla luce di Dio, che è "luce", "salvezza" e "baluardo".',
      'Al centro c\'è un desiderio: "una cosa ho chiesto all\'Eterno": abitare nella sua casa e contemplarne la bellezza. La vera protezione non è solo essere liberati dai problemi, ma vivere vicini a Dio.',
      'Nella seconda parte il tono cambia: il salmista supplica, chiede di non essere abbandonato e afferma che, anche se padre e madre lo abbandonassero, il Signore lo accoglierebbe. Il salmo termina con un invito rivolto a sé stesso: "Spera nell\'Eterno! Sii forte, il tuo cuore si rinfranchi".',
    ],
    context: 'Attribuito a Davide. Unisce fiducia e lamento: mostra che si può essere credenti e, nello stesso tempo, sentirsi minacciati e chiedere aiuto.',
    why: 'Perché insegna che la fede non elimina la paura, ma la affronta con una luce più grande. È anche un salmo di consolazione per chi si sente abbandonato dalle persone care.',
    when: ['Quando hai paura di qualcuno o di qualcosa', 'Quando ti senti abbandonato', 'Quando devi aspettare una risposta', 'All\'inizio della giornata, per chiedere luce'],
    reflection: [
      'Il salmista desidera "una cosa" sola. Se dovessi chiedere a Dio una cosa sola, quale sarebbe?',
      'L\'ultimo versetto è un dialogo con sé stessi: a volte la fede è anche incoraggiare il proprio cuore a sperare ancora.',
    ],
    prayer: [
      'Signore, tu sei la mia luce e la mia salvezza: di chi avrò paura? Quando il buio mi circonda, illumina la mia strada.',
      'Anche se qualcuno mi abbandonasse, tu mi accogli. Insegnami ad aspettarti con un cuore forte e pieno di speranza. Amen.',
    ],
  },
  {
    number: 46,
    title: 'Dio è il nostro rifugio',
    topics: ['protezione', 'pace', 'fiducia'],
    summary: 'Anche se la terra trema e i mari si agitano, Dio è rifugio e forza. Un invito a fermarsi e a riconoscere che Lui è Dio.',
    keyVerse: 'PSA 46:1',
    explanation: [
      'Il salmo descrive scenari di caos: la terra sconvolta, i monti che sprofondano nel mare, le acque che ruggiscono, le nazioni in tumulto. Sono immagini che possono descrivere anche le "tempeste" della vita personale e della storia.',
      'In mezzo a tutto questo, c\'è un fiume tranquillo che rallegra la città di Dio: "Iddio è nel mezzo di lei; essa non sarà smossa". La stabilità non viene dalle circostanze, ma dalla presenza di Dio.',
      'Il versetto 10 è un invito: "Fermatevi, ei dice, e riconoscete che io sono Dio". In un mondo agitato, fermarsi davanti a Dio è un atto di fiducia. Il ritornello ripete: "L\'Eterno degli eserciti è con noi".',
    ],
    context: 'È un canto "dei figliuoli di Core", una famiglia di cantori levitici del tempio. Ha ispirato il celebre inno di Martin Lutero "Ein feste Burg" ("Forte rocca è il nostro Dio").',
    why: 'Perché dà stabilità quando tutto sembra crollare e insegna il valore del fermarsi, del silenzio e della fiducia.',
    when: ['Quando tutto intorno sembra crollare', 'Davanti a notizie drammatiche nel mondo', 'Quando sei agitato e hai bisogno di fermarti', 'Nei momenti di crisi familiare o lavorativa'],
    reflection: [
      'Il salmo non dice che la terra non tremerà, ma che "noi non temeremo". Che cosa cambierebbe se, nella tua tempesta, ripetessi: "Dio è con noi"?',
      'Prova oggi a "fermarti" per tre minuti di silenzio, senza telefono, solo per riconoscere che Dio è Dio.',
    ],
    prayer: [
      'Dio, tu sei il mio rifugio e la mia forza, un aiuto sempre pronto nelle difficoltà. Quando la terra trema sotto i miei piedi, tienimi saldo.',
      'Insegnami a fermarmi e a riconoscere che tu sei Dio. Tu sei con me: non temerò. Amen.',
    ],
  },
  {
    number: 91,
    title: 'All\'ombra dell\'Onnipotente',
    topics: ['protezione', 'paura', 'fiducia'],
    featured: true,
    summary: 'Il grande salmo della protezione: chi dimora presso Dio trova rifugio sotto le sue ali. Una promessa di presenza fedele, non una formula magica.',
    keyVerse: 'PSA 91:1-2',
    explanation: [
      'Il salmo si apre con l\'immagine di chi "dimora" presso Dio: non una visita occasionale, ma una relazione stabile. A chi vive così, Dio offre rifugio, come una fortezza o come un uccello che copre i suoi piccoli con le ali.',
      'Seguono molte immagini di pericolo (il laccio del cacciatore, la peste, le frecce, il terrore della notte) e altrettante immagini di protezione: scudo, ali, angeli che custodiscono il cammino.',
      'Negli ultimi versetti è Dio stesso a parlare: "Egli m\'invocherà, ed io gli risponderò; sarò con lui nella distretta". La promessa più profonda non è l\'assenza di difficoltà, ma la presenza di Dio dentro le difficoltà.',
    ],
    context: 'Non ha titolo nel testo ebraico; una tradizione ebraica lo collega a Mosè, come il salmo precedente. Nel Vangelo il diavolo ne cita i versetti 11-12 per tentare Gesù, che risponde: "Non tentare il Signore Iddio tuo" (Matteo 4:6-7). Nella tradizione cristiana è pregato la sera, prima del riposo notturno.',
    why: 'Perché esprime in modo potente la fiducia nella protezione di Dio. Ma va letto bene: è una preghiera di affidamento, non un amuleto. Vedi l\'approfondimento dedicato.',
    when: ['La sera, prima di dormire', 'Prima di un viaggio', 'Nei momenti di paura e di pericolo', 'Quando ti senti vulnerabile'],
    reflection: [
      'Il salmo parla di chi "dimora" presso Dio. La protezione è dentro una relazione: come stai coltivando la tua relazione con Dio?',
      'Anche Gesù, che conosceva questo salmo, ha sofferto. La promessa più vera è il versetto 15: "sarò con lui nella distretta".',
    ],
    prayer: [
      'Signore, tu sei il mio rifugio e la mia fortezza, il mio Dio in cui confido. Coprimi con le tue ali questa notte e in ogni pericolo.',
      'Non ti chiedo di mettere alla prova il tuo amore, ma di vivere vicino a te. Quando ti invocherò, rispondimi; e nella prova, resta con me. Amen.',
    ],
  },
  {
    number: 121,
    title: 'Il mio aiuto viene dal Signore',
    topics: ['protezione', 'fiducia', 'speranza'],
    summary: 'Il canto del pellegrino che alza gli occhi ai monti: Dio non dorme mai, custodisce ogni passo, il partire e il ritornare.',
    keyVerse: 'PSA 121:1-2',
    explanation: [
      'Il pellegrino in cammino verso Gerusalemme alza gli occhi verso i monti: la strada è lunga, ci sono pericoli. "Donde mi verrà l\'aiuto?" La risposta è chiara: dal Signore, che ha fatto il cielo e la terra.',
      'Il salmo ripete più volte il verbo "proteggere" o "custodire". Dio è descritto come una sentinella che non si addormenta mai, come un\'ombra che ripara dal sole di giorno.',
      'L\'ultima promessa è bellissima: "L\'Eterno proteggerà il tuo uscire e il tuo entrare": cioè ogni momento della vita, le partenze e i ritorni, l\'inizio e la fine della giornata.',
    ],
    context: 'Fa parte dei "Canti dei pellegrinaggi" (Salmi 120–134), che i pellegrini cantavano salendo a Gerusalemme per le feste.',
    why: 'Perché accompagna ogni viaggio, reale o interiore, e ricorda che Dio veglia anche quando noi dormiamo.',
    when: ['Prima di partire per un viaggio', 'All\'inizio di una nuova fase della vita', 'Quando ti senti solo nel cammino', 'La sera, affidando la notte a Dio'],
    reflection: [
      'A quali "monti" guardi quando cerchi aiuto (persone, sicurezze, denaro, successo)? Il salmo invita ad alzare lo sguardo ancora più in alto.',
      'Dio "non sonnecchia né dorme": puoi riposare tranquillo, perché è Lui a vegliare.',
    ],
    prayer: [
      'Signore, alzo gli occhi verso di te: il mio aiuto viene da te, che hai fatto il cielo e la terra. Custodisci i miei passi, perché non vacillino.',
      'Veglia su di me quando esco e quando rientro, oggi e sempre. Amen.',
    ],
  },
  {
    number: 140,
    title: 'Liberami dall\'uomo violento',
    topics: ['protezione', 'giustizia', 'paura'],
    summary: 'La preghiera di chi è ferito da cattiveria, parole velenose e ingiustizia, e affida a Dio la propria difesa.',
    keyVerse: 'PSA 140:12',
    explanation: [
      'Il salmista descrive persone che tramano il male, usano la lingua come un serpente e tendono trappole. È l\'esperienza di chi subisce calunnie, bullismo, violenza o ingiustizia.',
      'Invece di vendicarsi da solo, il salmista porta tutto davanti a Dio, che chiama "la forza della mia salvezza": "tu hai coperto il mio capo nel giorno dell\'armi". Affidare a Dio la giustizia libera dal peso della vendetta personale.',
      'Alcuni versetti (9-10) contengono parole molto dure contro i nemici. Sono il grido sincero di chi soffre ingiustizia; i cristiani li leggono alla luce dell\'insegnamento di Gesù, che chiede di amare i nemici e di lasciare a Dio il giudizio.',
    ],
    context: 'Il titolo lo attribuisce a Davide, che conobbe a lungo persecuzioni e inganni, soprattutto da parte del re Saul.',
    why: 'Perché dà parole a chi si sente attaccato ingiustamente e lo aiuta a non rispondere al male con il male. Ricorda che Dio sta dalla parte dell\'afflitto e del povero.',
    when: ['Quando subisci calunnie o cattiverie', 'Quando sei vittima di prepotenza', 'Quando senti il desiderio di vendicarti', 'Quando vedi ingiustizie che non puoi risolvere'],
    reflection: [
      'Il salmo non finge che il male non esista. Ma sposta il peso della giustizia da te a Dio: "Io so che l\'Eterno farà ragione all\'afflitto".',
      'Se stai subendo violenza o prepotenza, la preghiera non sostituisce l\'aiuto concreto: parlane con una persona di fiducia o con chi può proteggerti.',
    ],
    prayer: [
      'Signore, proteggimi da chi mi fa del male con le azioni e con le parole. Tu conosci la verità: difendi la mia causa.',
      'Liberami anche dal desiderio di vendetta. Fa\' giustizia agli afflitti e ai poveri, e donami la pace di chi si affida a te. Amen.',
    ],
  },

  {
    number: 18,
    title: 'Ti amo, Signore, mia forza',
    topics: ['coraggio', 'gratitudine', 'protezione'],
    summary: 'Il grande canto di ringraziamento di Davide liberato dai nemici: Dio è roccia, fortezza, scudo, e rende saldi i passi.',
    keyVerse: 'PSA 18:2',
    explanation: [
      'Il salmo si apre con una dichiarazione d\'amore: "Io t\'amo, o Eterno, mia forza!". Poi segue una serie di immagini: roccia, fortezza, liberatore, rupe, scudo. Ognuna esprime un aspetto della sicurezza che Dio offre.',
      'Il salmista racconta di essere stato vicino alla morte e di aver gridato a Dio. Dio "distese dall\'alto la mano e mi prese, mi trasse fuori delle grandi acque". È il racconto di una salvezza vissuta.',
      'Nella parte finale, Dio è colui che "cinge di forza", rende i piedi agili come quelli delle cerve e illumina le tenebre. La forza del credente è un dono ricevuto, non un merito.',
    ],
    context: 'Il titolo dice che Davide pronunciò questo cantico quando il Signore lo liberò dai suoi nemici e da Saul. Lo stesso cantico si trova anche in 2 Samuele 22.',
    why: 'Perché insegna a riconoscere da dove viene la forza e a ringraziare Dio per le liberazioni ricevute.',
    when: ['Quando hai superato una prova e vuoi ringraziare', 'Prima di una sfida importante', 'Quando ti senti debole e hai bisogno di forza', 'Quando il buio sembra fitto: "illumina le mie tenebre"'],
    reflection: [
      'Ricordi un momento in cui Dio ti ha "tratto fuori dalle grandi acque"? Fare memoria delle liberazioni passate aiuta ad affrontare le prove presenti.',
      'Il versetto 19 dice: "mi liberò, perché mi gradisce". Dio ti salva perché ti ama, non perché sei perfetto.',
    ],
    prayer: [
      'Ti amo, Signore, mia forza. Tu sei la mia roccia, il mio rifugio, il mio scudo. Grazie per tutte le volte in cui mi hai tratto fuori dalle acque profonde.',
      'Cingimi di forza per le sfide di oggi e illumina le mie tenebre. Amen.',
    ],
  },
  {
    number: 31,
    title: 'Nelle tue mani',
    topics: ['fiducia', 'sofferenza', 'protezione'],
    summary: 'Un salmo di chi è sotto pressione, dimenticato, "simile a un vaso rotto", eppure si affida: "I miei giorni sono in tua mano".',
    keyVerse: 'PSA 31:14-15',
    explanation: [
      'Il salmista vive un momento molto difficile: dolore, stanchezza, nemici, sentirsi dimenticato da tutti "come un morto", "simile a un vaso rotto". È un ritratto realistico di chi attraversa una crisi.',
      'Al centro c\'è un "ma" decisivo: "Ma io mi confido in te, o Eterno". La fiducia non nasce dall\'assenza di problemi, ma da una scelta fatta in mezzo ai problemi.',
      'Il versetto 5 ("Io rimetto il mio spirito nelle tue mani") è stato pregato da Gesù sulla croce (Luca 23:46). Il salmo termina con un incoraggiamento: "Siate saldi, e il vostro cuore si fortifichi, o voi tutti che sperate nell\'Eterno!".',
    ],
    context: 'Attribuito a Davide. Alterna lamento e fiducia, come accade spesso nella vita reale.',
    why: 'Perché dà parole a chi si sente a pezzi e insegna ad affidare a Dio non solo i problemi, ma la propria vita intera.',
    when: ['Quando ti senti esausto e sotto pressione', 'Quando ti senti dimenticato o inutile', 'Davanti a una situazione che non puoi controllare', 'La sera, affidando a Dio la giornata'],
    reflection: [
      '"Un vaso rotto": ti senti così? Il salmo mostra che anche un vaso rotto può essere messo nelle mani di Dio.',
      '"I miei giorni sono in tua mano": prova a ripeterlo lentamente pensando alla tua agenda, alle tue preoccupazioni, al tuo futuro.',
    ],
    prayer: [
      'Signore, mi confido in te. Anche quando mi sento stanco, dimenticato, come un vaso rotto, tu sei il mio Dio.',
      'I miei giorni sono nelle tue mani. Nelle tue mani rimetto il mio spirito, le mie paure e il mio futuro. Rendi saldo il mio cuore. Amen.',
    ],
  },
  {
    number: 34,
    title: 'Gustate e vedete quanto è buono il Signore',
    topics: ['sofferenza', 'gratitudine', 'paura'],
    summary: 'Un canto di gratitudine nato da un momento di pericolo: Dio risponde, libera dalle paure ed è vicino a chi ha il cuore spezzato.',
    keyVerse: 'PSA 34:18',
    explanation: [
      'Il salmista vuole lodare Dio "in ogni tempo" e invita altri a unirsi a lui: "Magnificate meco l\'Eterno". La sua lode nasce da un\'esperienza: "Io ho cercato l\'Eterno, ed egli m\'ha risposto e m\'ha liberato da tutti i miei spaventi".',
      'Il salmo è realistico: "Molte sono le afflizioni del giusto". Credere non significa evitare le difficoltà, ma sapere che Dio libera e sostiene in esse.',
      'Il versetto 18 è uno dei più consolanti della Bibbia: Dio "è vicino a quelli che hanno il cuor rotto". Non si allontana da chi soffre: si avvicina.',
    ],
    context: 'Il titolo lo collega a un episodio della vita di Davide: in fuga da Saul, si rifugiò presso il re filisteo di Gat e, per salvarsi, finse di essere pazzo (1 Samuele 21:10-15). Nel testo ebraico il salmo è un acrostico: ogni versetto inizia con una lettera dell\'alfabeto.',
    why: 'Perché unisce gratitudine e realismo, e ricorda che Dio è vicino proprio quando il cuore è spezzato.',
    when: ['Quando hai il cuore spezzato', 'Quando vuoi ringraziare per un aiuto ricevuto', 'Quando sei preso dalle paure', 'Quando vuoi invitare altri a fidarsi di Dio'],
    reflection: [
      '"Gustate e vedete": la fede non è solo un\'idea, ma un\'esperienza da fare. In quale momento hai "gustato" la bontà di Dio?',
      'Se oggi hai il cuore rotto, ricorda: non è il momento in cui Dio è più lontano, ma quello in cui è più vicino.',
    ],
    prayer: [
      'Signore, ti benedirò in ogni tempo. Ti ho cercato e mi hai risposto; liberami da tutte le mie paure.',
      'Tu sei vicino a chi ha il cuore spezzato: avvicinati al mio cuore e a quello di chi soffre accanto a me. Fammi gustare quanto sei buono. Amen.',
    ],
  },
  {
    number: 62,
    title: 'In Dio solo riposa l\'anima mia',
    topics: ['fiducia', 'pace', 'speranza'],
    summary: 'Un salmo di quiete interiore: in mezzo alle pressioni, l\'anima trova riposo solo in Dio, roccia e salvezza.',
    keyVerse: 'PSA 62:1',
    explanation: [
      'Il salmista è circondato da persone che cercano di abbatterlo, che parlano bene con la bocca e maledicono nel cuore. Eppure le sue prime parole parlano di quiete: "L\'anima mia s\'acqueta in Dio solo".',
      'La parola chiave è "solo": Dio solo è roccia, salvezza, rifugio. Il salmo mette in guardia dal confidare nella forza, nella violenza o nelle ricchezze, che sono fragili come un soffio.',
      'Il versetto 8 è un invito prezioso: "espandi il tuo cuore nel suo cospetto". Davanti a Dio si può aprire il cuore completamente, senza filtri.',
    ],
    context: 'Attribuito a Davide e affidato al maestro del coro Jeduthun. È un salmo di fiducia in un momento di attacco e di instabilità.',
    why: 'Perché insegna a trovare la stabilità interiore non nelle circostanze, ma in Dio, e a sfogare il proprio cuore nella preghiera.',
    when: ['Quando sei agitato e hai bisogno di calma', 'Quando ti senti sotto attacco', 'Quando sei tentato di confidare solo nelle tue forze o nei soldi', 'Nei momenti di silenzio e meditazione'],
    reflection: [
      'Che cosa ti dà sicurezza in questo periodo? Il salmo invita a chiederti se è qualcosa di solido come una roccia o fragile come un soffio.',
      'Prova a "espandere il cuore" davanti a Dio: scrivi in un diario tutto ciò che senti, senza censure, e poi affidalo a Lui.',
    ],
    prayer: [
      'Signore, in te solo riposa l\'anima mia. Tu sei la mia roccia e la mia salvezza: non sarò scosso.',
      'Davanti a te apro tutto il mio cuore, con le sue paure e le sue speranze. Insegnami a non cercare la mia sicurezza altrove. Amen.',
    ],
  },
  {
    number: 138,
    title: 'Mi hai riempito di coraggio',
    topics: ['coraggio', 'gratitudine', 'fiducia'],
    summary: 'Un canto di ringraziamento per la preghiera esaudita: Dio dà coraggio, ridà vita nella difficoltà e porta a compimento la sua opera.',
    keyVerse: 'PSA 138:3',
    explanation: [
      'Il salmista ringrazia Dio "con tutto il cuore" per la sua benignità e fedeltà. Il motivo è semplice: "Nel giorno che ho gridato a te, tu m\'hai risposto, m\'hai riempito di coraggio".',
      'Dio non sempre toglie la difficoltà, ma dà forza interiore per affrontarla: "Se io cammino in mezzo alla distretta, tu mi ridai la vita".',
      'Il salmo termina con una certezza e una richiesta: "L\'Eterno compirà in mio favore l\'opera sua... non abbandonare le opere delle tue mani". Dio non lascia a metà ciò che ha iniziato in noi.',
    ],
    context: 'Attribuito a Davide. È uno degli ultimi salmi a lui attribuiti nel libro dei Salmi.',
    why: 'Perché ricorda che la preghiera può cambiare prima di tutto il nostro cuore, riempiendolo di coraggio.',
    when: ['Dopo una preghiera esaudita', 'Quando devi affrontare qualcosa di difficile', 'Quando ti senti un "lavoro incompiuto"', 'Quando hai bisogno di coraggio'],
    reflection: [
      'Dio ha risposto al salmista "riempiendolo di coraggio". A volte la risposta di Dio non è un cambiamento esterno, ma una forza nuova dentro di noi.',
      'Sei un\'opera delle mani di Dio, e Lui non abbandona ciò che ha iniziato.',
    ],
    prayer: [
      'Signore, ti ringrazio con tutto il cuore: quando ho gridato a te, mi hai risposto e mi hai dato coraggio.',
      'Se cammino in mezzo alle difficoltà, ridammi vita. Porta a compimento la tua opera in me: non abbandonare l\'opera delle tue mani. Amen.',
    ],
  },

  {
    number: 16,
    title: 'Tu sei il mio bene',
    topics: ['fiducia', 'gratitudine', 'pace'],
    summary: 'Un canto di fiducia e di gioia: Dio è il bene più grande, la parte di eredità, la guida sul sentiero della vita.',
    keyVerse: 'PSA 16:8',
    explanation: [
      'Il salmo comincia con una richiesta ("Preservami, o Dio") e una dichiarazione: "Io non ho bene all\'infuori di te". Il salmista ha scelto Dio come il centro della sua vita.',
      'Usa l\'immagine dell\'eredità: in Israele ogni famiglia riceveva una parte della terra promessa. Per il salmista, la sua "parte" più preziosa è Dio stesso.',
      'Gli ultimi versetti esprimono una speranza che va oltre la morte: Dio non abbandonerà il suo fedele e gli mostrerà "il sentiero della vita". L\'apostolo Pietro, nel giorno di Pentecoste, cita questo salmo riferendolo alla risurrezione di Gesù (Atti 2:25-28).',
    ],
    context: 'Il titolo lo chiama "Inno di Davide". È un salmo di fiducia, non legato a un episodio preciso.',
    why: 'Perché aiuta a mettere Dio al primo posto e a scoprire che la vera gioia nasce dalla sua presenza.',
    when: ['Quando cerchi stabilità interiore', 'Quando devi fare scelte importanti', 'Quando ti chiedi che cosa conta davvero', 'Quando pensi alla morte e all\'eternità'],
    reflection: [
      '"Io ho sempre posto l\'Eterno davanti agli occhi miei": che cosa significa per te, concretamente, tenere Dio davanti agli occhi durante la giornata?',
      'Che cosa consideri la tua "eredità", la cosa più preziosa che hai?',
    ],
    prayer: [
      'Proteggimi, o Dio, perché in te mi rifugio. Tu sei il mio Signore, il mio bene più grande.',
      'Ti tengo davanti ai miei occhi: con te alla mia destra non sarò scosso. Mostrami il sentiero della vita e la gioia della tua presenza. Amen.',
    ],
  },
  {
    number: 37,
    title: 'Affida al Signore la tua via',
    topics: ['fiducia', 'giustizia', 'pace'],
    summary: 'Un salmo di saggezza per chi si agita vedendo il successo dei malvagi: fidati, fa\' il bene, aspetta con pazienza.',
    keyVerse: 'PSA 37:5',
    explanation: [
      'Il salmo affronta una domanda antica: perché a chi fa il male sembra andare bene? La risposta è un invito a non agitarsi e a non invidiare: il successo ingiusto è fragile "come il fieno".',
      'I verbi del salmo sono un piccolo programma di vita: confidati, fa\' il bene, prendi diletto nel Signore, rimetti a Lui la tua sorte, sta\' in silenzio, aspetta.',
      'Il versetto 4 ("ti darà quel che il tuo cuore domanda") non è una promessa di ottenere qualsiasi cosa: chi trova la propria gioia in Dio vede i propri desideri trasformarsi. E i versetti 23-24 sono realistici: anche il giusto può cadere, ma "non è però atterrato, perché l\'Eterno lo sostiene per la mano".',
    ],
    context: 'Attribuito a Davide, è un salmo sapienziale e acrostico (ogni strofa inizia con una lettera dell\'alfabeto ebraico). Parla dalla prospettiva di chi ha vissuto a lungo: "Io sono stato giovane e son anche divenuto vecchio".',
    why: 'Perché aiuta a vincere l\'ansia, l\'invidia e la fretta, e a fidarsi dei tempi di Dio.',
    when: ['Quando sei invidioso del successo degli altri', 'Quando ti senti trattato ingiustamente', 'Quando hai fretta di vedere risultati', 'Quando sei caduto e devi rialzarti'],
    reflection: [
      'Quale dei verbi del salmo (confidare, fare il bene, prendere diletto, affidare, stare in silenzio, aspettare) ti costa di più in questo periodo?',
      '"Se cade, non è però atterrato": la caduta non è la fine, se c\'è una mano che sostiene.',
    ],
    prayer: [
      'Signore, ti affido la mia strada. Quando mi agito per il successo degli altri o per le ingiustizie, insegnami a stare in silenzio davanti a te e ad aspettarti.',
      'Fa\' che io trovi in te la mia gioia, e trasforma i desideri del mio cuore. Se cado, tienimi per mano. Amen.',
    ],
  },
  {
    number: 42,
    title: 'Come la cerva anela ai corsi d\'acqua',
    topics: ['speranza', 'sofferenza', 'fiducia'],
    summary: 'Il salmo della sete di Dio e della nostalgia: tra lacrime e ricordi, il salmista dialoga con la propria anima e la invita a sperare.',
    keyVerse: 'PSA 42:1',
    explanation: [
      'L\'immagine iniziale è famosa: una cerva assetata che cerca l\'acqua. Così l\'anima del salmista ha sete di Dio. È una sete profonda, a volte dolorosa: "Le mie lacrime son diventate il mio cibo giorno e notte".',
      'Il salmista ricorda i tempi in cui andava al tempio con la folla in festa, e ora si sente lontano. Gli altri lo provocano: "Dov\'è il tuo Dio?".',
      'Per due volte (e una terza nel Salmo 43, che probabilmente formava un unico canto con questo) ripete un ritornello: "Perché t\'abbatti anima mia?... Spera in Dio, perché lo celebrerò ancora". È un esempio di come parlare a sé stessi con la fede, anche quando i sentimenti dicono altro.',
    ],
    context: 'È un "cantico dei figliuoli di Core", cantori del tempio. Il salmista sembra trovarsi lontano da Gerusalemme, nel nord, presso il Giordano e il monte Hermon.',
    why: 'Perché dà voce alla tristezza spirituale, alla nostalgia di Dio, e insegna a non arrendersi alla tristezza.',
    when: ['Quando ti senti spiritualmente arido', 'Quando sei triste e non sai perché', 'Quando qualcuno ti chiede "Dov\'è il tuo Dio?"', 'Quando ti manca qualcosa che avevi'],
    reflection: [
      'La sete è già un segno di vita: se senti nostalgia di Dio, è perché Lui ha già messo in te il desiderio di cercarlo.',
      'Prova a ripetere il ritornello del salmo parlando alla tua anima: "Perché ti abbatti? Spera in Dio".',
    ],
    prayer: [
      'O Dio, come la cerva cerca l\'acqua, così la mia anima ha sete di te. Ci sono giorni in cui le lacrime sono il mio pane e mi sembri lontano.',
      'Anima mia, perché ti abbatti? Spera in Dio: lo loderò ancora, Lui è la mia salvezza e il mio Dio. Amen.',
    ],
  },
  {
    number: 56,
    title: 'Quando ho paura, confido in te',
    topics: ['paura', 'fiducia', 'coraggio'],
    summary: 'Una preghiera nata in un momento di pericolo reale: la paura c\'è, ma diventa occasione di fiducia. Dio raccoglie ogni lacrima.',
    keyVerse: 'PSA 56:3',
    explanation: [
      'Il salmista è circondato da nemici che lo assalgono ogni giorno. Non finge di essere coraggioso: "Nel giorno in cui temerò, io confiderò in te". La fede non elimina la paura, ma decide che cosa farne.',
      'Il ritornello ritorna: "in Dio confido, e non temerò; che mi può fare il mortale?". Davanti alla grandezza di Dio, le minacce umane appaiono limitate.',
      'Il versetto 8 è tra i più teneri della Bibbia: Dio "conta i passi" della vita errante, raccoglie le lacrime nei suoi otri e le annota nel suo registro. Nessuna lacrima è dimenticata.',
    ],
    context: 'Il titolo collega il salmo a Davide quando i Filistei lo presero a Gat, durante la fuga da Saul (vedi 1 Samuele 21:10-15).',
    why: 'Perché insegna a non vergognarsi della paura e a trasformarla in preghiera, sapendo che Dio conosce ogni nostra lacrima.',
    when: ['Quando hai paura', 'Quando ti senti perseguitato o minacciato', 'Quando piangi e pensi che nessuno se ne accorga', 'Prima di un momento difficile'],
    reflection: [
      'Il salmista non dice "non avrò mai paura", ma "quando avrò paura, confiderò in te". Che cosa ti fa paura oggi? Prova a dirlo a Dio.',
      'Le tue lacrime sono preziose per Dio: le raccoglie e le ricorda.',
    ],
    prayer: [
      'Signore, nel giorno in cui ho paura, confido in te. Tu conosci ogni passo del mio cammino e raccogli ogni mia lacrima.',
      'In te confido e non temerò. Guidami perché io cammini davanti a te nella luce della vita. Amen.',
    ],
  },
  {
    number: 63,
    title: 'Ti cerco dall\'alba',
    topics: ['fiducia', 'lode', 'speranza'],
    summary: 'Nel deserto, assetato, il salmista cerca Dio fin dal mattino e scopre che il suo amore vale più della vita.',
    keyVerse: 'PSA 63:1',
    explanation: [
      'Il salmista si trova in "una terra arida, che langue, senz\'acqua", e paragona la sua anima a quella terra: ha sete di Dio. Ma invece di lamentarsi soltanto, cerca Dio "dall\'alba".',
      'Il versetto 3 è una delle affermazioni più forti dei Salmi: "la tua benignità val meglio della vita". L\'amore di Dio è il bene più grande, più prezioso della vita stessa.',
      'Di notte, nel letto, il salmista medita su Dio e trova rifugio "all\'ombra delle tue ali", come dice rivolgendosi a Lui. L\'anima si stringe a Dio, e la mano di Dio la sostiene.',
    ],
    context: 'Il titolo dice che Davide lo compose "quand\'era nel deserto di Giuda": forse durante la fuga da Saul o dal figlio Assalonne. Nella tradizione cristiana è spesso pregato al mattino.',
    why: 'Perché insegna a cercare Dio come prima cosa della giornata e a trovare in Lui la forza nei periodi di aridità.',
    when: ['Al mattino, all\'inizio della giornata', 'Nei periodi di aridità spirituale', 'Nelle notti insonni', 'Quando ti senti in un "deserto"'],
    reflection: [
      'Che cosa cerchi per prima cosa al mattino? Prova domani a dedicare i primi minuti della giornata a Dio, anche solo con una frase di questo salmo.',
      'Nelle notti insonni, il salmista medita su Dio. Anche il tempo dell\'insonnia può diventare preghiera.',
    ],
    prayer: [
      'O Dio, tu sei il mio Dio: ti cerco dall\'alba. La mia anima ha sete di te come una terra arida.',
      'Il tuo amore vale più della vita. Tienimi stretto a te, e sostienimi con la tua mano. Amen.',
    ],
  },

  {
    number: 6,
    title: 'Il Signore ha ascoltato il mio pianto',
    topics: ['sofferenza', 'pentimento', 'speranza'],
    summary: 'La preghiera di chi è esausto, malato, in lacrime ogni notte, e scopre che Dio ascolta il suo pianto.',
    keyVerse: 'PSA 6:9',
    explanation: [
      'Il salmista è allo stremo: "son tutto fiacco", le ossa tremano, l\'anima è sconvolta. Ogni notte bagna il letto di lacrime. È una descrizione molto realistica della sofferenza fisica ed emotiva.',
      'Chiede a Dio pietà e guarigione, e domanda: "infino a quando?". Non riceve subito una spiegazione, ma qualcosa cambia nel corso della preghiera.',
      'Alla fine, con improvvisa sicurezza, dice: "l\'Eterno ha udita la voce del mio pianto... l\'Eterno accoglie la mia preghiera". Il pianto stesso è diventato preghiera, e Dio lo ha ascoltato.',
    ],
    context: 'Attribuito a Davide. La tradizione cristiana lo conta come il primo dei sette "salmi penitenziali" (6, 32, 38, 51, 102, 130, 143).',
    why: 'Perché dà voce a chi è sfinito dal dolore e mostra che anche le lacrime possono essere una preghiera ascoltata.',
    when: ['Quando sei malato o sfinito', 'Quando piangi di notte', 'Quando ti chiedi "fino a quando?"', 'Quando non hai parole per pregare'],
    reflection: [
      'Dio ha ascoltato "la voce del pianto". Non servono parole perfette: anche le lacrime arrivano a Lui.',
      'Se la sofferenza che vivi è pesante e dura da tempo, oltre alla preghiera cerca l\'aiuto di un medico o di una persona competente: anche questo è un modo di prenderti cura di te.',
    ],
    prayer: [
      'Signore, abbi pietà di me, perché sono sfinito. Tu conosci le mie notti e le mie lacrime. Fino a quando?',
      'Ascolta la voce del mio pianto, accogli la mia preghiera, guarisci ciò che in me è ferito. Amen.',
    ],
  },
  {
    number: 13,
    title: 'Fino a quando, Signore?',
    topics: ['sofferenza', 'speranza', 'fiducia'],
    summary: 'Un salmo breve che contiene un viaggio intero: dal grido "fino a quando?" alla fiducia e al canto.',
    keyVerse: 'PSA 13:5',
    explanation: [
      'Il salmista ripete quattro volte "Fino a quando?": si sente dimenticato da Dio, ha l\'ansia nell\'anima e l\'affanno nel cuore tutto il giorno. È il grido di chi aspetta da troppo tempo.',
      'Poi passa alla richiesta: "Riguarda, rispondimi... illumina gli occhi miei". Chiede a Dio di guardarlo e di ridargli luce.',
      'Infine, senza che nulla di esterno sia cambiato, il cuore cambia: "io confido nella tua benignità; il mio cuore giubilerà... io canterò all\'Eterno perché m\'ha fatto del bene". La fiducia non arriva dopo la soluzione, ma prima.',
    ],
    context: 'Attribuito a Davide. È uno dei salmi di lamento più brevi e più amati. Nella Riveduta conta cinque versetti (in altre traduzioni sei).',
    why: 'Perché insegna che si può dire a Dio la propria stanchezza e impazienza senza perdere la fede.',
    when: ['Quando aspetti da tanto tempo', 'Quando ti senti dimenticato da Dio', 'Quando l\'ansia ti accompagna tutto il giorno', 'Quando hai bisogno di passare dal lamento alla fiducia'],
    reflection: [
      'Anche tu hai un "fino a quando?" in questo periodo? Dio non si offende per le tue domande: puoi portargliele.',
      'Il salmo cambia direzione con le parole "Quant\'è a me, io confido". La fiducia è anche una scelta.',
    ],
    prayer: [
      'Fino a quando, Signore? Ti porto la mia stanchezza, la mia ansia, il mio sentirmi dimenticato. Guardami e rispondimi, illumina i miei occhi.',
      'Io confido nel tuo amore. Il mio cuore tornerà a gioire, e canterò perché mi hai fatto del bene. Amen.',
    ],
  },
  {
    number: 22,
    title: 'Dio mio, perché mi hai abbandonato?',
    topics: ['sofferenza', 'speranza', 'lode'],
    summary: 'Il salmo del grido più profondo, pregato da Gesù sulla croce. Inizia nell\'abbandono e termina nella lode che raggiunge tutti i popoli.',
    keyVerse: 'PSA 22:24',
    explanation: [
      'Il salmo si apre con un grido che sembra senza speranza: "Dio mio, Dio mio, perché mi hai abbandonato?". Il salmista grida giorno e notte e non riceve risposta; si sente disprezzato, circondato, prosciugato "come acqua che si sparge".',
      'Eppure, anche nel buio, continua a parlare a Dio, a chiamarlo "Dio mio", e ricorda che "i nostri padri confidarono in te... e furono salvati".',
      'Dal versetto 22 il tono cambia completamente: il salmista loda Dio perché "non ha sprezzata né disdegnata l\'afflizione dell\'afflitto". La lode si allarga fino ai confini della terra e alle generazioni future.',
    ],
    context: 'Attribuito a Davide. I Vangeli lo citano più volte nel racconto della passione: Gesù ne grida il primo versetto sulla croce (Matteo 27:46; Marco 15:34), e i soldati si dividono le sue vesti come descritto nel versetto 18.',
    why: 'Perché insegna che anche il grido dell\'abbandono è una preghiera, e perché mostra che Gesù stesso è passato per questo buio.',
    when: ['Quando ti senti abbandonato da Dio', 'Nel dolore più profondo', 'Il Venerdì Santo, meditando la passione di Gesù', 'Quando le parole normali non bastano'],
    reflection: [
      'Gesù, sulla croce, ha pregato con questo salmo. Questo significa che non c\'è un buio in cui Lui non sia già passato.',
      'Il salmo non resta nel grido. Anche se oggi riesci a pregare solo il primo versetto, sappi che la storia continua.',
    ],
    prayer: [
      'Dio mio, Dio mio, a volte mi sento abbandonato. Grido, e mi sembra che tu non risponda. Eppure ti chiamo ancora "Dio mio".',
      'Signore Gesù, tu hai pregato queste parole sulla croce: stai con me nel mio buio. Tu non disprezzi l\'afflizione dell\'afflitto: ascolta il mio grido e trasformalo in lode. Amen.',
    ],
  },
  {
    number: 51,
    title: 'Crea in me un cuore puro',
    topics: ['pentimento', 'perdono'],
    summary: 'La grande preghiera di pentimento (il "Miserere"): riconoscere la colpa, affidarsi alla misericordia, chiedere un cuore nuovo.',
    keyVerse: 'PSA 51:10',
    explanation: [
      'Il salmo si apre facendo appello non ai propri meriti, ma alla misericordia di Dio: "Abbi pietà di me, o Dio, secondo la tua benignità". Il salmista chiede di essere lavato, purificato, perdonato.',
      'Non minimizza la colpa: "io conosco i miei misfatti, e il mio peccato è del continuo davanti a me". Il primo passo del perdono è la verità.',
      'Il cuore del salmo è una richiesta di rinnovamento: "O Dio, crea in me un cuor puro e rinnova dentro di me uno spirito ben saldo". Il salmista non chiede solo che la colpa venga cancellata, ma di diventare una persona nuova. E sa che Dio non disprezza "il cuor rotto e contrito".',
    ],
    context: 'Il titolo collega questo salmo al momento in cui il profeta Natan affrontò Davide dopo il suo peccato con Betsabea e la morte di Uria (2 Samuele 11–12). È il salmo penitenziale più conosciuto, chiamato "Miserere" dalla sua prima parola in latino.',
    why: 'Perché insegna a pentirsi senza disperarsi: guardare il proprio peccato con verità, ma dentro la misericordia di Dio.',
    when: ['Dopo aver sbagliato gravemente', 'Quando il senso di colpa ti pesa', 'Prima di una confessione', 'Quando desideri ricominciare con un cuore nuovo'],
    reflection: [
      'Davide aveva commesso un male grave, eppure questo salmo è diventato la preghiera di milioni di persone. Nessuna colpa è troppo grande per la misericordia di Dio.',
      'Chiedere un "cuore puro" significa desiderare di cambiare, non solo di sentirsi meglio. C\'è un passo concreto di riparazione che puoi compiere?',
    ],
    prayer: [
      'Abbi pietà di me, o Dio, nel tuo amore; nella tua grande misericordia cancella il mio peccato. Lavami e purificami.',
      'Crea in me un cuore puro, rinnova in me uno spirito saldo. Rendimi la gioia della tua salvezza. Tu non disprezzi un cuore pentito: accogli il mio. Amen.',
    ],
  },
  {
    number: 130,
    title: 'Dal profondo a te grido',
    topics: ['perdono', 'speranza', 'pentimento'],
    summary: 'Il "De profundis": un grido dalle profondità che diventa attesa fiduciosa, perché presso Dio c\'è perdono e redenzione.',
    keyVerse: 'PSA 130:5',
    explanation: [
      'Il salmo parte "da luoghi profondi": può essere il profondo della colpa, del dolore, della disperazione. Da lì il salmista grida e chiede di essere ascoltato.',
      'Riconosce che, se Dio tenesse il conto di tutte le colpe, nessuno potrebbe resistere. "Ma presso te v\'è perdono". Il perdono è la parola che apre la speranza.',
      'Poi il salmo diventa attesa: "Io aspetto l\'Eterno... l\'anima mia anela al Signore più che le guardie non anelino al mattino". Come la sentinella che aspetta l\'alba dopo una notte lunga, il credente aspetta Dio con la certezza che il mattino verrà.',
    ],
    context: 'È uno dei "Canti dei pellegrinaggi" e uno dei sette salmi penitenziali. Nella tradizione cristiana è pregato spesso anche in suffragio dei defunti.',
    why: 'Perché accompagna dal punto più basso fino alla speranza, e mette al centro il perdono di Dio.',
    when: ['Quando ti senti nel punto più basso', 'Quando la colpa ti schiaccia', 'In una notte lunga e difficile', 'Pregando per una persona cara defunta'],
    reflection: [
      'Il salmo dice che puoi gridare "dal profondo": non c\'è un luogo troppo basso da cui Dio non possa ascoltarti.',
      'Le sentinelle sanno che il mattino arriverà, anche se la notte è lunga. Che cosa significa per te "aspettare Dio" in questo periodo?',
    ],
    prayer: [
      'Dal profondo grido a te, Signore: ascolta la mia voce. Se tu guardassi le colpe, chi potrebbe resistere? Ma presso di te c\'è il perdono.',
      'Io spero in te, la mia anima attende la tua parola più di quanto le sentinelle attendano il mattino. Amen.',
    ],
  },

  {
    number: 100,
    title: 'Servite il Signore con gioia',
    topics: ['lode', 'gratitudine'],
    summary: 'Un breve inno che invita tutta la terra a entrare con gioia e gratitudine alla presenza di Dio, che è buono e fedele per sempre.',
    keyVerse: 'PSA 100:5',
    explanation: [
      'Il salmo è un invito rivolto a "tutta la terra": gridate di gioia, servite con gioia, venite con canti. La relazione con Dio non è triste o pesante: è fonte di gioia.',
      'Il motivo della lode è duplice: Dio ci ha fatti, "e noi siam suoi"; e siamo il suo gregge. Apparteniamo a qualcuno che si prende cura di noi.',
      'La chiusura riassume il carattere di Dio in tre parole: buono, benigno (fedele nell\'amore) per sempre, fedele di generazione in generazione.',
    ],
    context: 'Il titolo lo chiama "Salmo di lode" (o di ringraziamento). Probabilmente veniva cantato entrando nel tempio con le offerte di ringraziamento.',
    why: 'Perché è semplice, breve, facile da memorizzare, e aiuta a iniziare la preghiera con gratitudine.',
    when: ['All\'inizio della preghiera', 'In un giorno di gioia', 'Quando vuoi ringraziare', 'In famiglia o in comunità'],
    reflection: [
      '"È lui che ci ha fatti, e noi siam suoi": che cosa cambia nel modo in cui guardi te stesso sapendo di appartenere a Dio?',
      'Prova a "entrare nelle sue porte con ringraziamento": inizia la tua preghiera di oggi elencando tre motivi di gratitudine.',
    ],
    prayer: [
      'Signore, vengo davanti a te con gioia e con gratitudine. Tu mi hai fatto e io ti appartengo.',
      'Tu sei buono, il tuo amore dura per sempre, la tua fedeltà per ogni generazione. Benedico il tuo nome. Amen.',
    ],
  },
  {
    number: 103,
    title: 'Benedici il Signore, anima mia',
    topics: ['gratitudine', 'perdono', 'lode'],
    summary: 'Un inno alla misericordia di Dio: perdona, guarisce, redime, corona d\'amore. Come un padre, conosce la nostra fragilità.',
    keyVerse: 'PSA 103:2',
    explanation: [
      'Il salmista parla alla propria anima e la invita a benedire Dio e a "non dimenticare alcuno de\' suoi benefici". La gratitudine ha bisogno di memoria.',
      'Elenca i benefici di Dio: perdona tutte le colpe, guarisce, riscatta la vita, corona di bontà e misericordia. Dio è "pietoso e clemente, lento all\'ira e di gran benignità".',
      'Le immagini sono bellissime: quanto è alto il cielo sulla terra, tanto è grande il suo amore; quanto è lontano l\'oriente dall\'occidente, tanto allontana da noi le colpe. E come un padre ha compassione dei figli, così Dio, perché "si ricorda che siam polvere".',
    ],
    context: 'Attribuito a Davide. È uno dei salmi di lode più ricchi sul tema della misericordia e del perdono.',
    why: 'Perché insegna a ricordare il bene ricevuto e a vedere Dio come un Padre che perdona e comprende la nostra fragilità.',
    when: ['Quando vuoi ringraziare', 'Dopo aver ricevuto un perdono', 'Quando ti senti fragile', 'La sera, ricordando il bene della giornata'],
    reflection: [
      '"Non dimenticare alcuno de\' suoi benefici": prova stasera a scrivere tre cose belle accadute oggi.',
      'Dio si ricorda che siamo polvere: non pretende da te la perfezione. Ti conosce e ti ama.',
    ],
    prayer: [
      'Benedici il Signore, anima mia, e non dimenticare tutti i suoi benefici. Grazie, Signore, perché perdoni, guarisci e mi circondi di bontà.',
      'Tu sei misericordioso e paziente, e conosci la mia fragilità. Come un padre, abbi compassione di me e insegnami la gratitudine. Amen.',
    ],
  },
  {
    number: 117,
    title: 'Lodate il Signore, popoli tutti',
    topics: ['lode'],
    summary: 'Il salmo più breve della Bibbia: due versetti che chiamano tutti i popoli a lodare Dio per il suo amore e la sua fedeltà.',
    keyVerse: 'PSA 117:2',
    explanation: [
      'In soli due versetti c\'è un messaggio universale: non solo Israele, ma "voi nazioni tutte" e "voi tutti i popoli" sono invitati alla lode.',
      'Il motivo è l\'amore di Dio, che è "grande", e la sua fedeltà, che "dura in perpetuo". Sono le due caratteristiche di Dio che ritornano più spesso nei Salmi.',
      'L\'apostolo Paolo cita questo salmo nella Lettera ai Romani (15:11) per mostrare che il Vangelo è destinato a tutte le genti.',
    ],
    context: 'Senza titolo, fa parte dei salmi dell\'"Hallel" (113–118), cantati nelle grandi feste ebraiche, in particolare a Pasqua.',
    why: 'Perché in pochissime parole ricorda la cosa essenziale: Dio ci ama e la sua fedeltà non finisce.',
    when: ['Quando hai poco tempo ma vuoi pregare', 'Pregando per il mondo intero', 'Per imparare un salmo a memoria', 'In ogni momento di gratitudine'],
    reflection: [
      'Questo salmo si può imparare a memoria in un minuto. Prova a ripeterlo più volte durante la giornata.',
      'Pensa a persone di altri popoli e culture: anche loro sono invitate allo stesso amore di Dio.',
    ],
    prayer: [
      'Ti lodo, Signore, insieme a tutti i popoli della terra. Grande è il tuo amore per noi, e la tua fedeltà dura per sempre. Alleluia. Amen.',
    ],
  },
  {
    number: 150,
    title: 'Ogni essere che respira lodi il Signore',
    topics: ['lode', 'gratitudine'],
    summary: 'L\'ultimo salmo: una sinfonia di lode con tutti gli strumenti, fino all\'invito finale a ogni vivente.',
    keyVerse: 'PSA 150:6',
    explanation: [
      'Il libro dei Salmi si chiude con una grande esplosione di lode. Il verbo "lodate" si ripete in ogni versetto.',
      'Il salmo risponde a tre domande: dove lodare (nel santuario e nel cielo), perché lodare (per le sue opere e la sua grandezza), come lodare (con tromba, arpa, cetra, timpani, danze, strumenti a corda, flauti e cembali).',
      'L\'ultimo versetto allarga l\'invito a tutti: "Ogni cosa che respira lodi l\'Eterno". Ogni respiro può diventare lode.',
    ],
    context: 'È il salmo conclusivo dell\'intero libro dei Salmi, che dopo tanti lamenti, suppliche e domande termina con un\'unica parola: lode (Alleluia significa "lodate il Signore").',
    why: 'Perché ricorda che la meta della preghiera è la lode, e che tutta la vita (musica, corpo, respiro) può diventare un canto a Dio.',
    when: ['In un giorno di festa', 'Quando ascolti o suoni musica', 'Per concludere un tempo di preghiera', 'Quando vuoi semplicemente dire grazie'],
    reflection: [
      'Il libro dei Salmi è un cammino: passa per il dolore e la paura, ma finisce nella lode. Anche la tua storia è orientata verso la gioia.',
      'Prova a trasformare il tuo respiro in preghiera: inspirando pensa "Signore", espirando "ti lodo".',
    ],
    prayer: [
      'Ti lodo, Signore, per le tue opere e per la tua grandezza. Ti lodo con la mia voce, con le mie mani, con il mio respiro.',
      'Che tutta la mia vita diventi un canto per te. Alleluia! Amen.',
    ],
  },
];

/** Approfondimento dedicato al Salmo 91. */
export const PSALM_91_STUDY: PsalmStudy = {
  number: 91,
  title: 'Salmo 91: la protezione di Dio, letta con verità',
  intro: [
    'Il Salmo 91 è uno dei testi più amati della Bibbia: in molte famiglie viene letto prima di un viaggio, durante una malattia, in tempi di guerra o di epidemia. È un salmo potente, pieno di immagini di protezione.',
    'Proprio per questo è importante leggerlo bene. Non è una formula magica che garantisce di non soffrire mai, ma la preghiera di chi sceglie di vivere vicino a Dio e di affidarsi a Lui in ogni situazione.',
  ],
  sections: [
    {
      title: '1. Dimorare presso Dio (vv. 1-2)',
      refs: ['PSA 91:1-2'],
      text: [
        'Il salmo non comincia con una promessa, ma con una relazione: "Chi dimora nel ritiro dell\'Altissimo". Dimorare significa abitare stabilmente, non fare una visita veloce nei momenti di bisogno.',
        'Il versetto 2 passa alla prima persona: "Io dico all\'Eterno: Tu sei il mio rifugio". Il salmo diventa preghiera personale. La protezione nasce dalla fiducia: "il mio Dio, in cui confido".',
      ],
    },
    {
      title: '2. Le immagini della protezione (vv. 3-8)',
      refs: ['PSA 91:4', 'PSA 91:5-6'],
      text: [
        'Il salmo usa immagini molto concrete. Il "laccio dell\'uccellatore" è la trappola nascosta; la "peste" è la malattia; la "saetta che vola di giorno" e lo "spavento notturno" sono i pericoli visibili e invisibili.',
        'Dio è descritto come un uccello che copre i suoi piccoli con le penne e le ali: un\'immagine di tenerezza, non solo di potenza. E la sua fedeltà è "scudo e targa", cioè una difesa che circonda.',
      ],
    },
    {
      title: '3. Gli angeli e il cammino (vv. 9-13)',
      refs: ['PSA 91:11-12'],
      text: [
        'Dio "comanderà ai suoi angeli di guardarti in tutte le tue vie". È una promessa di custodia nel cammino quotidiano. La tradizione cristiana ha visto in questi versetti un fondamento della fiducia negli angeli custodi.',
        'Ma proprio questi versetti sono stati usati in modo sbagliato, come mostra il Vangelo.',
      ],
    },
    {
      title: '4. Quando il diavolo citò il Salmo 91',
      refs: ['MAT 4:5-6', 'MAT 4:7'],
      text: [
        'Nel deserto il diavolo porta Gesù sul pinnacolo del tempio e cita il Salmo 91: buttati giù, perché sta scritto che gli angeli ti porteranno sulle mani. È un uso del salmo come garanzia automatica, per costringere Dio a intervenire con uno spettacolo.',
        'Gesù risponde con un\'altra parola della Scrittura: "Non tentare il Signore Iddio tuo". La fiducia vera non mette Dio alla prova e non cerca il rischio inutile per vedere se Dio interverrà. Questo è l\'insegnamento più importante per leggere il Salmo 91.',
      ],
    },
    {
      title: '5. La voce di Dio (vv. 14-16)',
      refs: ['PSA 91:14-16'],
      text: [
        'Negli ultimi versetti è Dio stesso che parla. Le sue promesse sono per chi "ha posta in me la sua affezione" e "conosce il mio nome": ancora una volta, si tratta di una relazione d\'amore.',
        'La promessa centrale è: "sarò con lui nella distretta". Dio non dice che non ci saranno difficoltà; dice che sarà presente dentro di esse, e che alla fine libererà e glorificherà.',
      ],
    },
  ],
  cautions: [
    {
      title: 'Non è un amuleto',
      text: 'Leggere il Salmo 91 non funziona come un portafortuna. La Bibbia non presenta nessuna preghiera come una formula che obbliga Dio. Il valore del salmo sta nella fiducia che esprime e nella relazione con Dio che alimenta.',
    },
    {
      title: 'I credenti possono soffrire',
      text: 'Molti uomini e donne di fede hanno sofferto malattie, persecuzioni e morte: lo stesso Gesù, che conosceva questo salmo, è stato crocifisso. L\'apostolo Paolo ha vissuto naufragi e prigionia. La sofferenza non significa che Dio ti abbia abbandonato o che tu abbia poca fede.',
    },
    {
      title: 'La protezione più profonda',
      text: 'Per il Nuovo Testamento la protezione più grande è che nulla può separarci dall\'amore di Dio in Cristo, "né morte, né vita" (Romani 8:38-39). Il Salmo 91 si legge pienamente alla luce di questa promessa.',
    },
    {
      title: 'Fiducia e prudenza',
      text: 'Affidarsi a Dio non significa rinunciare alla prudenza, alle cure mediche o alle precauzioni. Gesù stesso rifiutò di gettarsi dal tempio per "mettere alla prova" la protezione di Dio.',
    },
  ],
  practice: [
    'Leggi il salmo lentamente la sera, prima di dormire, come fa la tradizione cristiana nella preghiera della notte.',
    'Scegli un\'immagine (le ali, lo scudo, la fortezza) e portala con te durante il giorno.',
    'Quando hai paura, ripeti il versetto 2: "Tu sei il mio rifugio e la mia fortezza, il mio Dio, in cui confido".',
    'Prega il salmo anche per altri: sostituisci "tu" con il nome di una persona cara.',
  ],
  prayer: [
    'Signore Altissimo, voglio dimorare presso di te, non solo quando ho bisogno, ma ogni giorno. Tu sei il mio rifugio e la mia fortezza, il mio Dio in cui confido.',
    'Coprimi con le tue ali. Non ti chiedo segni spettacolari, ma la tua presenza fedele. Quando verrà la prova, resta con me, come hai promesso. E aiutami a credere che nulla potrà separarmi dal tuo amore. Amen.',
  ],
};
