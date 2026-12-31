import { describe, expect, it } from 'vitest';
import { PRAYER_BY_ID } from '@/content';
import { cartoonOf } from '@/lib/cartoons';
import { CHOICES, FIRST_CHOICES, MATCH, PRE_MATCH_PRAYERS, planFor } from '@/lib/myMoment';

describe('Il mio momento', () => {
  it('ha per ogni scelta un versetto, un cartone pubblicato e una preghiera', () => {
    for (const id of [MATCH.id, ...CHOICES.map((c) => c.id)]) {
      const p = planFor(id, '2026-12-31')!;
      expect(p.verse, id).toBeTruthy();
      expect(p.videos.length, id).toBeGreaterThan(0);
      expect(cartoonOf(p.videos[0]), id).toBeTruthy();
      expect(p.prayer.text.length, id).toBeGreaterThan(0);
    }
  });

  it('prima di una partita propone solo preghiere da dire prima di giocare', () => {
    for (const id of PRE_MATCH_PRAYERS) expect(PRAYER_BY_ID.get(id)?.group, id).toBe('partita');
  });

  it('le scelte in evidenza esistono tutte', () => {
    for (const id of FIRST_CHOICES) expect(planFor(id, '2026-01-01'), id).toBeTruthy();
    expect(planFor('boh', '2026-01-01')).toBeNull();
  });
});
