import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DEUTERO } from '@/content/liturgy/deutero';
import { GOSPELS } from '@/content/liturgy/gospels';
import { PROPERS } from '@/content/liturgy/proper';
import { SEASON_PROPER } from '@/content/liturgy/seasonal';
import { BOOKS } from '@/lib/bible/books';
import { isValidRef, parseRef } from '@/lib/bible/reference';
import { celebrationByKey, celebrationsOn, followingCelebration, lectionaryForms, liturgicalYearCelebrations, nextCelebration, PALM_ENTRANCE, previousCelebration, readingIntro, readingsOf, upcomingCelebrations } from '@/lib/liturgy';
import { buildMass, hasAlleluia, hasCreed, hasGloria, properOf } from '@/lib/mass';
import { gospelInfo, whenLabel } from '@/lib/massInfo';
import { massRefs, passageLines, passageParagraphs, psalmStrophes, stepSegments, type Verses } from '@/lib/massListen';
import type { VerseLine } from '@/lib/bible/quoted';
import type { Celebration, MassProper, MassReading, YearLetter } from '@/types/liturgy';
import type { Ref } from '@/types/content';

/* La Riveduta letta direttamente dai file dell'app */
const cache = new Map<string, { v: string[] }[]>();
function chapters(book: string) {
  if (!cache.has(book)) cache.set(book, (JSON.parse(readFileSync(resolve('public/bible', `${book}.json`), 'utf8')) as { chapters: { v: string[] }[] }).chapters);
  return cache.get(book)!;
}
function lines(ref: Ref): VerseLine[] {
  const p = parseRef(ref);
  if (!p) return [];
  const v = chapters(p.book)[p.chapter - 1]?.v ?? [];
  const out: VerseLine[] = [];
  for (let n = p.from; n <= p.to; n++) if (v[n - 1]) out.push([n, v[n - 1]]);
  return out;
}
const flat = (s: string) => s.replace(/\s+/g, ' ').trim();
const text = (ref: Ref) => flat(lines(ref).map((l) => l[1]).join(' '));

const day = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const allCelebrations = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => liturgicalYearCelebrations(from + i)).flat();
/** Una celebrazione per ogni formulario del Lezionario (id + anno). */
const samples: Celebration[] = [...new Map(allCelebrations(2020, 2080).map((c) => [`${c.id}-${c.year}`, c])).values()];

describe('calendario delle domeniche e delle feste', () => {
  it('date note dei calendari ufficiali, dal 2022 al 2027', () => {
    const known: Record<string, string> = {
      '2022-12-25': 'natale-aurora A,natale A', '2022-12-30': 'famiglia A', '2023-01-01': 'madre A', '2023-01-08': 'battesimo A', '2023-12-24': 'avv4 B,natale-notte B', '2023-12-31': 'famiglia B',
      '2024-06-02': 'corpus B', '2024-06-09': 'to10 B', '2024-12-08': 'immacolata C', '2025-01-26': 'to3 C', '2025-02-02': 'presentazione C', '2025-06-15': 'trinita C', '2025-06-22': 'corpus C', '2025-06-29': 'pietro C',
      '2025-07-06': 'to14 C', '2025-09-14': 'croce C', '2025-11-02': 'defunti C', '2025-11-09': 'laterano C', '2025-11-30': 'avv1 A', '2026-02-15': 'to6 A', '2026-06-14': 'to11 A', '2026-11-22': 're A',
      '2026-12-27': 'famiglia B', '2027-01-03': 'natale2 B', '2027-01-06': 'epifania B', '2027-01-10': 'battesimo B', '2027-01-17': 'to2 B', '2027-02-07': 'to5 B', '2027-02-10': 'ceneri B', '2027-02-14': 'quar1 B',
      '2027-03-21': 'palme B', '2027-03-25': 'giovedi B', '2027-03-26': 'venerdi B', '2027-03-27': 'veglia B', '2027-03-28': 'pasqua B', '2027-05-09': 'ascensione B', '2027-05-16': 'pentecoste B', '2027-05-30': 'corpus B',
      '2027-06-06': 'to10 B', '2027-08-15': 'assunta B', '2027-11-21': 're B', '2027-11-28': 'avv1 C',
    };
    for (const [k, v] of Object.entries(known)) expect(celebrationsOn(day(k)).map((c) => `${c.id} ${c.year}`).join(','), k).toBe(v);
  });

  it('ogni domenica dal 2020 al 2080 ha la sua celebrazione, e una sola', () => {
    let n = 0;
    for (let d = new Date(2020, 0, 5); d.getFullYear() <= 2080; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)) {
      const own = celebrationsOn(d).filter((c) => !c.key.endsWith('-aurora') && !c.key.endsWith('-notte'));
      expect(own, d.toDateString()).toHaveLength(1);
      expect(own[0].sunday).toBe(true);
      expect(readingsOf(own[0].id, own[0].year).gospel.label).toBeTruthy();
      n++;
    }
    expect(n).toBeGreaterThan(3100);
  });

  it('i collegamenti tra celebrazioni funzionano nei due sensi', () => {
    const year = liturgicalYearCelebrations(2027);
    expect(new Set(year.map((c) => c.key)).size).toBe(year.length);
    year.forEach((c, i) => {
      expect(celebrationByKey(c.key)?.id).toBe(c.id);
      if (i > 0) expect(previousCelebration(c)?.key).toBe(year[i - 1].key);
      if (i < year.length - 1) expect(followingCelebration(c)?.key).toBe(year[i + 1].key);
    });
    expect(celebrationByKey('2027-01-19')).toBeNull();
    expect(celebrationByKey('non-una-data')).toBeNull();
    expect(celebrationByKey('2027-02-30')).toBeNull();
  });

  it('la prossima celebrazione è quella di oggi, se oggi è festa', () => {
    expect(nextCelebration(new Date(2026, 11, 23, 21)).key).toBe('2026-12-24');
    expect(nextCelebration(new Date(2026, 11, 27, 23, 59)).key).toBe('2026-12-27');
    expect(nextCelebration(new Date(2026, 11, 28)).key).toBe('2027-01-01');
    expect(nextCelebration(new Date(2026, 11, 25, 7)).id).toBe('natale-aurora');
    expect(nextCelebration(new Date(2026, 11, 25, 10)).id).toBe('natale');
    expect(nextCelebration(new Date(2023, 11, 24, 9)).id).toBe('avv4');
    expect(nextCelebration(new Date(2023, 11, 24, 18)).id).toBe('natale-notte');
    expect(upcomingCelebrations(new Date(2027, 2, 24), 4).map((c) => c.id)).toEqual(['giovedi', 'venerdi', 'veglia', 'pasqua']);
    expect(whenLabel(new Date(2026, 11, 27), new Date(2026, 11, 23, 23))).toBe('Fra 4 giorni');
    expect(whenLabel(new Date(2026, 11, 27), new Date(2026, 11, 27, 8))).toBe('Oggi');
  });
});

describe('letture del Lezionario', () => {
  const readings = (id: string, year: string): MassReading[] => {
    const r = readingsOf(id, year as YearLetter);
    return [r.first, r.psalm, r.second, r.gospel];
  };
  const forms = lectionaryForms();

  it('ogni citazione esiste nella Riveduta o ha la traduzione dell\'app', () => {
    expect(forms.length).toBeGreaterThan(180);
    const used = new Set<string>();
    for (const { id, year } of forms) {
      for (const r of [...readings(id, year), ...Object.values(PALM_ENTRANCE)]) {
        if (r.deutero) {
          used.add(r.deutero);
          expect(DEUTERO[r.deutero]?.verses.length, `${id} ${year}: ${r.label}`).toBeGreaterThan(0);
        } else {
          expect(r.refs.length, `${id} ${year}: ${r.label}`).toBeGreaterThan(0);
          for (const ref of r.refs) {
            expect(isValidRef(ref), `${id} ${year}: ${ref}`).toBe(true);
            const p = parseRef(ref)!;
            // la Riveduta lascia vuoti pochi versetti assenti nei manoscritti più antichi (es. Marco 15:28)
            expect(p.to - p.from + 1 - lines(ref).length, `${id} ${year}: ${ref}`).toBeLessThanOrEqual(1);
            if (p.from === p.to) expect(lines(ref), `${id} ${year}: ${ref}`).toHaveLength(1);
          }
        }
        expect(readingIntro(r), `${id} ${year}: ${r.label}`).toMatch(/^(Dal|Dalla|Dagli) |^Sal|^Es|^Is|^Dn|^Lc|^Cf|^1Cr|^Gdt|^Ger/);
      }
      for (const ref of readingsOf(id, year as YearLetter).acclamation) expect(isValidRef(ref), `${id} ${year}: ${ref}`).toBe(true);
    }
    expect([...used].sort()).toEqual(Object.keys(DEUTERO).sort());
  });

  it('il ritornello del salmo è una frase esatta della Bibbia', () => {
    for (const { id, year } of forms) {
      const { psalm } = readingsOf(id, year as YearLetter);
      expect(psalm.refrain.length, `${id} ${year}`).toBeGreaterThan(10);
      if (!psalm.refrainRef) {
        const all = Object.values(DEUTERO).flatMap((d) => d.verses.map((v) => v[1])).join(' ');
        expect(flat(all).toLowerCase(), `${id} ${year}`).toContain(flat(psalm.refrain).replace(/[.!]$/, '').toLowerCase());
        continue;
      }
      const words = (s: string) => s.toLowerCase().replace(/[^a-zà-ÿ' ]/g, ' ').replace(/\s+/g, ' ').trim();
      expect(words(text(psalm.refrainRef)), `${id} ${year}: ${psalm.refrain}`).toContain(words(psalm.refrain));
    }
  });

  it('ogni Vangelo ha un titolo e una scena, e nessun titolo avanza', () => {
    const needed = new Set<string>();
    for (const { id, year } of forms) {
      const key = GOSPELS[`${id}-${year}`] ? `${id}-${year}` : id;
      needed.add(key);
      expect(GOSPELS[key], `${id} ${year}`).toBeDefined();
    }
    expect([...needed].sort()).toEqual(Object.keys(GOSPELS).sort());
    expect(gospelInfo('to30', 'B').title).toContain('Bartimeo');
  });
});

describe('testi originali della Messa', () => {
  const NAMES = new Map(BOOKS.map((b) => [b.name, b.id]));
  NAMES.set('Salmo', 'PSA');
  const entries: [string, MassProper][] = [...Object.entries(PROPERS), ...Object.entries(SEASON_PROPER).flatMap(([t, l]) => l.map((p, i) => [`${t} ${i + 1}`, p] as [string, MassProper]))];

  it('sono completi e della misura giusta', () => {
    for (const [k, p] of entries) {
      expect(p.theme.length, k).toBeGreaterThan(4);
      expect(p.opening.length, k).toBeGreaterThanOrEqual(1);
      expect(p.reflection, k).toHaveLength(3);
      expect(p.intentions.length, k).toBeGreaterThanOrEqual(4);
      expect(p.step.length, k).toBeGreaterThan(30);
      expect(p.opening[p.opening.length - 1], k).toMatch(/\.$/);
      for (const t of [...p.opening, ...p.reflection, ...p.intentions, p.step]) {
        expect(t, k).toMatch(p.opening.includes(t) ? /[.!?»),:]$/ : /[.!?»)]$/);
        expect(t, k).not.toMatch(/undefined|TODO|\s{2,}/);
      }
    }
    // ogni testo scritto apposta appartiene davvero a una celebrazione
    const valid = new Set(lectionaryForms().flatMap(({ id, year }) => (year === '*' ? [id, `${id}-A`, `${id}-B`, `${id}-C`] : [id, `${id}-${year}`])));
    for (const k of Object.keys(PROPERS)) expect(valid.has(k), k).toBe(true);
  });

  it('nessuna riflessione o preghiera è ripetuta', () => {
    const seen = new Map<string, string>();
    for (const [k, p] of Object.entries(PROPERS))
      for (const t of [...p.opening.filter((x) => x.length > 60), ...p.reflection, p.step]) {
        expect(seen.get(t), `${k} ripete ${seen.get(t)}`).toBeUndefined();
        seen.set(t, k);
      }
  });

  it('le citazioni tra «» sono parole esatte della Riveduta, con il riferimento', () => {
    let n = 0;
    for (const [k, p] of entries)
      for (const t of [p.theme, ...p.opening, ...p.reflection, ...p.intentions, p.step]) {
        const quotes = [...t.matchAll(/«([^»]+)»(?: \(([^)]+)\))?/g)];
        expect((t.match(/«/g) ?? []).length, k).toBe(quotes.length);
        for (const q of quotes) {
          const r = /^(.+) (\d+):(\d+)(?:-(\d+))?$/.exec(q[2] ?? '');
          expect(r, `${k}: citazione senza riferimento «${q[1]}»`).toBeTruthy();
          const book = NAMES.get(r![1]);
          expect(book, `${k}: libro sconosciuto ${r![1]}`).toBeTruthy();
          const full = text(`${book} ${r![2]}:${r![3]}${r![4] ? `-${r![4]}` : ''}` as Ref);
          for (const part of q[1].split(/\s*\[\.\.\.\]\s*/)) expect(full, `${k}: ${q[0]}`).toContain(flat(part).replace(/[.,;:]$/, ''));
          n++;
        }
      }
    expect(n).toBeGreaterThanOrEqual(20);
  });
});

describe('celebrazione passo per passo', () => {
  const verses: Verses = {};
  const load = (refs: Ref[]) => refs.forEach((r) => (verses[r] ??= lines(r)));

  it('ogni celebrazione è completa, dall\'inizio alla fine', () => {
    expect(samples.length).toBeGreaterThan(200);
    for (const c of samples) {
      const steps = buildMass(c);
      const ids = steps.map((s) => s.id);
      expect(new Set(ids).size, `${c.id} ${c.year}`).toBe(ids.length);
      for (const need of ['colletta', 'salmo', 'seconda', 'vangelo', 'riflessione', 'fedeli', 'padre', 'comunione', 'impegno']) expect(ids, `${c.id} ${c.year}`).toContain(need);
      expect(ids.includes('gloria'), `Gloria ${c.id} ${c.year}`).toBe(hasGloria(c));
      expect(ids.includes('credo'), `Credo ${c.id} ${c.year}`).toBe(hasCreed(c));
      expect(ids.indexOf('vangelo'), c.id).toBeLessThan(ids.indexOf('riflessione'));
      expect(steps.every((s) => s.blocks.length > 0 && s.title.length > 2), c.id).toBe(true);
      load(massRefs(steps));
      for (const r of massRefs(steps)) expect(verses[r].length, `${c.id}: ${r}`).toBeGreaterThan(0);
      for (const s of steps) {
        const segs = stepSegments(s, verses);
        expect(segs.length, `${c.id} ${s.id}`).toBeGreaterThan(0);
        expect(new Set(segs.map((x) => x.id)).size, `${c.id} ${s.id}`).toBe(segs.length);
        for (const x of segs) expect(x.text, `${c.id} ${s.id}`).not.toMatch(/undefined|\n|\s{2,}/);
      }
    }
  });

  it('i riti cambiano con il tempo liturgico', () => {
    const steps = (k: string) => buildMass(celebrationByKey(k)!);
    const ids = (k: string) => steps(k).map((s) => s.id);
    // Quaresima: niente Gloria né Alleluia; Pasqua: sequenza
    expect(ids('2027-02-14')).not.toContain('gloria');
    expect(hasAlleluia(celebrationByKey('2027-02-14')!)).toBe(false);
    expect(JSON.stringify(steps('2027-02-14'))).not.toContain('Alleluia');
    expect(JSON.stringify(steps('2027-01-17'))).toContain('Alleluia');
    expect(ids('2027-03-28')).toContain('sequenza');
    expect(ids('2027-05-16')).toContain('sequenza');
    // Ceneri, Palme, Giovedì, Venerdì Santo, Veglia
    expect(ids('2027-02-10')).toContain('ceneri');
    expect(ids('2027-02-10')).not.toContain('perdono');
    expect(ids('2027-03-21')).toContain('ingresso');
    expect(ids('2027-03-25')).toContain('lavanda');
    const good = ids('2027-03-26');
    expect(good).toContain('croce');
    for (const none of ['offerta', 'grazie', 'cena', 'agnello', 'benedizione', 'gloria', 'credo']) expect(good).not.toContain(none);
    expect(ids('2027-03-27').slice(0, 6)).toEqual(['luce', 'colletta', 'veglia1', 'veglia2', 'veglia3', 'gloria']);
    // Avvento: niente Gloria la domenica, ma sì all'Immacolata
    expect(ids('2026-11-29')).not.toContain('gloria');
    expect(ids('2026-12-08')).toContain('gloria');
    expect(ids('2027-11-02')).not.toContain('credo');
  });

  it('i testi del tempo liturgico cambiano da una domenica all\'altra', () => {
    const sundays = liturgicalYearCelebrations(2029).filter((c) => c.time === 'ordinario' && c.sunday);
    for (let i = 1; i < sundays.length; i++) {
      const a = properOf(sundays[i - 1]).proper;
      const b = properOf(sundays[i]).proper;
      if (sundays[i].date.getTime() - sundays[i - 1].date.getTime() < 8 * 86400000) expect(a, sundays[i].key).not.toBe(b);
    }
  });

  it('paragrafi e strofe non perdono versetti', () => {
    for (const { id, year } of lectionaryForms()) {
      const r = readingsOf(id, year as YearLetter);
      load([...r.first.refs, ...r.second.refs, ...r.gospel.refs, ...r.psalm.refs]);
      for (const x of [r.first, r.second, r.gospel]) {
        const all = passageLines(x, verses);
        expect(passageParagraphs(all).flat().map((l) => l.text)).toEqual(all.map((l) => l.text));
      }
      const strophes = psalmStrophes(r.psalm, verses);
      expect(strophes.flat().map((l) => l.text), `${id} ${year}`).toEqual(passageLines(r.psalm, verses).map((l) => l.text));
      expect(Math.max(...strophes.map((s) => s.length)), `${id} ${year}`).toBeLessThanOrEqual(3);
    }
  });
});
