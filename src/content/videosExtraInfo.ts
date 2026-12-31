import type { CartoonInfo } from './cartoonInfo';

/** Le schede dei cartoni di videosExtra.ts, in un file a parte: all'avvio dell'app servono queste, non i copioni. */
export const EXTRA_PRONTI = false;

export const EXTRA_INFO: Record<string, CartoonInfo> = {
  'casa-sulla-roccia': {
    about: 'Due uomini costruiscono una casa, uno sulla roccia e uno sulla sabbia. Poi arrivano la pioggia, i torrenti e il vento: si vede che cosa le teneva in piedi.',
    teaching: 'Il fondamento si costruisce nei giorni normali, non il giorno della tempesta.',
    characters: ['gesu'],
    categories: ['parabole'],
  },
  'fariseo-e-pubblicano': {
    about: 'Due uomini pregano nel tempio: uno si paragona agli altri, l’altro dice soltanto la verità su di sé e chiede misericordia.',
    teaching: 'Non serve sentirsi migliori di qualcuno per valere.',
    characters: ['fariseo-della-parabola', 'pubblicano-della-parabola', 'gesu'],
    categories: ['parabole'],
  },
  'salomone': {
    about: 'Il giovane re Salomone chiede a Dio un cuore intelligente, e poco dopo deve giudicare il caso di due donne e di un bambino.',
    teaching: 'Per scegliere bene si può cominciare dal dire: non so come fare.',
    characters: ['salomone'],
    categories: ['antico-testamento', 'grandi-storie'],
  },
  'davide-e-gionata': {
    about: 'Gionata, figlio del re Saul, diventa il più caro amico di Davide: lo avverte del pericolo, lo difende e va a cercarlo quando è in fuga.',
    teaching: 'Un’amicizia vera protegge e incoraggia, anche quando costa.',
    characters: ['davide', 'gionata', 'saul'],
    categories: ['antico-testamento', 'fede-coraggio'],
  },
};
