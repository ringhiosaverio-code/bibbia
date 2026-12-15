#!/usr/bin/env node
/**
 * Estrae dai file dei contenuti (src/content) tutti i riferimenti biblici scritti come stringa
 * ("ISA 41:10", "PSA 23:1-4") e genera src/generated/quotedVerses.json con il testo della Riveduta.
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
writeFileSync(resolve(root, 'src/generated/quotedVerses.json'), JSON.stringify(out));
console.log(`Versetti citati estratti: ${Object.keys(out).length} riferimenti da ${files.length} file.`);
