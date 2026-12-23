import type { Moment } from '@/types/content';

/** Momenti – parte 2. Riflessioni, incoraggiamenti e preghiere sono testi originali dell'app. */
export const MOMENTS_2: Moment[] = [
  {
    id: 'errore',
    title: 'Quando ho commesso un errore',
    short: 'Errore',
    icon: 'undo',
    scene: 'path',
    intro:
      'Tutti sbagliamo. La Bibbia non ci chiede di fingere di essere perfetti, ma di riconoscere gli errori, chiedere perdono e rimetterci in cammino.',
    verses: ['1JN 1:9', 'PSA 32:5', 'PRO 28:13', 'PSA 103:12', 'MIC 7:18-19', 'ROM 8:1', 'PRO 24:16'],
    stories: ['pietro-rinnegamento', 'figliol-prodigo', 'giona'],
    psalms: [51, 103, 130],
    prayers: ['perdono', 'ricominciare', 's-non-mi-perdono', 'p-subito-dopo-un-errore', 'm-dopo-ieri'],
    reflection: [
      'Pietro aveva promesso a Gesù che non l\'avrebbe mai rinnegato. Poche ore dopo, per paura, disse tre volte di non conoscerlo. Quando il gallo cantò, Gesù si voltò e lo guardò, e Pietro "uscito fuori pianse amaramente" (Luca 22:62). Quello sguardo non era di condanna: dopo la risurrezione Gesù lo cercò e gli affidò di nuovo le sue pecore.',
      'Davanti a un errore abbiamo due tentazioni opposte: nasconderlo e minimizzarlo, oppure lasciarci schiacciare dalla vergogna. La Bibbia propone una terza strada: chiamarlo per nome davanti a Dio, accogliere il suo perdono e, quando possibile, riparare il danno fatto.',
      'L\'errore fa parte della crescita. Non definisce chi sei. Ciò che conta è che cosa fai dopo: se impari, se chiedi scusa, se ricominci con più umiltà e saggezza.',
    ],
    encouragement:
      'Il tuo errore non è più grande della misericordia di Dio. Se lo riconosci davanti a Lui, Egli è fedele e ti perdona. Impara la lezione, ripara ciò che puoi e rialzati: il giusto cade, ma si rialza.',
    prayer: [
      'Signore, ho sbagliato. Non voglio nascondermi né giustificarmi: tu conosci ciò che ho fatto e il motivo per cui l\'ho fatto.',
      'Ti chiedo perdono. Grazie perché sei fedele e giusto, e la tua misericordia è più grande del mio errore. Dammi l\'umiltà di chiedere scusa a chi ho ferito e il coraggio di riparare, se posso.',
      'Aiutami a imparare da questo sbaglio senza restarne prigioniero. Come hai fatto con Pietro, rimettimi in piedi e fammi ripartire con te. Amen.',
    ],
    keywords: ['errore', 'sbagliato', 'ho sbagliato', 'sbaglio', 'ho fatto un casino', 'ho combinato', 'pasticcio', 'ho rovinato', 'colpa mia', 'ho ferito', 'mi sono comportato male', 'mi sono comportata male', 'ho mentito', 'bugia', 'ho tradito'],
  },
  {
    id: 'colpa',
    title: 'Quando mi sento in colpa',
    short: 'Senso di colpa',
    icon: 'scale',
    scene: 'cross',
    intro:
      'Il senso di colpa può essere un campanello utile, ma può anche diventare un peso che non ci lascia respirare. Dio è più grande del nostro cuore.',
    verses: ['ROM 8:1', '1JN 3:20', 'ISA 1:18', 'ISA 43:25', 'PSA 130:3-4', 'PSA 51:10', 'HEB 4:16', 'JHN 8:10-11'],
    stories: ['pietro-rinnegamento', 'zaccheo', 'samaritana'],
    psalms: [51, 130, 103],
    prayers: ['perdono', 'ricominciare', 's-non-mi-perdono', 'm-il-mio-giudice', 's-chi-ho-deluso'],
    reflection: [
      'C\'è un senso di colpa "sano", che ci fa accorgere di aver sbagliato e ci spinge a rimediare. E c\'è un senso di colpa che continua ad accusarci anche dopo che abbiamo chiesto perdono, che ci fa sentire indegni di amore. Il primo viene dalla coscienza; il secondo non viene da Dio.',
      'Quando portarono davanti a Gesù una donna sorpresa in peccato, gli accusatori se ne andarono uno dopo l\'altro. Gesù le disse: "Neppure io ti condanno; va\' e non peccar più". Non ignorò il peccato, ma rifiutò la condanna e le aprì un futuro.',
      'Se continui a sentirti in colpa per qualcosa che hai già portato a Dio, ricorda le parole di Giovanni: "se il cuor nostro ci condanna, Dio è più grande del cuor nostro". Se il peso è molto forte e duraturo, può essere utile parlarne con una guida spirituale o con un professionista.',
    ],
    encouragement:
      'In Cristo non c\'è condanna per te. Il perdono di Dio è reale e completo: non devi pagare con anni di tristezza ciò che Lui ha già perdonato.',
    prayer: [
      'Padre, mi sento in colpa e questo peso mi accompagna da tempo. A volte non riesco a perdonarmi.',
      'Ti presento ciò che ho fatto e ciò che sono. Credo che la tua misericordia sia più grande del mio cuore che mi accusa. Crea in me un cuore puro e rinnova il mio spirito.',
      'Aiutami ad accogliere davvero il tuo perdono, a riparare ciò che posso e a lasciare a te ciò che non posso cambiare. Insegnami a vivere da persona perdonata. Amen.',
    ],
    keywords: ['colpa', 'in colpa', 'colpevol', 'vergogn', 'perdonarm', 'perdonare me stess', 'non riesco a perdonarmi', 'rimorso', 'pentit', 'indegn', 'peccat', 'mi sento sporco', 'mi sento sporca', 'condann'],
  },
  {
    id: 'ricominciare',
    title: 'Quando voglio ricominciare',
    short: 'Ricominciare',
    icon: 'refresh',
    scene: 'dawn',
    intro:
      'Una nuova abitudine, una relazione da ricucire, una vita da rimettere in ordine. Il Dio della Bibbia è il Dio dei nuovi inizi.',
    verses: ['2CO 5:17', 'ISA 43:18-19', 'LAM 3:22-23', 'PHP 3:13-14', 'EZK 36:26', 'JOL 2:25', 'REV 21:5'],
    stories: ['giona', 'figliol-prodigo', 'rut', 'pietro-rinnegamento'],
    psalms: [51, 103],
    prayers: ['ricominciare', 'strada', 'ripartire-da-zero', 'm-dopo-ieri'],
    reflection: [
      'Il libro di Giona contiene una frase piccola e preziosa: "la parola dell\'Eterno fu rivolta a Giona per la seconda volta" (Giona 3:1). Giona era fuggito nella direzione opposta, eppure Dio gli diede un\'altra possibilità. Il Dio della Bibbia è il Dio della seconda volta.',
      'Il figlio della parabola, dopo aver sprecato tutto, decise: "Io mi leverò e me n\'andrò a mio padre" (Luca 15:18). Ricominciare spesso inizia così: con una decisione semplice, umile, concreta. E il Padre, che lo aspettava, gli corse incontro.',
      'Ricominciare non significa cancellare il passato, ma smettere di lasciarlo comandare. Paolo, che aveva perseguitato i cristiani, scrive: "dimenticando le cose che stanno dietro e protendendomi verso quelle che stanno dinanzi". Puoi fare oggi il primo passo.',
    ],
    encouragement:
      'Non è troppo tardi. Le misericordie di Dio si rinnovano ogni mattina, e Lui sta già facendo germogliare qualcosa di nuovo. Alzati e fai il primo passo: il Padre ti viene incontro.',
    prayer: [
      'Signore, voglio ricominciare. Sono stanco di certi errori, di certe abitudini, di certe strade che non portano da nessuna parte.',
      'Grazie perché sei il Dio delle seconde possibilità. Prendi il mio passato, con le sue ferite e i suoi sbagli, e trasformalo in esperienza e saggezza. Fammi una creatura nuova.',
      'Dammi la costanza dei piccoli passi e la pazienza con me stesso quando inciamperò. Oggi mi alzo e torno a te. Amen.',
    ],
    keywords: ['ricominciar', 'ripartire', 'nuovo inizio', 'cambiare vita', 'voltare pagina', 'da capo', 'seconda possibilita', 'seconda occasione', 'rifarmi una vita', 'nuova vita', 'cambiare', 'smettere di'],
  },
  {
    id: 'perdonare',
    title: 'Quando ho bisogno di perdonare',
    short: 'Perdonare',
    icon: 'handshake',
    scene: 'olive',
    intro:
      'Perdonare è una delle cose più difficili e più liberanti. Non significa dimenticare o giustificare il male, ma non lasciare che il rancore governi la nostra vita.',
    verses: ['EPH 4:32', 'COL 3:13', 'MAT 18:21-22', 'MAT 6:14-15', 'LUK 6:37', 'LUK 23:34', 'GEN 50:20'],
    stories: ['giuseppe', 'figliol-prodigo', 'crocifissione'],
    psalms: [103, 130],
    prayers: ['perdono', 'famiglia', 'perdono-impossibile', 's-lasciare-un-offesa'],
    reflection: [
      'Giuseppe fu venduto come schiavo dai suoi fratelli. Anni dopo, quando li ebbe davanti e aveva il potere di vendicarsi, scelse di perdonarli. Disse loro: "Voi avevate pensato del male contro a me; ma Dio ha pensato di convertirlo in bene". Non chiamò "bene" il male subito, ma lasciò che Dio scrivesse la fine della storia.',
      'Il perdono è spesso un cammino, non un istante. Si può cominciare pregando per chi ci ha ferito, come Gesù sulla croce: "Padre, perdona loro". Si può decidere di rinunciare alla vendetta anche quando il dolore è ancora vivo.',
      'Perdonare non significa permettere che il male continui. Si può perdonare e, allo stesso tempo, proteggersi, mettere dei limiti, chiedere giustizia nei modi giusti. Il perdono libera prima di tutto il cuore di chi perdona.',
    ],
    encouragement:
      'Non devi riuscirci tutto in una volta. Comincia con una preghiera per chi ti ha ferito e lascia lavorare Dio nel tuo cuore. Come tu sei stato perdonato, così potrai, passo dopo passo, perdonare.',
    prayer: [
      'Signore, tu conosci la ferita che porto e il nome di chi me l\'ha procurata. Non riesco ancora a perdonare del tutto, ma voglio cominciare.',
      'Ti affido questa persona. Benedicila e guidala, anche se il mio cuore fatica a dirlo. Toglimi il desiderio di vendetta e guarisci il dolore che alimenta il mio rancore.',
      'Come tu mi hai perdonato tante volte, insegnami a perdonare. Dammi anche la saggezza di proteggermi e di costruire relazioni più sane. Amen.',
    ],
    keywords: ['perdonar', 'perdono', 'rancore', 'mi ha ferito', 'mi ha ferita', 'tradit', 'tradiment', 'non riesco a perdonare', 'offes', 'mi ha fatto del male', 'risentiment', 'riconcili', 'fare pace con'],
  },
  {
    id: 'momento-difficile',
    title: 'Quando sto attraversando un momento difficile',
    short: 'Momento difficile',
    icon: 'cloud-lightning',
    scene: 'storm',
    intro:
      'Una malattia, una perdita, problemi in famiglia o al lavoro: ci sono periodi in cui tutto sembra crollare. Dio è rifugio e forza, un aiuto sempre pronto.',
    verses: ['PSA 46:1', 'JHN 16:33', 'ROM 8:28', 'NAM 1:7', 'ROM 5:3-5', 'JAS 1:2-4', '2CO 4:8-9', 'PSA 23:4'],
    stories: ['giobbe', 'giuseppe', 'tempesta-sedata'],
    psalms: [46, 23, 22, 31],
    prayers: ['forza-e-coraggio', 'protezione', 'salute', 's-senza-forze', 'a-un-passo-alla-volta'],
    reflection: [
      'Gesù non ha mai promesso una vita senza difficoltà: "Nel mondo avrete tribolazione". Ma ha aggiunto: "fatevi animo, io ho vinto il mondo". La fede non è un\'assicurazione contro i problemi, ma la certezza di non attraversarli da soli.',
      'Giobbe perse quasi tutto e per molti capitoli si lamenta, discute, chiede a Dio "perché". La Bibbia non lo censura. Alla fine Giobbe non riceve una spiegazione completa, ma incontra Dio: "Il mio orecchio avea sentito parlar di te ma ora l\'occhio mio t\'ha veduto" (Giobbe 42:5).',
      'Nei momenti difficili è importante non isolarsi. Chiedi aiuto alle persone vicine, alla tua comunità e, quando serve, a medici e professionisti. Dio agisce anche attraverso di loro.',
    ],
    encouragement:
      'Questo periodo è duro, ma non è tutta la tua vita. Dio è il tuo rifugio: appoggiati a Lui e a chi ti vuole bene. Un giorno alla volta, un passo alla volta.',
    prayer: [
      'Signore, sto attraversando un tempo difficile. Mi sembra che tutto vacilli e non vedo ancora una via d\'uscita.',
      'Sii il mio rifugio e la mia forza. Dammi ogni giorno ciò che mi serve per quel giorno: forza, lucidità, pazienza, consolazione. Proteggi le persone che amo e che soffrono con me.',
      'Anche se non capisco, scelgo di fidarmi di te. Fa\' che questa prova non mi indurisca, ma mi renda più umano e più vicino a te. Amen.',
    ],
    keywords: ['periodo difficile', 'momento difficile', 'difficolta', 'crisi', 'problemi', 'malatti', 'malato', 'malata', 'ospedale', 'diagnosi', 'lavoro perso', 'licenziat', 'disoccupat', 'debiti', 'separazion', 'divorzi', 'tutto va male', 'non va niente', 'prova', 'sofferenz', 'tumore', 'cancro'],
  },
  {
    id: 'speranza',
    title: 'Quando ho bisogno di speranza',
    short: 'Speranza',
    icon: 'star',
    scene: 'rainbow',
    intro:
      'Quando il futuro sembra chiuso, la speranza cristiana non è un ottimismo ingenuo: è fiducia in un Dio che è fedele e che ha vinto la morte.',
    verses: ['JER 29:11', 'ROM 15:13', 'HEB 6:19', 'LAM 3:24', 'PSA 130:5', '1PE 1:3', 'ROM 8:18', 'REV 21:4'],
    stories: ['risurrezione', 'noe', 'abramo'],
    psalms: [42, 130, 27],
    prayers: ['ritrovare-la-fede', 'strada', 's-chi-sto-diventando', 's-non-ti-sento'],
    reflection: [
      'Dopo il diluvio, Dio mise un arcobaleno nelle nuvole come segno della sua alleanza. È un\'immagine bellissima: la speranza non nega le nuvole, ma vi appare dentro.',
      'La promessa di Geremia 29:11 fu scritta per persone in esilio, che avrebbero dovuto aspettare settant\'anni. Dio non disse loro che tutto sarebbe finito domani, ma che aveva "pensieri di pace" per loro. La speranza biblica sa attendere.',
      'Il fondamento più profondo della speranza cristiana è la risurrezione di Gesù. Il venerdì santo sembrava la fine di tutto; la domenica mattina la tomba era vuota. Dio sa far nascere vita dove noi vediamo solo una fine.',
    ],
    encouragement:
      'La tua storia non è finita. Dio ha per te pensieri di pace, per darti un avvenire e una speranza. Getta l\'àncora in Lui: le onde non ti trascineranno via.',
    prayer: [
      'Dio della speranza, oggi faccio fatica a vedere un futuro. Mi sembra che le porte siano chiuse e le forze finite.',
      'Riaccendi in me la speranza. Ricordami che tu sei fedele, che hai vinto la morte e che hai per me pensieri di pace. Fammi vedere anche un piccolo segno della tua presenza.',
      'Insegnami ad aspettare senza disperare, e a costruire, anche nell\'attesa, qualcosa di buono. Riempimi di gioia e di pace nel credere. Amen.',
    ],
    keywords: ['speranz', 'disperat', 'senza speranza', 'futuro', 'non vedo via d uscita', 'non ha senso', 'senso della vita', 'buio', 'tunnel', 'non cambiera mai', 'attesa', 'aspetto', 'domani'],
  },
  {
    id: 'gratitudine',
    title: 'Quando sono felice e voglio ringraziare Dio',
    short: 'Gratitudine',
    icon: 'sun',
    scene: 'field',
    intro:
      'La gioia è un dono da condividere con Dio. Ringraziare rende la felicità più piena e ci aiuta a riconoscere da dove vengono le cose belle.',
    verses: ['PSA 118:24', '1TH 5:16-18', 'PSA 103:1-2', 'JAS 1:17', 'PSA 100:4-5', 'PHP 4:4', 'PSA 16:11', 'NEH 8:10'],
    stories: ['nascita-di-gesu', 'zaccheo', 'moltiplicazione'],
    psalms: [100, 103, 150, 117],
    prayers: ['ringraziamento', 'mattino', 's-tre-grazie', 's-giornata-normale', 's-giornata-bella'],
    reflection: [
      'Nei Vangeli Gesù rende grazie al Padre prima di spezzare i pani, prima di risuscitare Lazzaro, durante l\'ultima cena. La gratitudine era il respiro della sua preghiera.',
      'Quando i pastori ebbero visto il bambino Gesù, se ne tornarono "glorificando e lodando Iddio" (Luca 2:20). La gioia vera spinge a lodare e a raccontare. Non tenerla per te: condividila con Dio e con gli altri.',
      'La gioia è un dono, non un merito. Ringraziare ci protegge dall\'orgoglio ("me lo sono guadagnato da solo") e dalla paura ("e se lo perdo?"). Ci ricorda che ogni buona donazione viene dall\'alto.',
    ],
    encouragement:
      'Goditi questo momento! È un dono di Dio. Lodalo con gioia, ringrazia le persone che lo hanno reso possibile e lascia che la tua felicità diventi generosità.',
    prayer: [
      'Signore, oggi sono felice e voglio dirtelo! Grazie per questo dono, per la gioia che sento e per le persone che la condividono con me.',
      'Tutto ciò che di buono ho viene da te. Benedici questo momento e insegnami a non darlo per scontato. Fa\' che la mia gioia diventi lode, gentilezza e generosità verso chi è nel bisogno.',
      'Questo è il giorno che hai fatto: voglio rallegrarmi ed esultare in esso. Grazie, Padre buono. Amen.',
    ],
    keywords: ['felic', 'contento', 'contenta', 'gioia', 'grazie', 'ringraziar', 'gratitudin', 'grato', 'grata', 'bella notizia', 'sono stato promosso', 'promoss', 'ho vinto', 'abbiamo vinto', 'e nato', 'e nata', 'mi sposo', 'guarit', 'festeggi', 'benedett', 'lodare'],
  },
  {
    id: 'presenza',
    title: 'Quando ho bisogno di sentire la presenza di Dio',
    short: 'Presenza di Dio',
    icon: 'sparkles',
    scene: 'lamp',
    intro:
      'A volte Dio sembra lontano e la preghiera ci pare un monologo. La Bibbia conosce questa esperienza e ci insegna dove e come cercare la sua presenza.',
    verses: ['JAS 4:8', 'PSA 46:10', 'JER 29:13', '1KI 19:11-12', 'ACT 17:27-28', 'REV 3:20', 'PSA 139:7-10', 'MAT 28:20'],
    stories: ['elia', 'samaritana', 'nascita-di-gesu'],
    psalms: [63, 42, 16],
    prayers: ['ritrovare-la-fede', 'mattino', 'm-lungo-la-giornata', 's-non-ti-sento'],
    reflection: [
      'Elia cercò Dio sul monte Oreb. Ci furono un vento fortissimo, un terremoto e un fuoco, ma "l\'Eterno non era" in quei fenomeni. Poi venne "un suono dolce e sommesso". Spesso Dio non si fa trovare nello straordinario, ma nel silenzio e nella semplicità.',
      'Il Salmo 63 inizia così: "O Dio, tu sei l\'Iddio mio, io ti cerco dall\'alba". Il desiderio di Dio è già un segno della sua presenza: non lo cercheremmo se Lui non ci avesse già cercati per primo.',
      'Alcuni modi semplici per "fare spazio" a Dio: qualche minuto di silenzio senza telefono, la lettura lenta di un Salmo, una passeggiata nella natura, un gesto di carità, la partecipazione alla preghiera di una comunità. Dio è vicino a chi lo invoca con sincerità.',
    ],
    encouragement:
      'Dio non è lontano da te: in Lui vivi, ti muovi e sei. Anche quando non lo senti, Lui è presente. Avvicinati, e Lui si avvicinerà a te.',
    prayer: [
      'Signore, ho bisogno di sentirti vicino. A volte prego e mi sembra di parlare al vuoto.',
      'Insegnami a riconoscere la tua voce dolce e sommessa, nel silenzio, nella tua Parola, nelle persone e nelle piccole cose. Apro la porta del mio cuore: entra e resta con me.',
      'Anche quando non ti sento, voglio credere che sei qui. Tu hai promesso di essere con me tutti i giorni: questo mi basta. Amen.',
    ],
    keywords: ['presenza di dio', 'dio e lontano', 'dio lontano', 'sentire dio', 'vicino a dio', 'non sento dio', 'dio non mi ascolta', 'dov e dio', 'silenzio di dio', 'fede', 'ritrovare la fede', 'credere', 'dubbi', 'dubito', 'pregare', 'preghiera', 'spiritual', 'avvicinarmi a dio'],
  },
  {
    id: 'decisione',
    title: 'Quando devo prendere una decisione importante',
    short: 'Decisione',
    icon: 'signpost',
    scene: 'path',
    intro:
      'Studio, lavoro, relazioni, trasferimenti: alcune scelte cambiano la vita. La Bibbia offre una via per discernere con fiducia, saggezza e pace.',
    verses: ['PRO 3:5-6', 'JAS 1:5', 'PSA 32:8', 'PRO 16:9', 'ISA 30:21', 'PSA 119:105', 'PRO 15:22', 'ROM 12:2'],
    stories: ['salomone', 'rut', 'abramo'],
    psalms: [16, 37, 27],
    prayers: ['decisione', 'strada', 'a-una-scelta', 'm-mente-lucida'],
    reflection: [
      'Quando divenne re, Salomone avrebbe potuto chiedere a Dio ricchezze o vittorie. Chiese invece "un cuore intelligente" per discernere il bene dal male (1 Re 3:9). La sapienza è il primo dono da chiedere davanti a una decisione.',
      'La Bibbia suggerisce diversi strumenti di discernimento: la preghiera ("chiegga a Dio"), la Parola ("lampada al mio piè"), il consiglio di persone sagge ("riescono, dove son molti i consiglieri") e l\'esame delle proprie motivazioni ("rinnovamento della vostra mente").',
      'Raramente Dio ci mostra tutta la strada in anticipo. Più spesso illumina il passo successivo. Una buona decisione porta di solito una pace profonda, anche se non elimina ogni timore.',
    ],
    encouragement:
      'Non devi decidere da solo. Chiedi sapienza a Dio, consiglio a persone sagge e ascolta la pace del tuo cuore. Dio dirige i passi di chi si affida a Lui.',
    prayer: [
      'Signore, devo prendere una decisione importante e mi sento confuso. Ci sono tante voci dentro e fuori di me.',
      'Dammi un cuore intelligente, come quello che hai donato a Salomone. Illumina la mia mente con la tua Parola, metti accanto a me persone sagge e purifica le mie intenzioni.',
      'Mostrami il prossimo passo e dammi il coraggio di farlo. Qualunque strada sceglierò, cammina con me. Amen.',
    ],
    keywords: ['decision', 'decidere', 'scelta', 'scegliere', 'non so cosa fare', 'bivio', 'dubbio tra', 'universita', 'facolta', 'cambiare lavoro', 'trasferir', 'sposarmi', 'lasciare', 'accettare', 'consiglio', 'discernimento', 'volonta di dio', 'quale strada'],
  },
  {
    id: 'pace',
    title: 'Quando ho bisogno di pace interiore',
    short: 'Pace interiore',
    icon: 'feather',
    scene: 'river',
    intro:
      'Troppo rumore, troppi pensieri, troppa fretta. Gesù offre una pace diversa da quella del mondo: una quiete profonda che nasce dalla fiducia.',
    verses: ['JHN 14:27', 'PSA 4:8', 'COL 3:15', 'NUM 6:24-26', 'PSA 131:2', 'ISA 26:3', 'PHP 4:6-7', 'PSA 23:1-3'],
    stories: ['tempesta-sedata', 'elia'],
    psalms: [23, 46, 62],
    prayers: ['pace', 'sera', 'prima-di-dormire', 's-in-braccio', 's-testa-accesa', 'a-respiro-con-te'],
    reflection: [
      'Durante la tempesta sul lago, Gesù dormiva sul guanciale a poppa della barca. La sua pace non dipendeva dalle onde, ma dalla fiducia nel Padre. Poi si alzò, sgridò il vento, e si fece "gran bonaccia" (Marco 4:39).',
      'La pace che Gesù offre non è assenza di problemi, ma presenza di Dio. È la pace del bambino in braccio alla madre di cui parla il Salmo 131: non capisce tutto, ma sa di essere al sicuro.',
      'Per accogliere questa pace servono anche gesti concreti: rallentare, respirare, spegnere ogni tanto gli schermi, dormire, perdonare, dire grazie. La pace interiore si coltiva come un giardino.',
    ],
    encouragement:
      'Fermati un momento e respira. Dio è qui. Non devi tenere tutto sotto controllo: puoi riposare nella sua pace, quella che il mondo non può dare né togliere.',
    prayer: [
      'Signore Gesù, il mio cuore è agitato e la mia mente non trova riposo. Ho bisogno della tua pace.',
      'Tu che hai calmato il vento e il mare, calma anche la tempesta che ho dentro. Aiutami a rallentare, a respirare, a lasciare nelle tue mani ciò che non posso controllare.',
      'Fa\' risplendere su di me il tuo volto e donami la tua pace. Come un bambino in braccio a sua madre, voglio riposare in te. Amen.',
    ],
    keywords: ['pace', 'serenit', 'tranquill', 'calma', 'quiete', 'riposo', 'rilassar', 'confus', 'caos', 'troppi pensieri', 'frenesia', 'stress', 'agitazion', 'inquiet', 'turbat', 'equilibrio'],
  },
];
