import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { VIDEO_ALSO, VIDEO_BY_STORY } from '@/content';
import { STORIES } from '@/content/stories';
import { CATALOG } from '@/content/catalog';
import { EMOTIONS, EMOTION_BY_ID } from '@/content/emotions';
import cartoons from '@/content/cartoons.json';
import { hasFace, shortName } from '@/components/Face';
import { isValidRef } from '@/lib/bible/reference';
import { cartoonOf, posterOf } from '@/lib/cartoons';
import { CHARACTER_BY_ID, FEATURED_CHARACTERS, LISTED_CHARACTERS, companionsOf, storiesOfCharacter } from '@/lib/characters';
import { FILTER_KEYS, STORY_BOOKS, STORY_THEMES, categoryOf, filterLabel, filterStories, hasCartoon, readFilter } from '@/lib/storyFilters';

const pub = (p: string) => resolve(__dirname, '../public', p);

describe('Biblioteca delle storie', () => {
  it('ogni storia ha la scheda completa: parole semplici, epoca, versetti collegati, domande, emozioni', () => {
    for (const s of STORIES) {
      expect(s.simple?.join(' ').length ?? 0, `${s.id}: in parole semplici`).toBeGreaterThan(80);
      expect(s.when, `${s.id}: quando`).toBeTruthy();
      expect(s.related?.length ?? 0, `${s.id}: versetti collegati`).toBeGreaterThanOrEqual(2);
      for (const r of s.related ?? []) expect(isValidRef(r), `${s.id}: ${r}`).toBe(true);
      expect(s.questions?.length ?? 0, `${s.id}: domande`).toBeGreaterThanOrEqual(2);
      for (const q of s.questions ?? []) expect(q.includes('?'), `${s.id}: «${q}»`).toBe(true);
      expect(s.emotions?.length ?? 0, `${s.id}: emozioni`).toBeGreaterThanOrEqual(2);
      for (const e of s.emotions ?? []) expect(EMOTION_BY_ID.has(e), `${s.id}: ${e}`).toBe(true);
    }
    // ogni emozione proposta porta ad almeno qualche storia
    for (const e of EMOTIONS) expect(filterStories({ q: '', emozione: e.id }, {}).length, e.id).toBeGreaterThanOrEqual(5);
  });

  it('il catalogo contiene ogni storia una volta sola, nel Testamento giusto', () => {
    const ids = CATALOG.flatMap((c) => c.items.map((i) => (typeof i === 'string' ? i : i.id)));
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(STORIES.map((s) => s.id).sort());
    for (const s of STORIES) expect(categoryOf(s.id)?.testament, s.id).toBe(s.testament);
  });

  it('ogni personaggio ha il suo ritratto (i gruppi no) e nessun ritratto avanza', () => {
    const files = new Set(readdirSync(pub('personaggi')).map((f) => f.replace('.jpg', '')));
    for (const c of LISTED_CHARACTERS) {
      expect(files.has(c.id), c.id).toBe(hasFace(c));
      if (hasFace(c)) expect([...readFileSync(pub(`personaggi/${c.id}.jpg`)).subarray(0, 2)], c.id).toEqual([0xff, 0xd8]);
      expect(shortName(c).length, c.id).toBeGreaterThan(1);
      files.delete(c.id);
    }
    expect([...files]).toEqual([]);
    expect(FEATURED_CHARACTERS.length).toBeGreaterThanOrEqual(18);
    expect(shortName(CHARACTER_BY_ID.get('sadrac-mesac-abdenego')!)).toBe('Sadrac, Mesac e Abdenego');
    expect(shortName(CHARACTER_BY_ID.get('giuseppe')!)).toBe('Giuseppe');
    expect(companionsOf('pietro').some((c) => c.id === 'gesu')).toBe(true);
  });

  it('le storie che si guardano nello stesso cartone hanno ognuna la sua immagine', () => {
    const posters = (cartoons as unknown as { posters: Record<string, string> }).posters;
    for (const id of Object.keys(posters)) expect(VIDEO_ALSO[id], `${id}: immagine senza storia`).toBeTruthy();
    for (const id of Object.keys(VIDEO_ALSO)) {
      const v = VIDEO_BY_STORY.get(id);
      if (!v || !cartoonOf(v)) continue;
      expect(posters[id], id).toBeTruthy();
      expect(existsSync(pub(`cartoni/storie/${id}.jpg`)), id).toBe(true);
      expect(posterOf(v, id)).toContain(`cartoni/storie/${id}.jpg`);
      expect(posterOf(v)).toContain(`cartoni/${v.id}.jpg`);
    }
  });

  it('i filtri: indirizzo, etichette, combinazioni, ordine del catalogo', () => {
    const f = readFilter(new URLSearchParams('t=AT&emozione=paura&q=mare&altro=1'));
    expect(f).toEqual({ q: 'mare', t: 'AT', emozione: 'paura' });
    expect(FILTER_KEYS.length).toBe(8);
    expect(filterStories({ q: '' }, {}).length).toBe(STORIES.length);
    expect(filterStories({ q: '', personaggio: 'rut' }, {}).map((s) => s.id)).toEqual(storiesOfCharacter('rut').map((s) => s.id));
    expect(filterStories({ q: '', formato: 'cartone' }, {}).every(hasCartoon)).toBe(true);
    const nt = filterStories({ q: '', t: 'NT', emozione: 'solitudine' }, {});
    expect(nt.length).toBeGreaterThan(0);
    expect(nt.every((s) => s.testament === 'NT' && s.emotions?.includes('solitudine'))).toBe(true);
    const first = STORIES[0].id;
    expect(filterStories({ q: '', stato: 'lette' }, { [`story:${first}`]: 1 }).map((s) => s.id)).toEqual([first]);
    expect(filterStories({ q: '', stato: 'nuove' }, { [`story:${first}`]: 1 }).length).toBe(STORIES.length - 1);
    const c = CATALOG[1];
    expect(filterStories({ q: '', epoca: c.id }, {}).map((s) => s.id)).toEqual(c.items.map((i) => (typeof i === 'string' ? i : i.id)));
    expect(filterStories({ q: 'zaccheo sicomoro' }, {}).map((s) => s.id)).toContain('zaccheo');
    expect(filterLabel('epoca', c.id)).toBe(c.title);
    expect(filterLabel('emozione', 'colpa')).toBe('Senso di colpa');
    expect(filterLabel('personaggio', 'nessuno')).toBeUndefined();
    for (const b of STORY_BOOKS) expect(filterStories({ q: '', libro: b.id }, {}).length, b.id).toBeGreaterThan(0);
    for (const t of STORY_THEMES) expect(filterStories({ q: '', tema: t }, {}).length, t).toBeGreaterThanOrEqual(3);
  });
});
