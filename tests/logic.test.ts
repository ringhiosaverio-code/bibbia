import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { BookData } from '@/lib/bible/loader';

// In Node i libri della Bibbia si leggono dal disco invece che con fetch().
vi.mock('@/lib/bible/loader', async (orig) => {
  const real = await orig<typeof import('@/lib/bible/loader')>();
  const { BOOKS } = await import('@/lib/bible/books');
  const read = (id: string) => JSON.parse(readFileSync(`public/bible/${id}.json`, 'utf8')) as BookData;
  return {
    ...real,
    loadBook: async (id: string) => read(id),
    loadChapter: async (id: string, ch: number) => read(id).chapters[ch - 1],
    loadAllBooks: async () => BOOKS.map((b) => read(b.id)),
  };
});

import { formatPassage, formatRef, isValidPassage, isValidRef, parsePassage, parseRef, parseUserReference, queryRefHref, readerHref } from '@/lib/bible/reference';
import { feastOn, seasonOf, easter, adventStart } from '@/lib/liturgical';
import { dailyFor } from '@/lib/daily';
import { dayKey } from '@/lib/date';
import { currentStreak } from '@/lib/stats';
import { buildDailyIcs } from '@/lib/ics';
import { lowerFirst, normalize } from '@/lib/text';
import { detectCrisis, localRespond, respondForMoment } from '@/services/assistant/local';
import { highlightTerms, prepareBibleSearch, prepareContentSearch, searchBible, searchContent } from '@/services/search';
import { MOMENTS, VERSE_BY_REF } from '@/content';

describe('riferimenti biblici', () => {
  it('interpreta i riferimenti canonici', () => {
    expect(parseRef('ISA 41:10')).toEqual({ book: 'ISA', chapter: 41, from: 10, to: 10 });
    expect(parseRef('1CO 13:4-7')).toEqual({ book: '1CO', chapter: 13, from: 4, to: 7 });
    expect(isValidRef('JHN 3:16')).toBe(true);
    expect(isValidRef('JHN 3:99')).toBe(false);
    expect(isValidRef('XXX 1:1')).toBe(false);
    expect(formatRef('ISA 41:10')).toBe('Isaia 41:10');
    expect(formatRef('PSA 23:1-4')).toBe('Salmo 23:1-4');
    expect(formatPassage('PSA 23')).toBe('Salmo 23');
    expect(formatPassage('PSA 120-134')).toBe('Salmi 120–134');
  });

  it('interpreta i passaggi su più capitoli', () => {
    expect(parsePassage('GEN 37-50')).toEqual({ book: 'GEN', chapter: 37, verse: undefined, endChapter: 50, endVerse: undefined });
    expect(isValidPassage('GEN 37-50')).toBe(true);
    expect(isValidPassage('GEN 37-51')).toBe(false);
    expect(formatPassage('LUK 15:11-32')).toBe('Luca 15:11-32');
    expect(readerHref('LUK 15:11-32')).toBe('/bibbia/LUK/15?v=11-32');
    expect(readerHref('ISA 41:10')).toBe('/bibbia/ISA/41?v=10');
  });

  it('capisce i riferimenti scritti dagli utenti', () => {
    expect(parseUserReference('Giovanni 3:16')).toMatchObject({ book: 'JHN', chapter: 3, verse: 16 });
    expect(parseUserReference('gv 3,16')).toMatchObject({ book: 'JHN', chapter: 3, verse: 16 });
    expect(parseUserReference('1 cor 13')).toMatchObject({ book: '1CO', chapter: 13 });
    expect(parseUserReference('sal 23')).toMatchObject({ book: 'PSA', chapter: 23 });
    expect(parseUserReference('Salmo 91')).toMatchObject({ book: 'PSA', chapter: 91 });
    expect(parseUserReference('Isaia 41 10')).toMatchObject({ book: 'ISA', chapter: 41, verse: 10 });
    expect(parseUserReference('genesi')).toMatchObject({ book: 'GEN' });
    expect(parseUserReference('Matteo 5:3-12')).toMatchObject({ book: 'MAT', chapter: 5, verse: 3, verseEnd: 12 });
    expect(queryRefHref(parseUserReference('Matteo 5:3-12')!)).toBe('/bibbia/MAT/5?v=3-12');
    // capitolo o versetto inesistenti, parole qualsiasi
    expect(parseUserReference('Giovanni 30')).toBeNull();
    expect(parseUserReference('Giovanni 3:99')).toBeNull();
    expect(parseUserReference('pace')).toBeNull();
  });
});

describe('calendario liturgico', () => {
  it('calcola Pasqua e Avvento', () => {
    expect(dayKey(easter(2025))).toBe('2025-04-20');
    expect(dayKey(easter(2026))).toBe('2026-04-05');
    expect(dayKey(easter(2027))).toBe('2027-03-28');
    expect(dayKey(adventStart(2026))).toBe('2026-11-29');
  });
  it('riconosce i tempi liturgici e le feste', () => {
    const d = (s: string) => new Date(`${s}T12:00:00`);
    expect(seasonOf(d('2026-12-15')).id).toBe('avvento');
    expect(seasonOf(d('2026-12-25')).id).toBe('natale');
    expect(seasonOf(d('2027-01-03')).id).toBe('natale');
    expect(seasonOf(d('2026-03-01')).id).toBe('quaresima');
    expect(seasonOf(d('2026-03-31')).id).toBe('settimana-santa');
    expect(seasonOf(d('2026-04-05')).id).toBe('pasqua');
    expect(seasonOf(d('2026-05-24')).id).toBe('pasqua');
    expect(seasonOf(d('2026-07-10')).id).toBe('ordinario');
    expect(feastOn(d('2026-12-25'))?.name).toBe('Natale del Signore');
    expect(feastOn(d('2026-05-24'))?.name).toBe('Pentecoste');
  });
});

describe('contenuti quotidiani', () => {
  it('sono stabili per la stessa data e cambiano ogni giorno', () => {
    const a = dailyFor(new Date(2026, 11, 15));
    const b = dailyFor(new Date(2026, 11, 15));
    expect(a.verse.ref).toBe(b.verse.ref);
    const refs = new Set(Array.from({ length: 60 }, (_, i) => dailyFor(new Date(2026, 0, 1 + i)).verse.ref));
    expect(refs.size).toBe(60);
    const prayers = new Set(Array.from({ length: 14 }, (_, i) => dailyFor(new Date(2026, 0, 1 + i)).prayer.id));
    expect(prayers.size).toBe(14);
  });
});

describe('statistiche e promemoria', () => {
  it('conta i giorni consecutivi', () => {
    const today = new Date(2026, 11, 15);
    const act = { '2026-12-15': { read: 1 }, '2026-12-14': { prayed: 2 }, '2026-12-13': { journal: 1 }, '2026-12-11': { read: 1 } };
    expect(currentStreak(act, today)).toBe(3);
    // oggi non ancora iniziato: conta fino a ieri
    expect(currentStreak({ '2026-12-14': { read: 1 } }, today)).toBe(1);
    expect(currentStreak({}, today)).toBe(0);
  });
  it('crea un calendario .ics con evento giornaliero e avviso', () => {
    const ics = buildDailyIcs([{ uid: 'x', title: 'La Parola; versetto, oggi', description: 'Apri l’app', time: '08:00', url: 'https://example.org/' }]);
    expect(ics).toContain('RRULE:FREQ=DAILY');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('SUMMARY:La Parola\\; versetto\\, oggi');
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR');
  });
});

describe('Parla con la Parola (motore locale)', () => {
  it("riconosce la paura di non essere all'altezza di una partita", () => {
    const r = localRespond("Ho paura di non essere all'altezza della partita di domani");
    expect(r.kind).toBe('answer');
    expect(r.topic?.id).toBe('paura-di-fallire');
    expect(r.verses.length).toBe(3);
    expect(r.related.some((l) => l.href === '/preghiere/partita')).toBe(true);
    expect(r.story).toBeDefined();
    expect(r.prayer?.text.length).toBeGreaterThan(0);
    expect(r.hope).toBeTruthy();
    expect(r.crisis).toBeUndefined();
  });

  it('propone solo versetti verificati e spiegati', () => {
    for (const q of ['mi sento solo', 'sono arrabbiato con mio fratello', 'ho sbagliato tutto', 'devo scegliere la facoltà', 'grazie Signore per la mia famiglia', 'ho un esame']) {
      const r = localRespond(q);
      expect(r.kind, q).toBe('answer');
      for (const v of r.verses) {
        expect(isValidRef(v.ref), v.ref).toBe(true);
        expect(VERSE_BY_REF.has(v.ref), v.ref).toBe(true);
        expect(v.explanation.length).toBeGreaterThan(20);
      }
    }
  });

  it('chiede di precisare quando non capisce', () => {
    const r = localRespond('qwerty');
    expect(r.kind).toBe('unclear');
    expect(r.alternatives.length).toBeGreaterThan(3);
  });

  it('mostra subito i contatti di aiuto ai segnali di pericolo', () => {
    expect(detectCrisis('non voglio più vivere')).toBe(true);
    expect(detectCrisis('A volte penso al suicidio')).toBe(true);
    expect(detectCrisis('voglio vivere meglio la mia fede')).toBe(false);
    const r = localRespond('vorrei morire, non ce la faccio');
    expect(r.crisis?.contacts.map((c) => c.number)).toContain('112');
  });

  it('risponde per ogni Momento', () => {
    for (const m of MOMENTS) {
      const r = respondForMoment(m.id);
      expect(r.topic?.id).toBe(m.id);
      expect(r.verses.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('ricerca', () => {
  it('trova i contenuti per parola', async () => {
    await prepareContentSearch();
    expect(searchContent('Zaccheo')[0]?.id).toBe('story:zaccheo');
    expect(searchContent('paura').some((r) => r.id === 'moment:paura')).toBe(true);
    expect(searchContent('salmo 91').some((r) => r.id === 'psalm:91')).toBe(true);
  });

  it('cerca nel testo completo della Bibbia', async () => {
    await prepareBibleSearch();
    const z = searchBible('Zaccheo', { wholeWord: true });
    expect(z.total).toBe(3);
    expect(z.hits.every((h) => h.book === 'LUK' && h.chapter === 19)).toBe(true);
    const phrase = searchBible('"non temere"');
    expect(phrase.total).toBeGreaterThan(10);
    expect(phrase.hits.every((h) => normalize(h.text).includes('non temere'))).toBe(true);
    const nt = searchBible('pastore', { testament: 'NT' });
    expect(nt.total).toBeGreaterThan(0);
    expect(nt.hits.every((h) => ['MAT', 'MRK', 'LUK', 'JHN', 'ACT', 'EPH', 'HEB', '1PE'].includes(h.book))).toBe(true);
  });

  it('evidenzia i termini cercati', () => {
    const parts = highlightTerms('Il Signore è il mio pastore', 'pastore');
    expect(parts.filter((p) => p.hit).map((p) => p.t)).toEqual(['pastore']);
  });
});

describe('testi da condividere', () => {
  it('nel messaggio del video solo la prima lettera diventa minuscola («Dio» resta maiuscolo)', () => {
    expect(lowerFirst('Quando non sai riconoscere la voce di Dio')).toBe('quando non sai riconoscere la voce di Dio');
    expect(lowerFirst('')).toBe('');
  });
});
