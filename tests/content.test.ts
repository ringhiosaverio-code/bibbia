import { describe, expect, it } from 'vitest';
import {
  MOMENTS,
  PATHS,
  PRAYERS,
  PSALMS,
  PSALM_91_STUDY,
  STORIES,
  THEMES,
  THOUGHTS,
  VERSES,
  PSALM_BY_NUMBER,
  PRAYER_BY_ID,
  STORY_BY_ID,
} from '@/content';
import { isValidPassage, isValidRef } from '@/lib/bible/reference';
import { getQuoted } from '@/lib/bible/quoted';
import type { Ref } from '@/types/content';

function expectRef(ref: Ref, where: string) {
  expect(isValidRef(ref), `${where}: riferimento non valido "${ref}"`).toBe(true);
  expect(getQuoted(ref), `${where}: testo non estratto per "${ref}"`).toBeDefined();
}

function unique(ids: (string | number)[], label: string) {
  const seen = new Set<string | number>();
  for (const id of ids) {
    expect(seen.has(id), `${label} duplicato: ${id}`).toBe(false);
    seen.add(id);
  }
}

describe('Versetti spiegati', () => {
  it('hanno riferimenti validi e testi completi', () => {
    unique(VERSES.map((v) => v.ref), 'versetto');
    for (const v of VERSES) {
      expectRef(v.ref, 'VERSES');
      expect(v.explanation.length).toBeGreaterThan(40);
      expect(v.meaning.length).toBeGreaterThan(20);
      expect(v.application.length).toBeGreaterThan(20);
    }
  });
});

describe('Momenti', () => {
  it('sono 21 con 5-10 versetti spiegati e collegamenti validi', () => {
    expect(MOMENTS).toHaveLength(21);
    unique(MOMENTS.map((m) => m.id), 'momento');
    const explained = new Set(VERSES.map((v) => v.ref));
    for (const m of MOMENTS) {
      expect(m.verses.length, m.id).toBeGreaterThanOrEqual(5);
      expect(m.verses.length, m.id).toBeLessThanOrEqual(10);
      for (const r of m.verses) {
        expectRef(r, m.id);
        expect(explained.has(r), `${m.id}: manca la spiegazione di ${r}`).toBe(true);
      }
      expect(m.stories.length, m.id).toBeGreaterThan(0);
      for (const s of m.stories) expect(STORY_BY_ID.has(s), `${m.id}: storia ${s}`).toBe(true);
      for (const p of m.psalms) expect(PSALM_BY_NUMBER.has(p), `${m.id}: salmo ${p}`).toBe(true);
      for (const p of m.prayers) expect(PRAYER_BY_ID.has(p), `${m.id}: preghiera ${p}`).toBe(true);
      expect(m.prayer.length).toBeGreaterThan(0);
      expect(m.reflection.length).toBeGreaterThan(0);
      expect(m.encouragement.length).toBeGreaterThan(20);
      expect(m.keywords.length).toBeGreaterThan(3);
    }
  });

  it('include l\'esempio richiesto: paura di non essere all\'altezza → Isaia 41:10 e Giosuè', () => {
    for (const id of ['non-abbastanza', 'paura-di-fallire']) {
      const m = MOMENTS.find((x) => x.id === id);
      expect(m, id).toBeDefined();
      expect(m!.verses, id).toContain('ISA 41:10');
      expect(m!.stories, id).toContain('giosue');
    }
  });
});

describe('Storie', () => {
  it('coprono AT e NT con tutte le sezioni', () => {
    unique(STORIES.map((s) => s.id), 'storia');
    const required = [
      'adamo-ed-eva', 'noe', 'abramo', 'giuseppe', 'mose', 'davide-e-golia', 'salomone', 'elia', 'eliseo', 'daniele', 'giobbe', 'giona', 'ester', 'rut',
      'nascita-di-gesu', 'battesimo', 'tentazioni', 'chiamata-discepoli', 'nicodemo', 'zaccheo', 'bartimeo', 'samaritana', 'figliol-prodigo',
      'buon-samaritano', 'tempesta-sedata', 'moltiplicazione', 'lazzaro', 'pietro-rinnegamento', 'crocifissione', 'risurrezione', 'pentecoste',
    ];
    for (const id of required) expect(STORY_BY_ID.has(id), `manca la storia ${id}`).toBe(true);
    for (const s of STORIES) {
      expect(isValidPassage(s.passage), `${s.id}: passaggio ${s.passage}`).toBe(true);
      expectRef(s.keyVerse, s.id);
      expect(s.context.length, s.id).toBeGreaterThan(0);
      const quotes = s.narrative.filter((b) => typeof b !== 'string');
      const prose = s.narrative.filter((b) => typeof b === 'string');
      expect(quotes.length, `${s.id}: citazioni`).toBeGreaterThanOrEqual(2);
      expect(prose.join(' ').length, `${s.id}: racconto troppo breve`).toBeGreaterThan(1200);
      for (const b of s.narrative) if (typeof b !== 'string') expectRef(b.v, s.id);
      expect(s.keyPassages.length, s.id).toBeGreaterThanOrEqual(2);
      for (const k of s.keyPassages) expectRef(k.ref, s.id);
      expect(s.meaning.length && s.lessons.length && s.application.length && s.prayer.length, s.id).toBeTruthy();
    }
  });
});

describe('Salmi', () => {
  it('contengono i 25 salmi richiesti nei 5 gruppi', () => {
    const expected: Record<string, number[]> = {
      protezione: [23, 27, 46, 91, 121, 140],
      forza: [18, 31, 34, 62, 138],
      fiducia: [16, 37, 42, 56, 63],
      sofferenza: [6, 13, 22, 51, 130],
      lode: [100, 103, 117, 150],
    };
    unique(PSALMS.map((p) => p.number), 'salmo');
    for (const [group, nums] of Object.entries(expected)) {
      expect(PSALMS.filter((p) => p.group === group).map((p) => p.number).sort((a, b) => a - b)).toEqual(nums);
    }
    for (const p of PSALMS) {
      expectRef(p.keyVerse, `Salmo ${p.number}`);
      expect(p.keyVerse.startsWith(`PSA ${p.number}:`)).toBe(true);
      expect(p.when.length).toBeGreaterThan(0);
    }
    for (const s of PSALM_91_STUDY.sections) for (const r of s.refs) expectRef(r, 'Studio Salmo 91');
  });
});

describe('Preghiere', () => {
  it('sono 22, con versetti validi', () => {
    expect(PRAYERS).toHaveLength(22);
    unique(PRAYERS.map((p) => p.id), 'preghiera');
    for (const p of PRAYERS) {
      expect(p.text.length, p.id).toBeGreaterThanOrEqual(3);
      for (const r of p.verses) expectRef(r, p.id);
    }
  });
});

describe('Temi, percorsi, pensieri', () => {
  it('temi: 13 con storie e versetti validi', () => {
    expect(THEMES).toHaveLength(13);
    unique(THEMES.map((t) => t.id), 'tema');
    for (const t of THEMES) {
      for (const r of t.verses) expectRef(r, t.id);
      for (const s of t.stories) expect(STORY_BY_ID.has(s), `${t.id}: storia ${s}`).toBe(true);
      expect(t.realism.length).toBeGreaterThan(40);
    }
  });

  it('percorsi: 7 con il numero di giorni dichiarato', () => {
    const expected: Record<string, number> = { 'fede-7': 7, 'coraggio-7': 7, 'paura-7': 7, 'gratitudine-7': 7, 'pace-7': 7, 'vicino-a-dio-21': 21, 'vita-di-gesu-30': 30 };
    expect(PATHS.map((p) => p.id).sort()).toEqual(Object.keys(expected).sort());
    for (const p of PATHS) {
      expect(p.days, p.id).toHaveLength(expected[p.id]);
      for (const d of p.days) {
        expectRef(d.ref, `${p.id}/${d.title}`);
        expect(d.exercise.length).toBeGreaterThan(10);
      }
    }
  });

  it('pensieri: almeno 60, con riferimenti validi', () => {
    expect(THOUGHTS.length).toBeGreaterThanOrEqual(60);
    for (const t of THOUGHTS) if (t.ref) expectRef(t.ref, t.text.slice(0, 30));
  });
});
