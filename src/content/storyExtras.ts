import type { StoryExtra } from '@/types/content';

/**
 * Parti della scheda (spiegazione semplice, versetti collegati, domande di riflessione, emozioni, epoca) delle storie
 * scritte per prime: si uniscono ai racconti in src/content/stories/index.ts. Le storie più recenti le hanno nel proprio file.
 * Le date sono approssimative e dichiarate come tali: per i racconti antichi gli studiosi ne discutono.
 */
export const STORY_EXTRAS: Record<string, StoryExtra> = {
  'adamo-ed-eva': {
    when: 'Racconti delle origini: non hanno una data',
    simple: [
      'Le prime pagine della Bibbia dicono che il mondo non è nato per caso: Dio lo ha voluto e lo ha chiamato «molto buono». Dicono anche che l\'uomo e la donna possono fidarsi di Dio o allontanarsi da Lui, e che Dio, anche dopo l\'errore, non smette di cercarli.',
    ],
    related: ['PSA 8:3-5', 'GEN 2:18', 'PSA 139:13-14'],
    questions: [
      'Che cosa significa per te sapere di essere stato voluto, e non «capitato»?',
      'Quando ti sei nascosto da Dio o dagli altri per vergogna? Che cosa ti ha aiutato a uscire allo scoperto?',
      'Nel racconto Dio cerca per primo l\'uomo: «Dove sei?». Come risponderesti oggi a questa domanda?',
    ],
    emotions: ['colpa', 'gratitudine', 'smarrimento'],
  },
  noe: {
    when: 'Racconti delle origini: non hanno una data',
    simple: [
      'Noè si fida di Dio quando intorno a lui regna la violenza: costruisce l\'arca e attraversa il diluvio. Alla fine Dio promette di non distruggere più la terra, e l\'arcobaleno è il segno di questa promessa.',
    ],
    related: ['HEB 11:7', 'GEN 8:22', 'ISA 54:9'],
    questions: [
      'C\'è qualcosa che senti di dover «costruire» pur senza vedere ancora la pioggia? Che cosa ti aiuta a continuare?',
      'Noè resta nell\'arca finché Dio non lo fa uscire. Quando ti è più difficile aspettare?',
      'Qual è per te «l\'arcobaleno»: un ricordo che ti dice che Dio è fedele?',
    ],
    emotions: ['fiducia', 'speranza', 'paura'],
  },
  abramo: {
    when: 'Età dei patriarchi, II millennio a.C. (date discusse)',
    simple: [
      'Abramo ha già una vita sistemata quando Dio gli chiede di partire verso una terra che non conosce, con la promessa di una grande famiglia. Passano gli anni e la promessa sembra impossibile; Abramo impara a fidarsi di Dio anche quando non capisce.',
    ],
    related: ['HEB 11:8-10', 'ROM 4:20-21', 'GEN 15:6'],
    questions: [
      'Quale «terra sconosciuta» ti chiede oggi di partire?',
      'Che cosa vuol dire per te fidarsi senza vedere?',
      'Abramo sbaglia, ha paura e aspetta a lungo: in quale momento ti riconosci di più?',
    ],
    emotions: ['fiducia', 'dubbio', 'speranza'],
  },
  giuseppe: {
    when: 'Età dei patriarchi, II millennio a.C. (date discusse)',
    simple: [
      'Giuseppe è venduto dai suoi stessi fratelli per gelosia, finisce schiavo in Egitto e poi in prigione ingiustamente. Resta fedele, e Dio lo porta a salvare molte persone dalla carestia. Quando rivede i fratelli, sceglie di perdonare.',
    ],
    related: ['GEN 50:20', 'PSA 105:17-19', 'ROM 8:28'],
    questions: [
      'Hai subito un torto che ancora ti pesa? Che cosa vorrebbe dire, per te, non vendicarti?',
      'Giuseppe vede «il bene» dietro al male solo molti anni dopo. Quale tua prova leggi oggi in modo diverso?',
      'Con chi sei chiamato a fare il primo passo di riconciliazione?',
    ],
    emotions: ['rabbia', 'perdono', 'speranza'],
  },
  mose: {
    when: 'Esodo, forse XV o XIII secolo a.C. (date discusse)',
    simple: [
      'Gli Israeliti sono schiavi in Egitto. Dio ascolta il loro grido, chiama Mosè da un roveto che brucia senza consumarsi e lo manda a liberare il popolo. Il cammino passa attraverso il mare, che si apre.',
    ],
    related: ['EXO 3:7-8', 'EXO 15:2', 'HEB 11:24-27'],
    questions: [
      'Quale «roveto» (un\'esperienza, una persona) ti ha fatto capire che Dio ti vede?',
      'Mosè dice «Chi sono io?». Qual è la tua obiezione più forte a una chiamata?',
      'Qual è il tuo «mare davanti e l\'esercito dietro»? Che cosa vuol dire, lì, «state fermi»?',
    ],
    emotions: ['paura', 'coraggio', 'fiducia'],
  },
  giosue: {
    when: 'Conquista della terra, XV–XIII secolo a.C. (date discusse)',
    simple: [
      'Dopo la morte di Mosè, Giosuè deve guidare il popolo in una terra nuova. Dio non gli promette una vita facile, ma la sua presenza: «Sii forte e coraggioso». A Gerico le mura cadono dopo un\'attesa fatta di obbedienza e di silenzio.',
    ],
    related: ['JOS 1:5', 'DEU 31:6', 'HEB 11:30'],
    questions: [
      'Dove senti di dover «prendere il posto» di qualcuno senza sentirti all\'altezza?',
      'Che cosa significa per te avere coraggio, senza far finta di non avere paura?',
      'Qual è il tuo «giro attorno alle mura»: qualcosa in cui devi continuare con pazienza?',
    ],
    emotions: ['paura', 'coraggio', 'fiducia'],
  },
  gedeone: {
    when: 'Età dei giudici, XII secolo a.C. circa (date discusse)',
    simple: [
      'Gedeone si nasconde a battere il grano per paura dei nemici, e un angelo lo chiama «uomo forte e valoroso». Dio gli chiede di ridurre l\'esercito a trecento uomini, perché sia chiaro che la vittoria è un suo dono.',
    ],
    related: ['JDG 6:12', 'ZEC 4:6', '2CO 12:9'],
    questions: [
      'Quale etichetta negativa su di te fai fatica a lasciare? Che cosa direbbe Dio al suo posto?',
      'Gedeone chiede segni per sentirsi sicuro. Che cosa ti serve per fare un passo?',
      'Che cosa significa per te che la forza di Dio si mostri nella debolezza?',
    ],
    emotions: ['paura', 'dubbio', 'coraggio'],
  },
  'davide-e-golia': {
    when: 'Regno di Saul, circa XI secolo a.C.',
    simple: [
      'Davide è il più giovane e il meno considerato dei fratelli, ma Dio guarda il cuore. Davanti al gigante che tutti temono non si fida dell\'armatura ma di Dio: con una fionda e cinque sassi fa cadere Golia.',
    ],
    related: ['1SA 16:7', 'PSA 27:1-3', '2CO 12:9'],
    questions: [
      'Quale «gigante» ti paralizza adesso? Come lo descriveresti con parole tue?',
      'L\'armatura di Saul non era per Davide. Quali tuoi doni ed esperienze puoi usare, senza imitare gli altri?',
      'Quando qualcuno ha riso di te, che cosa ti ha dato la forza di non fermarti?',
    ],
    emotions: ['paura', 'coraggio', 'fiducia'],
  },
  salomone: {
    when: 'Regno unito, circa 970–930 a.C.',
    simple: [
      'Appena diventato re, Salomone chiede a Dio non ricchezza né potere, ma un cuore capace di ascoltare e di distinguere il bene dal male. Dio gli dona una grande sapienza; ma la sua storia mostra che si può perdere la strada anche dopo un grande inizio.',
    ],
    related: ['1KI 3:9', 'PRO 2:6', 'JAS 1:5'],
    questions: [
      'Se Dio ti dicesse «Chiedi!», che cosa chiederesti davvero?',
      'Di che cosa hai più bisogno oggi: di forza, di consiglio, di ascolto?',
      'Salomone inizia bene e poi si perde: che cosa ti aiuta a custodire ciò che hai ricevuto?',
    ],
    emotions: ['smarrimento', 'fiducia', 'gratitudine'],
  },
  elia: {
    when: 'Regno d\'Israele, circa 870–850 a.C.',
    simple: [
      'Elia vince la sfida sul monte Carmelo, ma subito dopo crolla: ha paura, è stanco e vuole morire. Dio non lo rimprovera: gli porta pane e acqua, lo fa dormire e poi gli parla in un «suono dolce e sommesso».',
    ],
    related: ['1KI 19:11-13', 'PSA 46:10', 'ISA 40:31'],
    questions: [
      'Dopo uno sforzo grande, quando ti sei sentito svuotato? Che cosa ti ha rimesso in piedi?',
      'Dio non è nel vento né nel terremoto: dove senti oggi la sua voce?',
      'A chi puoi permettere di prendersi cura di te, come fa l\'angelo con Elia?',
    ],
    emotions: ['stanchezza', 'scoraggiamento', 'solitudine'],
  },
  eliseo: {
    when: 'Regno d\'Israele, IX secolo a.C. circa',
    simple: [
      'Eliseo raccoglie il mantello di Elia e continua la sua missione con uno stile molto vicino alla gente: aiuta una vedova in debito, una famiglia che ha perso un figlio e uno straniero malato, Naaman. Mostra che Dio si prende cura dei piccoli e dei lontani.',
    ],
    related: ['2KI 2:13-14', '2KI 4:1-7', 'LUK 4:27'],
    questions: [
      'Quale «mantello» hai ricevuto da qualcuno, e come lo stai portando avanti?',
      'Naaman si offende per una cura troppo semplice. Quando ti è difficile accettare un aiuto semplice?',
      'Chi, intorno a te, è ai margini come la vedova o lo straniero? Che cosa puoi fare?',
    ],
    emotions: ['solitudine', 'speranza', 'amore'],
  },
  daniele: {
    when: 'Esilio e impero persiano, VI secolo a.C.',
    simple: [
      'Daniele è un alto funzionario onesto, e proprio per questo i rivali gli tendono una trappola. Sapendo del decreto, continua a pregare tre volte al giorno. Gettato nella fossa dei leoni, ne esce illeso: Dio lo ha custodito.',
    ],
    related: ['DAN 6:22', 'PSA 91:11-12', 'HEB 11:33'],
    questions: [
      'Che cosa ti costa oggi restare coerente con la tua fede o con i tuoi valori?',
      'Daniele prega «come faceva prima»: quali piccole abitudini ti tengono saldo?',
      'Che cosa significa per te che Dio sia con te «nella fossa», e non solo fuori?',
    ],
    emotions: ['paura', 'coraggio', 'fiducia'],
  },
  giobbe: {
    when: 'Libro sapienziale di epoca incerta (date discusse)',
    simple: [
      'Giobbe è un uomo giusto che perde in poco tempo figli, beni e salute. I suoi amici gli danno spiegazioni sbagliate. Dopo lunghi lamenti incontra Dio e capisce di non essere abbandonato, anche se non riceve tutte le risposte.',
    ],
    related: ['JOB 19:25', 'JOB 42:5', 'PSA 34:18'],
    questions: [
      'Quali domande a Dio senti di non poter fare? Giobbe le fa tutte: che effetto ti fa?',
      'Di fronte al dolore di un amico, sei più simile a Giobbe o ai suoi amici?',
      'Hai mai trovato Dio in modo nuovo dopo una perdita?',
    ],
    emotions: ['tristezza', 'dubbio', 'rabbia'],
  },
  giona: {
    when: 'Tradizionalmente VIII secolo a.C. (date discusse)',
    simple: [
      'Giona riceve da Dio l\'incarico di andare a Ninive, ma fugge nella direzione opposta. Una tempesta, un grande pesce e una seconda possibilità lo riportano alla missione. Alla fine Dio mostra di avere compassione anche di chi sembra lontanissimo.',
    ],
    related: ['JON 2:2', 'JON 4:2', 'MAT 12:41'],
    questions: [
      'Da che cosa o da chi stai «fuggendo» nella direzione opposta?',
      'Giona si arrabbia per la misericordia di Dio. C\'è qualcuno che fai fatica a lasciar perdonare?',
      'Che cosa ti dice una «seconda chiamata» dopo un errore?',
    ],
    emotions: ['paura', 'rabbia', 'colpa'],
  },
  ester: {
    when: 'Impero persiano, V secolo a.C. (circa 480–470 a.C.)',
    simple: [
      'Ester è una giovane ebrea diventata regina di Persia. Quando un ministro prepara lo sterminio del suo popolo, rischia la vita presentandosi al re senza essere stata chiamata. Il suo coraggio salva molte persone.',
    ],
    related: ['EST 4:14', 'EST 4:16', 'PRO 31:8-9'],
    questions: [
      'Qual è il «tempo come questo» a cui sei chiamato?',
      'Ester digiuna e prega prima di agire: come ti prepari alle scelte difficili?',
      'Chi ha bisogno che oggi tu usi la tua posizione per difenderlo?',
    ],
    emotions: ['paura', 'coraggio', 'fiducia'],
  },
  rut: {
    when: 'Età dei giudici, XII–XI secolo a.C. circa',
    simple: [
      'Rut è una giovane vedova straniera che sceglie di non lasciare la suocera Naomi: «Dove andrai tu, andrò anch\'io». Con fedeltà quotidiana e il coraggio di spigolare nei campi incontra Boaz, e da lei nascerà la famiglia del re Davide.',
    ],
    related: ['RUT 1:16', 'RUT 2:12', 'MAT 1:5'],
    questions: [
      'Quale fedeltà piccola e quotidiana stai vivendo senza che nessuno la veda?',
      'Chi è la tua «Naomi», una persona fragile che ti è stata affidata?',
      'Come accogli gli stranieri e i nuovi arrivati, come fa Boaz con Rut?',
    ],
    emotions: ['solitudine', 'speranza', 'amore'],
  },
  'nascita-di-gesu': {
    when: 'Circa 6–4 a.C., sotto Erode il Grande',
    simple: [
      'Maria e Giuseppe arrivano a Betlemme e non trovano posto nell\'albergo: Gesù nasce in una mangiatoia. I primi a ricevere l\'annuncio sono dei pastori, persone semplici. Dio sceglie di venire tra noi nella piccolezza.',
    ],
    related: ['LUK 2:11', 'ISA 9:6', 'JHN 1:14'],
    questions: [
      'Dove cerchi Dio: nelle cose grandi o in quelle piccole?',
      'Chi sono oggi «i pastori», le persone che nessuno nota? Come puoi avvicinarti a loro?',
      'Che cosa significa per te che Dio sia «con noi» nella fragilità?',
    ],
    emotions: ['gioia', 'speranza', 'pace'],
  },
  battesimo: {
    when: 'Circa 27–29 d.C., sul fiume Giordano',
    simple: [
      'Gesù, senza peccato, si mette in fila con le persone che chiedono perdono e si fa battezzare da Giovanni. Dal cielo si sente la voce del Padre: «Tu sei il mio diletto Figliuolo». Prima di aver fatto qualcosa, Gesù è già amato.',
    ],
    related: ['MRK 1:11', 'ISA 42:1', 'ROM 6:4'],
    questions: [
      'Che cosa cambia nella tua giornata se pensi di essere amato prima di aver fatto qualcosa?',
      'Gesù si mette accanto ai peccatori: dove puoi stare accanto agli altri senza giudicare?',
      'Quale voce ascolti più spesso su di te: quella del Padre o quella delle tue paure?',
    ],
    emotions: ['amore', 'pace', 'gioia'],
  },
  tentazioni: {
    when: 'Subito dopo il battesimo, circa 27–29 d.C.',
    simple: [
      'Dopo quaranta giorni di digiuno nel deserto, Gesù è messo alla prova: fame, spettacolo e potere. A ogni proposta risponde con la Parola di Dio e sceglie di restare fedele al Padre.',
    ],
    related: ['HEB 4:15', 'DEU 8:3', 'JAS 1:12'],
    questions: [
      'Quali sono le tue «pietre da trasformare in pane», cioè le scorciatoie quando hai un bisogno?',
      'Quali parole di fiducia ti tengono in piedi nei momenti di tentazione?',
      'Dove il bisogno di approvazione ti spinge a fare ciò che non vuoi?',
    ],
    emotions: ['stanchezza', 'dubbio', 'coraggio'],
  },
  'chiamata-discepoli': {
    when: 'Circa 28 d.C., sul lago di Galilea',
    simple: [
      'Pietro ha lavorato tutta la notte senza prendere nulla ed è stanco. Gesù gli chiede di gettare ancora le reti; Pietro obbedisce e la pesca è enorme. Davanti a Gesù si sente indegno, ma Gesù lo chiama a una nuova missione.',
    ],
    related: ['LUK 5:5', 'MAT 4:19', 'ISA 6:5-8'],
    questions: [
      'Dove ti sembra di aver «faticato tutta la notte» senza risultato?',
      'Pietro dice «Allontanati da me, perché son uomo peccatore»: quando ti senti indegno di una chiamata?',
      'Che cosa lasceresti, oggi, per seguire Gesù più da vicino?',
    ],
    emotions: ['stanchezza', 'scoraggiamento', 'fiducia'],
  },
  nicodemo: {
    when: 'Circa 28–30 d.C., a Gerusalemme',
    simple: [
      'Nicodemo, un maestro importante, va da Gesù di notte per non farsi vedere. Gesù gli parla di «nascere di nuovo» e dell\'amore di Dio per il mondo. Più avanti Nicodemo lo difende e partecipa alla sua sepoltura.',
    ],
    related: ['JHN 3:16', 'JHN 7:50-51', 'JHN 19:39'],
    questions: [
      'Quali domande ti portano a cercare Dio «di notte», senza farti vedere?',
      'Che cosa significa per te «nascere di nuovo» a qualsiasi età?',
      'Nicodemo cambia poco a poco: quali tuoi piccoli passi di fede sono ancora in cammino?',
    ],
    emotions: ['dubbio', 'smarrimento', 'speranza'],
  },
  zaccheo: {
    when: 'Circa 30 d.C., a Gerico',
    simple: [
      'Zaccheo, capo dei pubblicani, è ricco e disprezzato. Sale su un albero per vedere Gesù, e Gesù lo chiama per nome e va a casa sua. Accolto così, Zaccheo restituisce ciò che ha preso.',
    ],
    related: ['LUK 19:10', 'EZK 34:16', 'MAT 9:12-13'],
    questions: [
      'Che cosa ti fa sentire «troppo piccolo» o «troppo sbagliato» per avvicinarti a Dio?',
      'Gesù chiama Zaccheo per nome: come ti sentiresti a essere chiamato così?',
      'Che cosa potresti restituire o riparare, come Zaccheo?',
    ],
    emotions: ['colpa', 'solitudine', 'gioia'],
  },
  bartimeo: {
    when: 'Circa 30 d.C., a Gerico',
    simple: [
      'Bartimeo, cieco e mendicante, grida a Gesù anche se la folla vuole zittirlo. Gesù si ferma e gli chiede: «Che vuoi ch\'io ti faccia?». Bartimeo vede di nuovo e segue Gesù.',
    ],
    related: ['MRK 10:51', 'PSA 146:8', 'ISA 35:5'],
    questions: [
      'Che cosa chiederesti a Gesù, se ti domandasse «Che vuoi ch\'io ti faccia?»',
      'Chi o che cosa ti zittisce quando vuoi chiedere aiuto?',
      'Bartimeo lascia il mantello, la sua unica sicurezza: che cosa devi lasciare tu?',
    ],
    emotions: ['scoraggiamento', 'speranza', 'fiducia'],
  },
  samaritana: {
    when: 'Circa 28 d.C., a Sicar, in Samaria',
    simple: [
      'Una donna samaritana va a prendere l\'acqua a mezzogiorno per evitare gli sguardi. Gesù le chiede da bere e le parla con rispetto, mostrando di conoscere la sua vita. Lei lascia la brocca e corre a raccontarlo a tutta la città.',
    ],
    related: ['JHN 4:14', 'JHN 4:24', 'ISA 55:1'],
    questions: [
      'Di quale «sete» che nessuna cosa riesce a saziare ti accorgi in questo periodo?',
      'Hai mai provato sollievo nel sentirti conosciuto fino in fondo e comunque accolto?',
      'A chi vuoi raccontare ciò che hai incontrato, come fa la donna?',
    ],
    emotions: ['solitudine', 'colpa', 'gioia'],
  },
  'figliol-prodigo': {
    when: 'Parabola raccontata da Gesù, circa 29–30 d.C.',
    simple: [
      'Un padre ha due figli: il minore se ne va con l\'eredità e la sperpera; il maggiore resta ma ha il cuore chiuso. Il padre corre incontro al minore che torna e supplica il maggiore di entrare alla festa: così Gesù mostra com\'è Dio.',
    ],
    related: ['LUK 15:20', 'PSA 103:12-13', 'EPH 2:4-5'],
    questions: [
      'In quale dei due figli ti riconosci di più oggi?',
      'Che cosa ti trattiene dal «tornare a casa», se senti di aver sbagliato?',
      'Chi hai fatto fatica a perdonare o a festeggiare, come il fratello maggiore?',
    ],
    emotions: ['colpa', 'perdono', 'smarrimento'],
  },
  'buon-samaritano': {
    when: 'Parabola raccontata da Gesù, circa 29–30 d.C.',
    simple: [
      'Un uomo viene aggredito e lasciato sulla strada. Un sacerdote e un levita passano oltre; uno straniero, un samaritano, si ferma e se ne prende cura fino in fondo. Gesù conclude: «Va\' e fa\' tu lo stesso».',
    ],
    related: ['LUK 10:37', 'MIC 6:8', '1JN 3:18'],
    questions: [
      'Quando sei passato «dall\'altra parte della strada», e perché?',
      'Chi, nella tua vita, è oggi «l\'uomo ferito» a cui puoi avvicinarti?',
      'Che cosa ti dice il fatto che a mostrare compassione sia proprio lo straniero?',
    ],
    emotions: ['amore', 'colpa', 'coraggio'],
  },
  'tempesta-sedata': {
    when: 'Circa 28–29 d.C., sul lago di Galilea',
    simple: [
      'I discepoli attraversano il lago con Gesù; scoppia una tempesta e Gesù dorme. Spaventati lo svegliano: «Maestro, non ti curi che noi moriamo?». Con una parola il vento si ferma, e Gesù chiede loro: «Perché siete così paurosi?».',
    ],
    related: ['MRK 4:39-40', 'PSA 107:28-30', 'ISA 43:2'],
    questions: [
      'Qual è la tua tempesta adesso? La presenza di Dio ti sembra addormentata o vicina?',
      'Quando hai gridato «Non ti curi?» e come hai trovato risposta?',
      'Che cosa significa per te che Gesù sia nella barca, e non sulla riva?',
    ],
    emotions: ['paura', 'ansia', 'fiducia'],
  },
  moltiplicazione: {
    when: 'Circa 29 d.C., presso il lago di Galilea',
    simple: [
      'Una folla enorme ha fame e i discepoli non sanno come sfamarla. Un ragazzo offre cinque pani e due pesci; Gesù li benedice e li distribuisce, e tutti mangiano a sazietà, con dodici ceste avanzate.',
    ],
    related: ['JHN 6:35', 'PSA 145:15-16', 'LUK 9:16-17'],
    questions: [
      'Che cosa hai tra le mani che ti sembra troppo poco, ma che potresti offrire?',
      'Chi, intorno a te, ha «fame» di qualcosa di diverso dal pane?',
      'Quando hai visto crescere qualcosa che avevi donato temendo di perderlo?',
    ],
    emotions: ['ansia', 'fiducia', 'gratitudine'],
  },
  lazzaro: {
    when: 'Circa 30 d.C., a Betania',
    simple: [
      'Gesù è amico di Lazzaro, Marta e Maria. Quando Lazzaro si ammala, Gesù arriva dopo la sua morte; piange con le sorelle e poi lo chiama fuori dal sepolcro. Dice: «Io sono la risurrezione e la vita».',
    ],
    related: ['JHN 11:25-26', 'JHN 11:35', '1CO 15:55'],
    questions: [
      'Hai mai pensato «Se tu fossi stato qui…»? Come hai portato questa domanda a Dio?',
      'Gesù piange: che cosa ti dice di Dio il fatto che non resti freddo davanti al dolore?',
      'Quale «pietra» ti chiede di togliere, perché Lui possa chiamarti fuori?',
    ],
    emotions: ['tristezza', 'dubbio', 'speranza'],
  },
  'pietro-rinnegamento': {
    when: 'Notte del processo di Gesù, circa 30 d.C.',
    simple: [
      'Pietro promette di restare con Gesù fino alla morte, ma quella notte, per paura, dice tre volte di non conoscerlo. Quando il gallo canta, piange. Dopo la risurrezione Gesù gli chiede tre volte «Mi ami?» e gli affida il suo gregge.',
    ],
    related: ['LUK 22:61-62', 'JHN 21:15-17', 'PSA 51:10-12'],
    questions: [
      'Dove hai promesso più di quanto potevi mantenere?',
      'Come riconosci la differenza tra un senso di colpa che schiaccia e un pentimento che rimette in cammino?',
      'Che cosa rispondi, con sincerità, alla domanda «Mi ami?»',
    ],
    emotions: ['colpa', 'perdono', 'speranza'],
  },
  crocifissione: {
    when: 'Venerdì, circa 30 o 33 d.C. (date discusse)',
    simple: [
      'Gesù è crocifisso sul Golgota tra due malfattori. Dalla croce perdona chi lo uccide, promette il paradiso al ladro pentito, affida sua madre al discepolo e consegna la sua vita al Padre.',
    ],
    related: ['LUK 23:34', 'LUK 23:43', 'ISA 53:5'],
    questions: [
      'Che cosa ti dice il fatto che Gesù perdona mentre soffre?',
      'Il ladro chiede soltanto: «Ricordati di me». Qual è la tua preghiera più semplice?',
      'Davanti alla sofferenza degli altri, che cosa ti aiuta a restare presente, come Maria e Giovanni?',
    ],
    emotions: ['tristezza', 'colpa', 'perdono'],
  },
  risurrezione: {
    when: 'Domenica di Pasqua, circa 30 o 33 d.C.',
    simple: [
      'Il primo giorno della settimana le donne trovano la tomba vuota. Gesù risorto si fa incontrare da Maria Maddalena, dai discepoli di Emmaus e dagli apostoli: la paura e la tristezza lasciano il posto alla gioia.',
    ],
    related: ['LUK 24:5-6', '1CO 15:20', 'ROM 6:9'],
    questions: [
      'Che cosa vuol dire per te che la morte non ha l\'ultima parola?',
      'Maria riconosce Gesù quando lui la chiama per nome: come si fa sentire a te?',
      'Dove hai bisogno oggi di una «tomba vuota», cioè di una speranza nuova?',
    ],
    emotions: ['tristezza', 'gioia', 'speranza'],
  },
  pentecoste: {
    when: 'Circa 30 o 33 d.C., a Gerusalemme',
    simple: [
      'Cinquanta giorni dopo la Pasqua i discepoli riuniti ricevono lo Spirito Santo. Uomini chiusi dalla paura escono e parlano in modo che tutti li capiscano. Nasce la Chiesa.',
    ],
    related: ['ACT 2:4', 'JOL 2:28', 'JHN 14:26'],
    questions: [
      'Che cosa ti blocca, come i discepoli nel cenacolo, e di che cosa avresti bisogno per «uscire»?',
      'Quali doni dello Spirito vedi in chi ti sta vicino?',
      'Come puoi, oggi, rendere comprensibile a qualcuno la speranza che hai?',
    ],
    emotions: ['paura', 'coraggio', 'gioia'],
  },
};
