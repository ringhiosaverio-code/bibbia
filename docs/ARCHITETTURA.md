# Architettura di LA PAROLA

## Principi

1. **Nessun testo biblico scritto a mano.** I contenuti (`src/content`) contengono solo riferimenti canonici (`"ISA 41:10"`, `"PSA 23:1-4"`). Il testo viene dalla Riveduta convertita in `public/bible/*.json`.
2. **Verifica automatica.** `scripts/build-quoted-verses.mjs` (eseguito prima di `dev`, `build` e `test`) estrae ogni riferimento citato nei contenuti, lo verifica sulla Bibbia e salva il testo in `src/generated/quotedVerses.json`: i versetti citati sono disponibili subito e offline. Un riferimento sbagliato blocca la build.
3. **Separazione dei tipi di testo.** Ogni blocco mostrato porta un'etichetta (`SourceBadge`): testo biblico, racconto in parafrasi, riflessione, preghiera originale.
4. **Tutto sul dispositivo.** Nessun backend: contenuti nel bundle, Bibbia in file statici messi in cache dal service worker, dati utente in `localStorage`.
5. **Pronta a crescere.** Le parti che in futuro potranno usare servizi esterni sono dietro interfacce.

## Flusso dei dati

```
Riveduta (BibleGet I/O, luzzi.txt)
   └─ scripts/build-bible.mjs ─→ public/bible/<LIBRO>.json   { v: [testi], h: {titoletti}, s: soprascritta }
                                 src/data/books.json, bible-structure.json (versetti per capitolo)

src/content/**.ts (solo riferimenti)
   └─ scripts/build-quoted-verses.mjs ─→ src/generated/quotedVerses.json (testo dei versetti citati)

UI: VerseCard(ref) → getQuoted(ref) || loadChapter(libro, capitolo)
```

## Moduli principali

| Modulo | Responsabilità |
| --- | --- |
| `lib/bible/books.ts` | metadati dei 66 libri, nomi/abbreviazioni italiane, struttura capitoli/versetti |
| `lib/bible/reference.ts` | parsing e formattazione: riferimenti canonici, passaggi, riferimenti scritti dall'utente («gv 3,16») |
| `lib/bible/loader.ts` | caricamento dei libri con cache in memoria; download completo per l'offline (`Cache Storage`) |
| `lib/daily.ts` | contenuti del giorno, deterministici per data (stessi su tutti i dispositivi) |
| `lib/liturgical.ts` | Pasqua (algoritmo gregoriano), tempi liturgici, feste |
| `lib/tts.ts` | ascolto: voce registrata (MP3, `lib/readAudio.ts`) se il testo è stato registrato, altrimenti voce del dispositivo (Web Speech, coda per frasi, controllo delle frasi "perse", errori mostrati all'utente); evidenziazione del paragrafo |
| `lib/listen.ts` | testi da ascoltare (storie, preghiere, capitoli, versetti), costruiti una volta sola per pagine e script di registrazione; `spokenText` legge i riferimenti a parole |
| `lib/share.ts` | condivisione testo e immagine del versetto (canvas → PNG in formato post 4:5 o storia di Instagram 9:16 con zone sicure, Web Share API, fallback download/copia), link `wa.me` per WhatsApp |
| `lib/ics.ts` | file calendario con evento giornaliero e avviso |
| `services/assistant/` | contratto `AssistantProvider` + motore locale (`local.ts`) |
| `services/search.ts` | indice MiniSearch dei contenuti; ricerca lineare nel testo completo della Bibbia |
| `services/reminders.ts` | promemoria: permessi, notifiche tramite service worker, esportazione .ics |
| `store/userStore.ts` | preferiti, cronologia, diario, note, evidenziazioni, segnalibro, percorsi, attività, impostazioni |

## Offline e PWA

- `vite-plugin-pwa` (Workbox, `generateSW`): precache di HTML, JS, CSS, font, icone e del libro dei Salmi.
- Gli altri libri della Bibbia usano una cache `CacheFirst` (`bibbia-riveduta-v1`): si salvano alla prima lettura o tutti insieme dalle Impostazioni.
- `HashRouter`: nessuna regola di riscrittura necessaria sull'hosting.
- Aggiornamento automatico del service worker (`registerType: 'autoUpdate'`).

## Assistente «Parla con la Parola»

`localRespond(testo)`:

1. normalizza il testo (minuscole, senza accenti);
2. controlla i **segnali di pericolo** → risposta con numeri di emergenza in evidenza;
3. calcola un punteggio per ciascuno dei 21 Momenti (frasi e radici di parole chiave);
4. applica regole contestuali (partita, esame, malattia, lutto, fede…) per collegare preghiere, salmi, temi e percorsi;
5. compone la risposta **solo con contenuti esistenti**: 3 versetti spiegati, una storia, la preghiera del Momento, l'incoraggiamento, i collegamenti;
6. se non riconosce il tema, chiede di precisare e propone i Momenti.

Per collegare un modello AI in futuro: implementare `AssistantProvider` in un nuovo file (es. `services/assistant/remote.ts`) che chiami **un proprio backend** (mai la chiave API nel browser). Raccomandazioni:

- chiedere al modello di restituire **solo riferimenti** (non testo biblico), poi validarli con `isValidRef` e risolverli con `resolveVerses`;
- mantenere le etichette dei tipi di testo e il controllo dei segnali di pericolo **prima** della chiamata;
- usare il motore locale come ripiego offline.

## Evoluzioni previste

| Evoluzione | Punto di estensione |
| --- | --- |
| Account e sincronizzazione | `UserData` è serializzabile (`exportUserData` / `importData`): un adattatore può sincronizzarlo con Supabase/Firebase/proprio server |
| Altra voce (lettore umano, servizio professionale) | sostituire i file in `public/video-audio` e `public/read-audio` e i tempi nei manifest `src/content/videoAudio.json` e `readAudio.json`, poi rifare gli MP4 con `scripts/video-render/render-mp4.mjs` |
| Notifiche push | il service worker gestisce già `notificationclick` (`public/sw-notifications.js`); servono iscrizione Web Push e un server VAPID |
| Video verificati | campo `videos: VideoLink[]` delle storie, già visualizzato con `youtube-nocookie` |
| Altre traduzioni | `loader.ts` legge `bible/<ID>.json`: basta una cartella per traduzione e una scelta nelle impostazioni |

## Test

- `tests/content.test.ts`: ogni riferimento valido; 21 momenti con 5–10 versetti; storie richieste presenti e complete; 25 salmi per gruppo; 22 preghiere; 13 temi; percorsi con il numero di giorni previsto.
- `tests/logic.test.ts`: riferimenti, calendario liturgico, contenuti del giorno, statistiche, .ics, assistente (incluse le risposte di crisi), ricerca nei contenuti e nel testo biblico.
- `scripts/e2e.mjs`: apre tutte le pagine su un iPhone emulato e prova le funzioni principali (lettore, note, preferiti, assistente, ricerca, percorsi, diario, tema scuro), fallendo su qualsiasi errore JavaScript.

## Video-racconti

- **Dove si trovano**: scheda «Video» nella barra in basso (`BottomNav`, pagina `/video` con un gruppo per tema e ancore `#tema-…`) e sezione `VideosSection` in Home, con il video del giorno (`videoOfDay`, a rotazione su tutti i video) e i quattro gruppi.
- **Dati** (`src/content/videos.ts`, tipi `VideoStory` e `VideoScene`): ogni video è una sequenza di scene con tipo (`intro`, `story`, `word`, `message`, `prayer`), illustrazione (`SceneArt`) e testo. Le scene `word` hanno solo il riferimento: il testo arriva dalla Riveduta (estratto in build e verificato dai test).
- **Audio**: la narrazione è registrata in anticipo (`scripts/video-audio/build_audio.py`, voce narrante neurale Chatterbox di `voice.py`, controllata frase per frase con Whisper; ogni voce del manifest dice con quale voce è stato registrato il video) in `public/video-audio/<id>.mp3`; il manifest `src/content/videoAudio.json` contiene l'inizio di ogni scena e di ogni sottotitolo e l'impronta del copione (`narrationHash`): se il copione cambia, l'audio non viene usato e i test lo segnalano.
- **Personaggi**: `src/components/Figures.tsx` disegna personaggi articolati (testa, braccia, gambe, abiti, copricapi) con pose (camminare, correre, inginocchiarsi, dormire, pregare, abbracciare, lanciare...) e oggetti (barche, pecore, leoni, pani, fuoco...). La regia di ogni scena è una riga in `src/content/videoCast.ts` ("davide run/sling.45 40>140 +fionda; golia stand/fallen.62 310 f"): posizioni, spostamenti e cambi di posa avvengono in proporzione alla durata della scena, sincronizzati con la narrazione.
- **Lettore** (`src/pages/videos/VideoPlayer.tsx`): un vero lettore video. Il tempo dell'elemento `<audio>` guida scene e sottotitoli (`sceneCues` in `src/lib/video.ts` divide il testo in sottotitoli brevi); barra del tempo con capitoli, ±10 s, muto, sottotitoli, schermo intero, comandi da tastiera e dalla schermata di blocco. Senza audio (offline e file non salvato) il tempo è stimato e il video scorre con i sottotitoli.
- **Animazioni** (`SceneArt` con `animated`, `SceneMotion.tsx`, classi `a-*`/`e-*` in `index.css`): movimenti continui (onde, fiamme, nuvole, uccelli, pioggia, scintille, viandanti) ed eventi legati alla scena (il sole che sorge, la pietra che rotola, il mare che si apre, i carri di fuoco che appaiono). `--off` fa ripartire le animazioni dal punto giusto dopo un salto; in pausa si fermano; con «riduci movimento» restano ferme. Fuori dal lettore le stesse illustrazioni sono statiche.
- **Contenuti**: 57 video in quattro temi (solitudine, motivazione, momenti difficili, insicurezza), di cui 13 in `src/content/videosNew.ts` (Natale, la cananea, la risurrezione, la manna, le braccia alzate di Mosè, Gerico, Abramo e Isacco, Giacobbe allo Iabbok, il paralitico, Pietro liberato, Samuele, il centurione, Tommaso), che oltre alle illustrazioni comuni usano 45 scene dedicate di `SceneArt` (11 nuove in `SceneStories.tsx`: riva del Mar Rosso, stalla, pastori, Moria, Iabbok, manna, Refidim, santuario di Silo, Gerico, tetto, sala al piano di sopra; e grotta, ginestra, pruno, gregge, valle, prigione, Egitto, strettoio, fiaccole, mura, sicomoro, palazzo, tenda, casa, cenere, riva, cortile, scala, ossa, piscina, leoni, fornace, santuario, rovine, Getsemani, mano tesa, onde nella notte, abisso, carri di fuoco, Mar Rosso, pani e pesci, farina e olio, tavola del re, arca). `storyId` collega il video alla pagina della storia quando esiste; per gli altri resta il collegamento al testo nella Bibbia. I test controllano struttura, durata (2-6 minuti), riferimenti e ogni citazione tra « ».
- **Grafica cinematografica**: `SceneSets.tsx` ridisegna le scene più ampie con più profondità (cieli a più toni, foschia, acqua, interni di pietra), `sceneKit.tsx` raccoglie gli strumenti comuni (cieli, luci, nuvole), `sceneLight.ts` + `CineFX.tsx` aggiungono la luce di ogni scena (ora del giorno, raggi, particelle, lampi), vignettatura e grana della pellicola: solo opacità e trasformazioni, leggere anche su iPhone. Tra una scena e l'altra c'è una dissolvenza incrociata con un lento movimento di camera (Ken Burns).
- **File MP4** (scaricare e condividere): `VideoScreen.tsx` è lo schermo del video, usato sia dal lettore sia dalla pagina nascosta `#/render/video/:id` (`VideoRender.tsx`), dove `window.__LP_RENDER__.step(t)` porta scene, sottotitoli e animazioni CSS a un istante preciso. `scripts/video-render/render-mp4.mjs` la apre con Playwright, salva un fotogramma alla volta e lo passa a ffmpeg con l'MP3 della narrazione (H.264 + AAC, `public/video-files/<id>.mp4`), poi aggiorna `src/content/videoFiles.json` (impronta del copione, voce, dimensione). `src/lib/videoFiles.ts` offre il file solo se corrisponde al copione e alla voce attuali; il riquadro «Scarica e condividi» (`VideoShare.tsx`) lo scarica oppure lo passa al foglio di condivisione del telefono (`navigator.share` con il file: WhatsApp e le altre app) e invia il link su WhatsApp (`wa.me`). Gli MP4 non sono nella cache dell'app (troppo pesanti): si scaricano solo a richiesta.
- **Evoluzione**: una voce diversa si collega sostituendo i file MP3 e i tempi nel manifest (e rifacendo gli MP4); i file MP4 possono essere spostati su un altro hosting (per esempio gli allegati di una release di GitHub) cambiando l'indirizzo in `videoFiles.ts`.
