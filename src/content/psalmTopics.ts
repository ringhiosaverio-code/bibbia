import type { PsalmTopicInfo } from '@/types/content';

/** Argomenti per cui si cercano i Salmi. */
export const PSALM_TOPICS: PsalmTopicInfo[] = [
  { id: 'protezione', title: 'Protezione', description: 'Per affidarsi a Dio quando ci si sente esposti, minacciati o fragili.', icon: 'shield' },
  { id: 'fiducia', title: 'Fiducia', description: 'Per imparare ad abbandonarsi a Dio, anche nell\'attesa e quando non arrivano risposte.', icon: 'anchor' },
  { id: 'coraggio', title: 'Coraggio', description: 'Per ritrovare forza nelle prove e andare avanti.', icon: 'mountain' },
  { id: 'ansia', title: 'Ansia', description: 'Per quando i pensieri corrono, il futuro preoccupa e il respiro si fa corto.', icon: 'activity' },
  { id: 'paura', title: 'Paura', description: 'Per le notti agitate, le minacce e i pericoli che sembrano troppo grandi.', icon: 'wind' },
  { id: 'solitudine', title: 'Solitudine', description: 'Per quando ti senti lontano da tutti, non capito o senza nessuno accanto.', icon: 'user' },
  { id: 'sofferenza', title: 'Sofferenza', description: 'Per portare a Dio il dolore, le lacrime, il lutto e il silenzio.', icon: 'cloud-rain' },
  { id: 'pentimento', title: 'Pentimento', description: 'Per riconoscere i propri errori senza nascondersi e tornare a Dio.', icon: 'undo' },
  { id: 'gratitudine', title: 'Gratitudine', description: 'Per dire grazie e ricordare ciò che Dio ha fatto.', icon: 'gift' },
  { id: 'lode', title: 'Lode', description: 'Per cantare a Dio con gioia, anche con le parole di altri.', icon: 'sun' },
  { id: 'speranza', title: 'Speranza', description: 'Per attendere l\'alba quando è ancora buio.', icon: 'sunrise' },
  { id: 'pace', title: 'Pace', description: 'Per riposare in Dio e ritrovare quiete interiore.', icon: 'dove' },
  { id: 'perdono', title: 'Perdono', description: 'Per ricevere perdono e imparare a darlo.', icon: 'handshake' },
  { id: 'giustizia', title: 'Giustizia', description: 'Per chi subisce un torto e per chi desidera un mondo giusto.', icon: 'scale' },
];
