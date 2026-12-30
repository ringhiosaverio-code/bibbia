import { afterEach, describe, expect, it, vi } from 'vitest';
import { cachedAudioUrl } from '@/lib/audioCache';
import { playOrder } from '@/lib/playOrder';

/** generatore ripetibile, per avere sempre lo stesso «caso» nei test */
function seeded(seed: number) {
  let x = seed;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}

describe('ascolto continuo: ordine dei brani', () => {
  it('in ordine: i brani come sono', () => {
    expect(playOrder(5, false, 3)).toEqual([0, 1, 2, 3, 4]);
  });

  it('casuale: comincia dal brano scelto e li contiene tutti una volta sola', () => {
    const order = playOrder(40, true, 7, seeded(1));
    expect(order[0]).toBe(7);
    expect([...order].sort((a, b) => a - b)).toEqual(playOrder(40, false));
    expect(order).not.toEqual(playOrder(40, false));
  });

  it('raccolte vuote o di un solo brano', () => {
    expect(playOrder(0, true)).toEqual([]);
    expect(playOrder(1, true)).toEqual([0]);
  });
});

describe('ascolto continuo: brani scaricati e registrazioni rifatte', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('senza rete va bene la registrazione di prima; con la rete si prende la nuova', async () => {
    const onPhone = 'https://esempio.test/bibbia/read-audio/abc.mp3';
    vi.stubGlobal('window', { location: { href: 'https://esempio.test/bibbia/' } });
    vi.stubGlobal('caches', {
      match: async (url: string, o?: { ignoreSearch?: boolean }) => ((o?.ignoreSearch ? url.split('?')[0] : url) === onPhone ? new Response('mp3') : undefined),
    });
    expect(await cachedAudioUrl('/bibbia/read-audio/abc.mp3?v=2')).toBeNull();
    expect(await cachedAudioUrl('/bibbia/read-audio/abc.mp3?v=2', true)).toMatch(/^blob:/);
  });
});
