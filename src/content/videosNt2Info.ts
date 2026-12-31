import type { CartoonInfo } from './cartoonInfo';

/** Le schede dei cartoni di videosNt2.ts, in un file a parte: all'avvio dell'app servono queste, non i copioni. */
export const NT2_PRONTI = true;

export const NT2_INFO: Record<string, CartoonInfo> = {
  'annuncio-a-maria': {
    about: "L'angelo Gabriele porta a Maria, a Nazaret, un annuncio più grande di lei. Lei si turba, fa una domanda sincera e poi dice il suo sì.",
    teaching: "Si può dire sì anche con una domanda nel cuore.",
    characters: ['maria-madre-di-gesu', 'angelo-gabriele'],
    categories: ['vita-di-gesu', 'donne'],
  },
  'magi': {
    about: "Dei magi venuti da Oriente seguono una stella fino a Gerusalemme e poi a Betlemme, dove adorano il bambino e gli offrono oro, incenso e mirra.",
    teaching: "Non serve vedere tutta la strada per fare il prossimo passo.",
    characters: ['magi', 'erode', 'maria-madre-di-gesu', 'gesu'],
    categories: ['vita-di-gesu'],
  },
  'tentazioni': {
    about: "Dopo quaranta giorni di digiuno nel deserto, Gesù è messo alla prova tre volte e risponde con le parole delle Scritture.",
    teaching: "Non tutto ciò che si ottiene subito vale quello che costa.",
    characters: ['gesu'],
    categories: ['vita-di-gesu', 'fede-coraggio'],
  },
  'nozze-di-cana': {
    about: "A una festa di nozze viene a mancare il vino. Gesù fa riempire d'acqua sei pile di pietra, e l'acqua diventa vino buono.",
    teaching: "Dire che cosa manca e fare con cura la propria parte.",
    characters: ['gesu', 'maria-madre-di-gesu', 'discepoli'],
    categories: ['vita-di-gesu', 'miracoli'],
  },
  'buon-samaritano': {
    about: "Un uomo ferito sulla strada di Gerico: due passano oltre, un Samaritano si ferma, lo cura e paga per lui.",
    teaching: "Il prossimo è chi si avvicina e si prende cura.",
    characters: ['buon-samaritano', 'gesu'],
    categories: ['parabole'],
  },
  'donna-che-tocca-il-mantello': {
    about: "Malata da dodici anni, una donna tocca la veste di Gesù in mezzo alla folla. Lui si ferma e la ascolta.",
    teaching: "Anche un dolore taciuto a lungo può essere raccontato e ascoltato.",
    characters: ['donna-con-emorragia', 'gesu'],
    categories: ['miracoli', 'donne'],
  },
  'seminatore': {
    about: "Il seme cade sulla strada, fra i sassi, fra le spine e nella terra buona: Gesù spiega con quattro terreni come si accoglie la Parola.",
    teaching: "La costanza porta frutto anche quando non si vede subito.",
    characters: ['seminatore', 'gesu'],
    categories: ['parabole'],
  },
  'ingresso-a-gerusalemme': {
    about: "Gesù entra a Gerusalemme seduto su un'asina, mentre la folla stende mantelli e rami sulla via e grida Osanna.",
    teaching: "La mitezza non ha bisogno di mettersi in mostra.",
    characters: ['gesu', 'discepoli'],
    categories: ['vita-di-gesu'],
  },
  'ultima-cena': {
    about: "La sera prima di morire Gesù mangia la Pasqua con i suoi, spezza il pane, offre il calice e prega per Pietro.",
    teaching: "Dire grazie e restare insieme, anche quando si ha paura.",
    characters: ['gesu', 'pietro', 'giovanni', 'discepoli'],
    categories: ['vita-di-gesu', 'apostoli'],
  },
  'crocifissione': {
    about: "Gesù è crocifisso tra due malfattori: perdona, accoglie chi si rivolge a lui, affida sua madre al discepolo e consegna la vita al Padre.",
    teaching: "Anche nel buio si può perdonare, prendersi cura e affidarsi.",
    characters: ['gesu', 'maria-madre-di-gesu', 'giovanni', 'simone-di-cirene', 'malfattore-pentito', 'centurione-della-croce'],
    categories: ['vita-di-gesu', 'perdono-speranza'],
  },
  'pentecoste': {
    about: "Un vento impetuoso e lingue come di fuoco: i discepoli parlano in altre lingue, Pietro si alza davanti alla folla e nasce la prima comunità.",
    teaching: "Il coraggio di parlare può arrivare anche dopo un fallimento.",
    characters: ['pietro', 'discepoli'],
    categories: ['apostoli', 'fede-coraggio'],
  },
  'conversione-di-paolo': {
    about: "Saulo va a Damasco per arrestare i discepoli, una luce lo getta a terra e Anania lo accoglie chiamandolo fratello.",
    teaching: "Si può cambiare strada, e qualcuno può aiutare a farlo.",
    characters: ['paolo', 'anania', 'gesu'],
    categories: ['apostoli', 'perdono-speranza'],
  },
};
