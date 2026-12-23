import type { Moment } from '@/types/content';

/** Momenti – parte 1. Riflessioni, incoraggiamenti e preghiere sono testi originali dell'app. */
export const MOMENTS_1: Moment[] = [
  {
    id: 'triste',
    title: 'Quando sono triste',
    short: 'Tristezza',
    icon: 'cloud-rain',
    scene: 'night',
    intro:
      'La tristezza fa parte della vita, e la Bibbia non la nasconde: salmisti, profeti e Gesù stesso hanno pianto. Qui trovi parole per sentirti accompagnato, non giudicato.',
    verses: ['PSA 34:18', 'PSA 147:3', 'MAT 5:4', 'JHN 11:35', 'PSA 42:11', 'PSA 30:5', '2CO 1:3-4', 'REV 21:4'],
    stories: ['lazzaro', 'elia', 'rut'],
    psalms: [42, 13, 6],
    prayers: ['delusione', 'pace', 's-vorrei-piangere', 'm-tristezza'],
    reflection: [
      'Quando siamo tristi spesso pensiamo di dover "reagire" in fretta, come se la tristezza fosse un errore da correggere. La Bibbia è più umana: dedica interi Salmi al lamento e un libro intero, le Lamentazioni, al pianto di un popolo. Davanti a Dio si può essere tristi.',
      'Davanti alla tomba di Lazzaro Gesù piange, pur sapendo che stava per riportarlo in vita. Le sue lacrime ci dicono che Dio non guarda il nostro dolore da lontano, ma lo condivide. La tristezza vissuta con Lui non diventa disperazione.',
      'Il salmista parla alla propria anima: "Perché t\'abbatti?". Non finge che vada tutto bene, ma si ricorda di sperare. Anche tu puoi fare così: riconoscere la tua tristezza e, piano piano, aprirle una finestra verso la speranza.',
    ],
    encouragement:
      'Non devi essere forte a tutti i costi. Dio è vicino a chi ha il cuore spezzato: le tue lacrime non sono invisibili, e questa notte non durerà per sempre.',
    prayer: [
      'Signore, oggi sono triste e non ho molte parole. Ti porto il mio cuore così com\'è, con il peso che sento dentro.',
      'Tu che hai pianto per il tuo amico Lazzaro, conosci le mie lacrime. Resta accanto a me, fascia le mie ferite e dammi la forza di affrontare questa giornata, un momento alla volta.',
      'Metti sulla mia strada persone capaci di ascoltarmi, e aiutami a non chiudermi. Riaccendi in me la speranza che il mattino verrà. Amen.',
    ],
    keywords: ['trist', 'piang', 'lacrim', 'malincon', 'depress', 'giu di morale', 'abbattut', 'lutto', 'e morto', 'e morta', 'mi manca', 'nostalgi', 'cuore spezzato', 'cuore rotto', 'infelic', 'vuoto dentro', 'soffro', 'dolore', 'piango'],
  },
  {
    id: 'solo',
    title: 'Quando mi sento solo',
    short: 'Solitudine',
    icon: 'user',
    scene: 'river',
    intro:
      'Ci si può sentire soli anche in mezzo alla gente. La Parola di Dio ricorda che nessuno è dimenticato: Dio è presente e desidera che nessuno resti isolato.',
    verses: ['HEB 13:5', 'MAT 28:20', 'PSA 27:10', 'ISA 49:15-16', 'JHN 14:18', 'PSA 139:7-10', 'ROM 8:38-39', 'PSA 68:6'],
    stories: ['elia', 'samaritana', 'rut'],
    psalms: [23, 27, 42],
    prayers: ['solitudine', 'persone-care', 'm-silenzio-di-casa', 's-nessuno-ha-capito', 'a-la-paura-mi-isola'],
    reflection: [
      'La solitudine è una delle esperienze più dolorose. Il profeta Elia, dopo una grande vittoria, si sentì così solo da dire: "son rimasto io solo" (1 Re 19:10). Dio non lo rimproverò: lo nutrì, lo fece riposare e poi gli rivelò che non era affatto l\'unico fedele rimasto.',
      'La Bibbia ci ricorda due verità insieme. La prima: Dio è con noi "tutti i giorni", anche quando non lo sentiamo. La seconda: Dio "dona al solitario una famiglia", cioè ci chiama a costruire legami, a lasciarci aiutare e ad aiutare.',
      'Forse oggi il primo passo è piccolo: un messaggio a qualcuno, una telefonata, la partecipazione a un gruppo o a una comunità. Anche questo può essere il modo in cui Dio risponde alla tua solitudine.',
    ],
    encouragement:
      'Sei scolpito sulle palme delle mani di Dio. Anche se oggi ti senti invisibile, per Lui non lo sei mai stato. Fai un piccolo passo verso qualcuno: la compagnia di Dio passa anche attraverso gli altri.',
    prayer: [
      'Signore Gesù, oggi mi sento solo. A volte mi sembra che nessuno si accorga davvero di me.',
      'Tu hai promesso di essere con me tutti i giorni: aiutami a credere alla tua presenza anche quando non la sento. Riempi il silenzio della mia casa e del mio cuore.',
      'Donami il coraggio di cercare gli altri e la delicatezza di accorgermi di chi è solo come me. Fa\' che la mia solitudine diventi un ponte e non un muro. Amen.',
    ],
    keywords: ['solo', 'sola', 'solitudin', 'isolat', 'nessuno mi', 'abbandonat', 'nessun amico', 'senza amici', 'non ho amici', 'emarginat', 'esclus', 'invisibil', 'dimenticat', 'lontano da tutti', 'trascurat'],
  },
  {
    id: 'paura',
    title: 'Quando ho paura',
    short: 'Paura',
    icon: 'shield',
    scene: 'storm',
    intro:
      'La frase "non temere" ricorre molte volte nella Bibbia. Non è un rimprovero, ma una promessa: Dio è con te anche dentro ciò che ti spaventa.',
    verses: ['ISA 41:10', 'PSA 27:1', 'PSA 56:3', 'ISA 43:1-2', 'PSA 23:4', '2TI 1:7', 'JHN 14:27', 'ISA 41:13'],
    stories: ['tempesta-sedata', 'daniele', 'davide-e-golia'],
    psalms: [27, 91, 46, 56],
    prayers: ['paura', 'protezione', 'm-giorno-temuto', 'paura-del-futuro', 'a-solo-il-tuo-nome'],
    reflection: [
      'La paura è un\'emozione che ci protegge dai pericoli, ma a volte cresce fino a paralizzarci. La Bibbia non chiede di non provare mai paura: Davide scrive "Nel giorno in cui temerò, io confiderò in te". La fede non cancella la paura, le dà una direzione.',
      'Quando i discepoli erano sulla barca nella tempesta, Gesù era con loro. La tempesta era vera, il pericolo anche; ma la presenza di Gesù cambiava tutto. Lui ha calmato il vento, e poi ha chiesto: "Perché siete così paurosi?".',
      'Prova a dare un nome alla tua paura. Spesso, quando la diciamo a Dio e a una persona di fiducia, perde un po\' del suo potere. Poi fai il passo che puoi fare oggi, non tutti quelli del futuro.',
    ],
    encouragement:
      'Non sei solo davanti a ciò che ti spaventa. Il Dio che dice "non temere" è lo stesso che aggiunge "io sono con te": ti fortifica, ti soccorre e ti sostiene.',
    prayer: [
      'Signore, ho paura. Tu conosci ciò che mi agita dentro, anche quello che non riesco a dire.',
      'Tu sei la mia luce e la mia salvezza: illumina il buio che vedo davanti a me. Prendimi per mano come un padre fa con il suo bambino, e ripetimi che non sono solo.',
      'Non ti chiedo di non sentire più nulla, ma di non lasciarmi guidare dalla paura. Dammi il coraggio di fare il prossimo passo, confidando in te. Amen.',
    ],
    keywords: ['paura', 'spavent', 'terror', 'timore', 'temo', 'incubo', 'minacc', 'pericol', 'panico', 'ho paura'],
  },
  {
    id: 'ansia',
    title: 'Quando sono ansioso',
    short: 'Ansia',
    icon: 'wind',
    scene: 'sea',
    intro:
      'Pensieri che corrono, il cuore che accelera, la mente che anticipa il peggio. Gesù conosceva le nostre preoccupazioni e ci invita a deporle davanti al Padre.',
    verses: ['PHP 4:6-7', '1PE 5:7', 'MAT 6:34', 'MAT 6:26', 'PSA 55:22', 'PSA 94:19', 'ISA 26:3', 'MAT 11:28-30'],
    stories: ['tempesta-sedata', 'moltiplicazione', 'elia'],
    psalms: [46, 62, 23],
    prayers: ['ansia', 'pace', 'prima-di-dormire', 'a-respiro-con-te', 'a-cuore-che-corre', 'a-cinque-cose', 'a-pensare-al-peggio', 'a-chiedere-aiuto'],
    reflection: [
      'L\'ansia ci porta continuamente nel futuro: "e se succede questo?", "e se va male?". Gesù ci riporta al presente: "Basta a ciascun giorno il suo affanno". Non è superficialità, ma saggezza: possiamo vivere solo l\'oggi.',
      'Paolo, che scriveva dalla prigione, propone un percorso concreto: trasformare ogni preoccupazione in preghiera, accompagnandola con un ringraziamento. Il risultato promesso non è che tutto si risolverà subito, ma una pace che custodisce il cuore e i pensieri.',
      'Se l\'ansia è molto forte, persistente o ti impedisce di vivere serenamente, parlane anche con il tuo medico o con uno psicologo. Chiedere aiuto è un gesto di saggezza e di cura che non si oppone alla fede.',
    ],
    encouragement:
      'Dio ha cura di te: puoi consegnargli ciò che ti pesa. Respira, guarda il presente, fai una cosa alla volta. Il futuro è già nelle sue mani.',
    prayer: [
      'Padre, i miei pensieri corrono e non riesco a fermarli. Ti consegno le preoccupazioni che mi tolgono il respiro: le nomino davanti a te, una per una.',
      'Tu che nutri gli uccelli del cielo e vesti i gigli dei campi, ricordami che valgo molto ai tuoi occhi. Insegnami a vivere questo giorno, senza portare il peso di quelli che verranno.',
      'Donami la tua pace, quella che supera ogni comprensione, e custodisci il mio cuore e la mia mente in Cristo Gesù. Amen.',
    ],
    keywords: ['ansia', 'ansios', 'agitat', 'nervos', 'preoccup', 'stress', 'tension', 'non riesco a dormire', 'insonni', 'pensieri', 'angoscia', 'attacchi di panico', 'tachicardi', 'agitazione', 'in ansia', 'teso', 'tesa'],
  },
  {
    id: 'fiducia-in-me',
    title: 'Quando perdo la fiducia in me stesso',
    short: 'Fiducia in me',
    icon: 'sprout',
    scene: 'garden',
    intro:
      'Ci sono giorni in cui ci sentiamo incapaci e inutili. Dio guarda la tua vita con occhi diversi: sei sua opera, e non ha finito di lavorare in te.',
    verses: ['PSA 139:14', 'EPH 2:10', 'JER 1:5', 'PHP 1:6', 'PHP 4:13', '2CO 12:9', 'ISA 40:29-31'],
    stories: ['mose', 'gedeone', 'pietro-rinnegamento'],
    psalms: [138, 18],
    prayers: ['forza-e-coraggio', 'strada', 'm-allo-specchio', 'm-ritrovare-fiducia', 'a-tutti-piu-sicuri'],
    reflection: [
      'Quando Dio chiamò Mosè, lui rispose: "Chi son io?". Quando chiamò Gedeone, lui disse di essere il più piccolo della sua famiglia. Quando chiamò Geremia, lui obiettò di essere solo un ragazzo. La Bibbia è piena di persone che non si sentivano all\'altezza.',
      'Dio non rispose a nessuno di loro con un elenco delle loro qualità. Rispose: "Io sarò con te". La fiducia cristiana non è semplicemente "credere in se stessi", ma credere che Dio crede in noi e ci accompagna.',
      'Questo non significa ignorare i propri limiti. Paolo ha imparato che la grazia di Dio si mostra proprio nella debolezza. Puoi riconoscere i tuoi limiti senza esserne schiacciato, e scoprire i doni che Dio ti ha affidato.',
    ],
    encouragement:
      'Sei stato fatto in modo meraviglioso, e Dio porterà a compimento l\'opera che ha iniziato in te. Non guardare solo dove sei caduto: guarda anche quanta strada hai già fatto.',
    prayer: [
      'Signore, oggi non mi sento capace. Mi guardo e vedo soprattutto i miei limiti, gli sbagli, le cose che non so fare.',
      'Aiutami a vedermi come mi vedi tu: come una tua opera, amata e voluta. Ricordami i doni che mi hai dato e insegnami a usarli con umiltà e coraggio.',
      'Quando non basto, basti tu. La tua grazia mi è sufficiente. Prendi ciò che sono e fanne qualcosa di buono per te e per gli altri. Amen.',
    ],
    keywords: ['fiducia in me', 'incapac', 'non valgo', 'inutil', 'autostima', 'non sono capace', 'non ce la faccio', 'non sono bravo', 'non sono brava', 'insicur', 'mi sento un fallito', 'mi sento una fallita', 'credere in me', 'stupid'],
  },
  {
    id: 'non-abbastanza',
    title: 'Quando penso di non essere abbastanza',
    short: 'Non abbastanza',
    icon: 'heart',
    scene: 'dawn',
    intro:
      'Confronti, aspettative, giudizi: a volte sentiamo di non essere mai abbastanza. Agli occhi di Dio il tuo valore non dipende da ciò che fai, ma da quanto sei amato.',
    verses: ['1SA 16:7', 'ISA 43:4', 'ISA 41:10', '1JN 3:1', 'ROM 5:8', 'ZEP 3:17', '1CO 1:27', '2CO 12:9', 'EPH 2:10'],
    stories: ['davide-e-golia', 'gedeone', 'giosue', 'zaccheo'],
    psalms: [103, 138],
    prayers: ['forza-e-coraggio', 'ringraziamento', 'm-la-mia-debolezza', 's-non-contare', 's-mi-sento-indietro'],
    reflection: [
      'Quando Samuele andò a ungere il nuovo re, il padre Isai non chiamò nemmeno il figlio più piccolo, Davide: era nei campi a pascolare le pecore. Nessuno pensava che fosse "abbastanza". Eppure Dio disse: "l\'uomo riguarda all\'apparenza, ma l\'Eterno riguarda al cuore".',
      'Viviamo in un mondo che misura tutto: voti, risultati, aspetto fisico, seguaci, successi. È facile sentirsi sempre un passo indietro. Il Vangelo rovescia la logica: Cristo è morto per noi "mentre eravamo ancora peccatori". L\'amore di Dio non si guadagna, si riceve.',
      'Sapersi amati non ci rende pigri, ma liberi. Possiamo impegnarci, migliorare, crescere, non per dimostrare di valere, ma perché siamo già preziosi agli occhi di Dio.',
    ],
    encouragement:
      'Non devi meritare l\'amore di Dio: ce l\'hai già. Sei prezioso ai suoi occhi, e Lui si rallegra di te. Il tuo valore non è in discussione.',
    prayer: [
      'Padre, mi sento sempre in difetto: non abbastanza bravo, non abbastanza bello, non abbastanza forte, non abbastanza buono.',
      'Grazie perché mi ami prima ancora che io faccia qualcosa. Insegnami a guardare me stesso con i tuoi occhi, che guardano il cuore e non l\'apparenza.',
      'Liberami dal bisogno di confrontarmi continuamente con gli altri. Aiutami a crescere con serenità, sapendo di essere tuo figlio. Amen.',
    ],
    keywords: ['non abbastanza', 'non sono abbastanza', 'non valgo', 'confront', 'inferior', 'brutto', 'brutta', 'nessuno mi vuole', 'non mi sento all altezza', 'non sono all altezza', 'invidi', 'gli altri sono meglio', 'perfett', 'aspettative'],
  },
  {
    id: 'paura-di-fallire',
    title: 'Quando ho paura di fallire',
    short: 'Paura di fallire',
    icon: 'flag',
    scene: 'mountain',
    intro:
      'Una partita, un esame, un colloquio, un progetto importante: la paura di non essere all\'altezza può bloccarti. La Bibbia non promette vittorie garantite, ma la presenza di Dio in ogni esito.',
    verses: ['ISA 41:10', 'JOS 1:9', 'PSA 37:23-24', 'PRO 24:16', 'PRO 16:3', 'COL 3:23', '2CO 4:8-9', 'PHP 4:13'],
    stories: ['giosue', 'pietro-rinnegamento', 'mose'],
    psalms: [121, 27, 37],
    prayers: ['partita', 'esame', 'sfida', 'a-paura-di-fallire', 'a-deludere-chi-amo', 'p-non-all-altezza', 'p-sbagliare-davanti-a-tutti'],
    reflection: [
      'Quando Mosè morì, Giosuè dovette guidare un intero popolo nella terra promessa. Un compito enorme, con avversari forti e un predecessore leggendario. Dio gli ripeté più volte: "Sii forte e fatti animo". Non perché Giosuè fosse infallibile, ma perché "l\'Eterno, il tuo Dio, sarà teco dovunque andrai".',
      'Isaia 41:10 dice: "Non temere, perché io son teco". Non significa che non avrai paura, né che vincerai sempre. Significa che puoi affrontare le difficoltà confidando nella presenza di Dio: il risultato non definisce il tuo valore, e anche una sconfitta non ti separa dal suo amore.',
      'Prima di una prova, prepara ciò che dipende da te con impegno, come se lo facessi per il Signore. Poi lascia andare ciò che non dipende da te. "Il giusto cade sette volte e si rialza": ciò che conta non è non cadere mai, ma rialzarsi.',
    ],
    encouragement:
      'Hai fatto la tua parte: ora affida il resto a Dio. Qualunque sia il risultato, non giocherai da solo e non sarai mai "un fallimento" ai suoi occhi. Respira, sorridi e vai.',
    prayer: [
      'Signore, ho paura di non essere all\'altezza. Ho paura di sbagliare, di deludere gli altri e me stesso.',
      'Come hai detto a Giosuè, ripeti anche a me: "Sii forte e fatti animo, perché io sono con te". Aiutami a dare il meglio con serenità, a usare i talenti che mi hai donato e a rispettare chi ho di fronte.',
      'Ti affido il risultato. Se vincerò, che sappia ringraziare; se perderò, che sappia rialzarmi e imparare. In ogni caso, resto tuo. Amen.',
    ],
    keywords: ['paura di fallire', 'fallir', 'fallimento', 'non essere all altezza', 'non sono all altezza', 'deluder', 'deludo', 'sbagliar', 'partita', 'gara', 'esame', 'interrogazion', 'verifica', 'colloquio', 'competizion', 'torneo', 'provino', 'concorso', 'perdere', 'bocciat', 'esibizion', 'presentazion'],
  },
  {
    id: 'sfida',
    title: 'Quando devo affrontare una sfida difficile',
    short: 'Sfida difficile',
    icon: 'mountain',
    scene: 'path',
    intro:
      'Ci sono montagne che sembrano troppo alte: un cambiamento, una malattia, un compito nuovo. Dio cammina davanti a te e ti accompagna passo dopo passo.',
    verses: ['DEU 31:8', 'ISA 40:29-31', 'PSA 18:29', 'ROM 8:31', '2CH 20:15', '1SA 17:45', 'JAS 1:2-4'],
    stories: ['davide-e-golia', 'giosue', 'ester'],
    psalms: [18, 138, 27],
    prayers: ['sfida', 'forza-e-coraggio', 'partita', 'p-mattina-della-partita', 'p-la-piu-importante', 's-vigilia-della-partita'],
    reflection: [
      'Davide non affrontò Golia con l\'armatura del re Saul: era troppo pesante e non era la sua. Andò con ciò che sapeva usare, una fionda e cinque pietre, e con la fiducia in Dio. Le sfide si affrontano con i nostri doni, non con quelli degli altri.',
      'Quando il re Giosafat si trovò davanti a un esercito enorme, pregò: "non sappiamo che fare, ma gli occhi nostri sono su te!" (2 Cronache 20:12). A volte la preghiera più onesta è proprio questa: riconoscere che non abbiamo tutte le risposte.',
      'Spezza la sfida in passi piccoli. Chiedi aiuto. Prega. E ricorda che le prove, pur difficili, possono far crescere in te costanza e maturità.',
    ],
    encouragement:
      'Dio cammina davanti a te e non ti abbandonerà. Non devi scalare la montagna in un giorno: fai il prossimo passo, con le forze che oggi ricevi da Lui.',
    prayer: [
      'Signore, davanti a me c\'è una sfida che mi sembra più grande di me. Non so bene da dove cominciare.',
      'Tu che hai dato forza a Davide davanti a Golia, dammi coraggio e lucidità. Aiutami a usare i doni che mi hai dato, a chiedere aiuto quando serve e a non arrendermi alla prima difficoltà.',
      'Cammina davanti a me e preparami la strada. Qualunque cosa accada, fa\' che io cresca nella fede e nella fiducia in te. Amen.',
    ],
    keywords: ['sfida', 'difficil', 'impresa', 'ostacol', 'montagna', 'compito', 'cambiamento', 'nuovo lavoro', 'trasloco', 'intervento', 'operazion', 'affrontare', 'prova difficile', 'impegno grande'],
  },
  {
    id: 'scoraggiato',
    title: 'Quando mi sento scoraggiato',
    short: 'Scoraggiamento',
    icon: 'sunrise',
    scene: 'dawn',
    intro:
      'Hai provato, ti sei impegnato, ma sembra che nulla cambi. Lo scoraggiamento è stanchezza dell\'anima: Dio sa come ristorarla.',
    verses: ['GAL 6:9', 'LAM 3:22-23', 'PSA 42:5', '2CO 4:16-17', 'HEB 12:1-2', '1KI 19:7', 'ISA 40:29-31', 'PHP 1:6'],
    stories: ['elia', 'giobbe', 'chiamata-discepoli'],
    psalms: [42, 13, 62],
    prayers: ['delusione', 'forza-e-coraggio', 's-dopo-una-sconfitta', 'm-senza-voglia'],
    reflection: [
      'Pietro e i suoi compagni avevano pescato tutta la notte senza prendere nulla. Erano stanchi e delusi. Gesù chiese di gettare di nuovo le reti, e Pietro rispose: "Maestro, tutta la notte ci siamo affaticati, e non abbiam preso nulla; però, alla tua parola, calerò le reti" (Luca 5:5). A volte la fede è riprovare ancora una volta, "sulla sua parola".',
      'Elia, sfinito, desiderava morire. Dio non gli fece una predica: gli mandò un angelo con del pane e dell\'acqua, e lo lasciò dormire. Lo scoraggiamento a volte ha bisogno prima di riposo e cura, poi di nuove parole.',
      'Il libro delle Lamentazioni, scritto tra le rovine di Gerusalemme, contiene una delle frasi più luminose della Bibbia: le compassioni di Dio "si rinnovano ogni mattina". Domani è un giorno nuovo.',
    ],
    encouragement:
      'Il bene che hai seminato non è perduto. Riposa, riprendi fiato e, quando sarai pronto, getta di nuovo le reti. Le misericordie di Dio si rinnovano ogni mattina.',
    prayer: [
      'Signore, sono scoraggiato. Mi sembra di aver lavorato tanto per nulla, e le forze mi mancano.',
      'Come hai fatto con Elia, prenditi cura di me: dammi riposo, nutrimento e persone che mi incoraggino. Rinnova il mio uomo interiore giorno dopo giorno.',
      'Insegnami a non stancarmi di fare il bene, fidandomi che a suo tempo ci sarà un raccolto. Sulla tua parola, voglio provare ancora. Amen.',
    ],
    keywords: ['scoraggiat', 'demotivat', 'non ho piu voglia', 'arrend', 'mollare', 'stanc', 'esaust', 'non serve a niente', 'inutile provarci', 'sfiduciat', 'senza forze', 'demoralizzat', 'giu', 'burnout'],
  },
  {
    id: 'coraggio',
    title: 'Quando ho bisogno di coraggio',
    short: 'Coraggio',
    icon: 'flame',
    scene: 'fire',
    intro:
      'Dire la verità, difendere qualcuno, fare una scelta controcorrente: il coraggio è necessario ogni giorno. La Bibbia lo lega sempre alla presenza di Dio.',
    verses: ['JOS 1:9', 'DEU 31:6', 'PSA 27:14', 'PSA 31:24', '1CO 16:13', '2TI 1:7', 'EST 4:14', 'ISA 41:13'],
    stories: ['ester', 'daniele', 'giosue'],
    psalms: [27, 31, 18],
    prayers: ['forza-e-coraggio', 'sfida', 'm-giorno-temuto', 'p-prima-di-entrare', 'coraggio-di-dire-no'],
    reflection: [
      'La regina Ester rischiava la vita presentandosi davanti al re senza essere chiamata. Chiese al suo popolo di digiunare con lei, poi disse: "s\'io debbo perire ch\'io perisca!" (Ester 4:16). Il suo coraggio non era incoscienza: era preparato nella preghiera e sostenuto da una comunità.',
      'Daniele continuò a pregare tre volte al giorno davanti alla finestra aperta, anche quando era proibito. Il coraggio biblico non è aggressività, ma fedeltà tranquilla a ciò che è giusto.',
      'Il coraggio cresce con piccoli atti: dire un "no" necessario, chiedere scusa per primi, difendere chi è preso in giro, confessare la propria fede con rispetto. Ogni piccolo atto prepara quelli più grandi.',
    ],
    encouragement:
      'Il coraggio non è non avere paura, ma andare avanti sapendo che Dio è con te. Forse sei proprio qui "per un tempo come questo".',
    prayer: [
      'Signore, ho bisogno di coraggio. So che cosa è giusto fare, ma ho paura delle conseguenze.',
      'Dammi uno spirito di forza, d\'amore e di saggezza, non di timidezza. Come Ester e Daniele, aiutami a restare fedele con umiltà e fermezza, senza arroganza e senza paura.',
      'Prendimi per mano e ripetimi: "Non temere, io ti aiuto". Con te posso fare il prossimo passo. Amen.',
    ],
    keywords: ['coraggio', 'coraggios', 'audacia', 'forza di', 'vergogn', 'timid', 'difendere', 'dire la verita', 'parlare in pubblico', 'farmi avanti', 'trovare la forza'],
  },
  {
    id: 'arrabbiato',
    title: 'Quando sono arrabbiato',
    short: 'Rabbia',
    icon: 'zap',
    scene: 'storm',
    intro:
      'La rabbia è un\'emozione forte che può nascere da un\'ingiustizia o da una ferita. La Bibbia non la nega, ma insegna a non lasciarle il controllo.',
    verses: ['EPH 4:26-27', 'JAS 1:19-20', 'PRO 15:1', 'PRO 16:32', 'PSA 4:4', 'PSA 37:8', 'ROM 12:19-21'],
    stories: ['giona', 'giuseppe', 'figliol-prodigo'],
    psalms: [37, 62],
    prayers: ['pace', 'perdono', 'a-rabbia-contro-di-me', 'p-non-perdere-la-testa', 's-parole-di-troppo'],
    reflection: [
      '"Adiratevi e non peccate", scrive Paolo. La rabbia di per sé non è sempre sbagliata: anche Gesù si indignò davanti all\'ingiustizia. Il problema nasce quando la rabbia diventa offesa, vendetta o rancore che dura nel tempo.',
      'Giona si arrabbiò con Dio perché aveva perdonato la città di Ninive. Dio gli chiese con pazienza: "Fai tu bene a irritarti così?" (Giona 4:4). È una domanda che possiamo farci anche noi, con calma, quando la rabbia sale.',
      'Alcuni passi pratici: fermarsi prima di parlare, allontanarsi qualche minuto, respirare, scrivere ciò che si prova, parlarne con Dio. Poi, a mente più lucida, cercare parole che costruiscano invece di distruggere.',
    ],
    encouragement:
      'La tua rabbia può dire qualcosa di vero, ma non deve avere l\'ultima parola. Dio ti aiuta a trasformarla in energia per il bene: non essere vinto dal male, ma vinci il male con il bene.',
    prayer: [
      'Signore, sono arrabbiato. Dentro di me c\'è un fuoco che vorrebbe esplodere in parole e gesti di cui potrei pentirmi.',
      'Ti consegno questa rabbia: tu conosci ciò che è giusto e ciò che è ferito in me. Aiutami a essere pronto ad ascoltare, lento a parlare e lento all\'ira.',
      'Guarisci le ferite che la provocano e dammi la saggezza di cercare la giustizia senza cercare la vendetta. Metti pace nel mio cuore prima che tramonti il sole. Amen.',
    ],
    keywords: ['arrabbiat', 'rabbia', 'ira', 'furios', 'nervoso con', 'odio', 'odiare', 'vendett', 'litigat', 'litigio', 'urlat', 'incazzat', 'sclerat', 'risentiment', 'rancore', 'mi ha fatto un torto', 'ingiustizi', 'irritat'],
  },
];
