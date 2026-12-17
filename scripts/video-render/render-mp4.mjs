/**
 * Crea i file MP4 scaricabili dei video-racconti (immagini dell'app + narrazione registrata).
 *
 * Uso (con l'app compilata e servita, per esempio `npm run build && npx vite preview --port 5200`; non il server di
 * sviluppo, che si ricarica mentre l'audio viene rigenerato; dopo aver rifatto un audio rifare anche la build):
 *   node scripts/video-render/render-mp4.mjs --base http://127.0.0.1:5200/ [--site dominio/percorso] [--worker 1/2] [--force] [id ...]
 * Opzioni: --out (cartella, predefinita public/video-files), --fps 24, --width 854, --height 480, --crf 31, --abr 72k.
 * Senza --force salta i video il cui MP4 è già aggiornato (copione e voce): se il lavoro si interrompe basta rilanciarlo.
 * Con --worker K/N lavora solo sui video numero K, K+N, K+2N… (da 0), per usare più processi in parallelo.
 *
 * Per ogni video apre la pagina #/render/video/<id>, fa avanzare l'orologio virtuale fotogramma per fotogramma
 * (window.__LP_RENDER__.step), salva lo schermo e passa le immagini a ffmpeg insieme alla colonna sonora:
 * narrazione registrata, musica e suoni d'ambiente, mixati dalla pagina stessa (window.__LP_RENDER__.mix)
 * con lo stesso codice e gli stessi livelli del lettore.
 * Se l'app servita ha tempi diversi da src/content/videoAudio.json (build vecchia) il video viene saltato.
 * Aggiorna src/content/videoFiles.json (dimensione, impronta del copione e dell'MP3), che l'app usa per mostrare
 * «Scarica» e «Condividi» solo quando il file corrisponde al video attuale.
 */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(resolve(ROOT, 'package.json'));
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const base = opt('base', 'http://127.0.0.1:5199/');
const outDir = resolve(ROOT, opt('out', 'public/video-files'));
/** versione del motore (deve coincidere con VIDEO_ENGINE in src/lib/videoFiles.ts) */
const ENGINE = 2;
const fps = Number(opt('fps', '24'));
const width = Number(opt('width', '854'));
const height = Number(opt('height', '480'));
const crf = opt('crf', '31');
const abr = opt('abr', '72k');
const site = opt('site', '');
const worker = opt('worker', '');
const force = args.includes('--force');
if (force) args.splice(args.indexOf('--force'), 1);
const manifestPath = resolve(ROOT, 'src/content/videoFiles.json');
const audioManifest = JSON.parse(readFileSync(resolve(ROOT, 'src/content/videoAudio.json'), 'utf8'));
let ids = args;
if (!ids.length) ids = Object.keys(audioManifest.videos);
if (worker) {
  const [k, n] = worker.split('/').map(Number);
  ids = ids.filter((_, i) => i % n === k);
}
mkdirSync(outDir, { recursive: true });

const readManifest = () => (existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : { videos: {} });
const voiceOf = (entry) => entry.voice ?? audioManifest.voice;
/** impronta del file MP3 usato: se la narrazione viene registrata di nuovo, l'MP4 va rifatto */
const fileHash = (file) => createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 12);
const upToDate = (id, entry, mp3) => {
  const f = readManifest().videos[id];
  const file = resolve(outDir, `${id}.mp4`);
  return !!f && f.engine === ENGINE && f.hash === entry.hash && f.voice === voiceOf(entry) && f.audio === fileHash(mp3) && existsSync(file) && statSync(file).size === f.bytes;
};
/** Aggiorna il manifesto con un blocco su file, perché più processi possono scriverlo insieme. */
function updateManifest(fn) {
  const lock = `${manifestPath}.lock`;
  for (let tries = 0; ; tries++) {
    try {
      closeSync(openSync(lock, 'wx'));
      break;
    } catch (e) {
      if (e.code !== 'EEXIST' || tries > 600) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
  }
  try {
    const m = readManifest();
    fn(m);
    m.videos = Object.fromEntries(Object.entries(m.videos).sort(([a], [b]) => a.localeCompare(b)));
    // scrittura atomica: chi legge senza blocco (upToDate) non trova mai un file a metà
    writeFileSync(`${manifestPath}.tmp`, `${JSON.stringify(m, null, 1)}\n`);
    renameSync(`${manifestPath}.tmp`, manifestPath);
  } finally {
    unlinkSync(lock);
  }
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => console.error('errore nella pagina:', e.message));

let failed = 0;
for (const id of ids) {
  const entry = audioManifest.videos[id];
  const mp3 = resolve(ROOT, 'public/video-audio', `${id}.mp3`);
  if (!entry || !existsSync(mp3)) {
    console.error(`${id}: manca l'audio registrato, salto`);
    failed++;
    continue;
  }
  if (!force && upToDate(id, entry, mp3)) {
    console.log(`${id}: già aggiornato`);
    continue;
  }
  const t0 = Date.now();
  // ?r=<id> prima del # obbliga a caricare una pagina nuova (cambiare solo la parte dopo # non la ricarica)
  await page.goto(`${base}?r=${id}#/render/video/${id}${site ? `?site=${encodeURIComponent(site)}` : ''}`);
  await page.waitForFunction((want) => window.__LP_RENDER__?.id === want, id, { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  const info = await page.evaluate(() => {
    const r = window.__LP_RENDER__;
    return { duration: r.duration, starts: r.starts, cues: r.cues, audio: r.audio };
  });
  if (!info.audio) {
    console.error(`${id}: l'audio non corrisponde al copione attuale, salto`);
    failed++;
    continue;
  }
  // l'app servita deve avere i tempi dell'MP3 sul disco, altrimenti scene e sottotitoli andrebbero fuori sincrono
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (info.duration !== entry.duration || !same(info.starts, entry.starts) || !same(info.cues, entry.cues)) {
    console.error(`${id}: l'app servita ha tempi diversi da src/content/videoAudio.json: rifai la build (npm run build) e riprova`);
    failed++;
    continue;
  }
  // colonna sonora: la pagina mixa voce, musica e ambiente e la consegna a pezzi (WAV stereo)
  const wavPath = resolve(outDir, `.${id}.tmp.wav`);
  const wavLen = await page.evaluate(() => window.__LP_RENDER__.mix());
  const parts = [];
  for (let at = 0; at < wavLen; at += 4 << 20) parts.push(Buffer.from(await page.evaluate(([a, b]) => window.__LP_RENDER__.mixChunk(a, b), [at, Math.min(wavLen, at + (4 << 20))]), 'base64'));
  writeFileSync(wavPath, Buffer.concat(parts));
  const frames = Math.ceil(info.duration * fps);
  const tmp = resolve(outDir, `.${id}.tmp.mp4`);
  const ff = spawn(
    'ffmpeg',
    [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-i', wavPath,
      '-map', '0:v', '-map', '1:a',
      '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', crf, '-pix_fmt', 'yuv420p', '-g', String(fps * 4),
      '-c:a', 'aac', '-b:a', abr, '-ac', '2',
      '-movflags', '+faststart', '-shortest',
      tmp,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg: codice ${c}`)))));
  for (let k = 0; k < frames; k++) {
    await page.evaluate((t) => window.__LP_RENDER__.step(t), k / fps);
    const jpg = await page.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
  unlinkSync(wavPath);
  const file = resolve(outDir, `${id}.mp4`);
  renameSync(tmp, file);
  const bytes = statSync(file).size;
  updateManifest((m) => {
    m.videos[id] = { engine: ENGINE, hash: entry.hash, voice: voiceOf(entry), audio: fileHash(mp3), bytes, duration: Math.round(info.duration * 10) / 10 };
  });
  console.log(`${id}: ${frames} fotogrammi, ${(bytes / 1048576).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
await browser.close();
if (failed) {
  console.error(`${failed} video non registrati`);
  process.exitCode = 1;
}
