#!/usr/bin/env node
/**
 * Estrae dai file dei contenuti (src/content) tutti i riferimenti biblici scritti come stringa
 * ("ISA 41:10", "PSA 23:1-4") e genera src/generated/quotedVerses.json con il testo della Riveduta.
 * I versetti che servono solo nelle storie (quotedStories.json, distribuiti da scripts/build-light.mjs) o nella
 * versione illustrata dei video (quotedVideos.json) si caricano dopo: l'app si apre senza aspettarli.
 * Se un riferimento non esiste nella Bibbia la build fallisce: nessuna citazione può essere inventata.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = resolve(root, 'src/content');
const RE = /['"`]([1-3]?[A-Z]{2,3}) (\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?['"`]/g;

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : [];
  });
}

const books = new Map();
function book(id) {
  if (!books.has(id)) {
    try {
      books.set(id, JSON.parse(readFileSync(resolve(root, `public/bible/${id}.json`), 'utf8')));
    } catch {
      books.set(id, null);
    }
  }
  return books.get(id);
}

const out = {};
/** dove serve ogni versetto: nella pagina di una storia, nella versione illustrata di un video o altrove (subito) */
const use = { stories: new Set(), videos: new Set(), app: new Set() };
const errors = [];
let files = [];
try {
  files = walk(contentDir);
} catch {
  files = [];
}
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(RE)) {
    const [, id, c, v1, v2] = m;
    const ref = `${id} ${Number(c)}:${Number(v1)}${v2 ? `-${Number(v2)}` : ''}`;
    use[/content\/(stories\/|storyExtras)/.test(file) && !/keyVerse:\s*$/.test(src.slice(0, m.index)) ? 'stories' : /content\/videos/.test(file) ? 'videos' : 'app'].add(ref);
    if (out[ref]) continue;
    const b = book(id);
    const ch = b?.chapters[Number(c) - 1];
    const from = Number(v1);
    const to = v2 ? Number(v2) : from;
    if (!ch || from < 1 || to < from || to > ch.v.length) {
      errors.push(`${ref} (in ${file.replace(root + '/', '')})`);
      continue;
    }
    out[ref] = [];
    for (let v = from; v <= to; v++) out[ref].push([v, ch.v[v - 1]]);
  }
}
if (errors.length) {
  console.error('Riferimenti biblici inesistenti nella Riveduta:\n  ' + errors.join('\n  '));
  process.exit(1);
}
mkdirSync(resolve(root, 'src/generated'), { recursive: true });
const pick = (test) => JSON.stringify(Object.fromEntries(Object.entries(out).filter(([ref]) => test(ref))));
writeFileSync(resolve(root, 'src/generated/quotedVerses.json'), pick((r) => use.app.has(r)));
writeFileSync(resolve(root, 'src/generated/quotedStories.json'), pick((r) => use.stories.has(r)));
writeFileSync(resolve(root, 'src/generated/quotedVideos.json'), pick((r) => use.videos.has(r) && !use.app.has(r)));
console.log(`Versetti citati estratti: ${Object.keys(out).length} riferimenti da ${files.length} file.`);
