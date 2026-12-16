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
];

export const VIDEO_BY_ID = new Map(VIDEOS.map((v) => [v.id, v]));
export const VIDEO_BY_STORY = new Map(VIDEOS.map((v) => [v.storyId, v]));

export const VIDEO_THEMES: { id: VideoStory['theme']; title: string; text: string }[] = [
  { id: 'solitudine', title: 'Quando ti senti solo', text: 'Storie di persone che si sono sentite sole, tradite o escluse, e non sono state lasciate sole.' },
  { id: 'insicurezza', title: 'Quando ti senti insicuro', text: 'Storie di persone che si sentivano piccole o incapaci, e hanno trovato coraggio in Dio.' },
];
