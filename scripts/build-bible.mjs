#!/usr/bin/env node
/**
 * Converte il testo della Bibbia "Riveduta" di Giovanni Luzzi (1924/1925, dominio pubblico)
 * dal file sorgente pipe-delimited di BibleGet I/O in un file JSON per libro.
 *
 * Fonte: https://github.com/BibleGet-I-O/Luzzi-Riveduta (src/utf8/luzzi.txt)
 * Formato riga: 4|libro|capitolo|versetto|testo|
 *
 * Uso: node scripts/build-bible.mjs [percorso/luzzi.txt]
 * Output:
 *   public/bible/<ID>.json        → { id, chapters: [{ v: string[], h?: {verso: titolo}, s?: soprascritta }] }
 *   src/data/bible-structure.json → { <ID>: [numero versetti per capitolo] }
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2] ?? process.env.LUZZI_SRC ?? '/home/user/ext/Luzzi-Riveduta/src/utf8/luzzi.txt';
const books = JSON.parse(readFileSync(resolve(root, 'src/data/books.json'), 'utf8'));
const byNum = new Map(books.map((b) => [b.n, b]));

const ENTITIES = {
  '&agrave;': 'à', '&egrave;': 'è', '&eacute;': 'é', '&igrave;': 'ì', '&ograve;': 'ò', '&ugrave;': 'ù',
  '&Agrave;': 'À', '&Egrave;': 'È', '&Eacute;': 'É', '&Igrave;': 'Ì', '&Ograve;': 'Ò', '&Ugrave;': 'Ù',
  '&quot;': '"', '&amp;': '&', '&nbsp;': ' ',
};
const decode = (s) => s.replace(/&[a-zA-Z]+;/g, (m) => {
  if (!(m in ENTITIES)) throw new Error(`Entità sconosciuta ${m}`);
  return ENTITIES[m];
});
const stripTags = (s) => s.replace(/<\/?i>/g, '');
/** testo poetico: <br /> → a capo; spazi normalizzati */
const clean = (s) =>
  stripTags(decode(s))
    .replace(/\s*<br\s*\/?>\s*/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();

const raw = readFileSync(src, 'utf8');
const md5 = createHash('md5').update(raw).digest('hex');
const lines = raw.split(/\r?\n/).filter(Boolean);

/** @type {Map<string, {id:string, chapters: any[]}>} */
const out = new Map();
let count = 0;
let pendingHeading = null; // titoletto a metà versetto → si sposta sul versetto successivo

for (const line of lines) {
  const parts = line.split('|');
  if (parts.length < 6) throw new Error(`Riga non valida: ${line}`);
  const [, bookNum, chap, verse] = parts.map((p, i) => (i > 0 && i < 4 ? Number(p) : p));
  let text = parts.slice(4, -1).join('|');
  const book = byNum.get(bookNum);
  if (!book) throw new Error(`Libro sconosciuto ${bookNum}`);
  if (!out.has(book.id)) out.set(book.id, { id: book.id, chapters: [] });
  const data = out.get(book.id);
  const ci = chap - 1;
  data.chapters[ci] ??= { v: [] };
  const ch = data.chapters[ci];

  let heading = null;
  if (text.includes('^')) {
    const idx = text.indexOf('^');
    const before = text.slice(0, idx);
    const after = text.slice(idx + 1);
    const br = before.lastIndexOf('<br />');
    const firstSeg = before.split('<br />')[0].trim();
    const isMidVerse =
      br > 0 &&
      !firstSeg.startsWith('<i>') &&
      !/^\d+\./.test(firstSeg) &&
      /[a-zà-ù&]/.test(firstSeg) &&
      /[.;:,!?']$/.test(firstSeg);
    if (isMidVerse) {
      // "prima<br />titolo^dopo": il testo resta unito, il titolo si mostra prima del versetto successivo
      text = `${before.slice(0, br)} ${after}`;
      pendingHeading = clean(before.slice(br + 6));
    } else {
      heading = clean(before);
      text = after;
    }
  }

  // Soprascritta dei Salmi: "<i>Salmo di Davide</i>.<br />testo"
  if (book.id === 'PSA' && verse === 1) {
    const m = text.match(/^\s*<i>([^]*?)<\/i>\s*([.:;,]?)\s*<br\s*\/>/);
    if (m) {
      ch.s = clean(m[1] + m[2]);
      text = text.slice(m[0].length);
    }
  }

  const vi = verse - 1;
  if (ch.v[vi] !== undefined) throw new Error(`Versetto duplicato ${book.id} ${chap}:${verse}`);
  if (vi !== ch.v.length) throw new Error(`Numerazione non continua ${book.id} ${chap}:${verse}`);
  ch.v[vi] = clean(text);
  if (heading) {
    ch.h ??= {};
    ch.h[verse] = heading;
  }
  count++;
  if (pendingHeading) {
    // il titolo a metà versetto si mostra prima del versetto successivo
    const next = verse + 1;
    ch.h ??= {};
    ch.h[next] = ch.h[next] ? `${pendingHeading}\n${ch.h[next]}` : pendingHeading;
    pendingHeading = null;
  }
}

mkdirSync(resolve(root, 'public/bible'), { recursive: true });
const structure = {};
for (const b of books) {
  const data = out.get(b.id);
  if (!data) throw new Error(`Manca il libro ${b.id}`);
  // rimuove titoletti assegnati oltre l'ultimo versetto
  data.chapters.forEach((ch) => {
    if (ch.h) for (const k of Object.keys(ch.h)) if (Number(k) > ch.v.length) delete ch.h[k];
  });
  writeFileSync(resolve(root, `public/bible/${b.id}.json`), JSON.stringify(data));
  structure[b.id] = data.chapters.map((c) => c.v.length);
}
writeFileSync(resolve(root, 'src/data/bible-structure.json'), JSON.stringify(structure));
writeFileSync(
  resolve(root, 'public/bible/FONTE.txt'),
  [
    'La Sacra Bibbia – Versione Riveduta (Giovanni Luzzi, Società Biblica Britannica e Forestiera, 1924/1925).',
    'Testo di dominio pubblico (Giovanni Luzzi è morto nel 1948).',
    'Fonte digitale: BibleGet I/O – https://github.com/BibleGet-I-O/Luzzi-Riveduta (src/utf8/luzzi.txt),',
    'a sua volta derivato da LaParola.net (Luzzi/Riveduta).',
    `MD5 del file sorgente utilizzato: ${md5}`,
    `Versetti convertiti: ${count}`,
    'Conversione: scripts/build-bible.mjs (decodifica entità HTML, rimozione del corsivo, a capo poetici, titoletti e soprascritte dei Salmi separati).',
    '',
  ].join('\n'),
);
console.log(`Bibbia convertita: ${count} versetti in ${books.length} libri (md5 sorgente ${md5}).`);
