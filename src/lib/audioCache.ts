/**
 * Voce registrata offline: il file salvato dal service worker viene letto dalla cache e dato al
 * lettore come blob (così funziona anche su Safari, che non riproduce bene l'audio servito dal
 * service worker). Restituisce null se il file non è ancora stato salvato.
 * Con `anyVersion` (la rete non risponde) va bene anche la registrazione di prima dello stesso brano.
 */
export async function cachedAudioUrl(src: string, anyVersion = false): Promise<string | null> {
  if (typeof caches === 'undefined') return null;
  try {
    const url = new URL(src, window.location.href).href;
    const hit = (await caches.match(url)) ?? (anyVersion ? await caches.match(url, { ignoreSearch: true }) : undefined);
    if (!hit) return null;
    return URL.createObjectURL(await hit.blob());
  } catch {
    return null;
  }
}
