# LA PAROLA – Ogni giorno con Dio

App biblica in italiano, **mobile-first** e **installabile (PWA)**: versetto, preghiera, storia e pensiero del giorno, la Bibbia completa con ricerca, la Parola per i momenti della vita, storie bibliche narrate, Salmi per tema, preghiere, percorsi spirituali e l'assistente «Parla con la Parola».

Funziona **offline**, **senza account**, **senza servizi a pagamento** e senza server: i dati personali restano sul dispositivo.

---

## Funzionalità

| Sezione | Che cosa contiene |
| --- | --- |
| **Home** | Sezione dei video-racconti (video del giorno e i quattro gruppi), versetto del giorno (testo, spiegazione, significato, applicazione, salva/condividi/ascolta), preghiera del giorno (tema diverso ogni giorno), storia del giorno (riferimento, contesto, insegnamento, cosa impariamo, riflessione), pensiero del giorno, tempo liturgico, «riprendi da dove eri», giorni precedenti |
| **Bibbia** | Riveduta (Luzzi, 1924, pubblico dominio), 66 libri e 31.094 versetti; AT/NT per categorie, capitoli, vai a riferimento («gv 3,16», «Salmo 23»), evidenziazioni in 5 colori, note personali, preferiti, condivisione su WhatsApp o come immagine (post 4:5 o storia di Instagram 9:16, con le zone sicure per le scritte dell'app), copia, segnalibro automatico, lettura vocale con versetto evidenziato, dimensione del testo |
| **Momenti** | 21 situazioni di vita, ognuna con 5–10 versetti spiegati, storie collegate, riflessione, incoraggiamento, preghiera specifica, salmi e preghiere correlate |
| **Storie bibliche** | 33 racconti completi (16 dell'Antico e 17 del Nuovo Testamento) filtrabili per periodo, personaggio e insegnamento: contesto, racconto con citazioni testuali, passaggi chiave spiegati, significato, insegnamenti, applicazione, versetto chiave, preghiera finale, ascolto con trascrizione evidenziata |
| **Video-racconti** | Sezione propria nella barra in basso (scheda «Video») e in Home. 57 storie spiegate in modo semplice in 2-4 minuti, in quattro gruppi: quando ci si sente **soli** (Elia, Rut, Giuseppe, la Samaritana, Zaccheo, Bartimeo, il figlio che torna a casa, Giobbe, Agar, Anna, Giacobbe a Betel, Gesù nel Getsemani, il lebbroso toccato da Gesù, la vedova di Nain, Maria al sepolcro, Mefibosheth alla tavola del re, la notte di Betlemme, la donna cananea che non si arrese), **senza motivazione** (la pesca dopo una notte a vuoto, i due di Emmaus, Neemia, le ossa secche, l'uomo di Betesda, Davide a Tsiklag, Giona, Noè, l'alba della risurrezione, la manna nel deserto, le braccia alzate di Mosè, le mura di Gerico), **nei momenti difficili**, per ritrovare fiducia (Daniele, i tre giovani nella fornace, il naufragio di Paolo, Lazzaro, Giosafat, Paolo e Sila in prigione, la vedova di Sarepta, Iairo e la donna guarita, il Mar Rosso, Abramo sul monte Moria, Giacobbe che lotta fino all'alba, il paralitico calato dal tetto, Pietro liberato dal carcere), **insicuri** (Mosè, Gedeone, Giosuè, Davide e Golia, Abramo, Ester, la tempesta sedata, Pietro, Eliseo e i carri di fuoco, Pietro sulle acque, i cinque pani e i due pesci, Samuele che ascolta nella notte, la fede del centurione, Tommaso e i suoi dubbi): veri video animati (personaggi che camminano, barche sulle onde, fiamme, pioggia, il mare che si apre…) con **regia di camera** (discesa dall'alto, carrellate, primi piani, inquadrature a due, allontanamento finale, profondità di campo), volti espressivi e gesti a tempo con le parole della voce, narrazione registrata con una voce narrante femminile italiana, **musica strumentale e suoni d'ambiente** originali con volumi separati per voce, musica e ambiente, sottotitoli, barra del tempo, capitoli, scena precedente e successiva, trascrizione, schermo intero; tre modalità: **Video**, **Illustrato** (immagini con movimenti leggeri e il testo narrato, con la frase in ascolto evidenziata) e **Solo audio** (si può bloccare lo schermo; comandi nella schermata di blocco); ogni video si può **inviare su WhatsApp** con il link e, quando il suo file MP4 è pronto, anche **scaricare** o **condividere come video**. L'audio viene salvato per l'offline al primo ascolto; senza audio il video scorre con i sottotitoli |
| **Salmi** | 25 salmi in 5 temi con testo integrale, spiegazione, contesto, perché leggerlo, quando, riflessione e preghiera; approfondimento sul Salmo 91 («non è una formula magica») |
| **Preghiere** | 22 preghiere originali in 5 gruppi, collegate a versetti; «Ho pregato» per il calendario spirituale |
| **Motivazione e fede** | 13 temi con versetti, storie, spiegazione, riflessione, messaggio realistico, passo concreto e preghiera |
| **Percorsi** | 7 percorsi (5 da 7 giorni, 1 da 21, 1 da 30): versetto, spiegazione, riflessione, preghiera ed esercizio ogni giorno; progressi salvati |
| **Parla con la Parola** | Scrivi come ti senti: 2–3 versetti spiegati, una storia, una preghiera, un messaggio di speranza e contenuti collegati. Motore locale (nessun server), testi sempre etichettati, numeri di aiuto se emergono segnali di pericolo |
| **Ricerca globale** | Contenuti dell'app + testo completo della Bibbia (parola intera, frase tra virgolette, filtro AT/NT), riconoscimento dei riferimenti |
| **Profilo** | Preferiti, cronologia, diario spirituale, note ed evidenziazioni, calendario spirituale (attività, tempi liturgici, feste), impostazioni |
| **Impostazioni** | Tema chiaro/scuro/automatico, testo, voce e velocità di lettura, promemoria (versetto e preghiera) con notifiche ed esportazione nel Calendario (.ics), download della Bibbia per l'offline, backup/ripristino JSON, cancellazione dati |

### Regole sui contenuti (applicate dal codice)

- I contenuti contengono **solo riferimenti** («ISA 41:10»): il testo biblico viene sempre preso dalla Riveduta. La build **fallisce** se un riferimento non esiste (`scripts/build-quoted-verses.mjs`), e i test controllano tutti i contenuti.
- Ogni blocco è etichettato: *Testo biblico · Riveduta*, *Racconto in parafrasi*, *Riflessione*, *Preghiera originale*.
- Nessun video esterno incorporato senza verifica: il tipo `VideoLink` richiede la data di verifica manuale; oggi nessun video esterno è collegato e la pagina lo dice chiaramente.
- Video-racconti (`src/content/videos.ts`): le scene *Testo biblico · Riveduta* contengono solo il riferimento; le poche parole tra « » nei racconti sono confrontate dai test con la Riveduta; ciò che è interpretazione è detto esplicitamente («forse», «la Bibbia non lo dice») o sta nelle scene *Il messaggio per oggi*.

---

## Struttura del progetto

```
bibbia/
├── public/
│   ├── bible/            # 66 libri della Riveduta in JSON (+ FONTE.txt con provenienza e licenza)
│   ├── icons/            # icone PWA (192, 512, maskable)
│   └── sw-notifications.js  # clic sulle notifiche (importato nel service worker)
├── scripts/
│   ├── build-bible.mjs          # converte la Riveduta (BibleGet I/O) in public/bible
│   ├── build-quoted-verses.mjs  # estrae e verifica i versetti citati nei contenuti
│   ├── build-icons.mjs          # genera le icone PNG
│   └── e2e.mjs                  # test end-to-end su iPhone emulato (Playwright)
├── src/
│   ├── content/          # contenuti: verses, moments, stories, videos, psalms, prayers, themes, paths, thoughts
│   ├── types/content.ts  # modello dei contenuti
│   ├── lib/              # bibbia (libri, riferimenti, caricamento), date, liturgia, TTS, condivisione, .ics…
│   ├── services/         # assistente (motore locale + interfaccia per AI), ricerca, promemoria
│   ├── store/            # dati utente (zustand + localStorage), esportazione/importazione
│   ├── components/       # VerseCard, PrayerBlock, SceneArt (illustrazioni SVG originali), layout, UI
│   ├── pages/            # Home, bible/, stories/, videos/, psalms/, moments/, themes/, prayers/, paths/, profile/, Assistant, Search, About
│   └── App.tsx           # router (HashRouter) con pagine caricate su richiesta
├── tests/                # vitest: contenuti, riferimenti, liturgia, assistente, ricerca
└── docs/ARCHITETTURA.md  # scelte tecniche ed evoluzioni previste
```

Stack: **React 19 + TypeScript + Vite + Tailwind CSS 4**, `vite-plugin-pwa` (Workbox), `react-router`, `zustand`, `minisearch`, `lucide-react`, font inclusi (Cormorant Garamond, Lora, Inter).

---

## Avvio

Requisiti: **Node.js 20+**.

```bash
npm install
npm run dev        # http://localhost:5173  (sviluppo)
npm test           # verifica riferimenti + test unitari
npm run build      # build di produzione in dist/ (typecheck + verifica riferimenti)
npm run preview    # serve dist/ su http://localhost:4173
npm run e2e        # test end-to-end (serve Playwright + Chromium; esegui prima npm run build)
```

Il service worker (offline e installazione) è attivo solo nella build di produzione (`build` + `preview` o pubblicazione).

---

## Servizi esterni

**Nessuno obbligatorio.** L'app è statica: basta un hosting di file (GitHub Pages, Netlify, Vercel, Cloudflare Pages…).

| Funzione | Come funziona oggi | Servizio necessario per migliorarla (facoltativo) |
| --- | --- | --- |
| Testo biblico | Riveduta inclusa nell'app | Licenza dell'editore per traduzioni moderne (CEI, Nuova Riveduta…) |
| Voce | Narrazione registrata in anticipo, file MP3: voce narrante neurale Chatterbox per i video, Kokoro «Sara» per storie, preghiere, salmi dell'app e versetti del giorno; sintesi vocale del dispositivo (Web Speech API) per il resto della Bibbia | Lettore umano o voce professionale: basta sostituire i file MP3 |
| Notifiche | Mentre l'app è aperta/in background + evento ricorrente nel Calendario (.ics) | Server Web Push (VAPID) per notifiche ad app chiusa |
| Assistente | Motore locale a parole chiave | API di un modello AI tramite un piccolo backend (la chiave non va mai nel browser) |
| Sincronizzazione | Backup/ripristino JSON manuale | Account + database (es. Supabase, Firebase) |

---

## Da completare (limiti attuali, dichiarati anche nell'app)

- **Video esterni**: nessuno incorporato. Vanno scelti e verificati a mano (canale ufficiale, pertinenza, licenza di incorporamento) e aggiunti in `videos` delle storie con `verifiedAt`.
- **Video-racconti come file video (MP4)**: nell'app sono animazioni SVG/CSS sincronizzate con la narrazione registrata; per scaricarli e condividerli ne viene creata anche una copia MP4 (854×480, 24 fotogrammi al secondo, con la stessa regia, voce, musica, suoni e sottotitoli del lettore) in `public/video-files`; un video senza file aggiornato si può comunque inviare su WhatsApp con il link, creata con `scripts/video-render/render-mp4.mjs` (Playwright + ffmpeg, vedi le istruzioni nel file). Dopo aver cambiato un copione o la voce di un video bisogna rifare il suo MP4: i test lo segnalano e l'app nasconde «Scarica» finché il file non è aggiornato. Un cambiamento solo grafico (disegni, regia, musica) non viene rilevato: va aumentato `VIDEO_ENGINE` in `src/lib/videoFiles.ts` e in `render-mp4.mjs`, poi rifatti tutti gli MP4 (circa 2 ore e mezza con 2 processi su 4 core). I file occupano circa 211 MB nel repository: se diventassero troppi si possono spostare negli allegati di una *release* di GitHub cambiando solo l'indirizzo in `src/lib/videoFiles.ts`.
- **Voce**: la narrazione registrata è sintetica e generata offline, gratuitamente. Video: Chatterbox multilingue di Resemble AI (licenza MIT), con il timbro di una voce sintetica Kokoro «Sara» (`scripts/video-audio/make_reference.py`), controllata frase per frase con il riconoscitore vocale Whisper (le frasi da far riascoltare a una persona sono in `docs/frasi-da-riascoltare.md`). Letture: Kokoro «Sara» (licenza Apache 2.0). La Bibbia completa (oltre ai 25 salmi dell'app) usa ancora la voce del dispositivo: registrarla tutta richiederebbe circa 1,5 GB di audio.
- **Rigenerare l'audio** (dopo aver cambiato un copione o un testo): per i video servono i modelli e i pacchetti elencati in `scripts/video-audio/voice.py`, poi `node scripts/video-audio/export-narration.mjs n.json && VOICE_THREADS=2 python scripts/video-audio/build_audio.py n.json <cartella-voce> [--worker K/N]` (circa 10-12 minuti per video su un processore normale); per le letture servono `kokoro-onnx` e i file `kokoro-v1.0.int8.onnx` e `voices-v1.0.bin` (vedi `scripts/video-audio/voice_kokoro.py`), poi `node scripts/video-audio/export-readings.mjs r.json && python scripts/video-audio/build_readings.py r.json <cartella-kokoro>`. I test segnalano ogni testo il cui audio non è aggiornato.
- **Personaggi e regia dei video**: ogni scena ha una regia (`src/content/videoCast.ts`) che dice chi compare e che cosa fa; un gesto, un'entrata o un'uscita si può agganciare a una parola della narrazione (`davide run/sling@lanciò`, `t@corse`, `h@cadde`: `src/lib/sceneCast.ts` calcola il momento dai tempi registrati). I personaggi, i volti, le pose e gli oggetti sono disegnati in `src/components/Figures.tsx`. La camera è calcolata da `src/lib/camera.ts` (regia automatica) o scritta a mano per le scene chiave in `src/content/videoCamera.ts`; musica e suoni d'ambiente sono generati da `src/lib/soundtrack.ts`. I test controllano che ogni scena del racconto abbia i suoi personaggi, che ogni parola agganciata esista nella narrazione e che le azioni importanti siano inquadrate.
- **Notifiche ad app chiusa**: richiedono un server Web Push; l'alternativa gratuita già pronta è il file .ics per il Calendario.
- **Assistente con AI**: l'interfaccia `AssistantProvider` è pronta (`src/services/assistant/types.ts`); serve un backend che custodisca la chiave API.
- **Account e sincronizzazione cloud**: i dati sono già in un unico oggetto serializzabile (`UserData`), pronto per un adattatore remoto.
- **Altre traduzioni** della Bibbia: servono le licenze.
- **Contenuti**: ampliabili (più momenti, storie, salmi spiegati); ogni nuovo riferimento viene verificato automaticamente.
- **Revisione pastorale**: le riflessioni e le preghiere sono state scritte con attenzione alla fedeltà biblica, ma una revisione da parte di un teologo o di una guida spirituale è consigliata prima della diffusione pubblica.

---

## Pubblicazione online

L'app usa `HashRouter`, quindi funziona su qualsiasi hosting statico senza regole di riscrittura.

### GitHub Pages (gratuito)

Nel repository è incluso il workflow `.github/workflows/deploy.yml`, che compila l'app e la pubblica a ogni push sul ramo principale del repository (qualunque sia il suo nome):

1. GitHub → repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Fai un push sul ramo principale, oppure avvia il workflow a mano da **Actions → Pubblica su GitHub Pages → Run workflow**.
3. L'app sarà su `https://<utente>.github.io/bibbia/`.

> **Pagina bianca?** Succede se in *Source* è scelto **Deploy from a branch**: GitHub pubblica i file sorgente così come sono (l'`index.html` di sviluppo, che carica `/src/main.tsx`) invece dell'app compilata. Scegli **GitHub Actions** e rilancia il workflow.

Build manuale per una sottocartella: `BASE_PATH=/bibbia/ npm run build`.

### Netlify / Vercel / Cloudflare Pages

- Comando di build: `npm run build` · Cartella da pubblicare: `dist`
- Se l'app è nella radice del dominio non serve `BASE_PATH`.

Serve **HTTPS** (tutti questi servizi lo danno): è obbligatorio per service worker, installazione e notifiche.

---

## Installazione su iPhone (PWA)

1. Apri l'indirizzo dell'app con **Safari** (su iOS 16.4+ va bene anche Chrome).
2. Tocca **Condividi** (il quadrato con la freccia verso l'alto).
3. Scegli **Aggiungi alla schermata Home** → **Aggiungi**.
4. Apri «La Parola» dall'icona: si avvia a tutto schermo, come un'app.
5. Per l'uso offline completo: **Profilo → Impostazioni → Scarica tutta la Bibbia** (circa 4 MB).
6. Per i promemoria: attiva le notifiche nelle Impostazioni dell'app (funzionano solo dall'app installata, iOS 16.4+) oppure usa **Aggiungi al Calendario**, che funziona sempre.

Su Android (Chrome) compare il pulsante **Installa** in Profilo, oppure dal menu ⋮ → *Installa app*.

---

## Fonti e licenze

- Bibbia: *La Sacra Bibbia*, versione Riveduta di Giovanni Luzzi (1924/1925), **pubblico dominio**; fonte digitale BibleGet I/O (`Luzzi-Riveduta`). Dettagli in `public/bible/FONTE.txt`.
- Font: SIL Open Font License. Icone: Lucide (ISC). Illustrazioni: SVG originali. Musica e suoni d'ambiente dei video: originali, generati dall'app (Web Audio API).
- Racconti, spiegazioni, riflessioni e preghiere: testi originali scritti per l'app.
