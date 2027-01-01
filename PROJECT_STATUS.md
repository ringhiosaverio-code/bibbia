# PROJECT_STATUS – La Parola

Stato del progetto dopo l'ultimo ciclo di lavoro: **tutti i 150 Salmi con la loro scheda e nuova voce per le letture**.
Data: 31 dicembre 2026. Ramo: `claude/charming-ritchie-ycd8a0`, che è il ramo principale del repository: ogni push esegue test e build con GitHub Actions e pubblica il sito (https://ringhiosaverio-code.github.io/bibbia/).

## Tutti i 150 Salmi (31 dicembre 2026)

- Aggiunte 125 schede (`src/content/salmi/`): ora tutti i Salmi hanno spiegazione semplice, versetto chiave, momenti in cui leggerli e una preghiera originale (non presentata come testo biblico). Le citazioni tra «» sono controllate da un test sul testo della Riveduta.
- Due argomenti nuovi per cercarli: **ansia** e **solitudine**.
- Elenco leggero con l'app (`src/generated/salmi.json`), schede complete caricate solo quando servono (`src/content/loadPsalm.ts`): i dati della Home sono scesi da 139 a 132 kB (compressi).
- **Voce delle letture** (scelta il 31 dicembre): timbro sintetico Kokoro «Heart» (`scripts/video-audio/voce-letture.wav`), per Salmi, preghiere, racconti, versetti e Messe fino al 27 novembre 2027, fine dell'anno liturgico B (le risposte dell'assemblea: `scripts/video-audio/coro.py`; le formule che si ripetono si riusano dalle prese venute bene: `scripts/video-audio/formule.py`, `studio/materiali/formule`). Per l'anno C servono prima i testi originali. I cartoni restano con «Sara».
- **Controllo delle registrazioni**: ogni frase è confrontata con quello che il riconoscimento vocale Whisper capisce; i passaggi dubbi sono stati riascoltati in automatico e quelli pronunciati male rigenerati o sostituiti con la stessa formula venuta bene. Nessuna persona ha ascoltato tutte le registrazioni (17 ore): se una parola suona strana, va segnalata con il titolo della lettura.
- **Velocità**: i tasti «Ascolta» partivano da 0,95×, che deforma un poco la voce registrata: ora 1× (chi non aveva cambiato l'impostazione passa a 1×). Nel lettore le velocità sono 1×, 1,05×, 1,1×, 1,15× (tolte 0,9× e 1,3×).
- Le raccolte scaricate per l'ascolto senza rete vanno scaricate di nuovo per avere la voce nuova.

## Il mio momento, apertura, cartoni senza rete, 4 cartoni nuovi (31 dicembre 2026)

- **«Il mio momento»** (`/il-mio-momento`, anche dalla Home): si sceglie come ci si sente o «Prima di una partita» e parte un percorso di circa 5 minuti: respiro, versetto, cartone o audio, preghiera, riga nel diario. Usa solo contenuti già presenti.
- **Apertura**: codice diviso in parti. Il primo blocco da scaricare passa da 353 a 96 kB (compressi) e la cornice della Home compare subito; per la Home completa i dati sono quasi gli stessi di prima (da 396 a 383 kB).
- **Cartoni senza rete**: «Salva per dopo» su ogni cartone; i salvati compaiono in elenco, in cima quando manca la rete (`src/lib/offlineCartoons.ts`).
- **4 cartoni nuovi** (81 in tutto, 193 minuti): «La casa sulla roccia» (Matteo 7:24-27), «Senza confronti», il fariseo e il pubblicano (Luca 18:9-14), «Un cuore intelligente», Salomone (1 Re 3), «Qualcuno che resta», Davide e Gionata (1 Samuele 18–23). Guardati a campione sui fotogrammi, non ascoltati per intero da una persona.
- Corretto un errore nell'elenco delle storie: toccando in fretta due filtri il primo si perdeva.
- **Da provare su un telefono vero** (finora solo telefoni simulati): «Ascolta» a schermo bloccato e un cartone salvato riaperto senza rete.

## Ascolto continuo («Ascolta», 30-31 dicembre 2026)

- Pagina `/ascolta`: raccolte di preghiere (per momento), racconti (per periodo), racconti dei cartoni, Salmi, versetti e «Tutto insieme»; in ordine o casuale, ripeti, velocità, ripresa dal punto, comandi sulla schermata di blocco (`src/lib/audiobook.ts`).
- Lettore a tutto schermo come nelle app di musica (`src/components/listen/`): si apre toccando la barra in basso; copertina, avanzamento, casuale e ripeti, velocità (di base 1×), timer per addormentarsi, coda dei brani.
- Ogni raccolta si può scaricare e ascoltare senza rete (`src/lib/offlineAudio.ts`).
- Voce (31 dicembre): tutti i 760 brani di preghiere, racconti, Salmi e versetti registrati di nuovo a velocità naturale (senza accelerazione), con tono più calmo, pause più lunghe e MP3 di qualità migliore (`readAudio.json`, `"v": 3`). Le Messe non cambiano.
  - Controllo automatico con Whisper su circa 5.000 frasi: rifatta quella risultata sbagliata («Boaz allora sposa Rut»); le altre segnalazioni viste a campione sono per lo più nomi biblici e numeri trascritti diversamente. Non tutte le registrazioni sono state ascoltate da una persona.
- **Voce dei cartoni** (31 dicembre): rifatta e pubblicata in tutti i 77 video, a velocità naturale, più dolce e senza effetti di velocità o altezza (narratrice e personaggi); i video durano in tutto 183 minuti. Controllo automatico di narrazioni e battute; quattro battute sono state scelte con il modello Whisper «medium», perché «small» segnalava errori che non c'erano. Nessuna persona ha ascoltato tutte le registrazioni: se una parola suona strana, va segnalata con il titolo del video.
- Corretto un errore delle riprese in parallelo (due processi sulla stessa inquadratura, che aveva rovinato due video): la presa ora è atomica e un'inquadratura rovinata viene rigirata da sola (`studio/serie/gira.py`).
- **Spazio** (31 dicembre): 17 MB recuperati riorganizzando i blocchi degli MP3 senza perdite (`scripts/video-audio/mp3pack.py`, audio decodificato identico su tutti i 1147 file; il registratore lo fa da sé).
- **Secondo sito per i filmati** (31 dicembre): i 77 MP4 dei cartoni sono pubblicati dal repository `bibbia-video` (https://ringhiosaverio-code.github.io/bibbia-video/) e il sito dell'app pesa circa 280 MB invece di 909. I file restano in `public/cartoni` di questo repository: il workflow «Pubblica i filmati» di `bibbia-video` li copia quando si lancia a mano, a ogni sua modifica o una volta al giorno se sono cambiati (GitHub sospende l'orario dopo 60 giorni senza modifiche). La pubblicazione dell'app si ferma se un cartone manca sul secondo sito o pesa diversamente (`scripts/controlla-filmati.mjs`). L'indirizzo è `VITE_CARTONI_URL` in `deploy.yml`. Con i 4 del 31 dicembre i filmati sono 81 e pesano 867 MB sul limite di 1 GB di quel sito: c’è posto per una dozzina di cartoni nuovi.

## 12 cartoni nuovi su Gesù e il Nuovo Testamento (30 dicembre 2026)

- Annuncio a Maria, i magi, le tentazioni, le nozze di Cana, il buon samaritano, la donna che tocca il mantello, il seminatore, l'ingresso a Gerusalemme, l'ultima cena, la croce e la tomba vuota, la Pentecoste, la conversione di Paolo: **77 cartoni in tutto**, con voci dei personaggi, spiegazione e riferimenti.
- I punti di taglio delle voci (`studio/materiali/tagli.json`) vanno calcolati con `studio/serie/tempi.py tagli` per ogni storia nuova, altrimenti il film esce senza dialoghi.

## Ciclo del 29-30 dicembre 2026: nuovi cartoni, voce più svelta, preghiere

- **8 cartoni nuovi** del Nuovo Testamento (65 in tutto): Gli uccelli e i gigli, Venite a me, La pecora smarrita, I talenti, Il battesimo, Marta e Maria, La donna perdonata, Io sono con voi.
- **Voce narrante** rifatta in tutti i 65: circa 1,28 volte più svelta di prima (sui 57 già pubblicati da 156 a 122 minuti), senza il rallentamento artificiale che la rendeva meccanica.
- **Cartoni girati di nuovo** sulla voce nuova con la fabbrica di GitHub Actions (`studio/fabbrica.json`); corretti la colomba del battesimo (ora scende su Gesù), l'agnello sulle spalle del pastore, un'inquadratura di Zaccheo finita contro un muro e una di Marta e Maria in cui Gesù sembrava tenere la testa di Maria.
- Sotto ogni cartone **«La spiegazione»**; raccolte **«Prima di una partita»**, «Ansia e pensieri», «Solitudine», «Quando tutto pesa».
- **35 preghiere su dubbi e pensieri**, con voce registrata; tolte le diciture «per te» e «su misura».
- Corretto un errore degli esportatori, che avevano perso i versetti citati nei copioni.

## 1. Modifiche effettuate

### Regia di camera: dal «quadro con lo zoom» alla sequenza filmata
- Ogni scena ha ora un'inquadratura che si muove nel tempo, con una funzione nel racconto: **campo lungo** per ambientare, **gru** che scende dal cielo sulla scena, **avvicinamento** su chi agisce o parla, **allontanamento** nel finale, **carrellata** che segue chi cammina o corre, **inquadratura a due** per i dialoghi e gli scontri, **gruppo** con panoramica lenta, **dal basso verso l'alto** per la statura (Golia), **verso la luce** per l'angelo e la risurrezione.
- Regia automatica calcolata dalle posizioni e dai movimenti dei personaggi di ogni scena, più una regia scritta a mano per le scene chiave di 16 video (`src/content/videoCamera.ts`). Esempio, Davide e Golia: la camera scende dal cielo sulla valle; si avvicina a Davide pastore e poi inquadra Isai, Samuele ed Eliab; Davide arriva di corsa e Samuele lo unge; campo lungo sui due eserciti, poi dai piedi alla testa di Golia e un soldato impaurito; carrellata su Davide che arriva al campo e inquadratura a due con Saul; Davide che non riesce a camminare con l'armatura e poi sceglie le pietre; primo piano di Davide e inquadratura a due con Golia; carrellata sulla corsa, avvicinamento al gigante che cade e allontanamento finale; poi la Parola, il messaggio e la preghiera con immagini più quiete.
- La camera sceglie quale parte del disegno vettoriale mostrare (`viewBox`), quindi anche i primi piani restano nitidi. Tutto è deterministico: il video nell'app e il file MP4 sono identici.
- **Profondità di campo**: nei primi piani lo sfondo è sfocato e un primo piano (erba, sassi) fuori fuoco scorre più veloce dello sfondo (parallasse); la luce della scena (alone, raggi, particelle, lampi) segue la posizione della fonte di luce nell'inquadratura.
- Controllo automatico: ogni azione importante (cambio di gesto, entrata in scena) deve cadere dentro l'inquadratura di quel momento: 212 azioni, 205 inquadrate; le 7 restanti sono entrate da fuori campo o cadono nel passaggio tra due movimenti, controllate una per una.

### Personaggi più vivi: volti ed espressioni
- Nei primi piani i volti hanno occhi che sbattono, bocca che parla o grida, sopracciglia secondo l'emozione (paura, tristezza, gioia, concentrazione), lacrime nel pianto, occhi chiusi nella preghiera e nel sonno. L'espressione segue il gesto del personaggio.

### Gesti sincronizzati con le parole della voce
- Prima i gesti cambiavano a una frazione fissa della scena e potevano anticipare o seguire il racconto di diversi secondi. Ora la regia può agganciare un gesto, un'entrata o un'uscita **alla parola** della narrazione (`davide run/sling@lanciò`, `t@corse`, `h@cadde`): il momento viene calcolato dai tempi registrati di ogni frase e dalla posizione della parola nella frase (`src/lib/sceneCast.ts`).
- 145 scene usano 256 di questi agganci. Esempi: Samuele unge Davide su «unse», Davide sceglie i sassi su «scelse», lancia su «lanciò» e Golia cade su «cadde»; Zaccheo corre su «corse» e sale sul sicomoro; le mura di Gerico crollano su «crollarono»; l'angelo tocca Pietro su «percosso» e le catene cadono su «catene».
- Verifica con i tempi delle parole misurati da Whisper sull'audio di 6 video (42 parole): scarto medio +0,11 s, massimo 0,47 s; tutte entro mezzo secondo.
- Corretto un difetto presente anche nella versione precedente: gli oggetti che hanno un loro evento (le mura di Gerico, le catene e la porta del carcere di Pietro, la porta della prigione di Paolo e Sila, la pietra del sepolcro di Lazzaro e di Gesù, le acque del Mar Rosso, l'altare di Elia e di Abramo) comparivano dal nulla proprio nel momento dell'evento. Ora sono in scena dall'inizio e crollano, cadono, si aprono o rotolano sulla parola giusta (8 video). Un test controlla che non succeda più.

### Musica strumentale e suoni d'ambiente
- Colonna sonora originale generata dall'app (Web Audio API): nessun file da scaricare, nessuna licenza, nessun servizio. Tappeto d'archi, basso, arpa, campane, battito grave nei momenti di tensione, timpano nella vittoria, riverbero.
- Ogni scena ha un'atmosfera (pace, speranza, tensione, tristezza, vittoria, Parola, preghiera, notte, meraviglia), ricavata dal tipo di scena e da ciò che fanno i personaggi o scritta a mano; la musica resta bassa mentre la voce racconta e si alza un poco nei passaggi tra le scene.
- Suoni d'ambiente secondo il luogo: vento, onde, pioggia con tuoni, fuoco, grilli nella notte, acqua che scorre.
- **Volumi separati** per voce, musica e suoni d'ambiente (pulsante «Volumi»), ricordati sul dispositivo.

### Tre modalità di visione
- **Video** (cinematografico): scene animate con la regia, profondità di campo, voce, musica, suoni e sottotitoli.
- **Illustrato**: le stesse illustrazioni con movimenti leggeri, senza profondità di campo, e sotto l'immagine il testo narrato con la frase in ascolto evidenziata.
- **Solo audio**: voce, musica e suoni, con una copertina (titolo, scena, frase in corso). Non tiene acceso lo schermo, quindi si può bloccare il telefono; dalla schermata di blocco si mette in pausa, si va avanti o indietro di 10 secondi e si passa alla scena precedente o successiva (Media Session).
- Comandi: play/pausa, scena precedente e successiva, ±10 s, barra del tempo con i capitoli, sottotitoli sì/no, muto, volumi, schermo intero (orizzontale sul telefono), tasti da tastiera. In Video e Illustrato lo schermo resta acceso durante la visione dove il browser lo permette. La modalità scelta e i volumi vengono ricordati.

### MP4 scaricabili con la nuova regia
- Tutti i 57 MP4 rifatti con il nuovo motore: **24 fotogrammi al secondo** (prima 15), regia di camera, profondità di campo, gesti sincronizzati, e la stessa colonna sonora del lettore (voce, musica e suoni mixati dalla pagina con lo stesso codice e gli stessi volumi). In tutto circa 211 MB, in media 3,7 MB per video.
- Il primo fotogramma di ogni MP4, che WhatsApp e la galleria del telefono usano come anteprima, mostra già il titolo del video.
- Il manifesto degli MP4 registra la versione del motore (`VIDEO_ENGINE`): un file creato con un motore più vecchio non viene offerto.

### Voce narrante: completata su tutti i 57 video
- Gli ultimi 23 video che avevano ancora la voce Kokoro «Sara» sono stati registrati con la voce narrante Chatterbox, generando ogni frase da zero con il controllo Whisper già corretto.

### Che cosa è diverso dalla richiesta, e perché
- Lo stile resta **illustrato** (disegni vettoriali con personaggi articolati), non fotorealistico: animazioni realistiche in 3D o filmati generati richiederebbero programmi o servizi a pagamento, oppure file molto pesanti da scaricare sul telefono. La regia, la luce, la profondità di campo, la musica e i gesti sincronizzati sono reali e funzionano anche offline.
- Nell'app le animazioni girano alla frequenza dello schermo (di solito 60 fotogrammi al secondo); gli MP4 sono a 24.

## 2. File modificati

Nuovi:
- `src/lib/camera.ts` – regia: inquadrature, movimenti di camera, regia automatica, controllo delle azioni inquadrate.
- `src/content/videoCamera.ts` – regia scritta a mano delle scene chiave e atmosfere musicali scelte a mano.
- `src/components/SceneStage.tsx` – scena a strati (sfondo sfocato, personaggi, primo piano, luce) mossa dalla camera a ogni fotogramma.
- `src/lib/soundtrack.ts` – musica e suoni d'ambiente: composizione, lettore in tempo reale, mix per gli MP4.
- `src/lib/sceneCast.ts` – gesti agganciati alle parole della narrazione.
- `tests/cinema.test.ts`, `tests/soundtrack.test.ts` – test della regia, dei gesti sincronizzati e della colonna sonora.

Modificati:
- `src/pages/videos/VideoPlayer.tsx` – tre modalità, volumi separati, scena precedente e successiva, schermata di blocco, copertina «Solo audio», testo narrato in «Illustrato», schermo acceso durante la visione.
- `src/pages/videos/VideoScreen.tsx`, `src/pages/videos/VideoRender.tsx` – camera a ogni fotogramma, colonna sonora per gli MP4.
- `src/components/Figures.tsx`, `src/index.css` – volti ed espressioni, agganci alle parole (`@parola`).
- `src/components/SceneArt.tsx`, `src/components/CineFX.tsx` – disegno a strati per la camera.
- `src/content/videoCast.ts` – 145 scene con i gesti agganciati alle parole.
- `src/store/userStore.ts` – preferenze del lettore (modalità, sottotitoli, volumi).
- `src/lib/videoFiles.ts`, `src/content/videoFiles.json`, `scripts/video-render/render-mp4.mjs`, `public/video-files/*.mp4` – nuovo motore degli MP4 (24 fotogrammi al secondo, musica e suoni).
- `public/video-audio/*.mp3` (23 video), `src/content/videoAudio.json`, `docs/frasi-da-riascoltare.md` – voce narrante nuova per gli ultimi 23 video.
- `tests/content.test.ts`, `scripts/e2e.mjs` – controlli sul motore degli MP4, sulle modalità, sui volumi, sulla schermata di blocco e sulla camera.
- `README.md`, `docs/ARCHITETTURA.md`, `src/pages/About.tsx`, `PROJECT_STATUS.md` – documentazione e crediti.

## 3. Nuove funzionalità
- Video-racconti con regia di camera, profondità di campo, volti espressivi e gesti a tempo con la voce.
- Musica strumentale e suoni d'ambiente originali, con volumi separati da voce e musica.
- Tre modalità: Video, Illustrato, Solo audio (anche a schermo bloccato).
- Scena precedente e successiva, comandi dalla schermata di blocco, schermo acceso durante la visione.
- MP4 a 24 fotogrammi al secondo con musica e suoni.

## 4. Controllo qualità
- **Test automatici** (`npm test`): 47 su 47 superati. Oltre ai controlli già presenti (citazioni della Riveduta parola per parola, audio aggiornato al copione, MP4 aggiornati), controllano: che la camera resti dentro il disegno e segua chi cammina, che le azioni importanti siano inquadrate, che ogni aggancio a una parola trovi la sua parola nella narrazione, che gli oggetti con un evento (mura, catene, porte…) siano in scena prima dell'evento, che la colonna sonora copra tutto il video senza buchi e sia identica a ogni esecuzione, che ogni MP4 sia stato creato con il motore attuale.
- **Controllo dei tipi e build di produzione** (`npm run build`): riusciti.
- **Test end-to-end su iPhone 13 emulato** (`npm run e2e`): tutti superati, nessun errore JavaScript nelle 210 pagine aperte, compresi i 57 video. Sul video di Davide e Golia controllano anche che la camera si muova, che la musica parta e si fermi con la pausa, il titolo sulla schermata di blocco, i pulsanti di scena precedente e successiva, i tre volumi (salvati), la frase evidenziata in «Illustrato» e la copertina di «Solo audio» con voce e musica attive.
- **Sincronizzazione**: tempi delle parole misurati con Whisper su 6 video (vedi sopra); controllo a vista dei fotogrammi di Davide e Golia, Zaccheo, Mefibosheth, Pietro liberato dal carcere, Maria al sepolcro e Gerico.
- **Prestazioni** (Pixel 5 emulato, build di produzione): 60 fotogrammi al secondo in tutte e tre le modalità; con il processore rallentato 4 volte (telefono lento) circa 34 in Video, 31 in Illustrato e 60 in Solo audio.
- **MP4**: tutti i 57 creati con il motore nuovo e verificati (motore, impronta dell'audio, durata, dimensione); controllo a vista dei fotogrammi e misura del volume (circa −17 LUFS).
- **Sito pubblicato**: dopo l'aggiornamento verificato su iPhone emulato e su desktop.

## 5. Problemi rimasti
- **Frasi da riascoltare**: il controllo automatico segnala 115 frasi su 1707 (circa 7%); quasi sempre nomi propri o forme antiche della Riveduta che il riconoscitore vocale scrive in modo diverso, ma serve un ascolto umano. L'elenco, con il minuto e il secondo, è in `docs/frasi-da-riascoltare.md`.
- **Gesti a tempo**: il momento di un gesto è calcolato dalla posizione della parola nella frase, non misurato sull'audio: lo scarto misurato resta sotto il mezzo secondo, ma in una frase lunga può arrivare a qualche decimo in più.
- **iPhone**: il volume della voce si regola con i tasti del telefono (Safari non permette di cambiarlo dalla pagina; musica e suoni invece si regolano). Con lo schermo bloccato iOS può sospendere la musica generata dall'app mentre la voce continua. Le prove sono state fatte con iPhone e Android emulati e su desktop, non su un telefono vero.
- **Stile**: illustrato, non fotorealistico (vedi sopra).
- **Dimensione del repository**: circa 5 GB con la storia (GitHub consiglia di restare sotto i 5 GB). Rigirare tutti i cartoni aggiunge circa 830 MB: prima del prossimo rifacimento completo va ripulita la storia (vedi Prossimi passi). Un ritocco solo grafico agli MP4 illustrati non viene rilevato dai test: va aumentato `VIDEO_ENGINE` (in `src/lib/videoFiles.ts` e in `render-mp4.mjs`).
- **Condivisione del file video**: richiede iOS 15 o Android con Chrome recente; altrimenti resta «Scarica il video» o il link. WhatsApp può ricomprimere il video.
- **Revisione pastorale**: storie, messaggi e preghiere sono scritti con attenzione alla fedeltà biblica, ma una rilettura da parte di una guida spirituale resta consigliata.

## 6. Prossimi passi
1. Ascoltare le frasi di `docs/frasi-da-riascoltare.md` e rigenerare quelle con difetti (poi rifare l'MP4 del video).
2. Provare le tre modalità su un iPhone e un Android veri, in particolare «Solo audio» con lo schermo bloccato.
3. Estendere la regia scritta a mano alle scene chiave degli altri 41 video (oggi usano la regia automatica).
4. Se il repository diventa troppo pesante: togliere dalla storia le vecchie versioni dei video (riscrive la storia: solo con il permesso del proprietario).
5. Alleggerire il primo caricamento: copioni, regia e tempi dei video potrebbero essere caricati solo quando si apre un video.
6. Usare Whisper «medium» anche sui computer di GitHub per scegliere le prove della voce (più preciso, ma più lento).

---

## Ciclo precedente (16 dicembre 2026): voce, nuove storie, grafica, condivisione

- **Voce narrante femminile naturale** per i video: Chatterbox multilingue (Resemble AI, licenza MIT), generata offline e gratis, con il timbro di un breve audio di riferimento sintetico (Kokoro «Sara»: nessuna voce di persona reale è imitata, `scripts/video-audio/make_reference.py`); tono diverso per racconto, Parola, messaggio e preghiera; ogni frase controllata con Whisper e rigenerata fino a 4 volte se le parole non corrispondono al testo; corretto un difetto che tagliava la prima o l'ultima parola riconosciuta male (70 frasi rigenerate).
- **13 nuove storie animate** (57 in totale) per i momenti di solitudine, poca motivazione, difficoltà e insicurezza: la notte di Betlemme, la donna cananea, l'alba della risurrezione, la manna, le braccia alzate di Mosè, Gerico, Abramo sul Moria, Giacobbe allo Iabbok, il paralitico calato dal tetto, Pietro liberato dal carcere, Samuele, il centurione, Tommaso (`src/content/videosNew.ts`). Racconto fedele, citazioni della Riveduta verificate dai test, interpretazioni dichiarate, preghiera originale.
- **Grafica**: 11 nuove ambientazioni e 15 scene ridisegnate, luce di scena, vignettatura, grana, nuovi personaggi, pose e animazioni (acque che si aprono, mura che crollano, barella calata, catene che cadono, pietra che rotola…).
- **Condivisione**: MP4 di ogni video da scaricare o passare a WhatsApp, link su WhatsApp, immagini dei versetti in formato Storia di Instagram 9:16 (1080×1920) e post 4:5 (1080×1350).
