/**
 * Esporta i testi da registrare per l'ascolto (storie, preghiere, salmi dell'app, versetti del giorno, Messe),
 * costruiti con le stesse funzioni usate dalle pagine (src/lib/listen.ts, massListen.ts), per build_readings.py.
 * Uso: node scripts/video-audio/export-readings.mjs <file.json>
 *
 * Le Messe registrate sono quelle del periodo MASS_FROM–MASS_TO: per aggiungerne altre si sposta la seconda data
 * (circa 3 MB a celebrazione; le parti uguali ogni domenica si registrano una volta sola).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const MASS_FROM = '2026-12-24';
const MASS_TO = '2027-11-27';

const root = fileURLToPath(new URL('../..', import.meta.url));
const out = process.argv[2];
if (!out) throw new Error('Indica il file di uscita');
const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const C = await vite.ssrLoadModule('/src/content/index.ts');
  const L = await vite.ssrLoadModule('/src/lib/listen.ts');
  const { getQuoted } = await vite.ssrLoadModule('/src/lib/bible/quoted.ts');
  const psa = JSON.parse(readFileSync(new URL('../../public/bible/PSA.json', import.meta.url), 'utf8'));
  const lists = [];
  const add = (label, segments) => segments.length && lists.push({ label, segments });
  const { loadAllStories } = await vite.ssrLoadModule('/src/content/loadStory.ts');
  for (const s of await loadAllStories()) {
    add(`storia ${s.id}`, L.storySegments(s));
    if (s.prayer) add(`preghiera storia ${s.id}`, L.prayerSegments(s.prayer));
  }
  for (const p of C.PRAYERS) add(`preghiera ${p.id}`, L.prayerSegments(p.text));
  for (const m of C.MOMENTS) add(`preghiera momento ${m.id}`, L.prayerSegments(m.prayer));
  for (const t of C.THEMES) if (t.prayer) add(`preghiera tema ${t.id}`, L.prayerSegments(t.prayer));
  const { PSALMS } = await vite.ssrLoadModule('/src/content/psalms.ts'); // le schede complete
  const { PSALM_91_STUDY } = await vite.ssrLoadModule('/src/content/salmo91.ts');
  for (const p of PSALMS) {
    if (p.prayer) add(`preghiera salmo ${p.number}`, L.prayerSegments(p.prayer));
    add(`salmo ${p.number}`, L.chapterSegments(psa.chapters[p.number - 1].v));
  }
  if (PSALM_91_STUDY.prayer) add('preghiera studio salmo 91', L.prayerSegments(PSALM_91_STUDY.prayer));
  for (const p of C.PATHS) p.days.forEach((d, i) => add(`percorso ${p.id} giorno ${i + 1}`, L.prayerSegments([d.prayer])));
  for (const v of C.VERSES) {
    const lines = getQuoted(v.ref);
    if (!lines) throw new Error(`versetto non trovato: ${v.ref}`);
    const text = lines
      .map((l) => l[1])
      .join(' ')
      .replace(/\s*\n\s*/g, ' ');
    add(`versetto ${v.ref}`, L.verseSegments(v.ref, text));
  }
  // Messe, in ordine di data: ogni passo è una lettura a sé
  const { upcomingCelebrations } = await vite.ssrLoadModule('/src/lib/liturgy.ts');
  const { buildMass } = await vite.ssrLoadModule('/src/lib/mass.ts');
  const { massRefs, stepSegments } = await vite.ssrLoadModule('/src/lib/massListen.ts');
  const { parseRef } = await vite.ssrLoadModule('/src/lib/bible/reference.ts');
  const books = new Map();
  const versesOf = (ref) => {
    const r = parseRef(ref);
    if (!books.has(r.book)) books.set(r.book, JSON.parse(readFileSync(new URL(`../../public/bible/${r.book}.json`, import.meta.url), 'utf8')).chapters);
    const v = books.get(r.book)[r.chapter - 1].v;
    const from = r.from ?? 1;
    return Array.from({ length: (r.to ?? r.from ?? v.length) - from + 1 }, (_, i) => [from + i, v[from + i - 1]]).filter((l) => l[1]);
  };
  const [fy, fm, fd] = MASS_FROM.split('-').map(Number);
  let masses = 0;
  for (const c of upcomingCelebrations(new Date(fy, fm - 1, fd), 80)) {
    if (c.key > MASS_TO) break;
    masses++;
    const steps = buildMass(c);
    const verses = Object.fromEntries(massRefs(steps).map((ref) => [ref, versesOf(ref)]));
    for (const st of steps) add(`messa ${c.key} ${st.id}`, stepSegments(st, verses));
  }
  const items = new Map();
  for (const l of lists) {
    const key = L.readingKey(l.segments);
    // un segmento è un testo; se serve una pausa di silenzio o la voce di tutti, un oggetto
    const segments = l.segments.map((s) => (s.pause || s.all ? { t: L.spokenText(s.text), pause: s.pause, all: s.all } : L.spokenText(s.text)));
    if (!items.has(key)) items.set(key, { key, label: l.label, segments });
  }
  writeFileSync(out, JSON.stringify({ items: [...items.values()] }, null, 1));
  console.log(`Messe: ${masses} (dal ${MASS_FROM} al ${MASS_TO})`);
  const chars = [...items.values()].reduce((n, i) => n + i.segments.map((s) => s.t ?? s).join(' ').length, 0);
  console.log(`Letture esportate: ${items.size} (${lists.length} elenchi), ${chars} caratteri`);
} finally {
  await vite.close();
}
