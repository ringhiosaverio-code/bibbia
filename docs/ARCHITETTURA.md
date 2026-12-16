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
| `lib/tts.ts` | lettura vocale: interfaccia `TtsProvider`, implementazione Web Speech, coda per frasi, evidenziazione |
| `lib/share.ts` | condivisione testo e immagine del versetto (canvas → PNG, Web Share API, fallback download/copia) |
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
| Audio generato (TTS cloud) | nuova implementazione di `TtsProvider`; i segmenti (`TtsSegment`) restano identici per l'evidenziazione |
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
- **Lettore** (`src/pages/videos/VideoPlayer.tsx`): le illustrazioni SVG si muovono lentamente (effetto Ken Burns in CSS) e si dissolvono tra una scena e l'altra; i sottotitoli seguono la scena. Con la voce, il lettore usa lo store `useTts`: ogni scena è un paragrafo, e la scena cambia quando la voce passa al paragrafo successivo. Senza voce (o se la voce non risponde) ogni scena dura il tempo di lettura del sottotitolo (`sceneDuration` in `src/lib/video.ts`).
- **Contenuti**: 44 video in quattro temi (solitudine, motivazione, momenti difficili, insicurezza), che oltre alle illustrazioni comuni usano 34 scene dedicate di `SceneArt` (grotta, ginestra, pruno, gregge, valle, prigione, Egitto, strettoio, fiaccole, mura, sicomoro, palazzo, tenda, casa, cenere, riva, cortile, scala, ossa, piscina, leoni, fornace, santuario, rovine, Getsemani, mano tesa, onde nella notte, abisso, carri di fuoco, Mar Rosso, pani e pesci, farina e olio, tavola del re, arca). `storyId` collega il video alla pagina della storia quando esiste; per gli altri resta il collegamento al testo nella Bibbia. I test controllano struttura, durata (2-6 minuti), riferimenti e ogni citazione tra « ».
- **Evoluzione**: un `TtsProvider` esterno (voce professionale) o file audio registrati per scena si collegano senza cambiare i copioni; la stessa sequenza di scene può essere esportata in MP4 lato server (es. rendering delle SVG + audio).
