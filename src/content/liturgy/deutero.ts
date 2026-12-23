/**
 * Brani dei libri deuterocanonici che la Riveduta non contiene (Siracide, Sapienza, Baruc,
 * 2 Maccabei, il cantico di Daniele 3): il Lezionario li usa in alcune domeniche.
 *
 * Sono TRADUZIONI ORIGINALI fatte per questa app dal testo greco dei Settanta (Teodozione per
 * Daniele), confrontate con la Vulgata latina: due testi di pubblico dominio. Nell'app sono sempre
 * presentate come tali, mai come testo ufficiale della Bibbia CEI né come Riveduta.
 * La numerazione dei versetti è quella del greco.
 */
export interface DeuteroPassage {
  label: string;
  /** [numero del versetto, testo] */
  verses: [string, string][];
}

export const DEUTERO: Record<string, DeuteroPassage> = {
  sir3a: {
    label: 'Siracide 3,2-6.12-14',
    verses: [
      ['2', 'Il Signore ha dato onore al padre davanti ai figli, e ha reso saldo il diritto della madre sulla prole.'],
      ['3', 'Chi onora il padre ottiene il perdono dei peccati;'],
      ['4', 'e chi dà gloria a sua madre è come chi mette da parte un tesoro.'],
      ['5', 'Chi onora il padre avrà gioia dai propri figli, e nel giorno della sua preghiera sarà ascoltato.'],
      ['6', 'Chi dà gloria al padre vivrà a lungo, e chi ascolta il Signore darà sollievo a sua madre.'],
      ['12', 'Figlio, prenditi cura di tuo padre nella vecchiaia, e non rattristarlo finché vive.'],
      ['13', 'Anche se perde il senno, abbi comprensione, e non disprezzarlo mentre tu sei nel pieno delle forze.'],
      ['14', 'La bontà verso il padre non sarà dimenticata: sarà per te come un edificio nuovo, al posto dei peccati.'],
    ],
  },
  sir3b: {
    label: 'Siracide 3,17-20.28-29',
    verses: [
      ['17', 'Figlio, compi le tue opere con mitezza, e sarai amato dalle persone gradite a Dio.'],
      ['18', 'Quanto più sei grande, tanto più fatti umile, e troverai grazia davanti al Signore.'],
      ['20', 'Perché grande è la potenza del Signore, e dagli umili egli è glorificato.'],
      ['28', "Per il male dell'orgoglioso non c'è guarigione: una pianta di malvagità ha messo radici in lui."],
      ['29', 'Il cuore saggio medita le parabole, e un orecchio che sa ascoltare è ciò che il sapiente desidera.'],
    ],
  },
  sir15: {
    label: 'Siracide 15,15-20',
    verses: [
      ['15', 'Se vuoi, osserverai i comandamenti: restare fedele dipende dalla tua buona volontà.'],
      ['16', 'Egli ti ha messo davanti fuoco e acqua: là dove vuoi, stenderai la tua mano.'],
      ['17', 'Davanti agli uomini stanno la vita e la morte: a ciascuno sarà dato ciò che avrà scelto.'],
      ['18', 'Grande infatti è la sapienza del Signore: forte e potente, egli vede ogni cosa.'],
      ['19', "I suoi occhi sono su quelli che lo temono, ed egli conosce ogni opera dell'uomo."],
      ['20', 'A nessuno ha comandato di essere empio, e a nessuno ha dato il permesso di peccare.'],
    ],
  },
  sir24: {
    label: 'Siracide 24,1-2.8-12',
    verses: [
      ['1', 'La sapienza fa il proprio elogio, e si gloria in mezzo al suo popolo.'],
      ['2', "Nell'assemblea dell'Altissimo apre la bocca, e si gloria davanti alla sua potenza:"],
      ['8', '«Allora il creatore di tutte le cose mi diede un ordine; colui che mi ha creata fece posare la mia tenda e disse: Pianta la tenda in Giacobbe, e prendi in eredità Israele.'],
      ['9', "Prima dei secoli, fin dal principio, egli mi ha creata, e per tutta l'eternità non verrò meno."],
      ['10', 'Nella tenda santa, davanti a lui, ho prestato servizio, e così sono stata stabilita in Sion.'],
      ['11', 'Anche nella città amata mi ha dato riposo, e in Gerusalemme è il mio potere.'],
      ['12', 'Ho messo radici in un popolo glorioso, nella porzione del Signore, sua eredità».'],
    ],
  },
  sir27: {
    label: 'Siracide 27,4-7',
    verses: [
      ['4', 'Quando si scuote il setaccio restano i rifiuti: così, quando uno ragiona, vengono fuori i suoi difetti.'],
      ['5', "La fornace mette alla prova i vasi del vasaio, e la prova dell'uomo sta nel suo modo di ragionare."],
      ['6', "Il frutto mostra come l'albero è stato coltivato: così la parola rivela i pensieri del cuore."],
      ['7', 'Non lodare nessuno prima che abbia parlato: è questa la prova degli uomini.'],
    ],
  },
  sir28: {
    label: 'Siracide 27,30–28,7',
    verses: [
      ['27,30', 'Rancore e ira: anche queste sono cose detestabili, e il peccatore se le tiene strette.'],
      ['28,1', 'Chi si vendica incontrerà la vendetta del Signore, che terrà ben conto dei suoi peccati.'],
      ['2', 'Perdona al tuo prossimo il torto che ti ha fatto, e allora, quando pregherai, ti saranno perdonati i peccati.'],
      ['3', 'Un uomo coltiva ira contro un altro uomo, e poi chiede al Signore la guarigione?'],
      ['4', 'Non ha misericordia per un uomo simile a lui, e prega per i propri peccati?'],
      ['5', 'Lui, che è soltanto carne, conserva rancore: chi perdonerà i suoi peccati?'],
      ['6', 'Ricordati della fine e smetti di odiare; ricordati della corruzione e della morte, e resta fedele ai comandamenti.'],
      ['7', "Ricordati dei comandamenti e non serbare rancore al prossimo; ricordati dell'alleanza dell'Altissimo, e passa sopra agli sbagli."],
    ],
  },
  sir35: {
    label: 'Siracide 35,12-14.16-18',
    verses: [
      ['12', 'Il Signore è giudice, e per lui non conta il prestigio delle persone.'],
      ['13', "Non è parziale a danno del povero, e ascolta la preghiera di chi ha subito un'ingiustizia."],
      ['14', "Non trascura la supplica dell'orfano, né la vedova quando sfoga il suo lamento."],
      ['16', 'Chi serve Dio come a lui piace sarà accolto, e la sua preghiera arriverà fino alle nubi.'],
      ['17', "La preghiera dell'umile attraversa le nubi: finché non è arrivata, egli non si dà pace,"],
      ['18', "e non smette finché l'Altissimo non interviene, per rendere giustizia ai giusti e fare ciò che è retto."],
    ],
  },
  bar5: {
    label: 'Baruc 5,1-9',
    verses: [
      ['1', 'Togliti, Gerusalemme, la veste del lutto e della tua afflizione, e indossa per sempre lo splendore della gloria che viene da Dio.'],
      ['2', "Avvolgiti nel manto della giustizia che viene da Dio, metti sul tuo capo il diadema della gloria dell'Eterno."],
      ['3', 'Dio infatti mostrerà il tuo splendore a ogni terra che è sotto il cielo.'],
      ['4', 'Da Dio sarai chiamata per sempre: «Pace della giustizia» e «Gloria della pietà».'],
      ['5', "Alzati, Gerusalemme, sta' in piedi sull'altura e guarda verso oriente: vedi i tuoi figli radunati, dal tramonto del sole fino al suo sorgere, per la parola del Santo, pieni di gioia perché Dio si è ricordato di loro."],
      ['6', 'Erano usciti da te a piedi, trascinati dai nemici; ma Dio li riconduce a te, portati con gloria come su un trono regale.'],
      ['7', 'Dio infatti ha ordinato che si abbassi ogni alta montagna e le colline eterne, e che si riempiano le valli per spianare la terra, perché Israele cammini sicuro nella gloria di Dio.'],
      ['8', 'Anche le foreste e ogni albero profumato hanno fatto ombra a Israele, per comando di Dio.'],
      ['9', 'Dio infatti guiderà Israele con gioia, alla luce della sua gloria, con la misericordia e la giustizia che vengono da lui.'],
    ],
  },
  sap1: {
    label: 'Sapienza 1,13-15; 2,23-24',
    verses: [
      ['1,13', 'Dio non ha fatto la morte, e non gode della rovina dei viventi.'],
      ['14', 'Egli ha creato ogni cosa perché esista; le creature del mondo portano salvezza, in esse non c\'è veleno di morte, e il regno dei morti non domina sulla terra.'],
      ['15', 'La giustizia infatti è immortale.'],
      ['2,23', "Sì, Dio ha creato l'uomo per una vita che non si corrompe, lo ha fatto immagine della propria eternità."],
      ['24', "Ma per l'invidia del diavolo la morte è entrata nel mondo, e la sperimentano quelli che stanno dalla sua parte."],
    ],
  },
  sap2: {
    label: 'Sapienza 2,12.17-20',
    verses: [
      ['12', "[Dicono gli empi:] «Tendiamo un agguato al giusto: per noi è scomodo, si oppone a quello che facciamo, ci rimprovera le colpe contro la legge e ci rinfaccia le mancanze contro l'educazione ricevuta."],
      ['17', 'Vediamo se le sue parole sono vere, mettiamo alla prova come andrà a finire.'],
      ['18', 'Se il giusto è figlio di Dio, Dio lo soccorrerà e lo libererà dalle mani degli avversari.'],
      ['19', 'Mettiamolo alla prova con insulti e tormenti, per conoscere la sua mitezza e saggiare la sua pazienza.'],
      ['20', 'Condanniamolo a una morte infame: tanto, a sentire lui, qualcuno verrà a soccorrerlo».'],
    ],
  },
  sap6: {
    label: 'Sapienza 6,12-16',
    verses: [
      ['12', 'La sapienza è luminosa e non sfiorisce; si lascia vedere facilmente da chi la ama e trovare da chi la cerca.'],
      ['13', 'Previene chi la desidera, facendosi conoscere per prima.'],
      ['14', 'Chi si alza presto per cercarla non farà fatica: la troverà seduta alla sua porta.'],
      ['15', 'Riflettere su di lei è intelligenza perfetta, e chi veglia per lei sarà presto senza affanni.'],
      ['16', 'Lei stessa va in cerca di quelli che sono degni di lei: sulle strade si mostra loro con benevolenza, e in ogni pensiero va loro incontro.'],
    ],
  },
  sap7: {
    label: 'Sapienza 7,7-11',
    verses: [
      ['7', 'Per questo ho pregato, e mi è stata data la prudenza; ho invocato, ed è venuto in me lo spirito di sapienza.'],
      ['8', "L'ho preferita a scettri e troni, e in confronto a lei ho stimato un nulla la ricchezza."],
      ['9', "Non l'ho paragonata a una pietra preziosa, perché tutto l'oro davanti a lei è un po' di sabbia, e l'argento, al suo confronto, vale come fango."],
      ['10', "L'ho amata più della salute e della bellezza, e ho scelto di averla al posto della luce, perché il suo splendore non si spegne."],
      ['11', "Insieme a lei mi sono venuti tutti i beni, e nelle sue mani c'è una ricchezza senza misura."],
    ],
  },
  sap9: {
    label: 'Sapienza 9,13-18',
    verses: [
      ['13', 'Quale uomo può conoscere il volere di Dio? Chi può immaginare che cosa vuole il Signore?'],
      ['14', 'I ragionamenti dei mortali sono timidi, e incerte le nostre riflessioni,'],
      ['15', "perché un corpo che si corrompe appesantisce l'anima, e la tenda d'argilla grava su una mente piena di pensieri."],
      ['16', 'A fatica immaginiamo le cose della terra, e con sforzo scopriamo quelle a portata di mano: ma chi ha mai esplorato le cose del cielo?'],
      ['17', "Chi avrebbe conosciuto il tuo volere, se tu non avessi dato la sapienza e non avessi mandato dall'alto il tuo santo spirito?"],
      ['18', 'Così sono stati raddrizzati i sentieri di chi vive sulla terra, gli uomini hanno imparato ciò che ti piace, e per mezzo della sapienza sono stati salvati.'],
    ],
  },
  sap11: {
    label: 'Sapienza 11,22–12,2',
    verses: [
      ['11,22', 'Tutto il mondo davanti a te è come un granello che fa pendere la bilancia, come una goccia di rugiada del mattino scesa sulla terra.'],
      ['23', 'Ma tu hai compassione di tutti, perché tutto puoi, e chiudi gli occhi sui peccati degli uomini perché si convertano.'],
      ['24', "Tu ami tutte le cose che esistono e non disprezzi nulla di ciò che hai fatto: se tu avessi odiato qualcosa, non l'avresti neppure formata."],
      ['25', "Come potrebbe restare in vita una cosa, se tu non l'avessi voluta? Come si conserverebbe, se tu non l'avessi chiamata?"],
      ['26', 'Tu risparmi tutte le cose, perché sono tue, Signore, amante della vita.'],
      ['12,1', 'Il tuo spirito, che non si corrompe, è in tutte le cose.'],
      ['2', 'Per questo correggi a poco a poco quelli che cadono; li avverti ricordando loro in che cosa peccano, perché, liberati dal male, credano in te, Signore.'],
    ],
  },
  sap12: {
    label: 'Sapienza 12,13.16-19',
    verses: [
      ['13', "Non c'è altro Dio fuori di te, che hai cura di tutti, a cui tu debba dimostrare di non aver giudicato ingiustamente."],
      ['16', 'La tua forza è principio di giustizia, e il fatto che sei padrone di tutti ti rende indulgente con tutti.'],
      ['17', "Mostri la tua forza quando non si crede alla pienezza del tuo potere, e in chi la conosce respingi l'insolenza."],
      ['18', 'Tu però, padrone della forza, giudichi con mitezza e ci governi con grande indulgenza, perché, quando vuoi, tu hai il potere.'],
      ['19', 'Con questo modo di agire hai insegnato al tuo popolo che il giusto deve amare gli uomini, e hai dato ai tuoi figli una buona speranza: dopo i peccati tu concedi il pentimento.'],
    ],
  },
  sap18: {
    label: 'Sapienza 18,6-9',
    verses: [
      ['6', 'Quella notte fu annunciata in anticipo ai nostri padri, perché, sapendo bene a quali giuramenti avevano creduto, stessero di buon animo.'],
      ['7', 'Il tuo popolo attendeva la salvezza dei giusti e la rovina dei nemici.'],
      ['8', 'Con ciò con cui punisti gli avversari hai dato gloria a noi, chiamandoci a te.'],
      ['9', 'In segreto i santi figli dei giusti offrivano sacrifici, e di comune accordo si imposero la legge divina: condividere allo stesso modo i beni e i pericoli, intonando già le lodi dei padri.'],
    ],
  },
  mac7: {
    label: '2 Maccabei 7,1-2.9-14',
    verses: [
      ['1', 'Accadde anche che sette fratelli, arrestati insieme alla madre, furono costretti dal re, a colpi di flagelli e di nerbate, a toccare carni di maiale, che la legge proibiva.'],
      ['2', 'Uno di loro, parlando per tutti, disse: «Che cosa vuoi chiedere o sapere da noi? Siamo pronti a morire piuttosto che trasgredire le leggi dei padri».'],
      ['9', "Il secondo, giunto all'ultimo respiro, disse: «Tu, malvagio, ci togli la vita presente; ma il re del mondo, dopo che saremo morti per le sue leggi, ci farà risorgere a una vita nuova ed eterna»."],
      ['10', 'Dopo di lui torturarono il terzo: alla richiesta, mise subito fuori la lingua, tese con coraggio le mani'],
      ['11', 'e disse con dignità: «Dal cielo ho ricevuto queste membra, per le sue leggi non me ne curo, e da lui spero di riaverle di nuovo».'],
      ['12', 'Lo stesso re e quelli che erano con lui restarono colpiti dal coraggio del giovane, che non teneva in nessun conto i dolori.'],
      ['13', 'Morto anche lui, torturarono allo stesso modo il quarto.'],
      ['14', 'E quando fu vicino alla fine, disse: «È bello morire per mano degli uomini, quando da Dio si aspetta la speranza di essere da lui di nuovo risuscitati. Ma per te non ci sarà risurrezione alla vita».'],
    ],
  },
  dan3: {
    label: 'Daniele 3,52-56',
    verses: [
      ['52', 'Benedetto sei tu, Signore, Dio dei nostri padri, degno di lode ed esaltato sopra tutto per i secoli; benedetto il nome santo della tua gloria, degno di ogni lode ed esaltato sopra tutto per i secoli.'],
      ['53', 'Benedetto sei tu nel tempio della tua santa gloria, degno di lode e glorioso sopra tutto per i secoli.'],
      ['54', 'Benedetto sei tu sul trono del tuo regno, degno di lode ed esaltato sopra tutto per i secoli.'],
      ['55', 'Benedetto sei tu che scruti gli abissi, seduto sui cherubini, degno di lode ed esaltato sopra tutto per i secoli.'],
      ['56', 'Benedetto sei tu nel firmamento del cielo, degno di lode e di gloria per i secoli.'],
    ],
  },
};
