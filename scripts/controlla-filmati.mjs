// Prima di pubblicare: ogni cartone deve esistere sul sito dei filmati (VITE_CARTONI_URL), con lo stesso peso.
import { readFileSync } from 'node:fs';

const base = new URL(process.env.VITE_CARTONI_URL, process.env.SITO);
const { episodes } = JSON.parse(readFileSync(new URL('../src/content/cartoons.json', import.meta.url)));
const male = [];
await Promise.all(
  Object.entries(episodes).map(async ([id, e]) => {
    const r = await fetch(new URL(`${id}.mp4?v=${e.v}`, base), { method: 'HEAD', headers: { 'accept-encoding': 'identity' } });
    const n = Number(r.headers.get('content-length'));
    if (!r.ok || n !== e.bytes) male.push(`${id}: risposta ${r.status}, ${n} byte invece di ${e.bytes}`);
  }),
);
if (male.length) {
  console.error(`Sul sito dei filmati mancano o non corrispondono ${male.length} cartoni:\n${male.join('\n')}`);
  process.exit(1);
}
console.log(`${Object.keys(episodes).length} cartoni presenti sul sito dei filmati`);
