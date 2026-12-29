// Esporta dall'app ciò che serve allo studio: racconti, regia, tempi della voce registrata, aspetto dei personaggi.
// Uso: node studio/esporta.mjs  →  studio/out/app.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'studio/out');
mkdirSync(out, { recursive: true });
const server = await createServer({ root, configFile: false, appType: 'custom', logLevel: 'error', server: { middlewareMode: true, watch: null }, resolve: { alias: { '@': resolve(root, 'src') } }, optimizeDeps: { noDiscovery: true } });
const get = (f) => server.ssrLoadModule(f);
const [fig, vid, cast, audio, cues] = await Promise.all(['/src/components/Figures.tsx', '/src/content/videos.ts', '/src/lib/sceneCast.ts', '/src/lib/videoAudio.ts', '/src/lib/video.ts'].map(get));
await (await get('/src/content/loadVideos.ts')).loadVideos(); // con i versetti citati
const videos = vid.VIDEOS.map((v) => ({ ...v, audio: audio.videoAudio(v), cast: v.scenes.map((_, i) => cast.castOf(v, i) ?? ''), cues: v.scenes.map((s, i) => cues.sceneCues(s, v, i)) }));
writeFileSync(resolve(out, 'app.json'), JSON.stringify({ looks: fig.LOOKS, poses: fig.POSES, videos }));
console.log(videos.length, 'racconti', Object.keys(fig.LOOKS).length, 'aspetti');
await server.close();
process.exit(0);
