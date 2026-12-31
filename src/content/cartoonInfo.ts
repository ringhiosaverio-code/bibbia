import { NT2_INFO, NT2_PRONTI } from './videosNt2Info';
import { EXTRA_INFO, EXTRA_PRONTI } from './videosExtraInfo';

/**
 * Schede dei cartoni animati (una per ogni video-racconto): di che cosa parla, chi c'è, che cosa insegna.
 *
 * `about` riassume il racconto biblico; `teaching` è una riflessione dell'app (non una citazione): l'interfaccia lo dice.
 * I personaggi sono quelli del catalogo (src/content/characters.ts).
 */
export type CartoonCategoryId =
  | 'vita-di-gesu'
  | 'parabole'
  | 'miracoli'
  | 'apostoli'
  | 'antico-testamento'
  | 'profeti'
  | 'grandi-storie'
  | 'donne'
  | 'fede-coraggio'
  | 'perdono-speranza';

export const CARTOON_CATEGORIES: { id: CartoonCategoryId; title: string; text: string }[] = [
  { id: 'vita-di-gesu', title: 'La vita di Gesù', text: 'Dalla notte di Betlemme al mattino della risurrezione.' },
  { id: 'miracoli', title: 'I miracoli', text: 'Gesù guarisce, sfama, calma il vento, rialza chi è a terra.' },
  { id: 'parabole', title: 'Le parabole', text: 'I racconti di Gesù per far capire il cuore di Dio.' },
  { id: 'apostoli', title: 'Gli apostoli', text: 'Pietro, Tommaso, Paolo: uomini fragili chiamati a grandi cose.' },
  { id: 'grandi-storie', title: 'Le grandi storie della Bibbia', text: 'Noè, Abramo, Mosè, Davide: le storie da conoscere.' },
  { id: 'fede-coraggio', title: 'Storie di fede e coraggio', text: 'Persone che hanno avuto paura e sono andate avanti con Dio.' },
  { id: 'perdono-speranza', title: 'Storie di perdono e speranza', text: 'Cadute, ritorni e nuovi inizi.' },
  { id: 'donne', title: 'Le donne della Bibbia', text: 'Rut, Ester, Anna, la donna al pozzo e le altre.' },
  { id: 'profeti', title: 'I profeti', text: 'Uomini che hanno portato la parola di Dio, anche con fatica.' },
  { id: 'antico-testamento', title: "L'Antico Testamento", text: "Le storie d'Israele, in ordine di tempo." },
];

export interface CartoonInfo {
  about: string;
  teaching: string;
  characters: string[];
  categories: CartoonCategoryId[];
}

/** Personaggi dei cartoni che non compaiono nelle storie scritte (e quindi non sono nel catalogo dei personaggi). */
export const CARTOON_ONLY_NAMES: Record<string, string> = {
  anna: 'Anna',
  giosafat: 'Giosafat',
  ezechiele: 'Ezechiele',
  cananea: 'La donna cananea',
  'vedova-di-nain': 'La vedova di Nain',
  'paralitico-di-betesda': 'Il malato di Betesda',
};

export const CARTOON_INFO: Record<string, CartoonInfo> = {
  ...(NT2_PRONTI || import.meta.env.VITE_BOZZE ? NT2_INFO : {}),
  ...(EXTRA_PRONTI || import.meta.env.VITE_BOZZE ? EXTRA_INFO : {}),
  'ansia-gigli': {
    about: "Gesù, seduto sul monte, parla a chi è preoccupato per il domani: indica gli uccelli del cielo e i fiori del campo.",
    teaching: "Porta un giorno alla volta: il domani è nelle mani del Padre.",
    characters: ["gesu"],
    categories: ["vita-di-gesu", "fede-coraggio"],
  },
  'venite-a-me': {
    about: "Gesù vede la gente stanca e sfinita e la invita ad andare da lui con tutti i suoi pesi.",
    teaching: "Non devi portare tutto da solo: c'è chi porta il peso con te.",
    characters: ["gesu"],
    categories: ["vita-di-gesu", "perdono-speranza"],
  },
  'pecora-smarrita': {
    about: "Un pastore lascia le novantanove pecore per cercare l'unica che si è persa, e quando la trova la porta a casa sulle spalle.",
    teaching: "Quando ti perdi, vali la strada che serve per ritrovarti.",
    characters: ["gesu", "pastore-della-parabola"],
    categories: ["parabole", "perdono-speranza"],
  },
  'talenti': {
    about: "Tre servitori ricevono i beni del padrone. Due li mettono in gioco, uno ha paura e seppellisce il suo.",
    teaching: "La paura di sbagliare non deve farti nascondere quello che hai.",
    characters: ["gesu"],
    categories: ["parabole", "fede-coraggio"],
  },
  'battesimo': {
    about: "Gesù scende nel Giordano e, prima di ogni impresa, una voce dal cielo lo chiama Figlio amato.",
    teaching: "Il tuo valore viene prima di qualsiasi risultato.",
    characters: ["gesu", "giovanni-battista"],
    categories: ["vita-di-gesu"],
  },
  'marta-maria': {
    about: "Marta corre tra mille faccende, Maria si siede ad ascoltare. Gesù chiama Marta per nome e la invita a fermarsi.",
    teaching: "Una cosa alla volta, e prima di tutto il tempo per ascoltare.",
    characters: ["gesu", "marta", "maria-di-betania"],
    categories: ["vita-di-gesu", "donne"],
  },
  'donna-perdonata': {
    about: "Una donna giudicata da tutti piange ai piedi di Gesù. Lui non la riduce al suo passato e la manda in pace.",
    teaching: "Tu non sei il tuo errore: si può ricominciare.",
    characters: ["gesu", "simone-il-fariseo"],
    categories: ["vita-di-gesu", "perdono-speranza", "donne"],
  },
  'io-sono-con-voi': {
    about: "Sul monte in Galilea alcuni adorano e altri dubitano. Gesù si avvicina e promette di restare con loro tutti i giorni.",
    teaching: "Si può partire anche con i dubbi: non si parte da soli.",
    characters: ["gesu", "pietro", "tommaso"],
    categories: ["vita-di-gesu", "apostoli", "fede-coraggio"],
  },
  // ------------------------------------------------------------------ Antico Testamento
  noe: {
    about: "Noè costruisce l'arca e vi entra con la famiglia e gli animali. Poi vengono la pioggia, le acque che coprono la terra e una lunga attesa, fino alla colomba che torna con una foglia d'ulivo.",
    teaching: "Anche quando sembra che non succeda niente, Dio non ti ha dimenticato: la speranza si tiene viva con piccoli gesti.",
    characters: ['noe'],
    categories: ['grandi-storie', 'perdono-speranza', 'antico-testamento'],
  },
  abramo: {
    about: 'Abramo lascia la sua terra senza sapere dove andrà. Una notte Dio lo porta fuori dalla tenda e gli mostra le stelle: così numerosa sarà la sua discendenza.',
    teaching: 'Fede non vuol dire non avere dubbi: vuol dire tornare a fidarsi, un passo alla volta.',
    characters: ['abramo', 'sara'],
    categories: ['grandi-storie', 'antico-testamento'],
  },
  agar: {
    about: "Agar, serva egiziana, si ritrova due volte nel deserto: la prima in fuga, la seconda mandata via con il suo bambino. Lì scopre che Dio l'ha vista e l'ha ascoltata.",
    teaching: "Nessuno è invisibile agli occhi di Dio, nemmeno chi è stato messo da parte.",
    characters: ['agar'],
    categories: ['donne', 'antico-testamento'],
  },
  'abramo-isacco': {
    about: "Abramo e Isacco salgono insieme sul monte Moria. È una delle pagine più difficili della Bibbia: alla fine Dio ferma la mano di Abramo e provvede lui.",
    teaching: "Nelle prove più dure Dio vede ciò che a noi manca, anche quando la via d'uscita non si vede.",
    characters: ['abramo', 'isacco'],
    categories: ['fede-coraggio', 'antico-testamento'],
  },
  'giacobbe-betel': {
    about: "In fuga dal fratello, Giacobbe si addormenta all'aperto con una pietra sotto la testa. Sogna una scala che arriva al cielo e sente la promessa di Dio.",
    teaching: "Dio può essere presente proprio nel luogo in cui ti senti più solo, anche se non te ne eri accorto.",
    characters: ['giacobbe'],
    categories: ['grandi-storie', 'antico-testamento'],
  },
  'giacobbe-lotta': {
    about: "Prima di rivedere il fratello che aveva ingannato, Giacobbe passa la notte da solo presso un torrente. Qualcuno lotta con lui fino all'alba.",
    teaching: "Ci sono notti in cui l'unica cosa da fare è non lasciare andare Dio.",
    characters: ['giacobbe', 'esau'],
    categories: ['perdono-speranza', 'antico-testamento'],
  },
  giuseppe: {
    about: "Venduto dai fratelli, schiavo in Egitto, chiuso in prigione e dimenticato: la storia di Giuseppe sembra finita più volte, e invece arriva fino al perdono.",
    teaching: "Il male ricevuto non ha l'ultima parola: Dio sa trarne del bene, e il perdono riapre il futuro.",
    characters: ['giuseppe', 'faraone'],
    categories: ['grandi-storie', 'perdono-speranza', 'antico-testamento'],
  },
  mose: {
    about: "Mosè pascola il gregge quando vede un pruno che brucia senza consumarsi. Dio lo chiama per nome e gli affida un compito che gli sembra troppo grande.",
    teaching: "Alla domanda «chi sono io?» Dio non risponde con un elenco di qualità, ma promettendo di esserci.",
    characters: ['mose'],
    categories: ['grandi-storie', 'antico-testamento'],
  },
  'mar-rosso': {
    about: "Davanti il mare, dietro i carri del faraone: il popolo è in trappola e ha paura. Mosè stende la mano e si apre una strada in mezzo alle acque.",
    teaching: "A volte Dio non toglie la difficoltà: apre un passaggio per attraversarla.",
    characters: ['mose', 'israeliti'],
    categories: ['grandi-storie', 'antico-testamento'],
  },
  manna: {
    about: "Nel deserto il popolo ha fame e rimpiange l'Egitto. Al mattino la terra è coperta di qualcosa di nuovo: il pane per quel giorno, e solo per quello.",
    teaching: "La fiducia si impara un giorno alla volta, ricevendo quello che serve per oggi.",
    characters: ['mose', 'israeliti'],
    categories: ['antico-testamento'],
  },
  'braccia-alzate': {
    about: "Mentre Giosuè combatte nella valle, Mosè tiene alzate le mani sul colle, finché non ce la fa più. Aaronne e Hur gliele sostengono fino al tramonto.",
    teaching: "Chiedere aiuto quando si è stanchi non è una sconfitta: anche Mosè ne ebbe bisogno.",
    characters: ['mose', 'aaronne', 'giosue'],
    categories: ['fede-coraggio', 'antico-testamento'],
  },
  giosue: {
    about: "Mosè è morto e tocca a Giosuè guidare il popolo oltre il Giordano. Riceve una promessa, e le acque si fermano quando i sacerdoti vi mettono i piedi.",
    teaching: "Il coraggio non è assenza di paura: è fare il passo sapendo di non essere soli.",
    characters: ['giosue', 'israeliti'],
    categories: ['fede-coraggio', 'antico-testamento'],
  },
  gerico: {
    about: "Per sei giorni il popolo gira intorno a Gerico e non succede nulla. Il settimo giorno, al suono delle trombe e al grido del popolo, le mura crollano.",
    teaching: "Anche i passi che sembrano non servire a niente contano, se fatti con fedeltà.",
    characters: ['giosue', 'israeliti'],
    categories: ['grandi-storie', 'fede-coraggio', 'antico-testamento'],
  },
  gedeone: {
    about: "Gedeone batte il grano di nascosto, per paura dei nemici, e si sente il più piccolo di tutti. Dio lo chiama «uomo forte e valoroso» e lo manda con soli trecento uomini.",
    teaching: "Dio vede in te quello che tu non riesci ancora a vedere.",
    characters: ['gedeone', 'angelo-del-signore'],
    categories: ['fede-coraggio', 'antico-testamento'],
  },
  rut: {
    about: "Rimasta vedova, Rut potrebbe tornare a casa sua. Sceglie invece di restare accanto a Naomi, e in una terra straniera trova lavoro, accoglienza e una famiglia.",
    teaching: "Una fedeltà semplice, giorno dopo giorno, può cambiare la storia di molti.",
    characters: ['rut', 'naomi', 'boaz'],
    categories: ['donne', 'antico-testamento'],
  },
  anna: {
    about: "Anna desidera un figlio, viene umiliata e non riesce nemmeno a mangiare. Nel santuario prega in silenzio, muovendo solo le labbra, e viene fraintesa. Ma Dio la ascolta.",
    teaching: "Davanti a Dio si può versare tutto quello che si ha nel cuore, anche senza trovare le parole.",
    characters: ['anna', 'eli', 'samuele'],
    categories: ['donne', 'antico-testamento'],
  },
  samuele: {
    about: "Una voce chiama Samuele nella notte. Per tre volte il ragazzo corre dal vecchio Eli, che infine capisce chi lo sta chiamando e gli insegna a rispondere.",
    teaching: "Dio è paziente, chiama di nuovo, e spesso ci mette accanto qualcuno che ci aiuta a capire.",
    characters: ['samuele', 'eli'],
    categories: ['profeti', 'antico-testamento'],
  },
  'davide-e-golia': {
    about: "Tutto l'esercito ha paura di Golia. Si fa avanti un ragazzo che pascola le pecore: rifiuta l'armatura del re, sceglie cinque pietre lisce e va incontro al gigante.",
    teaching: "Non devi diventare qualcun altro per affrontare i tuoi giganti: vai con quello che sei, e non da solo.",
    characters: ['davide', 'golia', 'saul'],
    categories: ['grandi-storie', 'fede-coraggio', 'antico-testamento'],
  },
  tsiklag: {
    about: "Davide e i suoi tornano a casa e trovano la città bruciata e le famiglie portate via. Piangono fino a non avere più forza, poi Davide si fortifica nel suo Dio.",
    teaching: "Chi si è dovuto fermare non vale meno di chi è riuscito ad andare avanti.",
    characters: ['davide'],
    categories: ['fede-coraggio', 'antico-testamento'],
  },
  mefibosheth: {
    about: "Mefibosheth, nipote di Saul e zoppo dei due piedi, teme il nuovo re. Davide invece lo cerca, per amore di Gionata, e lo vuole ogni giorno alla sua tavola.",
    teaching: "C'è un posto preparato anche per chi pensa di non meritarlo.",
    characters: ['mefiboset', 'davide'],
    categories: ['perdono-speranza', 'antico-testamento'],
  },
  elia: {
    about: "Dopo una grande vittoria Elia crolla: fugge nel deserto, si siede sotto una ginestra e dice basta. Dio non lo rimprovera: gli fa trovare pane, acqua e riposo.",
    teaching: "Quando non ce la fai più, a volte il primo aiuto di Dio è semplice: mangia, dormi, riparti.",
    characters: ['elia', 'angelo-del-signore'],
    categories: ['profeti', 'antico-testamento'],
  },
  'vedova-sarepta': {
    about: "In tempo di siccità una vedova sta per preparare l'ultimo pane per sé e per il figlio. Elia le chiede di fidarsi, e la farina e l'olio non finiscono.",
    teaching: "Dio non sempre dà un magazzino pieno: spesso dà quello che basta, giorno dopo giorno.",
    characters: ['vedova-di-sarepta', 'elia'],
    categories: ['donne', 'profeti', 'antico-testamento'],
  },
  eliseo: {
    about: "La città è circondata e il servo di Eliseo è spaventato. Il profeta prega che gli si aprano gli occhi, e il monte appare pieno di cavalli e carri di fuoco.",
    teaching: "Dio vede più di te, e non sei mai solo come sembra.",
    characters: ['eliseo'],
    categories: ['profeti', 'antico-testamento'],
  },
  giosafat: {
    about: "Tre eserciti marciano contro il regno e Giosafat ha paura. Raduna il popolo, prega con sincerità e manda avanti i cantori prima dei soldati.",
    teaching: "Quando non sai che cosa fare, puoi sempre scegliere dove guardare.",
    characters: ['giosafat'],
    categories: ['fede-coraggio', 'antico-testamento'],
  },
  neemia: {
    about: "Neemia piange per le mura distrutte di Gerusalemme, poi prega e parte. Ognuno ricostruisce un pezzo, tra stanchezza e minacce, e in cinquantadue giorni il muro è finito.",
    teaching: "Le grandi opere si fanno un pezzo di muro alla volta, e non da soli.",
    characters: ['neemia', 'artaserse'],
    categories: ['fede-coraggio', 'antico-testamento'],
  },
  ester: {
    about: "Il popolo di Ester è condannato a morte e solo lei può parlare al re, rischiando la vita. Chiede a tutti di digiunare con lei, poi attraversa la soglia della sala del trono.",
    teaching: "Coraggio è fare ciò che è giusto anche quando si trema, e lasciarsi sostenere dagli altri.",
    characters: ['ester', 'mardocheo', 'assuero', 'haman'],
    categories: ['donne', 'fede-coraggio', 'antico-testamento'],
  },
  giobbe: {
    about: "Giobbe perde tutto e non capisce perché. Gli amici lo accusano, lui grida a Dio le sue domande. Alla fine Dio gli risponde, e non dà ragione agli accusatori.",
    teaching: "Il dolore non è la prova di una colpa, e con Dio si può parlare anche quando si è arrabbiati.",
    characters: ['giobbe', 'amici-di-giobbe'],
    categories: ['perdono-speranza', 'antico-testamento'],
  },
  'ossa-secche': {
    about: "Il profeta Ezechiele vede una valle piena di ossa. Dio gli chiede se possano rivivere, poi manda il suo soffio e un popolo senza speranza si rialza.",
    teaching: "Quando ti senti spento, non devi trovare da solo la forza: puoi chiedere a Dio di soffiare di nuovo vita.",
    characters: ['ezechiele'],
    categories: ['profeti', 'perdono-speranza', 'antico-testamento'],
  },
  daniele: {
    about: "Una legge vieta di pregare chiunque non sia il re. Daniele continua come sempre, con le finestre aperte, e finisce nella fossa dei leoni.",
    teaching: "La fiducia che ti sostiene nella prova si costruisce nei giorni normali.",
    characters: ['daniele', 'dario'],
    categories: ['grandi-storie', 'profeti', 'fede-coraggio', 'antico-testamento'],
  },
  fornace: {
    about: "Tre giovani rifiutano di inchinarsi alla statua del re e vengono gettati nel fuoco. Il re guarda dentro la fornace e ne vede quattro, che camminano liberi.",
    teaching: "Ci si può fidare di Dio anche senza sapere come andrà a finire.",
    characters: ['sadrac-mesac-abdenego', 'il-quarto-uomo', 'nabucodonosor'],
    categories: ['fede-coraggio', 'antico-testamento'],
  },
  giona: {
    about: "Dio manda Giona a Ninive, e lui scappa dalla parte opposta. Una tempesta, il ventre di un grande pesce, una preghiera nel buio: poi la parola di Dio gli arriva una seconda volta.",
    teaching: "Il punto più basso può diventare il luogo da cui ricominci.",
    characters: ['giona'],
    categories: ['grandi-storie', 'profeti', 'perdono-speranza', 'antico-testamento'],
  },
  // ------------------------------------------------------------------ Nuovo Testamento
  natale: {
    about: "Maria e Giuseppe arrivano a Betlemme e non c'è posto per loro. Il bambino nasce e viene deposto in una mangiatoia, e i primi a saperlo sono dei pastori che vegliano nella notte.",
    teaching: "Dio è venuto vicino in modo semplice, e la buona notizia è arrivata prima a chi stava ai margini.",
    characters: ['maria-madre-di-gesu', 'giuseppe-sposo-di-maria', 'gesu', 'pastori'],
    categories: ['vita-di-gesu', 'grandi-storie'],
  },
  'pesca-miracolosa': {
    about: "Pietro e i suoi compagni hanno pescato tutta la notte senza prendere niente. Gesù chiede di provare ancora, e le reti si riempiono fino a rompersi.",
    teaching: "Sulla sua parola si può ricominciare anche dopo una notte andata a vuoto.",
    characters: ['gesu', 'pietro', 'andrea', 'giacomo', 'giovanni'],
    categories: ['vita-di-gesu', 'miracoli', 'apostoli'],
  },
  samaritana: {
    about: "A mezzogiorno, al pozzo di Giacobbe, Gesù chiede da bere a una donna samaritana. Lei era venuta sola, nell'ora più calda: da quella richiesta nasce un dialogo che le cambia la vita.",
    teaching: "Gesù conosce la tua storia e non ti tiene a distanza: per lui non sei un'etichetta.",
    characters: ['gesu', 'samaritana', 'discepoli'],
    categories: ['vita-di-gesu', 'donne'],
  },
  lebbroso: {
    about: "Un uomo malato di lebbra, che nessuno può avvicinare, si inginocchia davanti a Gesù. Gesù ne ha pietà, stende la mano e lo tocca.",
    teaching: "Gesù non ha paura di avvicinarsi proprio a ciò che di te vorresti nascondere.",
    characters: ['gesu', 'lebbroso'],
    categories: ['miracoli'],
  },
  paralitico: {
    about: "Quattro uomini portano a Gesù un amico che non può camminare. La casa è piena: allora salgono sul tetto, lo aprono e lo calano davanti a lui.",
    teaching: "A volte siamo portati dalla fede degli altri, a volte tocca a noi portare qualcuno.",
    characters: ['gesu', 'paralitico'],
    categories: ['miracoli', 'fede-coraggio'],
  },
  betesda: {
    about: "Da trentotto anni un uomo aspetta accanto a una piscina, e non ha nessuno che lo aiuti. Gesù si ferma davanti a lui e gli chiede se vuole guarire.",
    teaching: "Porta a Gesù la fatica di chi è fermo da tanto, poi fai il primo passo che puoi.",
    characters: ['gesu', 'paralitico-di-betesda'],
    categories: ['miracoli'],
  },
  centurione: {
    about: "Un ufficiale romano ha un servo malato e chiede aiuto a Gesù. Non si sente degno di riceverlo in casa: gli basta una parola.",
    teaching: "Sentirsi piccoli davanti a Dio non è un ostacolo alla fede: può esserne l'inizio.",
    characters: ['gesu', 'centurione-di-cafarnao'],
    categories: ['miracoli'],
  },
  'vedova-nain': {
    about: "Alle porte di Nain Gesù incontra il funerale di un ragazzo, figlio unico di una madre vedova. Nessuno gli chiede nulla: è lui che si commuove e si avvicina.",
    teaching: "Dio vede le lacrime anche quando non abbiamo più la forza di chiedere.",
    characters: ['gesu', 'vedova-di-nain'],
    categories: ['miracoli', 'donne'],
  },
  'tempesta-sedata': {
    about: "Di notte, sul lago, una tempesta riempie la barca d'acqua. Gesù dorme. I discepoli, spaventati, lo svegliano, e il vento tace.",
    teaching: "Nella tempesta non sei solo: anche quando sembra che dorma, lui è nella tua barca.",
    characters: ['gesu', 'pietro', 'discepoli'],
    categories: ['vita-di-gesu', 'miracoli'],
  },
  iairo: {
    about: "Iairo chiede a Gesù di correre dalla sua bambina che sta morendo. Lungo la strada una donna malata da dodici anni gli tocca il mantello, e Gesù si ferma anche per lei.",
    teaching: "Il tuo dolore non è troppo piccolo né troppo grande per lui, e il suo tempo non è indifferenza.",
    characters: ['gesu', 'giairo', 'donna-con-emorragia', 'figlia-di-giairo'],
    categories: ['miracoli', 'donne'],
  },
  'cinque-pani': {
    about: "Una folla ha fame e non c'è da mangiare. Un ragazzo ha cinque pani e due pesci: pochissimo. Gesù li prende, rende grazie, e ce n'è per tutti.",
    teaching: "Il poco che hai, messo nelle sue mani, può fare del bene a molti.",
    characters: ['gesu', 'andrea', 'filippo'],
    categories: ['vita-di-gesu', 'miracoli'],
  },
  'pietro-acque': {
    about: "Nella notte Gesù viene verso la barca camminando sul lago. Pietro scende e gli va incontro, poi guarda il vento, ha paura e comincia ad affondare.",
    teaching: "Quando affondi non servono parole perfette: basta un grido, e la sua mano arriva subito.",
    characters: ['gesu', 'pietro', 'discepoli'],
    categories: ['miracoli', 'apostoli', 'vita-di-gesu'],
  },
  cananea: {
    about: "Una madre straniera grida per la figlia che soffre. Sembra che nessuno voglia ascoltarla, ma lei non se ne va, e Gesù ammira la sua fede.",
    teaching: "Insistere nella preghiera non è mancanza di rispetto: è fiducia che non si arrende.",
    characters: ['gesu', 'cananea'],
    categories: ['miracoli', 'donne', 'fede-coraggio'],
  },
  'figliol-prodigo': {
    about: "Un figlio chiede la sua parte, parte lontano e spreca tutto. Quando torna, con un discorso di scuse già pronto, suo padre lo vede da lontano e gli corre incontro.",
    teaching: "Non devi sistemarti prima di tornare: il Padre ti aspetta e ti corre incontro.",
    characters: ['padre-misericordioso', 'figlio-minore', 'figlio-maggiore'],
    categories: ['parabole', 'perdono-speranza'],
  },
  zaccheo: {
    about: "Zaccheo è ricco, basso di statura e malvisto da tutti. Per vedere Gesù sale su un albero, e Gesù si ferma proprio lì sotto e lo chiama per nome.",
    teaching: "Gesù ti cerca prima ancora che tu sia pronto, e il suo sguardo fa nascere il cambiamento.",
    characters: ['gesu', 'zaccheo'],
    categories: ['vita-di-gesu', 'perdono-speranza'],
  },
  bartimeo: {
    about: "Bartimeo, cieco, chiede l'elemosina lungo la strada. Quando sente che passa Gesù si mette a gridare, e più gli dicono di tacere più grida forte.",
    teaching: "Non lasciare che gli altri spengano la tua voce: Gesù si ferma ad ascoltarla.",
    characters: ['gesu', 'bartimeo'],
    categories: ['miracoli'],
  },
  lazzaro: {
    about: "Lazzaro è morto da quattro giorni quando Gesù arriva. Marta gli va incontro, Maria piange, e anche Gesù piange. Poi fa togliere la pietra.",
    teaching: "Dio non resta freddo davanti al tuo dolore, anche quando sembra arrivare tardi.",
    characters: ['gesu', 'lazzaro', 'marta', 'maria-di-betania'],
    categories: ['vita-di-gesu', 'miracoli', 'perdono-speranza'],
  },
  getsemani: {
    about: "La notte prima della croce Gesù prega tra gli ulivi, triste e angosciato. Chiede agli amici di vegliare con lui, ma loro si addormentano.",
    teaching: "Anche Gesù ha conosciuto l'angoscia: puoi portargli la tua senza vergogna.",
    characters: ['gesu', 'pietro', 'giacomo', 'giovanni'],
    categories: ['vita-di-gesu'],
  },
  'pietro-rinnegamento': {
    about: "Pietro aveva promesso di non abbandonare mai Gesù. Quella notte, accanto a un fuoco, dice tre volte di non conoscerlo. Poi piange, e la sua storia non finisce lì.",
    teaching: "Un fallimento non è la fine: Gesù torna a cercarti e ti ridà fiducia.",
    characters: ['pietro', 'gesu'],
    categories: ['apostoli', 'perdono-speranza', 'vita-di-gesu'],
  },
  risurrezione: {
    about: "All'alba due donne vanno al sepolcro. La terra trema, la pietra è rotolata via e un angelo dà loro una notizia che cambia tutto.",
    teaching: "Quello che sembrava la fine può diventare un inizio.",
    characters: ['maria-maddalena', 'gesu', 'angelo-del-signore'],
    categories: ['vita-di-gesu', 'grandi-storie', 'perdono-speranza'],
  },
  'maria-maddalena': {
    about: "Maria resta a piangere davanti al sepolcro vuoto. C'è un uomo che lei crede l'ortolano, finché lui non la chiama per nome.",
    teaching: "Gesù ti conosce per nome, e a volte è già accanto a te mentre lo cerchi.",
    characters: ['maria-maddalena', 'gesu'],
    categories: ['donne', 'vita-di-gesu'],
  },
  emmaus: {
    about: "Due discepoli tornano a casa delusi. Uno sconosciuto cammina con loro e spiega le Scritture. Quando spezza il pane, a tavola, lo riconoscono.",
    teaching: "Gesù può camminare accanto a te anche quando non lo riconosci.",
    characters: ['gesu', 'cleopa'],
    categories: ['vita-di-gesu', 'perdono-speranza'],
  },
  tommaso: {
    about: "Gli altri hanno visto Gesù risorto, Tommaso no, e non riesce a crederci. Otto giorni dopo Gesù torna, e parla proprio a lui.",
    teaching: "I dubbi non ti escludono dall'amore di Dio: puoi portarglieli con sincerità.",
    characters: ['tommaso', 'gesu', 'discepoli'],
    categories: ['apostoli', 'vita-di-gesu'],
  },
  'pietro-carcere': {
    about: "Pietro dorme in carcere tra due soldati, legato con le catene, la notte prima del processo. La chiesa prega per lui, e un angelo lo sveglia.",
    teaching: "Quando non puoi cambiare le cose, puoi pregare: Dio apre porte che sembrano sbarrate.",
    characters: ['pietro', 'angelo-del-signore'],
    categories: ['apostoli', 'fede-coraggio'],
  },
  'paolo-e-sila': {
    about: "Battuti e incatenati in fondo a una prigione, Paolo e Sila a mezzanotte pregano e cantano. Un terremoto apre le porte, e Paolo salva la vita al carceriere.",
    teaching: "La fede non finge che il dolore non ci sia: si affida a Dio anche dentro il dolore.",
    characters: ['paolo', 'sila', 'carceriere'],
    categories: ['apostoli', 'fede-coraggio'],
  },
  naufragio: {
    about: "Per giorni non si vedono né sole né stelle e la nave è in balia del vento. Paolo, prigioniero a bordo, incoraggia tutti, e tutti arrivano salvi a terra.",
    teaching: "Quando ogni speranza sembra perduta, aggràppati a ciò che hai e lasciati aiutare.",
    characters: ['paolo', 'giulio-il-centurione'],
    categories: ['apostoli', 'fede-coraggio'],
  },
};
