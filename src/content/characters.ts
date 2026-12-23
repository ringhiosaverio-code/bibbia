import type { Character } from '@/types/content';
import { normalize } from '@/lib/text';

/**
 * Catalogo dei personaggi biblici che compaiono nelle storie.
 *
 * Ogni personaggio ha un aspetto fisso (`look`, vedi LOOKS in components/Figures.tsx): lo stesso volto, gli stessi abiti e
 * gli stessi colori in tutte le scene animate e in tutti gli stili. Le descrizioni («role») si basano sul testo biblico;
 * quando qualcosa è tradizione o ipotesi, lo dicono. I personaggi delle parabole (kind: 'parabola') sono figure di un
 * racconto di Gesù, non persone di cui la Bibbia riferisca la storia.
 * Il campo `characters` delle storie usa nomi diversi per la stessa figura («Pietro», «Simon Pietro»): `aliases` li riunisce.
 */
export const CHARACTERS: Character[] = [
  // ---------------------------------------------------------------- Antico Testamento · origini
  { id: 'adamo', name: 'Adamo', role: 'Il primo uomo del racconto della Genesi: Dio lo forma dalla terra e lo pone nel giardino di Eden.', look: 'adamo', testament: 'AT' },
  { id: 'eva', name: 'Eva', role: 'La prima donna del racconto della Genesi, moglie di Adamo.', look: 'eva', testament: 'AT' },
  { id: 'caino', name: 'Caino', role: 'Primo figlio di Adamo ed Eva, agricoltore; nel racconto uccide il fratello Abele.', look: 'caino', testament: 'AT' },
  { id: 'abele', name: 'Abele', role: 'Secondo figlio di Adamo ed Eva, pastore di greggi; Dio gradisce la sua offerta.', look: 'abele', testament: 'AT' },
  { id: 'noe', name: 'Noè', role: 'Uomo giusto del suo tempo: costruisce l\'arca e con la sua famiglia attraversa il diluvio.', look: 'noe', aliases: ['la famiglia di Noè'], testament: 'AT' },
  // ---------------------------------------------------------------- patriarchi
  { id: 'abramo', name: 'Abramo', role: 'Chiamato da Dio a lasciare la sua terra, riceve la promessa di una discendenza numerosa; padre di Isacco.', look: 'abramo', testament: 'AT' },
  { id: 'sara', name: 'Sara', role: 'Moglie di Abramo e madre di Isacco, nato quando lei era ormai anziana.', look: 'sara', testament: 'AT' },
  { id: 'agar', name: 'Agar', role: 'Serva egiziana di Sara; dà un figlio, Ismaele, ad Abramo e nel deserto è soccorsa da Dio.', look: 'agar', testament: 'AT' },
  { id: 'lot', name: 'Lot', role: 'Nipote di Abramo, che parte con lui verso la terra di Canaan.', look: 'lot', testament: 'AT' },
  { id: 'isacco', name: 'Isacco', role: 'Figlio della promessa di Abramo e Sara, sposo di Rebecca e padre di Giacobbe ed Esaù.', look: 'isacco', testament: 'AT' },
  { id: 'rebecca', name: 'Rebecca', role: 'Sposa di Isacco, madre dei gemelli Esaù e Giacobbe.', look: 'rebecca', testament: 'AT' },
  { id: 'labano', name: 'Labano', role: 'Fratello di Rebecca, che nel racconto accoglie il servo di Abramo venuto a cercare una sposa per Isacco.', look: 'labano', testament: 'AT' },
  { id: 'giacobbe', name: 'Giacobbe', role: 'Figlio di Isacco; dopo la lotta presso il torrente Iabbok riceve il nome Israele. Dai suoi dodici figli nascono le tribù d\'Israele.', look: 'giacobbe', testament: 'AT' },
  { id: 'esau', name: 'Esaù', role: 'Fratello gemello di Giacobbe, cacciatore, primogenito di Isacco.', look: 'esau', testament: 'AT' },
  { id: 'giuseppe', name: 'Giuseppe, figlio di Giacobbe', role: 'Venduto dai fratelli e portato in Egitto; diventa governatore e, anni dopo, perdona chi lo aveva tradito.', look: 'giuseppe', aliases: ['Giuseppe'], testament: 'AT' },
  { id: 'ruben', name: 'Ruben', role: 'Il primogenito di Giacobbe, tra i fratelli di Giuseppe.', look: 'fratello', testament: 'AT' },
  { id: 'giuda-figlio-di-giacobbe', name: 'Giuda, figlio di Giacobbe', role: 'Uno dei fratelli di Giuseppe: propone di venderlo agli Ismaeliti e, anni dopo, si offre al suo posto per salvare Beniamino.', look: 'fratello2', aliases: ['Giuda'], testament: 'AT' },
  { id: 'beniamino', name: 'Beniamino', role: 'Il più giovane dei figli di Giacobbe e fratello di Giuseppe.', look: 'giovane', testament: 'AT' },
  { id: 'potifar', name: 'Potifar', role: 'Ufficiale del faraone e capo delle guardie, che compra Giuseppe in Egitto.', look: 'potifar', testament: 'AT' },
  // ---------------------------------------------------------------- Mosè e l'Esodo
  { id: 'faraone', name: 'Il faraone', role: 'Il re d\'Egitto nei racconti di Giuseppe e di Mosè: sono faraoni diversi e la Bibbia non ne dice il nome.', look: 'faraone', aliases: ['il faraone', 'Faraone'], testament: 'AT' },
  { id: 'mose', name: 'Mosè', role: 'Guida il popolo d\'Israele fuori dall\'Egitto e, sul Sinai, riceve la Legge.', look: 'mose', testament: 'AT' },
  { id: 'aaronne', name: 'Aaronne', role: 'Fratello di Mosè e suo portavoce davanti al faraone; primo sommo sacerdote d\'Israele.', look: 'aaronne', testament: 'AT' },
  { id: 'miriam', name: 'Miriam', role: 'Sorella di Mosè e di Aaronne; dopo il passaggio del mar Rosso guida le donne nel canto.', look: 'miriam', aliases: ['Maria (Miriam)'], testament: 'AT' },
  { id: 'israeliti', name: 'Gli Israeliti', role: 'Il popolo che discende da Giacobbe (Israele): protagonista dell\'Esodo e di gran parte dell\'Antico Testamento.', look: 'persona', aliases: ['gli Israeliti', 'il popolo d\'Israele'], kind: 'gruppo', testament: 'AT' },
  // ---------------------------------------------------------------- giudici e re
  { id: 'giosue', name: 'Giosuè', role: 'Collaboratore di Mosè e suo successore: guida il popolo nella terra promessa, a cominciare da Gerico.', look: 'giosue', testament: 'AT' },
  { id: 'rahab', name: 'Rahab', role: 'Donna di Gerico che nasconde gli esploratori mandati da Giosuè e salva la sua famiglia.', look: 'rahab', testament: 'AT' },
  { id: 'gedeone', name: 'Gedeone', role: 'Giudice d\'Israele: con trecento uomini affronta l\'esercito dei Madianiti.', look: 'gedeone', testament: 'AT' },
  { id: 'sansone', name: 'Sansone', role: 'Giudice d\'Israele noto per la sua forza, consacrato a Dio fin dalla nascita.', look: 'sansone', testament: 'AT' },
  { id: 'dalila', name: 'Dalila', role: 'Donna della valle di Sorek di cui Sansone si innamora; i principi filistei le chiedono di scoprire il segreto della sua forza.', look: 'dalila', testament: 'AT' },
  { id: 'manoa', name: 'Manoa', role: 'Uomo della tribù di Dan, padre di Sansone.', look: 'padre', testament: 'AT' },
  { id: 'rut', name: 'Rut', role: 'Straniera di Moab che resta accanto alla suocera Naomi e, a Betlemme, sposa Boaz.', look: 'rut', aliases: ['Rut (Ruth)'], testament: 'AT' },
  { id: 'naomi', name: 'Naomi', role: 'Donna di Betlemme rimasta vedova in terra straniera, suocera di Rut.', look: 'naomi', testament: 'AT' },
  { id: 'orpa', name: 'Orpa', role: 'Nuora moabita di Naomi: dopo la morte del marito torna dal suo popolo.', look: 'orpa', testament: 'AT' },
  { id: 'boaz', name: 'Boaz', role: 'Agricoltore di Betlemme, parente del marito di Naomi: accoglie Rut nel suo campo e la sposa.', look: 'boaz', testament: 'AT' },
  { id: 'eli', name: 'Eli', role: 'Sacerdote del santuario di Silo, dove cresce il piccolo Samuele.', look: 'eli', testament: 'AT' },
  { id: 'samuele', name: 'Samuele', role: 'Profeta e giudice: chiamato da Dio quando era ragazzo, unge Saul e poi Davide come re.', look: 'samuele', testament: 'AT' },
  { id: 'kis', name: 'Kis', role: 'Uomo della tribù di Beniamino, padre di Saul.', look: 'padre', testament: 'AT' },
  { id: 'saul', name: 'Saul', role: 'Il primo re d\'Israele, unto da Samuele.', look: 'saul', testament: 'AT' },
  { id: 'davide', name: 'Davide', role: 'Giovane pastore di Betlemme, poi re d\'Israele; musicista e poeta, a lui sono attribuiti molti salmi.', look: 'davide', testament: 'AT' },
  { id: 'golia', name: 'Golia', role: 'Guerriero filisteo di Gat che sfida l\'esercito d\'Israele.', look: 'golia', testament: 'AT' },
  { id: 'gionata', name: 'Gionata', role: 'Figlio del re Saul e amico fedele di Davide.', look: 'gionata', testament: 'AT' },
  { id: 'mefiboset', name: 'Mefiboset', role: 'Figlio di Gionata, accolto da Davide alla sua tavola.', look: 'mefibosheth', testament: 'AT' },
  { id: 'salomone', name: 'Salomone', role: 'Figlio di Davide e re d\'Israele: chiede a Dio un cuore intelligente e costruisce il tempio di Gerusalemme.', look: 'salomone', testament: 'AT' },
  { id: 'regina-di-sceba', name: 'La regina di Sceba', role: 'Viene da lontano per verificare di persona la fama di sapienza di Salomone.', look: 'reginasceba', aliases: ['la regina di Sceba'], testament: 'AT' },
  { id: 'hiram', name: 'Hiram, re di Tiro', role: 'Amico di Davide e poi di Salomone: gli fornisce il legname per il tempio.', look: 'hiram', aliases: ['Hiram re di Tiro'], testament: 'AT' },
  // ---------------------------------------------------------------- profeti
  { id: 'elia', name: 'Elia', role: 'Profeta del regno del nord ai tempi del re Acab: sul Carmelo sfida i profeti di Baal e sull\'Oreb ascolta Dio nel silenzio.', look: 'elia', testament: 'AT' },
  { id: 'acab', name: 'Acab', role: 'Re d\'Israele (regno del nord), marito di Gezabele.', look: 'acab', aliases: ['Achab'], testament: 'AT' },
  { id: 'gezabele', name: 'Gezabele', role: 'Moglie del re Acab: sostiene il culto di Baal e perseguita i profeti del Signore.', look: 'izebel', testament: 'AT' },
  { id: 'vedova-di-sarepta', name: 'La vedova di Sarepta', role: 'Donna fenicia che durante la carestia ospita Elia e condivide con lui l\'ultimo po\' di farina.', look: 'vedova', aliases: ['la vedova di Sarepta'], testament: 'AT' },
  { id: 'eliseo', name: 'Eliseo', role: 'Successore di Elia: profeta noto per i gesti di compassione verso chi è povero o malato.', look: 'eliseo', testament: 'AT' },
  { id: 'ghecazi', name: 'Ghecazi', role: 'Servo di Eliseo: dopo la guarigione di Naaman corre a farsi dare di nascosto argento e vesti, e ne paga le conseguenze.', look: 'servo', testament: 'AT' },
  { id: 'naaman', name: 'Naaman', role: 'Comandante dell\'esercito del re di Siria, malato di lebbra: ascolta il consiglio di una giovane serva e si fa curare in Israele.', look: 'siro', testament: 'AT' },
  { id: 'isaia', name: 'Isaia', role: 'Profeta di Gerusalemme; il libro che porta il suo nome è uno dei grandi libri profetici.', look: 'isaia', testament: 'AT' },
  { id: 'giona', name: 'Giona', role: 'Profeta mandato da Dio a Ninive; tenta di fuggire e finisce nel mare, poi nel ventre di un grosso pesce.', look: 'giona', testament: 'AT' },
  { id: 'daniele', name: 'Daniele', role: 'Giovane giudeo deportato a Babilonia, al servizio dei re; resta fedele a Dio anche sotto minaccia.', look: 'daniele', testament: 'AT' },
  { id: 'sadrac-mesac-abdenego', name: 'Sadrac, Mesac e Abdenego', role: 'Tre giovani giudei a Babilonia, amici di Daniele: rifiutano di adorare la statua del re e vengono gettati in una fornace ardente.', look: 'giovane2', aliases: ['Shadrac, Meshac e Abednego'], kind: 'gruppo', testament: 'AT' },
  { id: 'il-quarto-uomo', name: 'Il quarto uomo nella fornace', aliases: ['il quarto uomo'], role: 'Nabucodonosor vede nel fuoco quattro uomini che camminano liberi; il quarto, dice, è simile a un figlio degli dèi (Daniele 3:25).', look: 'quarto', testament: 'AT' },
  { id: 'nabucodonosor', name: 'Nabucodonosor', role: 'Re di Babilonia che deporta i giudei e fa costruire la grande statua d\'oro.', look: 'nebucadnetsar', aliases: ['il re Nabucodonosor'], testament: 'AT' },
  { id: 'dario', name: 'Dario', role: 'Re nel libro di Daniele; per legge fa gettare Daniele nella fossa dei leoni, ma spera che il suo Dio lo salvi.', look: 'dario', aliases: ['il re Dario'], testament: 'AT' },
  { id: 'ester', name: 'Ester', role: 'Giovane ebrea divenuta regina di Persia: rischia la vita per intercedere a favore del suo popolo.', look: 'ester', testament: 'AT' },
  { id: 'mardocheo', name: 'Mardocheo', role: 'Giudeo che ha allevato Ester come una figlia; resta saldo davanti ai piani di Haman.', look: 'mardocheo', testament: 'AT' },
  { id: 'haman', name: 'Haman', role: 'Alto funzionario del re Assuero che trama contro il popolo ebraico.', look: 'haman', testament: 'AT' },
  { id: 'assuero', name: 'Assuero', role: 'Re di Persia, sposo di Ester.', look: 'assuero', aliases: ['il re Assuero'], testament: 'AT' },
  { id: 'neemia', name: 'Neemia', role: 'Coppiere del re di Persia: ottiene di tornare a Gerusalemme e guida la ricostruzione delle sue mura.', look: 'neemia', testament: 'AT' },
  { id: 'artaserse', name: 'Artaserse', role: 'Re di Persia che permette a Neemia di tornare a Gerusalemme.', look: 'artaserse', aliases: ['il re Artaserse'], testament: 'AT' },
  { id: 'esdra', name: 'Esdra', role: 'Sacerdote e scriba: a Gerusalemme legge al popolo il libro della Legge.', look: 'sacerdote', testament: 'AT' },
  { id: 'sanballat', name: 'Sanballat', role: 'Avversario di Neemia, detto l\'Horonita: si fa beffe della ricostruzione delle mura di Gerusalemme.', look: 'nemico', aliases: ['Samballat'], testament: 'AT' },
  { id: 'tobia', name: 'Tobia l\'Ammonita', role: 'Avversario di Neemia, detto l\'Ammonita: con Sanballat deride e ostacola la ricostruzione delle mura.', look: 'nemico2', aliases: ['Tobia'], testament: 'AT' },
  { id: 'giobbe', name: 'Giobbe', role: 'Uomo giusto che perde beni e figli e si ammala; lotta con le sue domande davanti a Dio.', look: 'giobbe', testament: 'AT' },
  { id: 'eliu', name: 'Eliu', role: 'Il più giovane degli interlocutori di Giobbe: parla solo dopo i tre amici.', look: 'giovane', testament: 'AT' },
  { id: 'amici-di-giobbe', name: 'I tre amici di Giobbe', role: 'Elifaz, Bildad e Sofar: vengono a consolare Giobbe e finiscono per discutere con lui sul perché della sua sofferenza.', look: 'amico', aliases: ['i tre amici'], kind: 'gruppo', testament: 'AT' },
  { id: 'angelo-del-signore', name: 'L\'angelo del Signore', role: 'Messaggero di Dio che appare in molti racconti: la parola angelo significa messaggero.', look: 'angelo', aliases: ['l\'angelo del Signore', 'angelo del Signore'], testament: 'AT+NT' },
  // ---------------------------------------------------------------- Nuovo Testamento · infanzia
  { id: 'gesu', name: 'Gesù', role: 'Gesù di Nazaret: per i cristiani il Cristo, il Figlio di Dio; protagonista dei quattro Vangeli.', look: 'gesu', aliases: ['Gesù risorto', 'Gesù dodicenne', 'il bambino Gesù'], testament: 'NT' },
  { id: 'maria-madre-di-gesu', name: 'Maria, madre di Gesù', role: 'Giovane donna di Nazaret che accoglie l\'annuncio dell\'angelo e diventa madre di Gesù.', look: 'mariamadre', aliases: ['Maria', 'Maria sua madre', 'Maria madre di Gesù'], testament: 'NT' },
  { id: 'giuseppe-sposo-di-maria', name: 'Giuseppe, sposo di Maria', role: 'Discendente di Davide, sposo di Maria e, secondo i Vangeli, padre legale di Gesù.', look: 'giuseppesposo', aliases: ['Giuseppe'], testament: 'NT' },
  { id: 'elisabetta', name: 'Elisabetta', role: 'Parente di Maria, moglie del sacerdote Zaccaria e madre di Giovanni il Battista.', look: 'elisabetta', testament: 'NT' },
  { id: 'zaccaria', name: 'Zaccaria', role: 'Sacerdote del tempio, sposo di Elisabetta e padre di Giovanni il Battista.', look: 'sacerdote', testament: 'NT' },
  { id: 'angelo-gabriele', name: 'L\'angelo Gabriele', role: 'Il messaggero di Dio che annuncia a Maria la nascita di Gesù.', look: 'angelo', aliases: ['l\'angelo Gabriele'], testament: 'NT' },
  { id: 'giovanni-battista', name: 'Giovanni il Battista', role: 'Profeta che battezza nel Giordano e prepara la strada a Gesù.', look: 'battista', aliases: ['Giovanni Battista', 'Giovanni (non ancora nato)'], testament: 'NT' },
  { id: 'pastori', name: 'I pastori di Betlemme', role: 'Pastori nei campi presso Betlemme: ricevono dagli angeli l\'annuncio della nascita di Gesù.', look: 'pastore', aliases: ['i pastori'], kind: 'gruppo', testament: 'NT' },
  { id: 'magi', name: 'I Magi', role: 'Sapienti venuti dall\'Oriente, guidati da una stella, per rendere omaggio al bambino. Il Vangelo non dice quanti fossero.', look: 'mago', aliases: ['i magi'], kind: 'gruppo', testament: 'NT' },
  { id: 'erode', name: 'Il re Erode', role: 'Re della Giudea quando nasce Gesù (gli storici lo identificano con Erode il Grande); si allarma quando i Magi chiedono dove sia il re dei Giudei.', look: 'erode', aliases: ['il re Erode'], testament: 'NT' },
  // ---------------------------------------------------------------- discepoli
  { id: 'pietro', name: 'Pietro', role: 'Pescatore del lago di Galilea chiamato da Gesù, uno dei Dodici; si chiama Simone e Gesù lo soprannomina Pietro (Cefa).', look: 'pietro', aliases: ['Simon Pietro', 'Simone'], testament: 'NT' },
  { id: 'andrea', name: 'Andrea', role: 'Fratello di Pietro, pescatore e discepolo di Gesù, uno dei Dodici.', look: 'andrea', testament: 'NT' },
  { id: 'giacomo', name: 'Giacomo', role: 'Figlio di Zebedeo e fratello di Giovanni, pescatore e uno dei Dodici.', look: 'giacomo', testament: 'NT' },
  { id: 'giovanni', name: 'Giovanni, figlio di Zebedeo', role: 'Pescatore, fratello di Giacomo e uno dei Dodici. Una tradizione antica lo identifica con il discepolo amato del quarto Vangelo, che il testo non nomina.', look: 'giovanni', aliases: ['Giovanni', 'Giovanni, il discepolo amato', 'il discepolo amato'], testament: 'NT' },
  { id: 'filippo', name: 'Filippo', role: 'Discepolo di Gesù originario di Betsaida, la città di Andrea e Pietro; uno dei Dodici.', look: 'filippo', testament: 'NT' },
  { id: 'natanaele', name: 'Natanaele', role: 'Amico di Filippo, di Cana di Galilea: dubita che da Nazaret possa venire qualcosa di buono, ma va a vedere.', look: 'discepolo3', testament: 'NT' },
  { id: 'tommaso', name: 'Tommaso', role: 'Uno dei Dodici, detto Didimo (gemello); non crede alla risurrezione finché non incontra il Risorto.', look: 'tommaso', testament: 'NT' },
  { id: 'giuda-iscariota', name: 'Giuda Iscariota', role: 'Uno dei Dodici, che consegna Gesù ai capi dei sacerdoti.', look: 'giuda', aliases: ['Giuda'], testament: 'NT' },
  { id: 'cleopa', name: 'Cleopa', role: 'Uno dei due discepoli che camminano verso Emmaus il giorno di Pasqua e riconoscono Gesù allo spezzare del pane.', look: 'cleopa', aliases: ['i discepoli di Emmaus'], testament: 'NT' },
  { id: 'discepoli', name: 'I discepoli di Gesù', role: 'La cerchia di chi segue Gesù; tra loro i Dodici, chiamati anche apostoli.', look: 'discepolo', aliases: ['i discepoli', 'gli apostoli', 'i dodici', 'gli undici'], kind: 'gruppo', testament: 'NT' },
  { id: 'filippo-evangelista', name: 'Filippo, l\'evangelista', role: 'Uno dei sette scelti a Gerusalemme per il servizio ai bisognosi (Atti 6:5); porta il Vangelo in Samaria e incontra il ministro etiope. Non è lo stesso Filippo dei Dodici.', look: 'filippo', testament: 'NT' },
  // ---------------------------------------------------------------- amici e persone incontrate da Gesù
  { id: 'marta', name: 'Marta', role: 'Sorella di Maria e di Lazzaro, a Betania: accoglie Gesù in casa sua.', look: 'marta', testament: 'NT' },
  { id: 'maria-di-betania', name: 'Maria di Betania', role: 'Sorella di Marta e di Lazzaro: ascolta Gesù seduta ai suoi piedi.', look: 'maria', testament: 'NT' },
  { id: 'lazzaro', name: 'Lazzaro', role: 'Fratello di Marta e Maria, amico di Gesù, che Gesù richiama alla vita.', look: 'lazzaro', testament: 'NT' },
  { id: 'maria-maddalena', name: 'Maria Maddalena', role: 'Discepola di Gesù, detta Maddalena (forse da Magdala, sul lago di Galilea): presente sotto la croce e al sepolcro, è tra le prime testimoni del Risorto.', look: 'maddalena', aliases: ['Maria Maddalena e l\'altra Maria'], testament: 'NT' },
  { id: 'nicodemo', name: 'Nicodemo', role: 'Fariseo e membro del sinedrio: incontra Gesù di notte e più tardi porta gli aromi per la sua sepoltura.', look: 'nicodemo', testament: 'NT' },
  { id: 'zaccheo', name: 'Zaccheo', role: 'Capo dei pubblicani di Gerico, piccolo di statura: sale su un sicomoro per vedere Gesù.', look: 'zaccheo', testament: 'NT' },
  { id: 'bartimeo', name: 'Bartimeo', role: 'Mendicante cieco di Gerico che grida a Gesù e riacquista la vista.', look: 'bartimeo', testament: 'NT' },
  { id: 'samaritana', name: 'La donna samaritana', role: 'Donna di Samaria che incontra Gesù al pozzo di Sicar e parla con lui.', look: 'samaritana', aliases: ['la donna samaritana'], testament: 'NT' },
  { id: 'simone-il-fariseo', name: 'Simone il fariseo', role: 'Fariseo che invita Gesù a pranzo e vede una donna bagnargli i piedi di lacrime.', look: 'fariseo', testament: 'NT' },
  { id: 'giairo', name: 'Giairo', role: 'Capo della sinagoga che supplica Gesù di salvare la figlia malata.', look: 'iairo', testament: 'NT' },
  { id: 'figlia-di-giairo', name: 'La figlia di Giairo', role: 'Ragazza di dodici anni che Gesù prende per mano e rialza.', look: 'ragazza', aliases: ['la figlia di Giairo'], testament: 'NT' },
  { id: 'donna-con-emorragia', name: 'La donna con l\'emorragia', role: 'Donna malata da dodici anni: tocca il mantello di Gesù, convinta di poter guarire.', look: 'emorroissa', aliases: ['la donna malata da dodici anni'], testament: 'NT' },
  { id: 'centurione-di-cafarnao', name: 'Il centurione di Cafarnao', role: 'Ufficiale romano che chiede a Gesù di guarire il suo servo e si dice indegno di riceverlo in casa.', look: 'centurione', testament: 'NT' },
  { id: 'servo-del-centurione', name: 'Il servo del centurione', role: 'Il servo malato per cui il centurione chiede aiuto a Gesù.', look: 'servo', aliases: ['il servo malato'], testament: 'NT' },
  { id: 'lebbroso', name: 'Il lebbroso', role: 'Uomo malato di lebbra che si inginocchia davanti a Gesù e chiede di essere guarito.', look: 'lebbroso', aliases: ['il lebbroso'], testament: 'NT' },
  { id: 'paralitico', name: 'Il paralitico', role: 'Uomo paralizzato che quattro amici calano dal tetto davanti a Gesù.', look: 'paralitico', aliases: ['il paralitico'], testament: 'NT' },
  { id: 'cieco-nato', name: 'Il cieco nato', role: 'Uomo cieco fin dalla nascita, a cui Gesù dona la vista a Gerusalemme.', look: 'cieconato', aliases: ['il cieco nato'], testament: 'NT' },
  { id: 'giovane-ricco', name: 'Il giovane ricco', role: 'Giovane osservante e ricco che chiede a Gesù come ottenere la vita eterna.', look: 'giovanericco', aliases: ['il giovane ricco'], testament: 'NT' },
  { id: 'samaritano-guarito', name: 'Il lebbroso samaritano', role: 'Uno dei dieci lebbrosi guariti: l\'unico che torna a ringraziare Gesù, ed è un samaritano.', look: 'samaritanoguarito', testament: 'NT' },
  // ---------------------------------------------------------------- passione e risurrezione
  { id: 'giuseppe-d-arimatea', name: 'Giuseppe d\'Arimatea', role: 'Membro del sinedrio e discepolo di Gesù: chiede a Pilato il corpo di Gesù e lo depone in un sepolcro nuovo.', look: 'arimatea', testament: 'NT' },
  { id: 'pilato', name: 'Ponzio Pilato', role: 'Governatore romano della Giudea, davanti al quale Gesù viene portato e condannato.', look: 'pilato', aliases: ['Pilato', 'Ponzio Pilato'], testament: 'NT' },
  { id: 'barabba', name: 'Barabba', role: 'Prigioniero che la folla chiede di liberare al posto di Gesù.', look: 'barabba', testament: 'NT' },
  { id: 'simone-di-cirene', name: 'Simone di Cirene', role: 'Uomo di Cirene, costretto dai soldati a portare la croce di Gesù.', look: 'cirene', testament: 'NT' },
  { id: 'malfattore-pentito', name: 'Il malfattore pentito', role: 'Uno dei due crocifissi con Gesù: gli chiede di ricordarsi di lui e riceve una promessa (Luca 23:39-43).', look: 'malfattore', aliases: ['il malfattore pentito'], testament: 'NT' },
  { id: 'centurione-della-croce', name: 'Il centurione sotto la croce', role: 'Ufficiale romano presente alla crocifissione: vedendo come muore Gesù dice che era davvero il Figlio di Dio (Marco 15:39, Matteo 27:54); in Luca dice che era un uomo giusto (23:47).', look: 'centurione2', testament: 'NT' },
  // ---------------------------------------------------------------- Atti
  { id: 'uomo-zoppo', name: 'L\'uomo zoppo alla porta Bella', role: 'Zoppo dalla nascita, ogni giorno deposto all\'ingresso del tempio per chiedere l\'elemosina; Pietro e Giovanni lo fanno rialzare.', look: 'paralitico', aliases: ['l\'uomo zoppo dalla nascita'], testament: 'NT' },
  { id: 'stefano', name: 'Stefano', role: 'Uno dei sette scelti per il servizio ai bisognosi, uomo pieno di fede; secondo gli Atti è il primo a morire per la fede in Gesù.', look: 'stefano', testament: 'NT' },
  { id: 'paolo', name: 'Paolo (Saulo)', role: 'Fariseo di Tarso, prima persecutore dei cristiani; dopo l\'incontro con Gesù sulla via di Damasco diventa apostolo e viaggia per annunciare il Vangelo. Saulo, chiamato anche Paolo (Atti 13:9).', look: 'paolo', aliases: ['Paolo', 'Saulo', 'Saulo (Paolo)'], testament: 'NT' },
  { id: 'anania', name: 'Anania', role: 'Discepolo di Damasco che Dio manda da Saulo per imporgli le mani.', look: 'anania', testament: 'NT' },
  { id: 'ministro-etiope', name: 'Il ministro etiope', role: 'Eunuco etiope, sovrintendente ai tesori della regina Candace: tornando da Gerusalemme legge il profeta Isaia e incontra Filippo.', look: 'ufficiale', aliases: ['il ministro etiope'], testament: 'NT' },
  { id: 'candace', name: 'La regina Candace', role: 'Regina degli Etiopi, di cui il ministro era sovrintendente ai tesori. Secondo gli storici Candace (Kandake) era il titolo delle regine del regno di Kush, non un nome proprio.', look: 'candace', aliases: ['la regina Candace'], testament: 'NT' },
  { id: 'sila', name: 'Sila', role: 'Collaboratore di Paolo nel secondo viaggio, imprigionato con lui a Filippi.', look: 'sila', testament: 'NT' },
  { id: 'carceriere', name: 'Il carceriere di Filippi', role: 'Guardia della prigione di Filippi: dopo il terremoto chiede a Paolo e Sila che cosa fare per essere salvato.', look: 'carceriere', aliases: ['il carceriere'], testament: 'NT' },
  { id: 'giulio-il-centurione', name: 'Giulio, il centurione', role: 'Ufficiale romano incaricato di condurre Paolo a Roma: lo tratta con umanità.', look: 'centurione2', aliases: ['Giulio, il centurione'], testament: 'NT' },
  { id: 'aristarco', name: 'Aristarco', role: 'Macedone di Tessalonica, compagno di viaggio di Paolo verso Roma.', look: 'aristarco', testament: 'NT' },
  // ---------------------------------------------------------------- figure delle parabole di Gesù
  { id: 'padre-misericordioso', name: 'Il padre (parabola)', role: 'Il padre della parabola del figlio perduto (Luca 15:11-32): vede da lontano il figlio che torna e gli corre incontro.', look: 'padre', aliases: ['il padre'], kind: 'parabola', testament: 'NT' },
  { id: 'figlio-minore', name: 'Il figlio minore (parabola)', role: 'Il figlio che chiede la sua parte di eredità, la spreca e poi decide di tornare a casa.', look: 'figliostracci', aliases: ['il figlio minore'], kind: 'parabola', testament: 'NT' },
  { id: 'figlio-maggiore', name: 'Il figlio maggiore (parabola)', role: 'Il fratello rimasto a casa, che si sdegna quando il padre fa festa per il ritorno del minore.', look: 'maggiore', aliases: ['il figlio maggiore'], kind: 'parabola', testament: 'NT' },
  { id: 'buon-samaritano', name: 'Il buon samaritano (parabola)', role: 'Il viaggiatore samaritano che, nella parabola di Luca 10, si ferma a soccorrere un uomo ferito sulla strada.', look: 'buonsamaritano', aliases: ['il samaritano', 'un samaritano'], kind: 'parabola', testament: 'NT' },
  { id: 'seminatore', name: 'Il seminatore (parabola)', role: 'Colui che esce a seminare: una parte del seme cade sulla strada, tra le pietre, tra le spine, una nella terra buona.', look: 'seminatore', aliases: ['il seminatore'], kind: 'parabola', testament: 'NT' },
  { id: 'pastore-della-parabola', name: 'Il pastore (parabola)', role: 'Il pastore che lascia le novantanove pecore per cercare quella smarrita.', look: 'pastore2', aliases: ['il pastore'], kind: 'parabola', testament: 'NT' },
  { id: 'fariseo-della-parabola', name: 'Il fariseo (parabola)', role: 'Uno dei due uomini che salgono al tempio a pregare, nella parabola di Luca 18:9-14.', look: 'fariseo2', aliases: ['il fariseo'], kind: 'parabola', testament: 'NT' },
  { id: 'pubblicano-della-parabola', name: 'Il pubblicano (parabola)', role: 'L\'altro uomo della parabola: si ferma lontano e prega battendosi il petto.', look: 'pubblicano', aliases: ['il pubblicano'], kind: 'parabola', testament: 'NT' },
];

/** Storie in cui un nome ambiguo indica una persona diversa da quella indicata dall'alias: storia → nome nel campo `characters` → id */
export const CHARACTER_OVERRIDES: Record<string, Record<string, string>> = {
  'marta-e-maria': { Maria: 'maria-di-betania' },
  'filippo-e-l-eunuco': { Filippo: 'filippo-evangelista' },
  'servo-del-centurione': { 'il centurione': 'centurione-di-cafarnao' },
  crocifissione: { 'il centurione': 'centurione-della-croce' },
  'dieci-lebbrosi': { 'il samaritano': 'samaritano-guarito' },
};

/** Voci del campo `characters` che indicano più persone insieme */
export const CHARACTER_GROUPS: Record<string, string[]> = {
  'Giacomo e Giovanni': ['giacomo', 'giovanni'],
  'Pietro e Giovanni': ['pietro', 'giovanni'],
  'Pietro, Giacomo e Giovanni': ['pietro', 'giacomo', 'giovanni'],
};

export const CHARACTER_BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]));

const keyOf = (testament: 'AT' | 'NT', name: string) => `${testament}|${normalize(name)}`;

/** nome (nome stesso e alias) → id, separatamente per Antico e Nuovo Testamento */
const BY_NAME = (() => {
  const m = new Map<string, string>();
  for (const c of CHARACTERS) {
    const tests = c.testament === 'AT+NT' ? (['AT', 'NT'] as const) : ([c.testament] as const);
    for (const t of tests) for (const n of [c.name, ...(c.aliases ?? [])]) m.set(keyOf(t, n), c.id);
  }
  return m;
})();

/** Id dei personaggi del catalogo che compaiono in una storia (senza ripetizioni, nell'ordine del campo `characters`). */
export function characterIdsOf(story: { id: string; testament: 'AT' | 'NT'; characters: string[] }): string[] {
  const out: string[] = [];
  const add = (id: string | undefined) => {
    if (id && !out.includes(id)) out.push(id);
  };
  for (const raw of story.characters) {
    const override = CHARACTER_OVERRIDES[story.id]?.[raw];
    if (override) add(override);
    else if (CHARACTER_GROUPS[raw]) CHARACTER_GROUPS[raw].forEach(add);
    else add(BY_NAME.get(keyOf(story.testament, raw)));
  }
  return out;
}

/** Voci del campo `characters` che non corrispondono a un personaggio del catalogo (folle, soldati, «Dio»…). */
export function otherCharactersOf(story: { id: string; testament: 'AT' | 'NT'; characters: string[] }): string[] {
  return story.characters.filter((raw) => {
    if (CHARACTER_OVERRIDES[story.id]?.[raw] || CHARACTER_GROUPS[raw]) return false;
    return !BY_NAME.has(keyOf(story.testament, raw));
  });
}
