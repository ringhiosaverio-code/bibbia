#!/usr/bin/env node
/**
 * Divide le storie in due: src/generated/stories.json (elenchi e filtri: si carica con l'app) e
 * src/generated/storie/<file>.json (storie complete con i loro versetti: si caricano quando si apre una storia).
 * Lo stesso per i video (src/generated/videos.json, solo i dati delle schede) e per i Salmi (src/generated/salmi.json).
 * I testi restano in src/content; qui si preparano soltanto. Va eseguito dopo build-quoted-verses.mjs.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const dir = `${root}src/generated/`;
const quotes = JSON.parse(readFileSync(`${dir}quotedStories.json`, 'utf8'));
const vite = await createServer({ root, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { STORIES, STORY_FILES } = await vite.ssrLoadModule('/src/content/stories/index.ts');
  const HEAD = ['id', 'title', 'testament', 'period', 'characters', 'teachings', 'scene', 'passage', 'summary', 'keyVerse', 'emotions'];
  const refsIn = (x) => (typeof x === 'string' ? (quotes[x] ? [x] : []) : x && typeof x === 'object' ? Object.values(x).flatMap(refsIn) : []);
  const light = STORIES.map((s) => ({
    ...Object.fromEntries(HEAD.filter((k) => s[k] !== undefined).map((k) => [k, s[k]])),
    file: STORY_FILES[s.id],
  }));
  const missing = light.filter((s) => !s.file).map((s) => s.id);
  if (missing.length) throw new Error(`Storie senza file: ${missing}`);
  writeFileSync(`${dir}stories.json`, JSON.stringify(light));
  mkdirSync(`${dir}storie`, { recursive: true });
  for (const file of new Set(Object.values(STORY_FILES))) {
    const stories = STORIES.filter((s) => STORY_FILES[s.id] === file);
    writeFileSync(`${dir}storie/${file}.json`, JSON.stringify({ stories, quotes: Object.fromEntries([...new Set(stories.flatMap(refsIn))].map((r) => [r, quotes[r]])) }));
  }
  const { PSALMS } = await vite.ssrLoadModule('/src/content/psalms.ts');
  writeFileSync(`${dir}salmi.json`, JSON.stringify(PSALMS.map(({ number, title, topics, summary, keyVerse, featured }) => ({ number, title, topics, summary, keyVerse, ...(featured ? { featured } : {}) }))));
  const { VIDEOS } = await vite.ssrLoadModule('/src/content/videos.ts');
  const { loadVideos } = await vite.ssrLoadModule('/src/content/loadVideos.ts');
  const { narrationHash, videoLength } = await vite.ssrLoadModule('/src/lib/videoAudio.ts');
  await loadVideos(); // con i versetti citati: servono all'impronta del copione
  const times = {};
  for (const v of VIDEOS) for (const s of new Set(v.scenes.map((x) => x.scene))) times[s] = (times[s] ?? 0) + 1;
  const videos = VIDEOS.map(({ scenes, ...v }) => ({ ...v, hash: narrationHash({ ...v, scenes }), minutes: videoLength({ ...v, scenes }), cover: [...new Set(scenes.map((s) => s.scene))].sort((a, b) => times[a] - times[b])[0] }));
  writeFileSync(`${dir}videos.json`, JSON.stringify(videos));
  console.log(`Storie: ${light.length} in ${new Set(Object.values(STORY_FILES)).size} file; elenco leggero ${Math.round(JSON.stringify(light).length / 1000)} KB. Video: ${videos.length}, ${Math.round(JSON.stringify(videos).length / 1000)} KB.`);
} finally {
  await vite.close();
}
