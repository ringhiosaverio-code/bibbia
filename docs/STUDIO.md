# Lo studio dei cartoni

Dal copione al cartone, senza servizi a pagamento. Il motore 3D è scritto apposta (`studio/motore`) e disegna senza scheda grafica; la produzione gira sui computer gratuiti di GitHub (i repository pubblici ne hanno fino a 20 insieme).

| Passo | Dove | Che cosa fa |
| --- | --- | --- |
| Copione | `src/content/videos.ts`, `videoCast.ts`, `studio/serie/battute.txt` | testo narrato, battute (solo parole della Riveduta, controllate), chi c'è e che cosa fa |
| Regia | `studio/serie/regia.json` | luoghi, luci, personaggi, musica, scene da dividere |
| Voci | `studio/serie/voci_serie.py` | un timbro sintetico per personaggio, sempre uguale |
| Piano | `gira.py linea`, `gira.py piano` | tempi e inquadrature: le scelte si controllano su un foglio (`provino.jpg`) prima di girare |
| Riprese | `gira.py gira` | disegna i fotogrammi; ogni inquadratura finita ha una firma e si riusa finché non cambia |
| Montaggio | `monta.py` | dissolvenze, titoli, suono, sottotitoli, controlli automatici |
| Locandina | `locandine.json`, `locandine.py` | il momento scelto a mano, senza scritte |
| Pubblicazione | `pubblica.py` | mette il cartone nell'app solo se i controlli sono superati |

## Girare o correggere un cartone

1. Correggere la regia, poi dalla cartella `studio`: `python serie/materiali.py stendi <storia>`, `python serie/gira.py linea <storia>`.
2. `python serie/gira.py ripara <storia> 14:gruppo:gesu,15:primo` sceglie di nuovo solo quelle inquadrature (numero, tipo, personaggio); `piano` le rifà tutte.
3. `python serie/materiali.py piano <storia>` conserva il piano; in `studio/fabbrica.json` si scrive la storia sotto `riprese` e si fa il push.
4. La fabbrica (`.github/workflows/cartoni.yml`) divide il cartone fra sei computer, disegna soltanto le inquadrature cambiate, monta e consegna in `public/cartoni`.
5. Guardare `studio/regia/<storia>/finale.jpg`, poi `python studio/serie/pubblica.py --visto <storia>`.

Se una modifica al motore cambia l'aspetto di tutte le inquadrature si aumenta `RESA` in `gira.py`: il girato precedente non vale più.
