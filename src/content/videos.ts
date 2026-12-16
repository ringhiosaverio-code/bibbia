import type { VideoStory } from '@/types/content';

/**
 * Video-racconti: storie bibliche spiegate in modo semplice per chi si sente solo o insicuro.
 *
 * Sono "video" generati dall'app: illustrazioni originali animate, sottotitoli e narrazione con
 * la voce del dispositivo. Regole dei copioni:
 * - le scene `story` sono un racconto semplice e fedele (parafrasi, discorso indiretto);
 *   le poche parole tra « » sono identiche alla Riveduta;
 * - le scene `word` contengono SOLO un riferimento: il testo arriva dalla Riveduta;
 * - ciò che è interpretazione è segnalato ("forse", "la Bibbia non lo dice") o sta nelle scene `message`;
 * - le preghiere sono originali di La Parola.
 */
export const VIDEOS: VideoStory[] = [
  /* ===================== SOLITUDINE ===================== */
  {
    id: 'elia',
    storyId: 'elia',
    title: 'Elia sotto la ginestra',
    tagline: 'Quando ti senti solo e senza forze',
    theme: 'solitudine',
    moments: ['solo', 'scoraggiato', 'triste', 'momento-difficile'],
    passage: '1KI 19',
    care: 'In questa storia Elia arriva a desiderare di morire. Se anche tu ti senti così, non restare solo: parlane subito con una persona di fiducia o chiama il 112. Il Telefono Amico risponde allo 02 2327 2327.',
    scenes: [
      {
        kind: 'intro',
        scene: 'night',
        text: 'Ti è mai capitato di sentirti stanco di tutto, come se fossi rimasto solo al mondo? È successo anche a Elia, uno dei più grandi profeti della Bibbia. Questa è la sua storia.',
      },
      {
        kind: 'story',
        scene: 'fire',
        text: "Poco prima, sul monte Carmelo, Elia aveva visto il fuoco dell'Eterno scendere dal cielo, e tutto il popolo aveva riconosciuto che l'Eterno è Dio. Era stato un giorno di vittoria.",
      },
      {
        kind: 'story',
        scene: 'desert',
        text: 'Ma subito dopo la regina Izebel giurò di ucciderlo. Elia scappò per salvarsi la vita. Lasciò anche il suo servo e camminò da solo, per un giorno intero, nel deserto.',
      },
      { kind: 'word', scene: 'broom', ref: '1KI 19:4' },
      {
        kind: 'story',
        scene: 'broom',
        text: "Elia si addormentò sotto la ginestra. Ma Dio non lo lasciò solo: un angelo lo toccò e gli disse di alzarsi e mangiare. Vicino alla sua testa c'erano una focaccia cotta su pietre calde e una brocca d'acqua.",
      },
      { kind: 'word', scene: 'broom', ref: '1KI 19:7' },
      {
        kind: 'story',
        scene: 'cave',
        text: "Con la forza di quel cibo, Elia camminò quaranta giorni e quaranta notti fino all'Horeb, il monte di Dio, ed entrò in una spelonca. Lì aprì il suo cuore: disse di essere stato pieno di zelo per Dio, e di essere rimasto solo.",
      },
      {
        kind: 'story',
        scene: 'storm',
        text: "Allora passò un vento forte e impetuoso, che spaccava i monti e spezzava le rocce. Poi venne un terremoto. Ma l'Eterno non era nel vento, e non era nel terremoto.",
      },
      { kind: 'word', scene: 'cave', ref: '1KI 19:12' },
      {
        kind: 'story',
        scene: 'path',
        text: "Dio parlò ancora a Elia. Gli diede un nuovo compito e gli disse che in Israele sarebbero rimaste settemila persone fedeli: Elia non era l'unico. E gli indicò un compagno, Eliseo, che da quel giorno lo seguì e si mise al suo servizio.",
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: "Elia si sentiva solo, ma non lo era. Dio prima lo fece riposare e mangiare, poi lo ascoltò, e infine gli mostrò che c'erano altri accanto a lui. Anche quando ti senti solo, Dio vede la tua stanchezza. A volte non parla nel rumore, ma nel silenzio.",
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Se oggi ti senti senza forze, comincia dalle cose semplici: riposa, mangia, lasciati aiutare. E cerca qualcuno con cui parlare: anche Elia, alla fine, ricevette un amico con cui camminare.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore, a volte mi sento solo e senza forze, come Elia sotto la ginestra. Raggiungimi con la tua tenerezza e dammi il riposo di cui ho bisogno. Fammi sentire la tua voce nel silenzio e mettimi accanto persone con cui camminare. Amen.',
      },
    ],
  },
  {
    id: 'rut',
    storyId: 'rut',
    title: 'Rut, la straniera fedele',
    tagline: 'Quando hai perso tutto e ti senti solo',
    theme: 'solitudine',
    moments: ['solo', 'triste', 'momento-difficile', 'ricominciare'],
    passage: 'RUT 1-4',
    scenes: [
      {
        kind: 'intro',
        scene: 'path',
        text: 'Ti è mai capitato di perdere qualcuno di importante e di sentirti solo, come uno straniero? La storia di Rut parla proprio di questo: di perdita, di fedeltà e di un nuovo inizio.',
      },
      {
        kind: 'story',
        scene: 'desert',
        text: 'Al tempo dei giudici ci fu una carestia. Una famiglia di Betlemme, Elimelec, sua moglie Naomi e i loro due figli, andò a vivere nelle campagne di Moab. Là i figli sposarono due donne moabite: Orpa e Rut.',
      },
      {
        kind: 'story',
        scene: 'night',
        text: 'Poi arrivò il dolore. Morì Elimelec, e qualche anno dopo morirono anche i due figli. Naomi rimase senza marito e senza figli, in una terra che non era la sua.',
      },
      {
        kind: 'story',
        scene: 'path',
        text: "Naomi decise di tornare a Betlemme e disse alle nuore di tornare dalle loro famiglie. Piansero insieme. Orpa salutò la suocera con un bacio e se ne andò. Ma Rut non si staccò da lei.",
      },
      { kind: 'word', scene: 'path', ref: 'RUT 1:16' },
      {
        kind: 'story',
        scene: 'field',
        text: "Arrivarono a Betlemme quando cominciava la mietitura dell'orzo. Erano povere, e Rut andò a spigolare: raccoglieva le spighe rimaste dietro ai mietitori. Capitò nel campo di un uomo di nome Boaz, parente di Elimelec.",
      },
      {
        kind: 'story',
        scene: 'field',
        text: "Boaz fu buono con lei. Le disse di restare nel suo campo e di bere l'acqua attinta dai suoi servi. Aveva saputo tutto quello che Rut aveva fatto per Naomi, e la benedisse così:",
      },
      { kind: 'word', scene: 'field', ref: 'RUT 2:12' },
      {
        kind: 'story',
        scene: 'garden',
        text: 'Più avanti Boaz sposò Rut, e nacque un bambino: Obed. Naomi, che aveva perso tutto, prese in braccio il nipote e se lo strinse al seno. Obed fu il padre di Isai, e Isai il padre del re Davide.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Rut era straniera, vedova e povera. Eppure non si chiuse nel suo dolore: scelse di restare accanto a Naomi. E cercò rifugio sotto le ali di Dio. Nella sua storia Dio era all’opera anche quando nessuno se ne accorgeva.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Quando ti senti solo, prova a guardarti intorno: forse c’è qualcuno vicino a te che ha bisogno della tua fedeltà, come Naomi. A volte la compagnia che cerchiamo nasce proprio quando scegliamo di restare accanto a qualcun altro.',
      },
      {
        kind: 'prayer',
        scene: 'field',
        text: 'Signore, tu conosci le mie perdite e la mia solitudine. Come Rut, voglio rifugiarmi sotto le tue ali. Dammi la forza di restare fedele a chi mi è vicino e fammi incontrare persone buone sul mio cammino. Amen.',
      },
    ],
  },
  {
    id: 'giuseppe',
    storyId: 'giuseppe',
    title: 'Giuseppe, venduto e dimenticato',
    tagline: 'Quando ti senti tradito e messo da parte',
    theme: 'solitudine',
    moments: ['solo', 'perdonare', 'momento-difficile', 'speranza'],
    passage: 'GEN 37-50',
    scenes: [
      {
        kind: 'intro',
        scene: 'star',
        text: 'Ti sei mai sentito tradito, messo da parte o dimenticato, proprio da chi avrebbe dovuto volerti bene? Giuseppe ha vissuto tutto questo. Ma la sua storia non finisce lì.',
      },
      {
        kind: 'story',
        scene: 'field',
        text: 'Giuseppe era il figlio prediletto di suo padre Giacobbe, che gli aveva fatto una veste lunga con le maniche. Per questo i suoi fratelli lo odiavano, e non riuscivano a parlargli in modo amichevole.',
      },
      {
        kind: 'story',
        scene: 'desert',
        text: "Un giorno i fratelli lo spogliarono della sua veste e lo gettarono in una cisterna vuota. Poi lo vendettero per venti sicli d'argento a dei mercanti diretti in Egitto.",
      },
      {
        kind: 'story',
        scene: 'egypt',
        text: "In Egitto Giuseppe divenne schiavo nella casa di Potifar, un ufficiale del faraone. Era lontano da casa e dalla sua famiglia. Eppure la Bibbia dice che l'Eterno era con lui.",
      },
      {
        kind: 'story',
        scene: 'prison',
        text: 'Poi fu accusato ingiustamente e finì in prigione. Aveva rifiutato di fare il male, eppure si ritrovò di nuovo solo, senza colpa.',
      },
      { kind: 'word', scene: 'prison', ref: 'GEN 39:21' },
      {
        kind: 'story',
        scene: 'prison',
        text: 'In prigione Giuseppe aiutò il coppiere del faraone, spiegandogli un sogno, e gli chiese di ricordarsi di lui e di parlarne al faraone. Ma il coppiere lo dimenticò. Passarono altri due anni interi.',
      },
      {
        kind: 'story',
        scene: 'egypt',
        text: 'Poi il faraone fece dei sogni che nessuno sapeva spiegare. Giuseppe fu chiamato, li spiegò, e il faraone lo mise a capo di tutto il paese d’Egitto.',
      },
      {
        kind: 'story',
        scene: 'city',
        text: 'Anni dopo, durante una grande carestia, i suoi fratelli vennero in Egitto a comprare grano. Giuseppe li riconobbe, ma loro non riconobbero lui. Avrebbe potuto vendicarsi. Invece si fece riconoscere e disse loro di non rattristarsi più per averlo venduto.',
      },
      { kind: 'word', scene: 'dawn', ref: 'GEN 50:20' },
      {
        kind: 'message',
        scene: 'dawn',
        text: "Giuseppe fu tradito, venduto e dimenticato. Ma la Bibbia lo ripete: l'Eterno era con lui. Anche nei giorni in cui nessuno si ricordava di lui, Dio non lo aveva dimenticato. E il male che aveva subito non ebbe l'ultima parola.",
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Se oggi ti senti messo da parte, non pensare che la tua storia sia finita. Dio può trarre il bene anche dalle ferite, a suo tempo. E il perdono, quando arriva, libera anche chi perdona.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore, quando mi sento tradito e dimenticato, ricordami che tu sei con me, come eri con Giuseppe. Guarisci le mie ferite, liberami dal rancore e insegnami ad aspettare i tuoi tempi. Amen.',
      },
    ],
  },
  {
    id: 'samaritana',
    storyId: 'samaritana',
    title: 'La donna al pozzo',
    tagline: 'Quando ti senti escluso e giudicato',
    theme: 'solitudine',
    moments: ['solo', 'colpa', 'ricominciare'],
    passage: 'JHN 4:1-42',
    scenes: [
      {
        kind: 'intro',
        scene: 'well',
        text: 'Ti è mai capitato di sentirti escluso o giudicato, come se gli altri vedessero solo i tuoi sbagli? Questa è la storia di una donna di Samaria che, un giorno, a un pozzo, incontrò Gesù.',
      },
      {
        kind: 'story',
        scene: 'desert',
        text: "Gesù era in viaggio ed era stanco del cammino. Verso l'ora sesta, cioè verso mezzogiorno, si sedette presso il pozzo di Giacobbe, vicino alla città di Sichar. I discepoli erano andati in città a comprare da mangiare.",
      },
      {
        kind: 'story',
        scene: 'well',
        text: "Arrivò una donna samaritana per attingere l'acqua, proprio nell'ora più calda. Forse sceglieva quell'ora per non incontrare nessuno: la Bibbia non lo dice, ma è una possibilità.",
      },
      {
        kind: 'story',
        scene: 'well',
        text: 'Gesù le disse: «Dammi da bere». La donna rimase stupita: i Giudei non avevano relazioni con i Samaritani. Eppure Gesù le parlava, e le promise un’acqua diversa.',
      },
      { kind: 'word', scene: 'well', ref: 'JHN 4:13-14' },
      {
        kind: 'story',
        scene: 'well',
        text: "Gesù conosceva la sua vita: sapeva che aveva avuto cinque mariti e che l'uomo con cui stava ora non era suo marito. Glielo disse con verità. E continuò a parlarle.",
      },
      {
        kind: 'story',
        scene: 'star',
        text: 'La donna disse che aspettava il Messia, quello che avrebbe annunziato ogni cosa. E Gesù le rispose: «Io che ti parlo, son desso». Cioè: sono io.',
      },
      {
        kind: 'story',
        scene: 'city',
        text: 'Allora la donna lasciò lì la sua secchia, se ne andò in città e disse alla gente:',
      },
      { kind: 'word', scene: 'city', ref: 'JHN 4:29' },
      {
        kind: 'story',
        scene: 'city',
        text: 'Proprio lei andò a cercare la gente. E molti Samaritani di quella città credettero in Gesù a motivo della testimonianza di quella donna.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Gesù non ha evitato quella donna: le ha parlato per primo, l’ha ascoltata, le ha detto la verità senza allontanarla. Lui conosce anche la tua storia, e non ti tiene a distanza. Ti offre un’acqua che disseta il cuore.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Quando ti senti escluso, ricorda: per Gesù non sei un’etichetta e non sei il tuo passato. E chi ha incontrato il suo amore può diventare, come quella donna, un ponte verso gli altri.',
      },
      {
        kind: 'prayer',
        scene: 'well',
        text: 'Signore Gesù, tu conosci tutto di me e non ti allontani. Quando mi sento escluso o giudicato, dammi la tua acqua viva. Liberami dalla vergogna e rendimi capace di avvicinarmi agli altri con il tuo amore. Amen.',
      },
    ],
  },
  {
    id: 'zaccheo',
    storyId: 'zaccheo',
    title: 'Zaccheo sul sicomoro',
    tagline: 'Quando tutti ti giudicano per i tuoi sbagli',
    theme: 'solitudine',
    moments: ['solo', 'colpa', 'errore', 'ricominciare'],
    passage: 'LUK 19:1-10',
    scenes: [
      {
        kind: 'intro',
        scene: 'sycamore',
        text: 'Ti è mai capitato di sentirti giudicato da tutti, come se per te non ci fosse più posto? Zaccheo lo sapeva bene: era ricco, ma per la gente della sua città era soltanto un peccatore. Questa è la sua storia.',
      },
      {
        kind: 'story',
        scene: 'city',
        text: 'Gesù stava attraversando la città di Gerico. Lì viveva Zaccheo, il capo dei pubblicani. I pubblicani riscuotevano le tasse, e molti li consideravano peccatori, gente da tenere lontana. Zaccheo era ricco, e voleva vedere chi fosse Gesù.',
      },
      { kind: 'word', scene: 'sycamore', ref: 'LUK 19:3-4' },
      {
        kind: 'story',
        scene: 'sycamore',
        text: "Forse Zaccheo sperava di guardare da lassù senza farsi notare. Ma quando Gesù arrivò sotto quell'albero, alzò gli occhi e lo chiamò per nome.",
      },
      { kind: 'word', scene: 'sycamore', ref: 'LUK 19:5' },
      {
        kind: 'story',
        scene: 'city',
        text: 'Zaccheo scese in fretta e lo accolse con gioia. Ma tutti, vedendo questo, mormoravano: Gesù era andato ad alloggiare in casa di un peccatore!',
      },
      {
        kind: 'story',
        scene: 'house',
        text: 'Allora Zaccheo si presentò al Signore e disse che avrebbe dato ai poveri la metà dei suoi beni. E se aveva frodato qualcuno, gli avrebbe restituito quattro volte tanto.',
      },
      { kind: 'word', scene: 'house', ref: 'LUK 19:9-10' },
      {
        kind: 'message',
        scene: 'dawn',
        text: "Tutti vedevano in Zaccheo solo un peccatore. Gesù invece lo chiamò per nome e scelse proprio la sua casa. Nel racconto Gesù non lo rimprovera: va a stare da lui. Ed è dopo quell'incontro che Zaccheo decide di cambiare vita.",
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Se ti senti giudicato o messo da parte, ricorda che cosa disse Gesù: è venuto a cercare e salvare chi era perduto. Non devi arrampicarti per farti notare da lui: ti conosce già. E forse, come Zaccheo, scoprirai che sentirsi accolti dà la forza di ricominciare.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore Gesù, a volte mi sento giudicato e messo da parte. Grazie perché mi cerchi e mi chiami, come hai fatto con Zaccheo. Entra nella mia casa e nella mia vita, e insegnami ad accogliere gli altri come tu accogli me. Amen.',
      },
    ],
  },
  {
    id: 'bartimeo',
    storyId: 'bartimeo',
    title: 'Bartimeo ai bordi della strada',
    tagline: 'Quando ti senti invisibile',
    theme: 'solitudine',
    moments: ['solo', 'triste', 'momento-difficile', 'speranza'],
    passage: 'MRK 10:46-52',
    scenes: [
      {
        kind: 'intro',
        scene: 'city',
        text: "Ti è mai capitato di sentirti invisibile, come se nessuno si accorgesse di te? Bartimeo era cieco e chiedeva l'elemosina ai bordi della strada. Questa è la storia del giorno in cui Gesù si fermò per lui.",
      },
      { kind: 'word', scene: 'path', ref: 'MRK 10:46' },
      {
        kind: 'story',
        scene: 'path',
        text: 'Quando Bartimeo sentì che a passare era Gesù il Nazareno, cominciò a gridare: «Gesù, Figliuol di Davide, abbi pietà di me!» Forse sentiva che era l’occasione della sua vita.',
      },
      { kind: 'word', scene: 'path', ref: 'MRK 10:48' },
      {
        kind: 'story',
        scene: 'path',
        text: "In mezzo a quella gran folla, Gesù si fermò e disse: «Chiamatelo!» Allora chiamarono il cieco e gli dissero: «Sta' di buon cuore! Alzati! Egli ti chiama».",
      },
      {
        kind: 'story',
        scene: 'path',
        text: 'Bartimeo gettò via il mantello, balzò in piedi e andò da Gesù. Ora era davanti a lui, e Gesù gli fece una domanda.',
      },
      { kind: 'word', scene: 'dawn', ref: 'MRK 10:51-52' },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Molti volevano che Bartimeo stesse zitto. Lui invece gridò ancora più forte. E Gesù si fermò proprio per lui: lo fece chiamare, lo ascoltò e gli chiese che cosa desiderasse. Per Gesù, Bartimeo non era invisibile.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Forse anche tu ti senti ai bordi della strada, come se la tua voce non contasse. Non smettere di chiedere aiuto, a Dio e alle persone giuste. E guarda come finisce la storia: Bartimeo non restò più seduto da solo, ma si mise a seguire Gesù per la via.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: "Signore Gesù, a volte mi sento invisibile, come Bartimeo ai bordi della strada. Oggi anch'io ti dico: abbi pietà di me. Fermati accanto a me, apri i miei occhi e insegnami a seguirti con fiducia, insieme agli altri. Amen.",
      },
    ],
  },
  {
    id: 'figliol-prodigo',
    storyId: 'figliol-prodigo',
    title: 'Il figlio che tornò a casa',
    tagline: 'Quando ti senti lontano e perduto',
    theme: 'solitudine',
    moments: ['solo', 'colpa', 'errore', 'ricominciare'],
    passage: 'LUK 15:11-32',
    scenes: [
      {
        kind: 'intro',
        scene: 'house',
        text: 'Ti è mai capitato di sentirti lontano da tutti, magari per colpa delle tue scelte, e di pensare che non ci sia più posto per te? Gesù raccontò una parabola proprio per chi si sente così: la storia di un figlio che se ne andò di casa.',
      },
      {
        kind: 'story',
        scene: 'house',
        text: 'Gesù raccontò di un uomo che aveva due figli. Il più giovane gli chiese la parte dei beni che gli spettava, e il padre divise i beni tra loro.',
      },
      { kind: 'word', scene: 'path', ref: 'LUK 15:13' },
      {
        kind: 'story',
        scene: 'desert',
        text: 'Quando ebbe speso tutto, in quel paese venne una grande carestia, e lui cominciò a trovarsi nel bisogno. Andò a lavorare per un uomo del posto, che lo mandò nei campi a pascolare i maiali.',
      },
      { kind: 'word', scene: 'desert', ref: 'LUK 15:16' },
      {
        kind: 'story',
        scene: 'night',
        text: 'Lì, affamato e senza nessuno, rientrò in sé. Pensò ai servi di suo padre, che avevano pane in abbondanza. E decise di tornare a dirgli che aveva peccato, che non era più degno di essere chiamato suo figlio, e di chiedergli di trattarlo come uno dei suoi servi.',
      },
      { kind: 'word', scene: 'path', ref: 'LUK 15:20' },
      {
        kind: 'story',
        scene: 'house',
        text: 'Il figlio disse al padre di aver peccato e di non essere più degno di essere chiamato suo figlio. Ma il padre chiamò subito i servitori: fece portare la veste più bella, un anello per il dito e i calzari per i piedi, e fece preparare una festa.',
      },
      { kind: 'word', scene: 'house', ref: 'LUK 15:24' },
      {
        kind: 'story',
        scene: 'field',
        text: 'Il figlio maggiore, tornando dai campi, sentì la musica e le danze. Si arrabbiò e non voleva entrare. Allora il padre uscì anche per lui e lo pregava di entrare. Gli disse: «tu sei sempre meco», e che bisognava far festa, perché suo fratello era stato ritrovato.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Nella parabola il padre non aspetta che il figlio sia perfetto: lo vede da lontano, si commuove e gli corre incontro. Poi esce a cercare anche il figlio maggiore. Gesù racconta questa storia per mostrare come Dio accoglie chi torna a lui.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Se ti senti lontano, non pensare che sia troppo tardi: non serve un discorso perfetto, basta mettersi in cammino. E se ti senti solo anche restando a casa, come il fratello maggiore, le parole del padre valgono anche per te.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Padre, a volte mi sento lontano da te e dagli altri, e penso di non meritare più il tuo amore. Dammi il coraggio di tornare. Grazie perché mi vieni incontro e mi accogli come un figlio. Amen.',
      },
    ],
  },
  {
    id: 'giobbe',
    storyId: 'giobbe',
    title: 'Giobbe, solo nel dolore',
    tagline: 'Quando soffri e nessuno ti capisce',
    theme: 'solitudine',
    moments: ['solo', 'triste', 'momento-difficile', 'speranza'],
    passage: 'JOB 1-42',
    care: 'Nel suo dolore Giobbe arriva a maledire il giorno in cui è nato. Se anche tu ti senti così, non tenerlo per te: parlane con una persona di fiducia o con un medico. Se pensi di farti del male, chiama subito il 112. Il Telefono Amico risponde allo 02 2327 2327.',
    scenes: [
      {
        kind: 'intro',
        scene: 'ashes',
        text: 'Ti è mai capitato di soffrire così tanto da sentirti solo, anche in mezzo agli altri? Il libro di Giobbe racconta di un uomo che perse quasi tutto, e che con Dio parlò apertamente del suo dolore. Questa è la sua storia, in breve.',
      },
      {
        kind: 'story',
        scene: 'flock',
        text: 'Nel paese di Uz viveva un uomo di nome Giobbe. Era integro e retto, temeva Dio e fuggiva il male. Aveva sette figli e tre figlie, e grandi greggi: era il più grande di tutti gli Orientali.',
      },
      {
        kind: 'story',
        scene: 'storm',
        text: "Poi, in un solo giorno, arrivarono notizie terribili, una dopo l'altra. Aveva perso il bestiame e i servi. E un gran vento aveva fatto crollare la casa dove erano riuniti i suoi figli: erano morti tutti.",
      },
      { kind: 'word', scene: 'ashes', ref: 'JOB 1:20-21' },
      {
        kind: 'story',
        scene: 'ashes',
        text: "Ma il dolore non finì. Giobbe fu colpito da un'ulcera maligna dalla pianta dei piedi alla cima del capo, e stava seduto nella cenere. Tre amici, Elifaz, Bildad e Tsofar, vennero a consolarlo. Da lontano non lo riconobbero, e piansero.",
      },
      { kind: 'word', scene: 'ashes', ref: 'JOB 2:13' },
      {
        kind: 'story',
        scene: 'night',
        text: 'Poi Giobbe ruppe il silenzio e maledisse il giorno in cui era nato. Gli amici cominciarono a parlare, e in tanti modi gli dissero che, se soffriva così, doveva aver sbagliato qualcosa. Giobbe si sentì incompreso, e li chiamò «consolatori molesti».',
      },
      { kind: 'word', scene: 'night', ref: 'JOB 19:13-14' },
      {
        kind: 'story',
        scene: 'night',
        text: 'Eppure, nel buio, Giobbe non smise di rivolgersi a Dio. Si lamentò, fece domande, chiese di essere ascoltato. E in un momento di luce disse:',
      },
      { kind: 'word', scene: 'dawn', ref: 'JOB 19:25' },
      {
        kind: 'story',
        scene: 'storm',
        text: "Alla fine l'Eterno rispose a Giobbe dal seno della tempesta. Non gli spiegò il perché delle sue sofferenze: gli fece molte domande sulla terra, sul mare, sulle stelle e sugli animali, e gli mostrò la sua grandezza. E Giobbe disse:",
      },
      { kind: 'word', scene: 'dawn', ref: 'JOB 42:5' },
      {
        kind: 'story',
        scene: 'dawn',
        text: "Dio disse agli amici che non avevano parlato di lui secondo la verità, come invece aveva fatto Giobbe. Giobbe pregò per loro, e l'Eterno gli rese il doppio di ciò che aveva avuto. I suoi fratelli, le sue sorelle e i conoscenti vennero a mangiare con lui e lo consolarono.",
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Giobbe non finse che andasse tutto bene: portò a Dio le sue domande e il suo lamento. Non ricevette tutte le spiegazioni, ma incontrò Dio. La Bibbia non nasconde il grido di chi soffre: anche tu puoi dire a Dio quello che fa male.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'E se vuoi stare vicino a chi soffre, ricorda i primi sette giorni degli amici di Giobbe: sedersi accanto, in silenzio, a volte vale più di tante spiegazioni. Se invece sei tu a soffrire, cerca qualcuno che sappia ascoltarti.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore, a volte il dolore mi fa sentire solo e incompreso. Come Giobbe, porto davanti a te le mie domande e il mio lamento. Fammi sentire la tua presenza anche quando non capisco, e mandami persone capaci di starmi accanto. Amen.',
      },
    ],
  },

  /* ===================== INSICUREZZA ===================== */
  {
    id: 'mose',
    storyId: 'mose',
    title: 'Mosè e il pruno ardente',
    tagline: 'Quando pensi di non essere all’altezza',
    theme: 'insicurezza',
    moments: ['non-abbastanza', 'fiducia-in-me', 'paura-di-fallire'],
    passage: 'EXO 3:1-4:17',
    scenes: [
      {
        kind: 'intro',
        scene: 'bush',
        text: 'Ti è mai capitato di pensare di non essere capace, di non essere la persona giusta? Anche Mosè lo pensava. Eppure Dio scelse proprio lui.',
      },
      {
        kind: 'story',
        scene: 'desert',
        text: "Mosè era cresciuto alla corte del faraone, ma un giorno dovette fuggire dall'Egitto. Andò a vivere nel paese di Madian e là, per molti anni, fece il pastore del gregge di suo suocero.",
      },
      {
        kind: 'story',
        scene: 'flock',
        text: "Un giorno, guidando il gregge, arrivò all'Horeb, il monte di Dio. Lì vide una cosa strana: un pruno tutto in fiamme, che però non si consumava.",
      },
      {
        kind: 'story',
        scene: 'bush',
        text: 'Dio lo chiamò di mezzo al pruno: «Mosè! Mosè!». E lui rispose: «Eccomi». Dio gli disse di aver visto la sofferenza del suo popolo, schiavo in Egitto, e di volerlo liberare.',
      },
      { kind: 'word', scene: 'bush', ref: 'EXO 3:10' },
      { kind: 'word', scene: 'bush', ref: 'EXO 3:11-12' },
      {
        kind: 'story',
        scene: 'bush',
        text: 'Ma Mosè non era convinto. Disse che il popolo non gli avrebbe creduto. E poi aggiunse: «io non sono un parlatore». Si sentiva lento di parola, impacciato.',
      },
      { kind: 'word', scene: 'bush', ref: 'EXO 4:11-12' },
      {
        kind: 'story',
        scene: 'path',
        text: "Mosè chiese ancora a Dio di mandare qualcun altro. E Dio gli diede un aiuto: suo fratello Aaronne, che sapeva parlare bene. Mosè partì. E con Dio al suo fianco guidò il popolo fuori dall'Egitto.",
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Dio non scelse Mosè perché era sicuro di sé. Lo scelse con le sue paure e i suoi limiti. Alla domanda «Chi son io», Dio non rispose elencando le sue qualità, ma con una promessa: «io sarò teco».',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Se ti senti inadeguato, ricorda: non devi essere perfetto per essere chiamato. La forza non viene da quanto vali tu, ma da chi cammina con te. Fai il primo passo: anche Mosè aveva paura.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore, spesso mi sento non all’altezza. Tu conosci i miei limiti meglio di me. Come hai promesso a Mosè, sii con me e con le mie parole. Dammi il coraggio di dirti anch’io: eccomi. Amen.',
      },
    ],
  },
  {
    id: 'gedeone',
    storyId: 'gedeone',
    title: 'Gedeone, il più piccolo',
    tagline: 'Quando ti senti debole e insignificante',
    theme: 'insicurezza',
    moments: ['non-abbastanza', 'paura', 'fiducia-in-me'],
    passage: 'JDG 6-7',
    scenes: [
      {
        kind: 'intro',
        scene: 'winepress',
        text: 'Ti senti mai il più piccolo, il più debole, quello che non conta? Gedeone si sentiva così. Ma Dio lo vedeva in un altro modo.',
      },
      {
        kind: 'story',
        scene: 'desert',
        text: 'Per sette anni i Madianiti avevano oppresso Israele. Arrivavano numerosi come le locuste e devastavano il paese. Per la paura, gli Israeliti si erano fatti dei rifugi nelle caverne dei monti.',
      },
      {
        kind: 'story',
        scene: 'winepress',
        text: "Gedeone batteva il grano di nascosto, dentro lo strettoio, per metterlo al sicuro dai Madianiti. E proprio lì, sotto un terebinto, gli apparve l'angelo dell'Eterno.",
      },
      { kind: 'word', scene: 'winepress', ref: 'JDG 6:12' },
      {
        kind: 'story',
        scene: 'winepress',
        text: "Gedeone non si sentiva per niente forte. Chiese: se l'Eterno è con noi, perché ci è successo tutto questo? Ma Dio non gli spiegò il passato. Gli affidò un compito.",
      },
      { kind: 'word', scene: 'winepress', ref: 'JDG 6:14' },
      {
        kind: 'story',
        scene: 'winepress',
        text: 'Gedeone rispose che la sua famiglia era la più povera della tribù di Manasse, e che lui era il più piccolo nella casa di suo padre.',
      },
      { kind: 'word', scene: 'winepress', ref: 'JDG 6:16' },
      {
        kind: 'story',
        scene: 'torches',
        text: "Dio non gli tolse la paura di colpo: gli diede dei segni, uno dopo l'altro. Poi ridusse il suo esercito da trentaduemila a soli trecento uomini, perché fosse chiaro che la vittoria non veniva dalla loro forza. E gli disse che, se aveva paura, poteva scendere al campo nemico insieme al suo servo Purah.",
      },
      {
        kind: 'story',
        scene: 'torches',
        text: 'Di notte, i trecento circondarono il campo nemico con trombe, brocche vuote e fiaccole. Suonarono le trombe, spezzarono le brocche, e tutto il campo di Madian si mise a fuggire.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Dio chiamò Gedeone «uomo forte e valoroso» mentre lui si nascondeva. Dio vede in te quello che tu non riesci ancora a vedere. Non ti chiede di non avere mai paura: ti promette di essere con te.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Sentirti piccolo non ti esclude dai piani di Dio. Anzi: proprio nella debolezza si vede che la forza viene da lui. Va’ avanti con la forza che hai, anche se ti sembra poca.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore, a volte mi sento il più piccolo e mi nascondo. Tu mi guardi in modo diverso da come mi guardo io. Dammi il coraggio di uscire allo scoperto, sapendo che tu sei con me. Amen.',
      },
    ],
  },
  {
    id: 'giosue',
    storyId: 'giosue',
    title: 'Giosuè davanti al Giordano',
    tagline: 'Quando devi affrontare qualcosa di nuovo',
    theme: 'insicurezza',
    moments: ['coraggio', 'paura-di-fallire', 'sfida', 'decisione'],
    passage: 'JOS 1-4',
    scenes: [
      {
        kind: 'intro',
        scene: 'river',
        text: 'Ti è mai capitato di dover affrontare qualcosa di nuovo, più grande di te, e di sentire che ti manca la persona su cui contavi? Questa era la situazione di Giosuè.',
      },
      {
        kind: 'story',
        scene: 'mountain',
        text: "Per quarant'anni Mosè aveva guidato il popolo d'Israele nel deserto, e Giosuè era stato il suo aiutante. Ma Mosè morì, proprio prima di entrare nella terra promessa.",
      },
      {
        kind: 'story',
        scene: 'river',
        text: "Ora toccava a Giosuè guidare un intero popolo. Davanti a loro c'era il fiume Giordano, e oltre il fiume una terra da conquistare. Dio gli disse di alzarsi e di passare il Giordano. E gli fece una promessa:",
      },
      { kind: 'word', scene: 'river', ref: 'JOS 1:5' },
      {
        kind: 'story',
        scene: 'river',
        text: 'Nello stesso discorso, per tre volte, Dio disse a Giosuè di essere forte e di farsi animo. Forse perché sapeva quanto ne aveva bisogno.',
      },
      { kind: 'word', scene: 'river', ref: 'JOS 1:9' },
      {
        kind: 'story',
        scene: 'river',
        text: "Il Giordano era in piena. Ma appena i sacerdoti che portavano l'arca misero i piedi nell'acqua, le acque si fermarono, e tutto Israele passò all'asciutto.",
      },
      {
        kind: 'story',
        scene: 'walls',
        text: "Giosuè fece mettere dodici pietre come ricordo, perché un giorno i figli chiedessero che cosa significavano, e sapessero che cosa Dio aveva fatto. E la Bibbia dice: l'Eterno fu con Giosuè.",
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Giosuè non ricevette un piano dettagliato, ma una promessa: «io non ti lascerò e non ti abbandonerò». Il coraggio di cui parla la Bibbia non è assenza di paura: è andare avanti sapendo di non essere soli.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Se oggi devi affrontare un passo nuovo, un cambiamento o un’assenza, ricorda che Dio sarà con te dovunque andrai. E come Giosuè, fai memoria delle volte in cui ti ha già aiutato.',
      },
      {
        kind: 'prayer',
        scene: 'river',
        text: 'Signore, davanti a ciò che non conosco mi sento insicuro. Ripetimi, come a Giosuè, di essere forte e di farmi animo. Accompagnami in ogni passo e fammi ricordare tutto il bene che hai già fatto per me. Amen.',
      },
    ],
  },
  {
    id: 'davide-e-golia',
    storyId: 'davide-e-golia',
    title: 'Davide e il gigante',
    tagline: 'Quando il problema sembra più grande di te',
    theme: 'insicurezza',
    moments: ['paura', 'sfida', 'coraggio', 'fiducia-in-me'],
    passage: '1SA 16-17',
    scenes: [
      {
        kind: 'intro',
        scene: 'valley',
        text: 'Ti è mai capitato di trovarti davanti a un problema enorme, come un gigante, e di sentirti troppo piccolo per affrontarlo? Questa è la storia di un ragazzo e di un gigante.',
      },
      {
        kind: 'story',
        scene: 'flock',
        text: "Davide era il più giovane degli otto figli di Isai e faceva il pastore. Un giorno il profeta Samuele venne da Isai per ungere un nuovo re. Vide Eliab, il figlio maggiore, e pensò subito che fosse lui. Ma l'Eterno gli disse:",
      },
      { kind: 'word', scene: 'flock', ref: '1SA 16:7' },
      {
        kind: 'story',
        scene: 'flock',
        text: 'Isai fece passare davanti a Samuele sette dei suoi figli, ma Dio non aveva scelto nessuno di loro. Il più giovane non era nemmeno lì: era al pascolo con le pecore. Lo mandarono a chiamare, e Samuele unse proprio lui, Davide.',
      },
      {
        kind: 'story',
        scene: 'valley',
        text: "Qualche tempo dopo, i Filistei e Israele erano schierati su due monti, con una valle in mezzo. Ogni giorno, per quaranta giorni, un guerriero gigantesco di nome Golia sfidava Israele. E tutti avevano una gran paura.",
      },
      {
        kind: 'story',
        scene: 'valley',
        text: 'Davide arrivò al campo per portare da mangiare ai suoi fratelli. Sentì le parole di Golia e si offrì di combattere. Ma il re Saul gli disse che era solo un giovanetto.',
      },
      { kind: 'word', scene: 'flock', ref: '1SA 17:37' },
      {
        kind: 'story',
        scene: 'valley',
        text: "Saul gli fece indossare la sua armatura, ma Davide non riusciva a camminare: non ci era abituato. Allora se la tolse, prese il suo bastone, scelse nel torrente cinque pietre ben lisce e prese in mano la sua fionda.",
      },
      { kind: 'word', scene: 'valley', ref: '1SA 17:45' },
      {
        kind: 'story',
        scene: 'valley',
        text: 'Davide corse incontro al Filisteo, lanciò una pietra con la fionda e lo colpì in fronte. E il gigante cadde a terra.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Davide non vinse perché era il più forte, ma perché si fidava di Dio. Non cercò di essere qualcun altro: lasciò l’armatura del re e usò quello che sapeva fare. E ricordò le volte in cui Dio lo aveva già liberato.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'I tuoi giganti possono essere paure, problemi, persone che ti fanno sentire piccolo. Dio non guarda all’apparenza, ma al cuore. Affrontali con quello che sei: non da solo, ma nel nome del Signore.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore, davanti ai miei giganti mi sento piccolo. Ricordami tutte le volte in cui mi hai già aiutato. Insegnami a essere me stesso, a fidarmi di te e ad affrontare con coraggio ciò che mi fa paura. Amen.',
      },
    ],
  },
  {
    id: 'abramo',
    storyId: 'abramo',
    title: 'Abramo sotto le stelle',
    tagline: 'Quando il futuro ti sembra incerto',
    theme: 'insicurezza',
    moments: ['ansia', 'decisione', 'fiducia-in-me', 'speranza'],
    passage: 'GEN 12-22',
    scenes: [
      {
        kind: 'intro',
        scene: 'tent',
        text: 'Ti è mai capitato di dover partire, o cambiare strada, senza sapere che cosa ti aspetta? Ad Abramo Dio chiese proprio questo: lasciare tutto e fidarsi di lui. Questa è la sua storia.',
      },
      { kind: 'word', scene: 'path', ref: 'GEN 12:1-2' },
      {
        kind: 'story',
        scene: 'path',
        text: "Abramo partì, come l'Eterno gli aveva detto. Aveva settantacinque anni. Lasciò Charan con sua moglie Sarai, con suo nipote Lot e con tutto quello che possedevano, e si mise in cammino.",
      },
      { kind: 'word', scene: 'path', ref: 'HEB 11:8' },
      {
        kind: 'story',
        scene: 'tent',
        text: "Passarono gli anni, e Abramo e Sarai non avevano ancora figli. Come poteva diventare una grande nazione? Un giorno la parola dell'Eterno gli fu rivolta in visione:",
      },
      { kind: 'word', scene: 'tent', ref: 'GEN 15:1' },
      {
        kind: 'story',
        scene: 'tent',
        text: "Abramo rispose con sincerità: non aveva figli, e il suo erede sarebbe stato uno schiavo nato in casa sua. Allora l'Eterno lo condusse fuori, sotto il cielo.",
      },
      { kind: 'word', scene: 'tent', ref: 'GEN 15:5' },
      { kind: 'word', scene: 'tent', ref: 'GEN 15:6' },
      {
        kind: 'story',
        scene: 'tent',
        text: "Ma l'attesa fu ancora lunga, e Abramo non fu sempre forte: anche lui fece degli errori. Anni dopo Dio cambiò il suo nome in Abrahamo, e quello di Sarai in Sara. Quando Sara sentì che avrebbe avuto un figlio, rise dentro di sé: erano vecchi tutti e due. Ma l'Eterno disse:",
      },
      { kind: 'word', scene: 'tent', ref: 'GEN 18:14' },
      {
        kind: 'story',
        scene: 'dawn',
        text: 'E così avvenne: al tempo che Dio aveva fissato, Sara partorì un figlio ad Abrahamo, ormai vecchio, ed egli lo chiamò Isacco. Abrahamo aveva cento anni.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Abramo non sapeva tutto in anticipo, e non era perfetto. Fece domande a Dio, ebbe momenti di debolezza, aspettò a lungo. Ma continuò a camminare con lui. La sua fede non era assenza di dubbi: era fidarsi di nuovo, un passo alla volta.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Quando il futuro ti sembra incerto, non devi avere tutte le risposte. Puoi fare come Abramo: alzare gli occhi al cielo, ricordare che per Dio niente è troppo difficile, e fare il prossimo passo con fiducia.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore, il futuro a volte mi fa paura e non so dove mi porterà la strada. Insegnami a fidarmi di te come Abramo, anche quando non vedo tutto. Accompagnami un passo alla volta e ricordami che tu mantieni le tue promesse. Amen.',
      },
    ],
  },
  {
    id: 'ester',
    storyId: 'ester',
    title: 'Ester, regina per un tempo come questo',
    tagline: 'Quando hai paura di esporti',
    theme: 'insicurezza',
    moments: ['paura', 'coraggio', 'decisione', 'sfida'],
    passage: 'EST 2-9',
    scenes: [
      {
        kind: 'intro',
        scene: 'palace',
        text: 'Ti è mai capitato di dover dire qualcosa di importante, e di avere paura delle conseguenze? Ester si trovò davanti a una scelta così: parlare e rischiare la vita, oppure tacere. Questa è la sua storia.',
      },
      {
        kind: 'story',
        scene: 'city',
        text: "Ester era una giovane ebrea rimasta senza padre e senza madre. Viveva a Susa, la residenza del re di Persia, e l'aveva cresciuta come una figlia suo cugino Mardocheo. Un giorno il re Assuero la fece regina. Ma nessuno a corte sapeva a quale popolo appartenesse.",
      },
      {
        kind: 'story',
        scene: 'city',
        text: "A corte c'era un uomo potentissimo, Haman. Tutti si inchinavano davanti a lui, ma Mardocheo no. Haman si riempì d'ira e decise di distruggere non solo lui, ma tutti i Giudei del regno. Furono mandate lettere in tutte le province: in un solo giorno dovevano essere uccisi.",
      },
      {
        kind: 'story',
        scene: 'night',
        text: "Mardocheo si stracciò le vesti e si coprì di sacco. Poi fece chiedere a Ester di andare dal re a intercedere per il suo popolo. Ma chi entrava dal re senza essere chiamato doveva morire, a meno che il re non stendesse verso di lui lo scettro d'oro. Ed Ester non era stata chiamata da trenta giorni.",
      },
      {
        kind: 'story',
        scene: 'night',
        text: 'Mardocheo le fece rispondere che non doveva illudersi di scampare, lei sola tra tutti i Giudei, perché viveva nella casa del re. E aggiunse:',
      },
      { kind: 'word', scene: 'palace', ref: 'EST 4:14' },
      {
        kind: 'story',
        scene: 'lamp',
        text: "Ester prese la sua decisione. Chiese a tutti i Giudei di Susa di digiunare per lei per tre giorni, notte e giorno; anche lei e le sue ancelle avrebbero digiunato. Poi sarebbe entrata dal re, anche contro la legge. E disse: «s'io debbo perire ch'io perisca!»",
      },
      {
        kind: 'story',
        scene: 'palace',
        text: 'Il terzo giorno Ester indossò la veste reale e si presentò nel cortile interno della casa del re. Il re era seduto sul suo trono.',
      },
      { kind: 'word', scene: 'palace', ref: 'EST 5:2' },
      {
        kind: 'story',
        scene: 'palace',
        text: 'Con pazienza e saggezza, Ester invitò il re e Haman a un banchetto, e poi a un secondo. Lì trovò il coraggio di parlare: chiese al re la sua vita e quella del suo popolo, e disse chi era il nemico: Haman. Alla fine i Giudei furono salvati, e ci fu grande gioia.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: "Nel libro di Ester il nome di Dio non compare mai. Eppure, come si chiedeva Mardocheo, forse Ester era diventata regina proprio per un tempo come quello. Anche quando non lo vediamo, Dio può essere all'opera nella nostra storia.",
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Ester conosceva il pericolo, e aveva motivo di avere paura. Il coraggio non è non avere paura: è fare ciò che è giusto anche quando si trema. E lei non affrontò quel momento da sola: chiese al suo popolo di sostenerla con il digiuno.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Forse anche tu sei in un posto dove puoi fare la differenza: in famiglia, a scuola, al lavoro. Non serve sentirsi sicuri per cominciare. Chiedi a chi ti vuole bene di starti vicino, e fai il primo passo.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore, a volte ho paura di espormi e di dire ciò che è giusto. Dammi il coraggio di Ester, la saggezza di scegliere il momento giusto e persone che mi sostengano. Aiutami a capire per quale tempo mi hai messo dove sono. Amen.',
      },
    ],
  },
  {
    id: 'tempesta-sedata',
    storyId: 'tempesta-sedata',
    title: 'La tempesta sul lago',
    tagline: 'Quando la paura ti travolge',
    theme: 'insicurezza',
    moments: ['paura', 'ansia', 'momento-difficile', 'presenza'],
    passage: 'MRK 4:35-41',
    scenes: [
      {
        kind: 'intro',
        scene: 'storm',
        text: 'Ti è mai capitato di sentirti travolto dalla paura, come se tutto stesse per affondare? È successo anche ai discepoli di Gesù, una sera, in mezzo al mare di Galilea. Questa è la loro storia.',
      },
      {
        kind: 'story',
        scene: 'sea',
        text: "Quel giorno Gesù aveva insegnato a una gran folla, seduto in una barca vicino alla riva. Fattosi sera, disse ai suoi discepoli: «Passiamo all'altra riva». Così lasciarono la folla e partirono, con Gesù nella barca. C'erano anche altre barche con lui.",
      },
      { kind: 'word', scene: 'storm', ref: 'MRK 4:37-38' },
      {
        kind: 'story',
        scene: 'storm',
        text: 'Alcuni di quei discepoli erano pescatori, abituati al mare. Eppure ebbero paura. E forse si sentirono anche soli: come poteva Gesù dormire, mentre loro lottavano contro le onde?',
      },
      { kind: 'word', scene: 'sea', ref: 'MRK 4:39-40' },
      {
        kind: 'story',
        scene: 'sea',
        text: "I discepoli furono presi da un gran timore. E si chiedevano l'un l'altro chi fosse davvero quell'uomo, a cui anche il vento e il mare ubbidivano.",
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Avere paura capita a tutti, anche ai discepoli che vivevano accanto a Gesù. Gesù chiese loro perché avessero così paura, ma prima calmò il vento e il mare. Era nella barca con loro: dentro la tempesta, non lontano.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Quando ti senti travolto, puoi fare come i discepoli: gridare a lui con tutto quello che provi, anche quando sembra che dorma. E ricordare chi è con te nella barca: colui al quale anche il vento e il mare ubbidiscono.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: 'Signore Gesù, a volte la paura mi travolge come una tempesta e mi sembra che tu dorma. Ricordami che sei nella barca con me. Calma il vento e le onde dentro di me, e insegnami a fidarmi di te anche quando il mare è agitato. Amen.',
      },
    ],
  },
  {
    id: 'pietro-rinnegamento',
    storyId: 'pietro-rinnegamento',
    title: 'Pietro, dopo la caduta',
    tagline: 'Quando hai fallito e non ti senti più all’altezza',
    theme: 'insicurezza',
    moments: ['paura-di-fallire', 'non-abbastanza', 'colpa', 'ricominciare'],
    passage: 'LUK 22:31-62',
    scenes: [
      {
        kind: 'intro',
        scene: 'courtyard',
        text: 'Ti è mai capitato di deludere qualcuno a cui tieni, e di pensare di non meritare più fiducia? Pietro lo ha vissuto sulla sua pelle. Eppure è proprio a lui che Gesù diede di nuovo fiducia. Questa è la sua storia.',
      },
      {
        kind: 'story',
        scene: 'lamp',
        text: "Durante l'ultima cena, Gesù disse a Pietro che Satana aveva chiesto di vagliare i discepoli come si vaglia il grano. Ma aggiunse:",
      },
      { kind: 'word', scene: 'lamp', ref: 'LUK 22:32' },
      {
        kind: 'story',
        scene: 'lamp',
        text: 'Pietro rispose che era pronto ad andare con lui in prigione e alla morte. Ma Gesù gli disse che, prima che il gallo cantasse, avrebbe negato tre volte di conoscerlo.',
      },
      {
        kind: 'story',
        scene: 'courtyard',
        text: 'Quella notte Gesù fu arrestato e portato nella casa del sommo sacerdote. Pietro lo seguiva da lontano. In mezzo al cortile fu acceso un fuoco, e Pietro si sedette con gli altri.',
      },
      {
        kind: 'story',
        scene: 'courtyard',
        text: "Una serva lo guardò fisso alla luce del fuoco e disse che anche lui era con Gesù. Ma Pietro negò: «Donna, io non lo conosco». Poco dopo un altro lo riconobbe, e Pietro negò di nuovo. Circa un'ora più tardi, un terzo insistette, e Pietro negò ancora. Mentre parlava, il gallo cantò.",
      },
      { kind: 'word', scene: 'courtyard', ref: 'LUK 22:61-62' },
      {
        kind: 'story',
        scene: 'shore',
        text: 'Gesù morì in croce e il terzo giorno risuscitò. Qualche tempo dopo, alcuni discepoli si trovavano presso il mare di Tiberiade. Pietro disse che andava a pescare, e gli altri andarono con lui. Ma quella notte non presero nulla.',
      },
      {
        kind: 'story',
        scene: 'shore',
        text: 'Al mattino Gesù era sulla riva, ma i discepoli non lo riconobbero. Disse loro di gettare la rete dal lato destro della barca, e la rete si riempì di pesci. Allora il discepolo che Gesù amava disse: «È il Signore!» E Pietro si gettò in mare.',
      },
      {
        kind: 'story',
        scene: 'shore',
        text: 'A terra c’era della brace, con del pesce sopra e del pane, e Gesù li invitò a far colazione. Forse quel fuoco ricordò a Pietro il fuoco del cortile: la Bibbia non lo dice, ma è una possibilità. Dopo colazione, Gesù gli fece una domanda, per tre volte.',
      },
      { kind: 'word', scene: 'shore', ref: 'JHN 21:17' },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Pietro aveva negato tre volte di conoscere Gesù. E per tre volte Gesù gli chiese se lo amava, e per tre volte gli affidò le sue pecore. Non lo mise da parte: gli diede di nuovo fiducia. E aveva pregato per lui prima ancora che cadesse.',
      },
      {
        kind: 'message',
        scene: 'dawn',
        text: 'Un fallimento non è la fine della tua storia. Se hai sbagliato, non scappare e non chiuderti nella vergogna: torna da Gesù, anche in lacrime, come Pietro. Lui sa ogni cosa, e conosce anche il bene che c’è nel tuo cuore.',
      },
      {
        kind: 'prayer',
        scene: 'lamp',
        text: "Signore Gesù, tu conosci le mie cadute e le volte in cui non sono stato all'altezza. Grazie perché preghi per me e non mi metti da parte. Rialzami, rinnova la mia fiducia e affidami di nuovo un compito, come hai fatto con Pietro. Amen.",
      },
    ],
  },
];

export const VIDEO_BY_ID = new Map(VIDEOS.map((v) => [v.id, v]));
export const VIDEO_BY_STORY = new Map(VIDEOS.map((v) => [v.storyId, v]));

export const VIDEO_THEMES: { id: VideoStory['theme']; title: string; text: string }[] = [
  { id: 'solitudine', title: 'Quando ti senti solo', text: 'Storie di persone che si sono sentite sole, tradite o escluse, e non sono state lasciate sole.' },
  { id: 'insicurezza', title: 'Quando ti senti insicuro', text: 'Storie di persone che si sentivano piccole o incapaci, e hanno trovato coraggio in Dio.' },
];
