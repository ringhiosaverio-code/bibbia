import type { VideoStory, VideoTheme } from '@/types/content';

/**
 * Nuovi video-racconti di fede e di prova (Antico e Nuovo Testamento), divisi per tema.
 * Stesse regole dei copioni in videos.ts: racconto fedele in parafrasi, citazioni solo nelle scene
 * `word` (testo dalla Riveduta), interpretazioni dichiarate come tali, preghiere originali.
 */
export const NEW_VIDEOS: Record<VideoTheme, VideoStory[]> = {
  /* ===================== SOLITUDINE ===================== */
  solitudine: [
    {
      id: 'natale',
      storyId: 'nascita-di-gesu',
      title: 'La notte di Betlemme',
      tagline: 'Quando ti senti piccolo e dimenticato',
      theme: 'solitudine',
      moments: ['solo', 'triste', 'speranza', 'presenza'],
      passage: 'LUK 2:1-20',
      scenes: [
        {
          kind: 'intro',
          scene: 'star',
          text: 'Ti è mai capitato di sentirti piccolo, ai margini, come se nessuno si accorgesse di te? In una notte qualunque, vicino a Betlemme, Dio scelse proprio persone così per dare la notizia più grande. Questa è la storia di quella notte.',
        },
        {
          kind: 'story',
          scene: 'path',
          text: "In quei giorni l'imperatore Cesare Augusto ordinò un censimento di tutto l'impero, e ognuno doveva andare a farsi registrare nella propria città. Così anche Giuseppe partì da Nazaret, in Galilea, e salì fino a Betlemme, la città di Davide, insieme a Maria, sua sposa, che aspettava un bambino.",
        },
        {
          kind: 'story',
          scene: 'city',
          text: 'Mentre si trovavano a Betlemme, per Maria arrivò il momento di partorire. Erano lontani da casa, e per loro non c’era posto.',
        },
        { kind: 'word', scene: 'stable', ref: 'LUK 2:7' },
        {
          kind: 'story',
          scene: 'shepherds',
          text: 'In quella stessa regione c’erano dei pastori che passavano la notte all’aperto, facendo a turno la guardia al loro gregge. Gente semplice, al lavoro nel buio della notte.',
        },
        { kind: 'word', scene: 'shepherds', ref: 'LUK 2:9-11' },
        { kind: 'word', scene: 'star', ref: 'LUK 2:13-14' },
        {
          kind: 'story',
          scene: 'stable',
          text: 'Quando gli angeli se ne furono andati, i pastori si dissero l’un l’altro: andiamo fino a Betlemme a vedere quello che è successo. Andarono in fretta, e trovarono Maria, Giuseppe e il bambino coricato nella mangiatoia, proprio come era stato detto loro.',
        },
        {
          kind: 'story',
          scene: 'stable',
          text: 'I pastori raccontarono quello che avevano sentito, e tutti si meravigliavano. Maria custodiva tutte queste cose e le meditava nel suo cuore. E i pastori tornarono ai loro campi, glorificando e lodando Dio.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Dio non scelse un palazzo, ma una mangiatoia. E il primo annuncio non arrivò ai potenti, ma a dei pastori svegli nella notte. Questa storia ci ricorda che Dio non si dimentica di chi si sente piccolo: viene a cercarlo proprio lì dove si trova.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Il Vangelo di Matteo ricorda che questo bambino è l’Emmanuele annunciato dal profeta Isaia: un nome che vuol dire Dio con noi. Non sei solo nella tua notte. Il Natale è la promessa che Dio ha scelto di esserti vicino.',
        },
        { kind: 'word', scene: 'dawn', ref: 'ISA 9:5' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore Gesù, sei venuto nella notte, in un luogo povero, e ti sei fatto trovare da chi vegliava. Quando mi sento piccolo e dimenticato, ricordami che tu sai dove sono. Vieni anche nella mia notte, e riempila della tua pace. Amen.',
        },
      ],
    },
    {
      id: 'cananea',
      title: 'La donna che non si arrese',
      tagline: 'Quando sembra che Dio non risponda',
      theme: 'solitudine',
      moments: ['solo', 'triste', 'scoraggiato', 'speranza'],
      passage: 'MAT 15:21-28',
      scenes: [
        {
          kind: 'intro',
          scene: 'path',
          text: 'Ti è mai sembrato di pregare e di ricevere solo silenzio? Una donna straniera, nella regione di Tiro e di Sidone, visse proprio questo. Ma non smise di chiedere. Questa è la sua storia.',
        },
        {
          kind: 'story',
          scene: 'upperroom',
          text: 'Quella donna non apparteneva al popolo di Israele. Aveva una figlia gravemente tormentata da un demonio. Quando seppe che Gesù era arrivato nella sua regione, uscì a cercarlo per chiedergli aiuto.',
        },
        { kind: 'word', scene: 'path', ref: 'MAT 15:22-23' },
        {
          kind: 'story',
          scene: 'path',
          text: 'Gesù rispose che era stato mandato alle pecore perdute della casa di Israele. Ma lei non se ne andò. Si avvicinò, gli si prostrò davanti e disse soltanto: «Signore, aiutami!»',
        },
        { kind: 'word', scene: 'path', ref: 'MAT 15:26-27' },
        { kind: 'word', scene: 'path', ref: 'MAT 15:28' },
        {
          kind: 'story',
          scene: 'upperroom',
          text: 'Il Vangelo di Marco racconta che, tornata a casa, la donna trovò la bambina coricata sul letto: il demonio se n’era andato. Il silenzio dell’inizio non era stato l’ultima parola.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Non è una storia facile. All’inizio Gesù tace, poi sembra respingerla. Ma alla fine le dice: grande è la tua fede. Lei, straniera, aveva capito che anche una briciola della sua bontà le bastava.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Ci sono momenti in cui sembra che Dio non risponda. Questa madre ci insegna a non smettere di chiedere, con umiltà e con fiducia. Il silenzio non vuol dire che Dio sia assente: a volte è proprio lì che la fede cresce.',
        },
        { kind: 'word', scene: 'dawn', ref: 'LUK 18:1' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore Gesù, quando prego e mi sembra di ricevere solo silenzio, non lasciare che mi scoraggi. Insegnami a chiedere con umiltà e a insistere con fiducia, come quella madre. Anche una briciola della tua bontà mi basta. Signore, aiutami. Amen.',
        },
      ],
    },
  ],

  /* ===================== MOTIVAZIONE ===================== */
  motivazione: [
    {
      id: 'risurrezione',
      storyId: 'risurrezione',
      title: 'L’alba della risurrezione',
      tagline: 'Quando pensi che sia tutto finito',
      theme: 'motivazione',
      moments: ['speranza', 'scoraggiato', 'triste', 'ricominciare'],
      passage: 'MAT 28:1-10',
      scenes: [
        {
          kind: 'intro',
          scene: 'tomb',
          text: 'Ti è mai sembrato che tutto fosse finito, che non ci fosse più niente da sperare? Per gli amici di Gesù, quel sabato fu il giorno più buio. Ma la storia non era finita. Questa è la storia del primo mattino di Pasqua.',
        },
        {
          kind: 'story',
          scene: 'cross',
          text: 'Gesù era stato crocifisso. Molte donne che lo avevano seguito dalla Galilea guardavano da lontano. Poi il suo corpo fu deposto in una tomba scavata nella roccia, e una grande pietra ne chiuse l’ingresso.',
        },
        {
          kind: 'story',
          scene: 'night',
          text: 'I discepoli erano fuggiti, pieni di paura. Tutto quello in cui avevano sperato sembrava sepolto insieme a lui. Più tardi due di loro diranno: noi speravamo che fosse lui a liberare Israele.',
        },
        {
          kind: 'story',
          scene: 'path',
          text: 'Passato il sabato, all’alba del primo giorno della settimana, Maria Maddalena e l’altra Maria andarono a vedere il sepolcro. Lungo la strada si chiedevano chi avrebbe rotolato via la pietra, che era molto grande.',
        },
        { kind: 'word', scene: 'tomb', ref: 'MAT 28:2-3' },
        { kind: 'word', scene: 'tomb', ref: 'MAT 28:5-6' },
        {
          kind: 'story',
          scene: 'garden',
          text: 'Le donne corsero via dal sepolcro, con timore e con grande gioia, per portare la notizia ai discepoli. Ed ecco, Gesù stesso andò loro incontro e le salutò. Esse si avvicinarono, gli strinsero i piedi e lo adorarono.',
        },
        { kind: 'word', scene: 'garden', ref: 'MAT 28:10' },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'In questo racconto si sente due volte la stessa parola: non temete. Prima la paura, poi la gioia. Anche quando tutto sembra chiuso come una tomba, Dio può aprire una strada nuova: quello che sembrava la fine diventa un inizio.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Gesù chiama i discepoli miei fratelli, proprio loro che lo avevano lasciato solo. Nessuno è escluso da questa notizia. Se oggi ti senti senza forze, la Pasqua ti dice che la speranza non è morta.',
        },
        { kind: 'word', scene: 'dawn', ref: 'REV 1:17-18' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore Gesù, tu sei vivo. Quando tutto mi sembra finito e la speranza è chiusa come dietro una pietra, vieni incontro anche a me e dimmi: non temere. Fa’ nascere un’alba nuova nella mia vita, e dammi la gioia di ricominciare. Amen.',
        },
      ],
    },
    {
      id: 'manna',
      storyId: 'manna-nel-deserto',
      title: 'La manna nel deserto',
      tagline: 'Quando ti preoccupi per il domani',
      theme: 'motivazione',
      moments: ['ansia', 'scoraggiato', 'gratitudine', 'presenza'],
      passage: 'EXO 16',
      scenes: [
        {
          kind: 'intro',
          scene: 'desert',
          text: 'Ti capita di preoccuparti per domani, per quello che ti mancherà, per le forze che non hai? Il popolo di Israele, nel deserto, imparò a fidarsi di Dio un giorno alla volta. Questa è la storia della manna.',
        },
        {
          kind: 'story',
          scene: 'desert',
          text: 'Era passato appena un mese dall’uscita dall’Egitto. Il deserto era immenso e le provviste finivano. E tutto il popolo cominciò a mormorare contro Mosè e Aaronne: in Egitto, dicevano, almeno avevamo pane a sazietà.',
        },
        { kind: 'word', scene: 'desert', ref: 'EXO 16:4' },
        {
          kind: 'story',
          scene: 'manna',
          text: 'La mattina dopo, quando la rugiada svanì, sulla faccia del deserto c’era qualcosa di minuto e tondo, come brina sulla terra. Gli Israeliti si chiedevano l’un l’altro che cosa fosse.',
        },
        { kind: 'word', scene: 'manna', ref: 'EXO 16:15' },
        {
          kind: 'story',
          scene: 'manna',
          text: 'Mosè disse di raccoglierne ogni mattina quanto bastava per quel giorno, e di non conservarne per il giorno dopo. Alcuni non lo ascoltarono, ma quello che avevano messo da parte si guastò.',
        },
        { kind: 'word', scene: 'manna', ref: 'EXO 16:18' },
        {
          kind: 'story',
          scene: 'desert',
          text: 'Il sesto giorno ne raccoglievano il doppio, per riposare nel giorno di sabato. E per quarant’anni, ogni mattina, la manna non mancò, finché il popolo arrivò ai confini della terra promessa.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Dio non diede al suo popolo una scorta per un anno, ma il pane per ogni giorno. È così che si impara la fiducia: non sapere tutto del domani, ma ricevere ogni mattina quello che serve per oggi.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Gesù ci ha insegnato a pregare così: «Dacci oggi il nostro pane cotidiano». Se oggi ti senti stanco o preoccupato, non devi portare tutto il peso del futuro. Basta questo giorno, vissuto con Dio accanto.',
        },
        { kind: 'word', scene: 'dawn', ref: 'LAM 3:22-23' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore, tu conosci quello di cui ho bisogno oggi. Quando mi preoccupo per il domani, insegnami a fidarmi di te un giorno alla volta. Dammi il pane di oggi, la forza di oggi, la pace di oggi. E fammi vedere ogni mattina i segni della tua fedeltà. Amen.',
        },
      ],
    },
    {
      id: 'braccia-alzate',
      title: 'Le braccia alzate di Mosè',
      tagline: 'Quando non ce la fai più da solo',
      theme: 'motivazione',
      moments: ['scoraggiato', 'momento-difficile', 'sfida', 'solo'],
      passage: 'EXO 17:8-16',
      scenes: [
        {
          kind: 'intro',
          scene: 'rephidim',
          text: 'Ti è mai capitato di sentire che le forze ti stanno lasciando, proprio quando dovresti resistere? Anche Mosè lo provò. E scoprì che non doveva farcela da solo. Questa è la storia della battaglia di Refidim.',
        },
        {
          kind: 'story',
          scene: 'desert',
          text: 'Il popolo di Israele era in cammino nel deserto quando, a Refidim, arrivò Amalec a combattere contro di lui. Mosè disse a Giosuè: scegli degli uomini ed esci a combattere. Domani io starò sulla cima del colle, con il bastone di Dio in mano.',
        },
        {
          kind: 'story',
          scene: 'rephidim',
          text: 'Giosuè fece come Mosè gli aveva detto e combatté contro Amalec. Intanto Mosè, Aaronne e Hur salirono in cima al colle.',
        },
        { kind: 'word', scene: 'rephidim', ref: 'EXO 17:11' },
        {
          kind: 'story',
          scene: 'rephidim',
          text: 'Ma con il passare delle ore le mani di Mosè si fecero pesanti. Era stanco, e da solo non riusciva più a tenerle alzate.',
        },
        { kind: 'word', scene: 'rephidim', ref: 'EXO 17:12' },
        {
          kind: 'story',
          scene: 'rephidim',
          text: 'Così Giosuè sconfisse Amalec. Poi Mosè costruì un altare e gli diede un nome che è una professione di fede: l’Eterno è la mia bandiera.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'La vittoria non dipese solo da Giosuè sul campo, né solo da Mosè sul colle. Dipese anche da due amici che si accorsero della sua stanchezza, gli misero sotto una pietra e gli tennero su le braccia fino al tramonto.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Se oggi ti senti senza forze, non vergognarti di chiedere aiuto: anche Mosè ne ebbe bisogno. E se vedi qualcuno stanco accanto a te, puoi essere tu il suo Aaronne o il suo Hur, una presenza che sostiene.',
        },
        { kind: 'word', scene: 'dawn', ref: 'ECC 4:9-10' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore, a volte le mie braccia sono stanche e non riesco più a resistere. Mettimi accanto persone che mi sostengano, e dammi l’umiltà di lasciarmi aiutare. E rendimi capace di sostenere chi è stanco vicino a me. Amen.',
        },
      ],
    },
    {
      id: 'gerico',
      title: 'Le mura di Gerico',
      tagline: 'Quando non vedi ancora i risultati',
      theme: 'motivazione',
      moments: ['scoraggiato', 'sfida', 'coraggio', 'paura-di-fallire'],
      passage: 'JOS 6:1-20',
      scenes: [
        {
          kind: 'intro',
          scene: 'jericho',
          text: 'Ti capita di fare la tua parte, giorno dopo giorno, senza vedere nessun risultato? Il popolo di Israele, davanti alle mura di Gerico, girò intorno alla città per sei giorni senza che succedesse nulla. Questa è la loro storia.',
        },
        {
          kind: 'story',
          scene: 'jericho',
          text: 'Gerico era chiusa e barricata per paura degli Israeliti: nessuno ne usciva e nessuno vi entrava. Per un popolo che aveva camminato quarant’anni nel deserto, quelle mura sembravano un ostacolo impossibile.',
        },
        { kind: 'word', scene: 'jericho', ref: 'JOS 6:2-3' },
        {
          kind: 'story',
          scene: 'jericho',
          text: 'Le istruzioni di Dio erano strane: girare intorno alla città una volta al giorno per sei giorni, con sette sacerdoti che suonavano le trombe davanti all’arca, e il popolo in silenzio. Il settimo giorno, sette volte.',
        },
        {
          kind: 'story',
          scene: 'jericho',
          text: 'Il primo giorno fecero il giro e tornarono all’accampamento. Il secondo giorno lo stesso. E così per sei giorni. Le mura erano sempre lì, immobili. Possiamo immaginare quanti, nel popolo, si chiedessero a che cosa servisse.',
        },
        { kind: 'word', scene: 'jericho', ref: 'JOS 6:15-16' },
        { kind: 'word', scene: 'jericho', ref: 'JOS 6:20' },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Per sei giorni sembrava che non succedesse niente. Eppure ogni giro contava. La lettera agli Ebrei dice che le mura di Gerico caddero per fede: la fede di chi continua a camminare anche quando non vede ancora il risultato.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Forse anche tu stai girando intorno a un muro che non si muove: un problema, un’attesa, una preghiera. Non smettere. Dio conosce i tempi, e la tua fedeltà nelle piccole cose di ogni giorno non va perduta.',
        },
        { kind: 'word', scene: 'dawn', ref: 'HEB 11:30' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore, ci sono muri nella mia vita che non si muovono, e io mi stanco di girarci intorno. Dammi la pazienza di continuare a camminare con te, un giorno dopo l’altro, anche quando non vedo risultati. Io mi fido della tua promessa. Amen.',
        },
      ],
    },
  ],

  /* ===================== MOMENTI DIFFICILI ===================== */
  difficolta: [
    {
      id: 'abramo-isacco',
      storyId: 'fede-di-abramo',
      title: 'Abramo sul monte Moria',
      tagline: 'Quando la prova ti sembra troppo grande',
      theme: 'difficolta',
      moments: ['momento-difficile', 'paura', 'decisione', 'presenza'],
      passage: 'GEN 22:1-19',
      care: 'È un racconto difficile, che fa nascere domande: il messaggio del testo è che Dio ferma la mano di Abramo e provvede lui stesso.',
      scenes: [
        {
          kind: 'intro',
          scene: 'moriah',
          text: 'Ci sono momenti in cui la vita ci mette davanti a prove che non capiamo. Abramo ne visse una difficilissima, e su un monte imparò che Dio provvede. Questa è la storia del monte Moria.',
        },
        {
          kind: 'story',
          scene: 'tent',
          text: 'Abramo aveva aspettato per tantissimi anni un figlio, e finalmente era nato Isacco, il figlio della promessa. Un giorno Dio mise alla prova Abramo: gli chiese di andare nel paese di Moria e di offrire là il suo figlio, il suo unico, quello che amava.',
        },
        {
          kind: 'story',
          scene: 'path',
          text: 'Abramo si alzò di buon mattino, preparò la legna e partì con Isacco e due servitori. Camminarono per tre giorni. Il terzo giorno Abramo vide il luogo da lontano. Isacco portava la legna, Abramo il fuoco e il coltello.',
        },
        { kind: 'word', scene: 'path', ref: 'GEN 22:7-8' },
        {
          kind: 'story',
          scene: 'moriah',
          text: 'Giunti sul monte, Abramo costruì l’altare e vi dispose la legna. Possiamo solo immaginare che cosa provasse il suo cuore. La lettera agli Ebrei dice che Abramo era convinto che Dio fosse capace perfino di risuscitare i morti.',
        },
        { kind: 'word', scene: 'moriah', ref: 'GEN 22:11-12' },
        { kind: 'word', scene: 'moriah', ref: 'GEN 22:13-14' },
        {
          kind: 'story',
          scene: 'path',
          text: 'Poi Dio rinnovò ad Abramo la sua promessa: lo avrebbe benedetto, e per mezzo della sua discendenza sarebbero state benedette tutte le nazioni della terra. E Abramo tornò dai suoi servitori, e ripresero insieme il cammino.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'È una storia difficile, che fa nascere domande. Ma alla fine Dio ferma la mano di Abramo: non vuole che al ragazzo sia fatto alcun male. Abramo aveva detto: Dio provvederà. E Dio provvide, proprio quando sembrava non esserci più via d’uscita.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'I cristiani hanno sempre visto in questo racconto un segno di ciò che Dio stesso avrebbe fatto: quello che non volle da Abramo, lo ha dato lui, donando il suo Figlio. Nelle prove più dure, Dio vede ciò che a noi manca.',
        },
        { kind: 'word', scene: 'dawn', ref: 'ROM 8:32' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore, ci sono prove che non capisco e strade che mi fanno paura. Insegnami a fidarmi di te come Abramo, un passo alla volta. Tu vedi ciò che mi manca: provvedi tu, quando io non vedo una via d’uscita. Amen.',
        },
      ],
    },
    {
      id: 'giacobbe-lotta',
      storyId: 'lotta-di-giacobbe',
      title: 'Giacobbe lotta fino all’alba',
      tagline: 'Quando la notte sembra non finire',
      theme: 'difficolta',
      moments: ['paura', 'momento-difficile', 'ansia', 'sfida'],
      passage: 'GEN 32:3-32',
      scenes: [
        {
          kind: 'intro',
          scene: 'jabbok',
          text: 'Hai mai passato una notte senza dormire, a lottare con le tue paure? Giacobbe ne passò una così, sulla riva di un torrente. E all’alba ne uscì cambiato. Questa è la sua storia.',
        },
        {
          kind: 'story',
          scene: 'path',
          text: 'Molti anni prima Giacobbe aveva ingannato suo fratello Esaù ed era fuggito lontano. Ora tornava a casa, con la sua famiglia e i suoi greggi. Ma i messaggeri gli dissero che Esaù gli veniva incontro con quattrocento uomini.',
        },
        { kind: 'word', scene: 'night', ref: 'GEN 32:10-11' },
        {
          kind: 'story',
          scene: 'jabbok',
          text: 'Quella notte Giacobbe fece passare il torrente Iabbok alle sue mogli, ai suoi figli e a tutto quello che aveva. Poi rimase indietro, da solo, nel buio.',
        },
        { kind: 'word', scene: 'jabbok', ref: 'GEN 32:24-25' },
        { kind: 'word', scene: 'jabbok', ref: 'GEN 32:26' },
        { kind: 'word', scene: 'jabbok', ref: 'GEN 32:28' },
        {
          kind: 'story',
          scene: 'jabbok',
          text: 'E là lo benedisse. Giacobbe chiamò quel luogo Peniel, che vuol dire volto di Dio, perché disse: ho visto Dio faccia a faccia, e la mia vita è stata risparmiata.',
        },
        {
          kind: 'story',
          scene: 'dawn',
          text: 'Il sole si levava quando Giacobbe passò Peniel, e zoppicava per via dell’anca. Poco dopo incontrò Esaù: il fratello gli corse incontro, lo abbracciò, e piansero insieme.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Giacobbe non vinse perché era il più forte, ma perché non lasciò andare. Nelle notti più dure anche tu puoi aggrapparti a Dio e dirgli, come lui: non ti lascerò andare finché non mi avrai benedetto.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Giacobbe ne uscì zoppicando, ma con un nome nuovo. A volte le prove lasciano un segno. Ma possono diventare anche il luogo in cui incontriamo Dio da vicino, e da cui ripartiamo diversi.',
        },
        { kind: 'word', scene: 'dawn', ref: 'PSA 30:5' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore, ci sono notti in cui lotto con le mie paure e non vedo l’alba. Non lasciarmi andare, e aiutami a non lasciare te. Anche se esco dalla prova zoppicando, benedicimi e dammi un cuore nuovo. Amen.',
        },
      ],
    },
    {
      id: 'paralitico',
      storyId: 'paralitico-calato-dal-tetto',
      title: 'Il paralitico calato dal tetto',
      tagline: 'Quando da solo non ce la fai',
      theme: 'difficolta',
      moments: ['solo', 'momento-difficile', 'speranza', 'scoraggiato'],
      passage: 'MRK 2:1-12',
      scenes: [
        {
          kind: 'intro',
          scene: 'roof',
          text: 'Hai mai avuto bisogno di qualcuno che ti portasse, quando da solo non ce la facevi? A Capernaum un paralitico fu portato da quattro uomini che non si arresero davanti a niente. Questa è la loro storia.',
        },
        {
          kind: 'story',
          scene: 'city',
          text: 'Gesù era tornato a Capernaum, e si sparse la voce che era in casa. Si radunò così tanta gente che non c’era più posto, nemmeno davanti alla porta. E lui annunciava loro la Parola.',
        },
        {
          kind: 'story',
          scene: 'city',
          text: 'Arrivarono allora quattro uomini che portavano un paralitico disteso sul suo lettuccio. Ma la folla era troppa, e non riuscivano ad arrivare fino a Gesù.',
        },
        { kind: 'word', scene: 'roof', ref: 'MRK 2:4' },
        { kind: 'word', scene: 'roof', ref: 'MRK 2:5' },
        {
          kind: 'story',
          scene: 'roof',
          text: 'Alcuni scribi, seduti lì, pensavano dentro di sé: chi può perdonare i peccati, se non Dio solo? Gesù conobbe i loro pensieri e, perché sapessero che aveva questo potere, si rivolse al paralitico.',
        },
        { kind: 'word', scene: 'roof', ref: 'MRK 2:11-12' },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Quell’uomo non poteva arrivare a Gesù con le sue forze. Ma c’erano quattro uomini, forse amici, forse familiari, che non si fermarono davanti alla folla, e nemmeno davanti a un tetto. Il Vangelo dice che Gesù vide la loro fede.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'A volte siamo noi quelli che non riescono più a camminare, e abbiamo bisogno di lasciarci portare dalla fede degli altri. Altre volte siamo noi quei quattro. In tutti e due i casi, nessuno dovrebbe restare solo fuori dalla porta.',
        },
        { kind: 'word', scene: 'dawn', ref: 'GAL 6:2' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore Gesù, quando non ho la forza di arrivare fino a te, mandami amici che mi portino. E quando qualcuno accanto a me è stanco e bloccato, dammi la fede e il coraggio di portarlo a te, anche a costo di aprire un tetto. Amen.',
        },
      ],
    },
    {
      id: 'pietro-carcere',
      title: 'Pietro liberato dal carcere',
      tagline: 'Quando sei chiuso in una situazione senza uscita',
      theme: 'difficolta',
      moments: ['paura', 'ansia', 'momento-difficile', 'presenza'],
      passage: 'ACT 12:1-17',
      scenes: [
        {
          kind: 'intro',
          scene: 'prison',
          text: 'Ti sei mai sentito chiuso dentro una situazione senza via d’uscita? L’apostolo Pietro era in prigione, incatenato e sorvegliato giorno e notte. Ma qualcuno stava pregando per lui. Questa è la sua storia.',
        },
        {
          kind: 'story',
          scene: 'palace',
          text: 'In quel tempo il re Erode cominciò a perseguitare alcuni della chiesa. Fece uccidere Giacomo, il fratello di Giovanni, e poi fece arrestare anche Pietro, con l’intenzione di farlo comparire davanti al popolo dopo la Pasqua.',
        },
        { kind: 'word', scene: 'upperroom', ref: 'ACT 12:5' },
        {
          kind: 'story',
          scene: 'prison',
          text: 'Era la notte prima del processo. Pietro dormiva in mezzo a due soldati, legato con due catene, e davanti alla porta le guardie sorvegliavano la prigione. Eppure dormiva.',
        },
        { kind: 'word', scene: 'prison', ref: 'ACT 12:7' },
        {
          kind: 'story',
          scene: 'night',
          text: 'L’angelo gli disse di vestirsi, di legarsi i sandali, di mettersi il mantello e di seguirlo. Pietro lo seguì, ma pensava di avere una visione. Passarono la prima e la seconda guardia e arrivarono alla porta di ferro che dava sulla città: si aprì da sola.',
        },
        { kind: 'word', scene: 'night', ref: 'ACT 12:11' },
        {
          kind: 'story',
          scene: 'upperroom',
          text: 'Pietro andò alla casa di Maria, la madre di Marco, dove molti erano riuniti a pregare. Bussò alla porta. Una serva di nome Rode riconobbe la sua voce e, per la gioia, invece di aprire corse dentro ad annunciarlo.',
        },
        {
          kind: 'story',
          scene: 'upperroom',
          text: 'Gli altri le dicevano che era pazza. Ma Pietro continuava a bussare, e quando finalmente aprirono, lo videro e rimasero stupiti. Stavano pregando proprio per lui, eppure faticavano a crederci.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Pietro era chiuso da catene, soldati e porte di ferro. Ma la chiesa pregava. A volte non possiamo fare nulla per cambiare una situazione, ma possiamo pregare, e Dio può aprire porte che a noi sembrano sbarrate.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Colpisce che Pietro dormisse, la notte prima del processo. Forse anche a te Dio vuole dare questa pace: non perché tutto sia già risolto, ma perché sai di essere nelle sue mani.',
        },
        { kind: 'word', scene: 'dawn', ref: 'PSA 34:7' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore, quando mi sento chiuso in una situazione senza uscita, ricordami che tu puoi aprire anche le porte di ferro. Dammi la pace di Pietro nella notte, e la fede della chiesa che pregava. E grazie per chi prega per me, anche quando non lo so. Amen.',
        },
      ],
    },
  ],

  /* ===================== INSICUREZZA ===================== */
  insicurezza: [
    {
      id: 'samuele',
      storyId: 'samuele-ascolta-dio',
      title: 'Samuele ascolta nella notte',
      tagline: 'Quando non sai riconoscere la voce di Dio',
      theme: 'insicurezza',
      moments: ['decisione', 'fiducia-in-me', 'non-abbastanza', 'presenza'],
      passage: '1SA 3:1-21',
      scenes: [
        {
          kind: 'intro',
          scene: 'sanctuary',
          text: 'Ti sei mai chiesto se Dio parla davvero, e come potresti riconoscere la sua voce? Samuele era solo un ragazzo quando lo scoprì, in una notte silenziosa. Questa è la sua storia.',
        },
        {
          kind: 'story',
          scene: 'sanctuary',
          text: 'Il giovane Samuele serviva il Signore nel santuario di Silo, sotto la guida del vecchio sacerdote Eli. In quei giorni la parola del Signore era rara, e le visioni non erano frequenti. Eli era anziano, e la sua vista cominciava a indebolirsi.',
        },
        { kind: 'word', scene: 'sanctuary', ref: '1SA 3:3-4' },
        {
          kind: 'story',
          scene: 'sanctuary',
          text: 'Samuele corse da Eli: eccomi, mi hai chiamato. Ma Eli rispose: non ti ho chiamato, torna a dormire. Successe una seconda volta, e poi una terza. Samuele non conosceva ancora il Signore, e la sua parola non gli era ancora stata rivelata.',
        },
        { kind: 'word', scene: 'sanctuary', ref: '1SA 3:9' },
        { kind: 'word', scene: 'sanctuary', ref: '1SA 3:10' },
        {
          kind: 'story',
          scene: 'temple',
          text: 'Da quella notte Samuele crebbe, e il Signore era con lui. Il Signore non lasciò cadere a vuoto nessuna delle sue parole, e tutto Israele riconobbe che Samuele era un profeta del Signore.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Samuele non riconobbe subito la voce di Dio: ci vollero tre chiamate e l’aiuto di Eli. Non devi sapere già tutto. Dio è paziente, chiama di nuovo, e spesso ci mette accanto qualcuno che ci aiuta a capire.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'La risposta di Samuele è semplice: parla, il tuo servo ascolta. Non serve essere grandi o sicuri di sé. Basta fare un po’ di silenzio nel cuore, aprire la Bibbia e restare in ascolto.',
        },
        { kind: 'word', scene: 'dawn', ref: 'JHN 10:27' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore, a volte non so riconoscere la tua voce in mezzo a tante altre. Chiamami ancora, con pazienza, e mettimi accanto chi mi aiuti a capire. Parla, Signore: il tuo servo ascolta. Amen.',
        },
      ],
    },
    {
      id: 'centurione',
      storyId: 'servo-del-centurione',
      title: 'La fede del centurione',
      tagline: 'Quando ti senti indegno',
      theme: 'insicurezza',
      moments: ['non-abbastanza', 'colpa', 'fiducia-in-me', 'speranza'],
      passage: 'MAT 8:5-13',
      scenes: [
        {
          kind: 'intro',
          scene: 'city',
          text: 'Ti è mai capitato di pensare di non essere degno di chiedere qualcosa a Dio? Un ufficiale straniero lo pensava davvero. Eppure Gesù disse di non aver trovato una fede così grande. Questa è la sua storia.',
        },
        {
          kind: 'story',
          scene: 'upperroom',
          text: 'A Capernaum viveva un centurione, un ufficiale con dei soldati ai suoi ordini. Un suo servitore era a letto, paralizzato, e soffriva terribilmente.',
        },
        {
          kind: 'story',
          scene: 'city',
          text: 'Il centurione non apparteneva al popolo di Israele, eppure andò da Gesù a supplicarlo per il suo servitore. E Gesù gli rispose: verrò e lo guarirò.',
        },
        { kind: 'word', scene: 'city', ref: 'MAT 8:8' },
        {
          kind: 'story',
          scene: 'city',
          text: 'Spiegò che anche lui sapeva che cosa vuol dire obbedire e comandare: bastava una sua parola perché un soldato andasse o venisse. Allo stesso modo credeva che a Gesù bastasse una parola.',
        },
        { kind: 'word', scene: 'city', ref: 'MAT 8:10' },
        { kind: 'word', scene: 'upperroom', ref: 'MAT 8:13' },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Il centurione si sentiva indegno, e lo disse con sincerità. Ma non si fermò lì: si fidò della parola di Gesù. Sentirsi piccoli davanti a Dio non è un ostacolo alla fede: può esserne proprio l’inizio.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Non devi meritarti l’aiuto di Dio, né sistemare tutto prima di chiedere. Puoi andare da lui così come sei, anche per qualcuno a cui vuoi bene, e dirgli: basta una tua parola.',
        },
        { kind: 'word', scene: 'dawn', ref: 'PSA 107:20' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore, io non sono degno, ma tu sei buono. Vengo da te così come sono, con le persone che porto nel cuore. Di’ soltanto una parola, e guarisci quello che io non posso guarire. Accresci la mia fede. Amen.',
        },
      ],
    },
    {
      id: 'tommaso',
      storyId: 'gesu-appare-a-tommaso',
      title: 'Tommaso e i suoi dubbi',
      tagline: 'Quando i dubbi ti bloccano',
      theme: 'insicurezza',
      moments: ['fiducia-in-me', 'paura', 'speranza', 'ricominciare'],
      passage: 'JHN 20:19-29',
      scenes: [
        {
          kind: 'intro',
          scene: 'upperroom',
          text: 'Hai mai avuto dubbi così forti da non riuscire più a credere? Tommaso li aveva. E Gesù tornò proprio per lui. Questa è la sua storia.',
        },
        {
          kind: 'story',
          scene: 'upperroom',
          text: 'La sera di Pasqua i discepoli erano riuniti con le porte chiuse, per paura. Gesù venne, si fermò in mezzo a loro e disse: «Pace a voi!» Poi mostrò loro le mani e il costato, e i discepoli si rallegrarono.',
        },
        {
          kind: 'story',
          scene: 'path',
          text: 'Ma Tommaso, uno dei dodici, quella sera non c’era. Non aveva visto niente: aveva solo il racconto degli altri, ed era troppo poco per credere.',
        },
        { kind: 'word', scene: 'upperroom', ref: 'JHN 20:25' },
        {
          kind: 'story',
          scene: 'upperroom',
          text: 'Passarono otto giorni. Possiamo solo immaginare come si sentisse Tommaso, l’unico a non aver visto, in mezzo agli altri pieni di gioia. Ma non se ne andò: otto giorni dopo era di nuovo lì con loro.',
        },
        { kind: 'word', scene: 'upperroom', ref: 'JHN 20:26-27' },
        { kind: 'word', scene: 'upperroom', ref: 'JHN 20:28' },
        { kind: 'word', scene: 'upperroom', ref: 'JHN 20:29' },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Gesù non lasciò Tommaso solo con i suoi dubbi. Tornò, e gli offrì proprio quello di cui aveva bisogno. E Tommaso, che aveva dubitato più di tutti, disse una delle più belle confessioni di fede del Vangelo.',
        },
        {
          kind: 'message',
          scene: 'dawn',
          text: 'Avere dubbi non ti esclude dall’amore di Dio. Puoi portarli a lui con sincerità, restando vicino a chi crede. E l’ultima parola di Gesù è per noi, che non lo abbiamo visto: beati quelli che non hanno visto, e hanno creduto.',
        },
        { kind: 'word', scene: 'dawn', ref: 'MRK 9:24' },
        {
          kind: 'prayer',
          scene: 'lamp',
          text: 'Signore Gesù, tu conosci i miei dubbi e non ti spaventano. Vieni anche nella mia stanza chiusa e portami la tua pace. Io credo: aiuta la mia incredulità. Fa’ che anch’io possa dirti con tutto il cuore: Signore mio e Dio mio. Amen.',
        },
      ],
    },
  ],
};
