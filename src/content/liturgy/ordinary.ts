import type { LiturgicalTime } from '@/types/liturgy';

/**
 * Parti fisse della celebrazione.
 *
 * Che cosa c'è qui dentro (e che cosa no):
 * - le formule brevi della tradizione (segno della croce, "E con il tuo spirito"...);
 * - testi antichi di pubblico dominio in latino, con una traduzione letterale;
 * - formule del Catechismo di san Pio X (1912) e preghiere di autori antichi;
 * - preghiere ORIGINALI scritte per l'app.
 * Non ci sono le orazioni, i prefazi e le preghiere eucaristiche del Messale: sono testi
 * ufficiali della CEI, e soprattutto appartengono alla Messa celebrata da un sacerdote.
 */

export const GLORIA_IT = [
  'Gloria a Dio nel più alto dei cieli, e pace in terra agli uomini di buona volontà.',
  'Noi ti lodiamo, ti benediciamo, ti adoriamo, ti glorifichiamo, ti rendiamo grazie per la tua grande gloria, Signore Dio, Re del cielo, Dio Padre onnipotente.',
  'Signore, Figlio unigenito, Gesù Cristo, Signore Dio, Agnello di Dio, Figlio del Padre: tu che togli i peccati del mondo, abbi pietà di noi; tu che togli i peccati del mondo, accogli la nostra supplica; tu che siedi alla destra del Padre, abbi pietà di noi.',
  "Perché tu solo sei santo, tu solo il Signore, tu solo l'Altissimo, Gesù Cristo, con lo Spirito Santo, nella gloria di Dio Padre. Amen.",
];

export const GLORIA_LA =
  'Glória in excélsis Deo et in terra pax homínibus bonæ voluntátis. Laudámus te, benedícimus te, adorámus te, glorificámus te, grátias ágimus tibi propter magnam glóriam tuam, Dómine Deus, Rex cæléstis, Deus Pater omnípotens. Dómine Fili Unigénite, Iesu Christe, Dómine Deus, Agnus Dei, Fílius Patris, qui tollis peccáta mundi, miserére nobis; qui tollis peccáta mundi, súscipe deprecatiónem nostram. Qui sedes ad déxteram Patris, miserére nobis. Quóniam tu solus Sanctus, tu solus Dóminus, tu solus Altíssimus, Iesu Christe, cum Sancto Spíritu: in glória Dei Patris. Amen.';

/** Simbolo degli Apostoli, nella forma del Catechismo di san Pio X (1912). */
export const CREED = [
  'Io credo in Dio Padre onnipotente, Creatore del cielo e della terra;',
  'e in Gesù Cristo, suo unico Figliuolo, Signor nostro; il quale fu concepito di Spirito Santo, nacque da Maria Vergine; patì sotto Ponzio Pilato, fu crocifisso, morto e seppellito; discese agli inferi; il terzo giorno risuscitò da morte; salì al cielo, siede alla destra di Dio Padre onnipotente; di là ha da venire a giudicare i vivi e i morti.',
  'Credo nello Spirito Santo, la santa Chiesa cattolica, la comunione dei santi, la remissione dei peccati, la risurrezione della carne, la vita eterna. Amen.',
];

export const SANCTUS_LA =
  'Sanctus, Sanctus, Sanctus Dóminus Deus Sábaoth. Pleni sunt cæli et terra glória tua. Hosánna in excélsis. Benedíctus qui venit in nómine Dómini. Hosánna in excélsis.';

export const AGNUS_LA = 'Agnus Dei, qui tollis peccáta mundi: miserére nobis. Agnus Dei, qui tollis peccáta mundi: miserére nobis. Agnus Dei, qui tollis peccáta mundi: dona nobis pacem.';

export const PADRE_NOSTRO =
  'Padre nostro, che sei nei cieli, sia santificato il tuo nome, venga il tuo regno, sia fatta la tua volontà, come in cielo così in terra. Dacci oggi il nostro pane quotidiano, e rimetti a noi i nostri debiti come anche noi li rimettiamo ai nostri debitori, e non abbandonarci alla tentazione, ma liberaci dal male. Amen.';

/** Atto di comunione spirituale di sant'Alfonso Maria de' Liguori (1696-1787). */
export const SPIRITUAL_COMMUNION = [
  "Gesù mio, credo che voi siete nel Santissimo Sacramento. Vi amo sopra ogni cosa e vi desidero nell'anima mia.",
  'Giacché ora non posso ricevervi sacramentalmente, venite almeno spiritualmente nel mio cuore. Come già venuto, io vi abbraccio e tutto mi unisco a voi; non permettete che io mi abbia mai a separare da voi. Amen.',
];

/** Anima Christi, preghiera del XIV secolo, nella versione tradizionale italiana. */
export const ANIMA_CHRISTI = [
  'Anima di Cristo, santificami. Corpo di Cristo, salvami. Sangue di Cristo, inebriami. Acqua del costato di Cristo, lavami. Passione di Cristo, confortami.',
  "O buon Gesù, esaudiscimi. Nelle tue piaghe nascondimi. Non permettere che io mi separi da te. Dal nemico maligno difendimi. Nell'ora della mia morte chiamami, e comandami di venire a te, perché con i tuoi santi io ti lodi nei secoli dei secoli. Amen.",
];

/** Sequenza di Pasqua "Victimæ paschali laudes" (XI secolo, attribuita a Vipone). */
export const SEQUENCE_EASTER = {
  title: 'Victimæ paschali laudes',
  latin:
    'Víctimæ pascháli laudes ímmolent Christiáni. Agnus rédemit oves: Christus ínnocens Patri reconciliávit peccatóres. Mors et vita duéllo conflixére mirándo: dux vitæ mórtuus, regnat vivus. Dic nobis, María, quid vidísti in via? Sepúlcrum Christi vivéntis, et glóriam vidi resurgéntis: angélicos testes, sudárium et vestes. Surréxit Christus spes mea: præcédet suos in Galilǽam. Scimus Christum surrexísse a mórtuis vere: tu nobis, victor Rex, miserére. Amen. Allelúia.',
  italian: [
    "Alla vittima di Pasqua offrano lodi i cristiani. L'Agnello ha riscattato le pecore: Cristo innocente ha riconciliato i peccatori con il Padre.",
    'Morte e vita si sono scontrate in un duello stupendo: il Signore della vita, morto, ora regna vivo.',
    'Raccontaci, Maria: che cosa hai visto per via? «Il sepolcro del Cristo vivente, la gloria di lui che risorge, gli angeli testimoni, il sudario e le vesti. È risorto Cristo, mia speranza: precede i suoi in Galilea.»',
    'Lo sappiamo: Cristo è davvero risorto dai morti. Tu, Re vittorioso, abbi pietà di noi. Amen. Alleluia.',
  ],
};

/** Sequenza di Pentecoste "Veni, Sancte Spiritus" (circa 1200, attribuita a Stephen Langton). */
export const SEQUENCE_PENTECOST = {
  title: 'Veni, Sancte Spiritus',
  latin:
    'Veni, Sancte Spíritus, et emítte cǽlitus lucis tuæ rádium. Veni, pater páuperum, veni, dator múnerum, veni, lumen córdium. Consolátor óptime, dulcis hospes ánimæ, dulce refrigérium. In labóre réquies, in æstu tempéries, in fletu solácium. O lux beatíssima, reple cordis íntima tuórum fidélium. Sine tuo númine nihil est in hómine, nihil est innóxium. Lava quod est sórdidum, riga quod est áridum, sana quod est sáucium. Flecte quod est rígidum, fove quod est frígidum, rege quod est dévium. Da tuis fidélibus, in te confidéntibus, sacrum septenárium. Da virtútis méritum, da salútis éxitum, da perénne gáudium. Amen.',
  italian: [
    'Vieni, Santo Spirito, e manda dal cielo un raggio della tua luce. Vieni, padre dei poveri, vieni, tu che dai i doni, vieni, luce dei cuori.',
    "Consolatore migliore di tutti, ospite dolce dell'anima, dolce sollievo: nella fatica sei riposo, nel gran caldo riparo, nel pianto conforto.",
    "O luce beatissima, riempi fino in fondo il cuore dei tuoi fedeli. Senza la tua forza nell'uomo non c'è nulla, nulla che non faccia male.",
    'Lava ciò che è sporco, bagna ciò che è arido, guarisci ciò che è ferito. Piega ciò che è rigido, scalda ciò che è freddo, raddrizza ciò che ha perso la strada.',
    'Ai tuoi fedeli, che si fidano di te, dona i tuoi sette doni. Dona il frutto di una vita buona, dona una fine che salva, dona la gioia che non passa. Amen.',
  ],
};

/** Tre invocazioni dell'atto penitenziale per ogni tempo dell'anno (testi originali). */
export const PENITENTIAL: Record<LiturgicalTime, [string, string, string][]> = {
  avvento: [
    ['Signore, che vieni a cercarci anche quando non ti aspettiamo', "Cristo, che porti luce dove noi vediamo solo buio", 'Signore, che tornerai e metterai ogni cosa al suo posto'],
    ['Signore, che bussi e aspetti con pazienza', 'Cristo, che ti sei fatto piccolo per starci vicino', 'Signore, che conosci le strade storte del nostro cuore'],
  ],
  natale: [
    ['Signore, che non hai avuto paura della nostra povertà', 'Cristo, nato in una notte qualunque per gente qualunque', 'Signore, che sei rimasto con noi'],
  ],
  ordinario: [
    ['Signore, che rialzi chi è caduto', 'Cristo, che non ti stanchi di chi sbaglia', 'Signore, che conosci la nostra fatica'],
    ['Signore, che chiami per nome anche chi si sente l\'ultimo', 'Cristo, che ti sei seduto a tavola con i peccatori', 'Signore, che guarisci ciò che nascondiamo'],
    ['Signore, che vedi il bene che non abbiamo fatto', 'Cristo, che hai perdonato chi ti faceva del male', 'Signore, che ci dai ancora un giorno per ricominciare'],
    ['Signore, che sai quanto pesano le nostre paure', 'Cristo, che ci hai insegnato a servire', 'Signore, che non ci lasci soli nei nostri sbagli'],
  ],
  quaresima: [
    ['Signore, che ci aspetti nel deserto', 'Cristo, che hai resistito alla tentazione per noi', 'Signore, che corri incontro a chi torna'],
    ['Signore, che non spezzi chi è già incrinato', 'Cristo, che porti la croce accanto a noi', 'Signore, che scrivi il perdono nel cuore'],
  ],
  pasqua: [
    ['Signore, che hai vinto la morte', 'Cristo, che entri anche a porte chiuse', 'Signore, che ci dai la tua pace'],
    ['Signore, buon pastore che conosci le tue pecore', 'Cristo, vite che tiene vivi i tralci', 'Signore, che cammini con chi è triste'],
  ],
  triduo: [['Signore, che ti sei chinato a lavare i piedi', 'Cristo, che non sei sceso dalla croce', 'Signore, che hai pregato per chi ti uccideva']],
};

/** Preghiera di offerta (originale). */
export const OFFERING: Record<LiturgicalTime, string[]> = {
  avvento: ["Signore, nella Messa il pane e il vino vengono portati all'altare. Io oggi porto la mia attesa: le cose che non sono ancora arrivate, le risposte che non ho. Prendile così come sono, e insegnami ad aspettare con te."],
  natale: ['Signore, i pastori ti portarono quello che avevano. Io ti porto la mia vita di questi giorni: le tavole piene e i posti vuoti, la gioia e la nostalgia. Fanne qualcosa di buono per chi mi sta accanto.'],
  ordinario: [
    "Signore, nella Messa il pane e il vino vengono portati all'altare: sono il lavoro della terra e delle mani. Io ti porto la mia settimana, con quello che è riuscito e quello che no. Non è molto, ma è tutto vero: prendila tu.",
    'Signore, ti offro le cose piccole che nessuno vede: la fatica di alzarmi, la pazienza che mi è costata, lo sforzo fatto quando non ne avevo voglia. A te non sfugge nulla: mettile insieme al dono di Gesù.',
    'Signore, ti porto anche quello che non mi piace di me. Non aspetto di essere a posto per venire da te: vengo per essere trasformato, come il pane e il vino sull\'altare.',
  ],
  quaresima: ['Signore, ti offro quello che faccio più fatica a lasciare: il mio orgoglio, la voglia di avere sempre ragione, la paura di perdere. Prendi le mie mani chiuse e aprile piano.'],
  pasqua: ['Signore risorto, ti porto la mia vita con le sue ferite. Anche tu le hai mostrate ai tuoi amici, e non erano più una sconfitta. Fa\' che le mie servano a consolare qualcuno.'],
  triduo: ['Signore, davanti al tuo dono tutto quello che ho è poco. Ti offro il mio silenzio, il mio grazie e il desiderio di amare un po\' di più.'],
};

/** Ringraziamento che apre la preghiera eucaristica (originale: non è il prefazio del Messale). */
export const THANKSGIVING: Record<LiturgicalTime, string[]> = {
  avvento: ["È bello ringraziarti, Padre, perché non ci hai lasciati soli ad aspettare. Hai mandato profeti a tenere accesa la speranza, hai scelto Maria per dire di sì, e in Gesù sei venuto tu stesso. Per questo, mentre aspettiamo il giorno in cui tornerà, cantiamo con gli angeli:"],
  natale: ['È bello ringraziarti, Padre, perché in un bambino hai mostrato il tuo volto. Non ci hai amati da lontano: sei entrato nelle nostre case, nella nostra stanchezza, nella nostra storia. Per questo, insieme agli angeli di quella notte, cantiamo:'],
  ordinario: [
    'È bello ringraziarti, Padre, perché ci hai dato la vita e non smetti di custodirla. In Gesù ci hai fatto vedere quanto valiamo ai tuoi occhi, anche quando noi non lo vediamo. Per questo, con tutto il cielo, cantiamo:',
    'È bello ringraziarti, Padre, per il pane di ogni giorno, per le persone che ci vogliono bene, per la forza di ricominciare. Gesù ci ha insegnato a chiamarti così, Padre. Per questo, con tutto il cielo, cantiamo:',
  ],
  quaresima: ['È bello ringraziarti, Padre, perché non ti stanchi di aspettarci. Ci doni un tempo per tornare, per digiunare da ciò che ci svuota e nutrirci di ciò che ci fa vivere. Per questo, con tutto il cielo, cantiamo:'],
  pasqua: ['È bello ringraziarti, Padre, soprattutto in questi giorni: Gesù è vivo, e la morte non ha più l\'ultima parola. Dove noi vediamo una pietra, tu apri una strada. Per questo, con tutto il cielo, cantiamo:'],
  triduo: ['È bello ringraziarti, Padre, perché Gesù ci ha amati fino alla fine. Si è chinato a lavare i piedi, ha dato il suo corpo e il suo sangue, non ha tenuto nulla per sé. Per questo, con tutto il cielo, cantiamo:'],
};

/** Preghiera dopo la comunione (originale). */
export const AFTER_COMMUNION: Record<LiturgicalTime, string[]> = {
  avvento: ['Grazie, Signore, perché vieni già adesso, in silenzio. Tieni sveglio il mio cuore, perché ti riconosca nelle persone che incontrerò. Per Cristo nostro Signore.'],
  natale: ['Grazie, Signore, perché sei venuto a stare con noi. Resta anche domani, quando la festa sarà finita e tornerà la vita di sempre. Per Cristo nostro Signore.'],
  ordinario: [
    'Grazie, Signore, per avermi parlato e per esserti fatto vicino. Aiutami a portare fuori di qui quello che ho ricevuto, senza rumore, nelle cose di ogni giorno. Per Cristo nostro Signore.',
    'Grazie, Signore, perché non sono da solo. Quello che ho ascoltato oggi diventi un gesto, una parola buona, un passo in più. Per Cristo nostro Signore.',
  ],
  quaresima: ['Grazie, Signore, per il pane del cammino. Quando in questa settimana mi sembrerà di essere nel deserto, ricordami che anche lì tu ci sei. Per Cristo nostro Signore.'],
  pasqua: ['Grazie, Signore risorto, perché la tua vita è entrata nella mia. Fammi camminare da persona viva, senza paura di sperare. Per Cristo nostro Signore.'],
  triduo: ['Grazie, Signore, per averci amati così. Non farmi dimenticare questa notte e questi giorni quando la fede diventerà difficile. Per Cristo nostro Signore.'],
};

/** Risposta alla preghiera dei fedeli nei diversi tempi. */
export const PRAYER_RESPONSE: Record<LiturgicalTime, string> = {
  avvento: 'Vieni, Signore Gesù.',
  natale: 'Ascoltaci, Signore.',
  ordinario: 'Ascoltaci, Signore.',
  quaresima: 'Ascoltaci, Padre, e perdonaci.',
  pasqua: 'Signore risorto, ascoltaci.',
  triduo: 'Ascoltaci, Signore.',
};

/** Domande per il silenzio dopo la riflessione. */
export const SILENCE_AFTER_WORD = [
  'Quale parola di oggi ti è rimasta addosso? Tienila un momento con te.',
  "C'è una frase che ti ha dato fastidio o ti ha consolato? Dillo a Dio con parole tue.",
  'Se Gesù ti dicesse oggi queste parole guardandoti negli occhi, che cosa gli risponderesti?',
];

export const DISCLAIMER =
  "Questa pagina ti accompagna nella preghiera con le letture del giorno: non è la Messa e non la sostituisce. L'Eucaristia si celebra insieme, in chiesa, con un sacerdote. Le letture sono quelle del Lezionario festivo italiano, ma nel testo della Riveduta (versetti interi): in chiesa ascolterai la traduzione della CEI.";
