import type { Ref, SceneName, VideoScene, VideoStory } from '@/types/content';
import type { CartoonInfo } from './cartoonInfo';

/**
 * Terzo gruppo di video. Il racconto è una parafrasi fedele del passo indicato, le scene «word» riportano il testo
 * della Riveduta, messaggio e preghiera sono originali di La Parola.
 *
 * Finché i cartoni non sono pronti i video restano fuori dall'app (EXTRA_PRONTI = false):
 * li vede solo la fabbrica, con la variabile d'ambiente VITE_BOZZE=1.
 */
export const EXTRA_PRONTI = false;

const intro = (scene: SceneName, text: string): VideoScene => ({ kind: 'intro', scene, text });
const story = (scene: SceneName, text: string): VideoScene => ({ kind: 'story', scene, text });
const word = (scene: SceneName, ref: Ref): VideoScene => ({ kind: 'word', scene, ref });
const msg = (text: string, scene: SceneName = 'dawn'): VideoScene => ({ kind: 'message', scene, text });
const prayer = (text: string): VideoScene => ({ kind: 'prayer', scene: 'lamp', text });

export const EXTRA_VIDEOS: VideoStory[] = [
  {
    id: 'casa-sulla-roccia',
    storyId: 'discorso-della-montagna',
    title: 'La casa sulla roccia',
    tagline: 'Quando arriva la tempesta',
    theme: 'difficolta',
    moments: ['momento-difficile', 'paura', 'ansia', 'speranza'],
    passage: 'MAT 7:24-27',
    care: 'Se la tempesta che stai attraversando è troppo grande, parlane con una persona di fiducia o con il tuo medico. Se pensi di farti del male, chiama subito il 112.',
    scenes: [
      intro('mountain', 'Prima o poi arriva una tempesta: un brutto voto, una perdita, una notizia che scuote. Nei giorni tranquilli non si vede che cosa ci regge. Si vede quando il vento soffia forte.'),
      story('mountain', 'Gesù aveva parlato a lungo sul monte: dell’amore per i nemici, dell’affanno per il domani, della fiducia nel Padre. Alla fine raccontò di due uomini che costruiscono una casa.'),
      word('mountain', 'MAT 7:24'),
      story('path', 'Il primo scelse un terreno duro. Nel Vangelo di Luca si dice che scavò molto in profondità, fino alla roccia: un lavoro lento e faticoso, che quasi nessuno vede.'),
      word('storm', 'MAT 7:25'),
      word('path', 'MAT 7:26'),
      story('path', 'Finché il cielo era sereno, le due case potevano sembrare uguali: le stesse mura, lo stesso tetto. La differenza stava sotto, dove nessuno guarda.'),
      word('storm', 'MAT 7:27'),
      story('path', 'La pioggia, i torrenti e i venti sono gli stessi per tutte e due. Gesù non promette una vita senza tempeste: mostra che conta quello che c’è sotto.'),
      msg('Mettere in pratica non vuol dire non sbagliare mai. Vuol dire provare davvero, un giorno dopo l’altro: una parola di pace, una promessa mantenuta, una preghiera anche quando costa.'),
      msg('Se oggi ti sembra che stia crollando tutto, non è detto che sia finita. Si può ricominciare a costruire, un mattone alla volta, e non da soli: chiedere aiuto è costruire bene.'),
      prayer('Signore, quando arrivano la pioggia e il vento, sostienimi. Aiutami ad ascoltare le tue parole e a viverle nelle cose piccole di ogni giorno. E quando cado, dammi la forza di ricominciare. Amen.'),
    ],
  },

  {
    id: 'fariseo-e-pubblicano',
    storyId: 'fariseo-e-pubblicano',
    title: 'Senza confronti',
    tagline: 'Quando ti paragoni agli altri e ti senti meno',
    theme: 'insicurezza',
    moments: ['non-abbastanza', 'colpa', 'errore', 'fiducia-in-me'],
    passage: 'LUK 18:9-14',
    scenes: [
      intro('city', 'Ci confrontiamo quasi senza accorgercene: chi è più bravo, chi è più avanti, chi piace di più. A volte ci sentiamo migliori, a volte molto peggio. In tutti e due i casi smettiamo di guardarci come siamo.'),
      word('city', 'LUK 18:9'),
      story('city', 'Nella parabola due uomini salgono al tempio. Il fariseo era un uomo religioso e rispettato. Il pubblicano riscuoteva le tasse per i Romani, e molti lo consideravano un traditore e un ladro.'),
      word('temple', 'LUK 18:11'),
      word('temple', 'LUK 18:12'),
      story('temple', 'Digiunare e dare la decima erano cose buone. Ma quella preghiera girava tutta intorno a sé, e per sentirsi in alto aveva bisogno di qualcuno più in basso.'),
      word('temple', 'LUK 18:13'),
      story('temple', 'Il pubblicano non si confrontò con nessuno. Non presentò meriti e non cercò scuse. Disse soltanto la verità su di sé, a testa bassa.'),
      word('city', 'LUK 18:14'),
      msg('Davanti a Dio non serve fare classifiche. Il valore di una persona non sale perché quello di un’altra scende.'),
      msg('Se oggi ti senti indietro, parti da dove sei, con sincerità: puoi chiedere aiuto senza fingere. E se ti senti avanti, ricorda quanto hai ricevuto.'),
      prayer('Signore, liberami dal bisogno di confrontarmi con tutti. Aiutami a parlarti con sincerità, a guardare gli altri senza disprezzo e me con misericordia. Amen.'),
    ],
  },

  {
    id: 'salomone',
    storyId: 'salomone',
    title: 'Un cuore intelligente',
    tagline: 'Quando devi scegliere e non sai come',
    theme: 'insicurezza',
    moments: ['decisione', 'non-abbastanza', 'paura-di-fallire', 'sfida'],
    passage: '1KI 3:5-28',
    scenes: [
      intro('city', 'Una scelta da fare, un esame, una responsabilità nuova. E dentro la sensazione di non essere all’altezza, di non sapere da che parte cominciare.'),
      story('palace', 'Salomone era diventato re dopo suo padre Davide. Era ancora giovane, e davanti a sé aveva un popolo grande da guidare.'),
      word('night', '1KI 3:5'),
      story('night', 'Salomone poteva chiedere una vita lunga, le ricchezze o la vittoria sui nemici. Invece, prima di tutto, riconobbe di essere giovane e di non sapere come fare.'),
      word('night', '1KI 3:9'),
      story('night', 'La richiesta piacque a Dio: Salomone non aveva chiesto niente per sé, ma di saper giudicare bene. E Dio gli rispose.'),
      word('night', '1KI 3:12'),
      story('palace', 'Poco dopo si presentarono al re due donne. Vivevano nella stessa casa e avevano avuto un bambino a pochi giorni di distanza. Uno dei due era morto, e ognuna diceva che il bambino vivo era il suo.'),
      story('palace', 'Non c’erano testimoni. Salomone si fece portare una spada e ordinò di dividere il bambino a metà. Una delle due, sconvolta, rinunciò a lui pur di salvarlo.'),
      word('palace', '1KI 3:26'),
      word('palace', '1KI 3:27'),
      msg('La sapienza di Salomone comincia da una frase semplice: non so come fare. Chiedere luce e consiglio non è debolezza, è il primo passo per scegliere bene.'),
      msg('Davanti a una scelta puoi fermarti, pregare, ascoltare chi ha più esperienza e chiederti che cosa fa bene alle persone. Non serve sapere tutto: basta il prossimo passo.'),
      prayer('Signore, anche a me capita di non sapere come fare. Donami un cuore che ascolta e che distingue il bene dal male, e la calma per scegliere con amore. Amen.'),
    ],
  },

  {
    id: 'davide-e-gionata',
    storyId: 'davide-e-gionata',
    title: 'Qualcuno che resta',
    tagline: 'Quando ti serve qualcuno che resti, o puoi esserlo tu',
    theme: 'solitudine',
    moments: ['solo', 'presenza', 'scoraggiato', 'coraggio'],
    passage: '1SA 18:1-23:18',
    scenes: [
      intro('field', 'Ci sono momenti in cui sembra che tutti si girino dall’altra parte. Avere anche una sola persona che resta, o esserlo per qualcuno, cambia tutto.'),
      story('palace', 'Dopo la vittoria contro il gigante filisteo, Davide parlava con il re Saul. Ad ascoltarlo c’era anche Gionata, il figlio del re.'),
      word('palace', '1SA 18:1'),
      word('palace', '1SA 18:4'),
      story('palace', 'Era il dono di un principe a un giovane pastore. Poi le cose cambiarono: Davide aveva successo, e Saul ne diventò geloso.'),
      word('field', '1SA 19:1-2'),
      story('field', 'Gionata difese l’amico davanti al padre, ricordandogli il bene che Davide aveva fatto. Per un po’ Saul si calmò. Poi il pericolo tornò, e Gionata non voleva crederci.'),
      word('field', '1SA 20:3'),
      story('field', 'I due si accordarono su un segnale: Gionata avrebbe tirato delle frecce, e dalle parole gridate al suo ragazzo Davide avrebbe capito se poteva restare o doveva fuggire.'),
      word('field', '1SA 20:37'),
      story('field', 'Partito il ragazzo, Davide uscì dal nascondiglio. I due amici si abbracciarono e piansero insieme, sapendo di doversi separare.'),
      word('field', '1SA 20:42'),
      story('garden', 'Più tardi Davide era in fuga nel deserto, e Saul continuava a cercarlo. Gionata non lo lasciò solo.'),
      word('garden', '1SA 23:16-17'),
      msg('Gionata non ha risolto tutto: la fuga di Davide è continuata. Ma ha rischiato di suo per l’amico, e quando la paura era più grande lo ha aiutato a ritrovare fiducia in Dio.'),
      msg('Chi ti sta accanto in questo periodo? Puoi ringraziare quella persona. E se conosci qualcuno che si sente solo, un messaggio o una visita possono essere il tuo modo di restare.'),
      prayer('Signore, grazie per le persone che restano accanto a me. Insegnami un’amicizia sincera, che non invidia e non abbandona. E quando mi sento senza nessuno, ricordami che sei con me. Amen.'),
    ],
  },
];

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

/** Regia dei personaggi (stessa sintassi di videoCast.ts). */
export const EXTRA_CAST: Record<string, Record<number, string>> = {
  'casa-sulla-roccia': {
    0: 'persona stand/fear 150; operaio stand 220 f',
    1: 'gesu talk 200; folla sit 90 n5',
    2: 'operaio build 150; mattone stand 200',
    3: 'operaio work 165',
    4: 'operaio stand 160; vento stand 200 y150',
    5: 'giovane build 240; mattone stand 290',
    6: 'operaio stand 110; giovane stand 290 f',
    7: 'giovane fear/run@caduta 220; vento stand 200 y150',
    8: 'operaio stand 130; giovane sad 270',
  },
  'fariseo-e-pubblicano': {
    0: 'persona stand 110; persona stand 250 f',
    1: 'folla stand 320 f n3; gesu talk 130',
    2: 'fariseo walk 40>190; pubblicano walk -20>120',
    3: 'fariseo raise/talk@ringrazio 250 f; pubblicano sad 90',
    4: 'fariseo talk 250 f; pubblicano sad 90',
    5: 'fariseo talk 240 f; pubblicano sad 80',
    6: 'pubblicano sad/weep@batteva 110; fariseo stand 290 f',
    7: 'pubblicano kneel 150',
    8: 'pubblicano walk 150>330; gesu talk 90',
  },
  'salomone': {
    0: 'ragazzo sad 170',
    1: 'trono stand 260 f; salomone throne 260 f; servo stand 100; persona stand 140',
    2: 'salomone sleep 170; zzz stand 190 y176; luce stand 270 t@disse',
    3: 'salomone kneel 160; luce stand 270',
    4: 'salomone pray 160; luce stand 270',
    5: 'salomone kneel 160; luce stand 270',
    6: 'salomone kneel 160; luce stand 270 s1.2',
    7: 'trono stand 310 f; salomone thronetalk 310 f; madre talk 90; donna talk 160',
    8: 'trono stand 310 f; salomone throne 310 f; servo stand 260 f +spada; madre fear 100; donna stand 170',
    9: 'trono stand 310 f; salomone throne 310 f; madre beg 110; donna point 180 f',
    10: 'trono stand 310 f; salomone thronepoint 310 f; madre hold/hug@vivo 140 +bimbo; donna sad 210',
  },
  'davide-e-gionata': {
    0: 'ragazzo sad 170',
    1: 'davide talk 110; saul throne 310 f; trono stand 310 f; gionata stand 220 f',
    2: 'davide stand 140; gionata walk 320>220 f',
    3: 'gionata give 220 f +veste; davide stand 140',
    4: 'saul shout 260 f; davide stand 100; gionata stand 180 f',
    5: 'gionata talk/point@nasconditi 230 f; davide stand 130',
    6: 'gionata talk 160; saul sittalk 280 f',
    7: 'davide sad/talk@disse 130; gionata stand 230 f',
    8: 'davide stand 80; gionata stretch 210; ragazzo stand 290 f',
    9: 'gionata shout 130; ragazzo run 250>340',
    10: 'davide walk 40>160; gionata hug 190 f',
    11: 'davide weep 150; gionata talk 215 f',
    12: 'gionata walk 340>210 f; davide sitweep 130',
    13: 'gionata talk/touch@disse 200 f; davide sad/stand@temere 140',
  },
};
