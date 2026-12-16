/**
 * Esporta il testo letto in ogni scena dei video-racconti (lo stesso che compare nei sottotitoli,
 * senza virgolette) in un file JSON, per generare l'audio con build_audio.py.
 * Uso: node scripts/video-audio/export-narration.mjs <file.json>
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../..', import.meta.url));
const out = process.argv[2];
if (!out) throw new Error('Indica il file di uscita');
const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { VIDEOS } = await vite.ssrLoadModule('/src/content/videos.ts');
  const { narrationFor, narrationHash } = await vite.ssrLoadModule('/src/lib/videoAudio.ts');
  const videos = VIDEOS.map((v) => ({ id: v.id, hash: narrationHash(v), kinds: v.scenes.map((s) => s.kind), scenes: narrationFor(v) }));
  writeFileSync(out, JSON.stringify({ videos }, null, 1));
  console.log(`Narrazione esportata: ${videos.length} video`);
} finally {
  await vite.close();
}
