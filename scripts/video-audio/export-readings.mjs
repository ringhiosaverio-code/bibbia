/**
 * Esporta i testi da registrare per l'ascolto (storie, preghiere, salmi dell'app, versetti del giorno),
 * costruiti con le stesse funzioni usate dalle pagine (src/lib/listen.ts), per build_readings.py.
 * Uso: node scripts/video-audio/export-readings.mjs <file.json>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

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
  for (const s of C.STORIES) {
    add(`storia ${s.id}`, L.storySegments(s));
    if (s.prayer) add(`preghiera storia ${s.id}`, L.prayerSegments(s.prayer));
  }
  for (const p of C.PRAYERS) add(`preghiera ${p.id}`, L.prayerSegments(p.text));
  for (const m of C.MOMENTS) add(`preghiera momento ${m.id}`, L.prayerSegments(m.prayer));
  for (const t of C.THEMES) if (t.prayer) add(`preghiera tema ${t.id}`, L.prayerSegments(t.prayer));
  for (const p of C.PSALMS) {
    if (p.prayer) add(`preghiera salmo ${p.number}`, L.prayerSegments(p.prayer));
    add(`salmo ${p.number}`, L.chapterSegments(psa.chapters[p.number - 1].v));
  }
  if (C.PSALM_91_STUDY.prayer) add('preghiera studio salmo 91', L.prayerSegments(C.PSALM_91_STUDY.prayer));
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
  const items = new Map();
  for (const l of lists) {
    const key = L.readingKey(l.segments);
    if (!items.has(key)) items.set(key, { key, label: l.label, segments: l.segments.map((s) => L.spokenText(s.text)) });
  }
  writeFileSync(out, JSON.stringify({ items: [...items.values()] }, null, 1));
  const chars = [...items.values()].reduce((n, i) => n + i.segments.join(' ').length, 0);
  console.log(`Letture esportate: ${items.size} (${lists.length} elenchi), ${chars} caratteri`);
} finally {
  await vite.close();
}
