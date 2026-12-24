import type { Emotion, IconName } from '@/types/content';

/** Le emozioni con cui si cercano le storie: prima quelle che pesano («mi sento…»), poi quelle di cui si ha bisogno. */
export const EMOTIONS: { id: Emotion; label: string; icon: IconName; heavy: boolean }[] = [
  { id: 'paura', label: 'Paura', icon: 'cloud-lightning', heavy: true },
  { id: 'ansia', label: 'Ansia', icon: 'wind', heavy: true },
  { id: 'solitudine', label: 'Solitudine', icon: 'user', heavy: true },
  { id: 'tristezza', label: 'Tristezza', icon: 'cloud-rain', heavy: true },
  { id: 'scoraggiamento', label: 'Scoraggiamento', icon: 'mountain', heavy: true },
  { id: 'dubbio', label: 'Dubbio', icon: 'signpost', heavy: true },
  { id: 'colpa', label: 'Senso di colpa', icon: 'undo', heavy: true },
  { id: 'rabbia', label: 'Rabbia', icon: 'flame', heavy: true },
  { id: 'stanchezza', label: 'Stanchezza', icon: 'bed', heavy: true },
  { id: 'smarrimento', label: 'Smarrimento', icon: 'compass', heavy: true },
  { id: 'speranza', label: 'Speranza', icon: 'sunrise', heavy: false },
  { id: 'fiducia', label: 'Fiducia', icon: 'anchor', heavy: false },
  { id: 'coraggio', label: 'Coraggio', icon: 'flag', heavy: false },
  { id: 'perdono', label: 'Perdono', icon: 'handshake', heavy: false },
  { id: 'pace', label: 'Pace', icon: 'dove', heavy: false },
  { id: 'gioia', label: 'Gioia', icon: 'sun', heavy: false },
  { id: 'gratitudine', label: 'Gratitudine', icon: 'gift', heavy: false },
  { id: 'amore', label: 'Amore', icon: 'heart', heavy: false },
];

export const EMOTION_BY_ID = new Map(EMOTIONS.map((e) => [e.id, e]));
