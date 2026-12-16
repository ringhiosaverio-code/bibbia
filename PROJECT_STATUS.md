# PROJECT_STATUS – La Parola

Stato del progetto dopo l'ultimo ciclo di lavoro: voce narrante, nuove storie animate, grafica, condivisione.
Data: 16 dicembre 2026. Ramo: `claude/charming-ritchie-ycd8a0`, che è il ramo principale del repository: ogni push esegue test e build con GitHub Actions e pubblica il sito (https://ringhiosaverio-code.github.io/bibbia/).

## 1. Modifiche effettuate

### Voce narrante femminile naturale (video-racconti)
- Nuova voce narrante neurale **Chatterbox multilingue** (Resemble AI, licenza MIT), in italiano, generata offline e gratis (nessun servizio a pagamento).
- Il timbro viene da un breve audio di riferimento **sintetico** (Kokoro «Sara»): nessuna voce di persona reale è imitata (`scripts/video-audio/make_reference.py`).
- Tono diverso per tipo di scena: racconto più espressivo, Parola di Dio più lenta e solenne, messaggio caldo, preghiera raccolta; pause più lunghe dopo la Parola e la preghiera.
- Ogni frase è riascoltata da un riconoscitore vocale (Whisper): se le parole non corrispondono al testo viene rigenerata (fino a 4 volte) e si tiene la versione migliore.
- Corretto un difetto del controllo: quando il riconoscitore scriveva male la prima o l'ultima parola (nomi propri come «Betlemme», «Nain», «Giobbe», o parole antiche come «cotidiano»), la parola veniva tagliata dall'audio. Ora si taglia solo ciò che è davvero in più (la parola di avvio «Allora» e suoni fuori testo); le frasi rovinate sono state individuate dai registri e rigenerate (70 frasi in 21 video, comprese per prudenza quelle con una parola breve dubbia all'inizio o alla fine; le 12 storie nuove già registrate sono state rifatte con il controllo corretto).
- Video con la voce nuova: **34 su 57** (tutti i 13 nuovi e 21 dei precedenti). Gli altri 23 usano ancora la voce precedente (Kokoro «Sara»), vedi «Problemi rimasti».

### Nuove storie bibliche animate (13, per i momenti di sconforto, poca motivazione e insicurezza)
| Gruppo | Storie nuove |
| --- | --- |
| Quando ti senti solo | La notte di Betlemme (Lc 2), La donna che non si arrese (la cananea, Mt 15) |
| Quando non hai motivazione | L'alba della risurrezione (Mt 28), La manna nel deserto (Es 16), Le braccia alzate di Mosè (Es 17), Le mura di Gerico (Gs 6) |
| Nei momenti difficili | Abramo sul monte Moria (Gen 22), Giacobbe lotta fino all'alba (Gen 32), Il paralitico calato dal tetto (Mc 2), Pietro liberato dal carcere (At 12) |
| Quando ti senti insicuro | Samuele ascolta nella notte (1 Sam 3), La fede del centurione (Mt 8), Tommaso e i suoi dubbi (Gv 20) |

- Ogni storia: racconto semplice e fedele, citazioni della Riveduta (solo riferimenti, testo estratto e verificato dai test), messaggio per oggi, preghiera originale. Le interpretazioni sono dichiarate («forse», «possiamo immaginare»).
- Regia scena per scena (`src/content/videoCast.ts`): i personaggi fanno ciò che racconta la voce (i pastori si inginocchiano, la pietra del sepolcro rotola, le mura crollano, il paralitico viene calato dal tetto, le catene cadono dalle mani di Pietro, Mosè tiene alte le braccia sostenuto da Aaronne e Hur…).
- Abramo e Isacco ha una nota di attenzione pastorale (la storia può turbare).

### Grafica e animazioni più cinematografiche
- 11 nuove ambientazioni (stalla di Betlemme, pastori, Moria, guado dello Iabbok, manna all'alba, Refidim, santuario di Silo, Gerico, tetto di Cafarnao, sala al piano di sopra, riva del Mar Rosso) e 15 scene ridisegnate con più profondità (Mar Rosso, valle, fossa dei leoni, sepolcro, tempesta, lago, arca, arcobaleno, alba, lampada, sentiero, città, deserto, notte, casa).
- Luce di scena (ora del giorno, alone, raggi, particelle, lampi), vignettatura e grana della pellicola; dissolvenza incrociata più morbida tra le scene e lento movimento di camera.
- Nuovi personaggi, pose e oggetti, nuove animazioni (acque che si aprono e si richiudono, mura che crollano con la polvere, barella calata, catene che cadono, pietra che rotola…).
- Tutto in SVG e CSS (solo opacità e trasformazioni): leggero anche su iPhone.

### Condivisione
- **Video scaricabili e da inviare su WhatsApp**: ogni video-racconto esiste anche come file MP4 (854×480, voce e sottotitoli, circa 3 MB in media). Nella pagina del video, il riquadro «Scarica e condividi» offre:
  - «Condividi il video»: su iPhone e Android il file viene passato al menu di condivisione del telefono (WhatsApp, Telegram, Instagram…);
  - «Scarica il video (MP4)»: salva il file;
  - «Invia il link su WhatsApp».
- **Versetti in formato Storie di Instagram**: l'immagine del versetto si crea in formato **Storia 9:16** (1080×1920, scritte dentro le zone sicure di Instagram) o **post 4:5** (1080×1350), con tre temi di colore.
- «Invia su WhatsApp» in ogni foglio di condivisione (versetti, storie, preghiere, pensieri, video).

## 2. File modificati

Nuovi:
- `src/content/videosNew.ts` – le 13 nuove storie.
- `src/components/SceneStories.tsx` – ambientazioni delle nuove storie.
- `src/components/SceneSets.tsx`, `src/components/sceneKit.tsx` – scene ridisegnate e strumenti di disegno comuni.
- `src/components/CineFX.tsx`, `src/components/sceneLight.ts` – luce, vignettatura, grana.
- `src/pages/videos/VideoScreen.tsx` – schermo del video (usato dal lettore e dalla creazione degli MP4).
- `src/pages/videos/VideoRender.tsx` – pagina nascosta `#/render/video/:id` per creare gli MP4.
- `src/pages/videos/VideoShare.tsx` – riquadro «Scarica e condividi».
- `src/lib/videoTimeline.ts` – tempi di scene e sottotitoli (estratto dal lettore).
- `src/lib/videoFiles.ts`, `src/content/videoFiles.json` – elenco degli MP4 e controllo che siano aggiornati.
- `public/video-files/*.mp4` – i 57 video in MP4 (circa 170 MB).
- `public/video-audio/<nuovi>.mp3` – narrazione delle nuove storie.
- `scripts/video-render/render-mp4.mjs` – crea gli MP4 (Playwright + ffmpeg).
- `scripts/video-audio/make_reference.py`, `scripts/video-audio/voce-riferimento.wav` – voce di riferimento sintetica.
- `scripts/video-audio/voice_kokoro.py` – la voce Kokoro, che resta per le letture (storie, preghiere, salmi).
- `docs/frasi-da-riascoltare.md` – le frasi segnalate dal controllo automatico, con il punto del video in cui ascoltarle.
- `PROJECT_STATUS.md` – questo file.

Modificati:
- `scripts/video-audio/voice.py`, `build_audio.py`, `export-narration.mjs`, `build_readings.py` – nuova voce, controllo con Whisper (senza più tagliare le parole riconosciute male), lavoro in parallelo e ripresa dopo un'interruzione.
- `src/content/videos.ts`, `src/content/videoCast.ts`, `src/content/videoAudio.json`, `public/video-audio/*.mp3` – nuove storie, regia, voce nuova.
- `src/components/Figures.tsx`, `SceneArt.tsx`, `SceneMotion.tsx`, `src/index.css`, `src/types/content.ts` – personaggi, scene, animazioni.
- `src/pages/videos/VideoPlayer.tsx`, `src/App.tsx` – lettore con il nuovo schermo, riquadro di condivisione, pagina per gli MP4; nel messaggio di condivisione «Dio» resta maiuscolo (`lowerFirst` in `src/lib/text.ts`).
- `src/lib/share.ts`, `src/components/ShareSheet.tsx` – WhatsApp e formato Storia 9:16.
- `src/lib/videoAudio.ts` – voce di ogni video.
- `src/pages/About.tsx`, `README.md`, `docs/ARCHITETTURA.md` – documentazione e crediti.
- `tests/content.test.ts`, `tests/logic.test.ts`, `scripts/e2e.mjs` – test per le nuove storie, le citazioni, gli MP4 e la condivisione.

## 3. Nuove funzionalità
- 13 nuovi video-racconti animati (57 in totale) con regia fedele alla storia.
- Voce narrante femminile più naturale ed espressiva, diversa per racconto, Parola, messaggio e preghiera.
- Video MP4 da scaricare e da inviare su WhatsApp (file o link).
- Immagini dei versetti per le Storie di Instagram (9:16) e per i post (4:5); invio diretto su WhatsApp.
- Effetti cinematografici leggeri (luce, raggi, particelle, vignettatura, grana) e dissolvenze più morbide.

## 4. Controllo qualità
- **Test automatici** (`npm test`): 35 su 35 superati. Controllano tra l'altro: i 57 video nei quattro temi, le 32 citazioni della Riveduta confrontate parola per parola con il testo biblico, l'audio registrato aggiornato al copione per tutti i 57 video, ogni MP4 corrispondente al suo audio (dimensione, impronta, durata), la voce di storie, preghiere e salmi.
- **Build di produzione** (`npm run build`): riuscita; 123 file nel precache (2,8 MB). MP3 e MP4 non sono nel precache: si scaricano solo quando servono.
- **Test end-to-end su iPhone 13 emulato** (`npm run e2e`): tutti superati. 210 pagine aperte senza errori JavaScript, compresi i 57 video; lettore animato con audio registrato, capitoli, citazioni e fine; MP4 scaricabile (file valido) e link per WhatsApp; versetto condiviso su WhatsApp, come Storia 9:16 (1080×1920) e come post 4:5 (1080×1350); ascolto delle storie; ricerca, lettore della Bibbia, percorsi, diario, tema scuro.
- **Voce**: ogni frase controllata con Whisper; 80 frasi su 995 segnalate per un ascolto umano (vedi sotto).
- **MP4**: tutti i 57 verificati; controllo a campione dei fotogrammi (titolo pulito dal primo istante, scene e sottotitoli allineati, cartello finale con l'indirizzo del sito).
- **Sito pubblicato**: dopo ogni aggiornamento verificato su iPhone emulato: elenco dei video, pagine dei video, audio, MP4 scaricabile, nessun errore.

## 5. Problemi rimasti
- **Voce**: 23 video più vecchi hanno ancora la voce precedente (Kokoro «Sara»): Davide e la città bruciata, Giona e la seconda possibilità, Noè e la lunga attesa, Daniele nella fossa dei leoni, Tre giovani nella fornace, Paolo e il naufragio, Lazzaro e le lacrime di Gesù, Giosafat: gli occhi rivolti a Dio, Paolo e Sila: canti a mezzanotte, La vedova di Sarepta, Iairo e la donna che toccò il mantello, Il popolo davanti al Mar Rosso, Mosè e il pruno ardente, Gedeone, il più piccolo, Giosuè davanti al Giordano, Davide e il gigante, Abramo sotto le stelle, Ester, regina per un tempo come questo, La tempesta sul lago, Pietro, dopo la caduta, Eliseo e i carri di fuoco, Pietro cammina sulle acque, Cinque pani e due pesci. Rifarli richiede circa 2 ore di elaborazione (poi vanno rifatti anche i loro MP4).
- **Frasi da riascoltare**: il controllo automatico segnala 80 frasi su 995 (8%) dei video con la voce nuova; quasi sempre sono nomi propri o forme antiche della Riveduta («Mefibosheth», «Abrahamo», «Jehovah-jireh», «figliuolo») che il riconoscitore vocale scrive in modo diverso, ma conviene un ascolto umano. L'elenco, con il minuto e il secondo di ogni frase, è in `docs/frasi-da-riascoltare.md`.
- **Dimensione del repository**: gli MP4 occupano circa 170 MB; ogni volta che si cambia il copione o la voce di un video bisogna rifare il suo MP4 (i test lo segnalano e l'app nasconde «Scarica» finché il file non è aggiornato). Cambiamenti solo grafici non vengono rilevati: dopo un ritocco ai disegni rilanciare `render-mp4.mjs --force <id>`.
- **Condivisione del file video**: richiede iOS 15 o Android con Chrome recente; altrimenti resta «Scarica il video» o il link. WhatsApp può ricomprimere il video.
- **Revisione pastorale**: storie, messaggi e preghiere sono scritti con attenzione alla fedeltà biblica, ma una rilettura da parte di una guida spirituale resta consigliata.

## 6. Prossimi passi
1. Rifare con la voce nuova i 23 video rimasti e poi i loro MP4 (`build_audio.py`, poi `render-mp4.mjs`).
2. Ascoltare le frasi di `docs/frasi-da-riascoltare.md` e rigenerare quelle con difetti.
3. Se il repository diventa troppo pesante, spostare gli MP4 negli allegati di una release di GitHub (basta cambiare l'indirizzo in `src/lib/videoFiles.ts`).
4. Alleggerire il primo caricamento dell'app su smartphone: il pacchetto principale pesa circa 1,1 MB (360 KB compressi) perché contiene tutti i testi dell'app (storie, versetti citati, copioni e tempi dei video, preghiere, salmi, percorsi); la Bibbia completa invece si scarica già a parte, libro per libro. I copioni e i tempi dei video potrebbero essere caricati solo quando si apre un video.
5. Facoltativo: altre storie con lo stesso schema (per esempio Naaman e l'umiltà, 2 Re 5; il cieco nato, Gv 9; Nicodemo di notte, Gv 3).
