import { localProvider } from './local';
import type { AssistantProvider } from './types';

export type { AssistantProvider, AssistantResponse, AssistantVerse, AssistantLink, CrisisInfo } from './types';
export { CRISIS_INFO, detectCrisis, respondForMoment } from './local';

/**
 * Provider attivo. Per collegare in futuro un modello AI, creare un provider che implementi
 * AssistantProvider (es. chiamando un proprio backend) e restituisca lo stesso formato,
 * usando solo riferimenti biblici verificati (il testo va sempre preso dalla Riveduta locale).
 */
export const assistant: AssistantProvider = localProvider;
