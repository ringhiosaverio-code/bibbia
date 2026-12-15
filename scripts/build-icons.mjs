#!/usr/bin/env node
/** Genera le icone PNG della PWA a partire da public/favicon.svg usando Chromium (Playwright). */
import { chromium } from './playwright.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const svg = readFileSync(resolve(root, 'public/favicon.svg'), 'utf8');
mkdirSync(resolve(root, 'public/icons'), { recursive: true });

const targets = [
  { file: 'public/icons/icon-192.png', size: 192, pad: 0, radius: true },
  { file: 'public/icons/icon-512.png', size: 512, pad: 0, radius: true },
  // maskable: area sicura (80%) e sfondo pieno
  { file: 'public/icons/icon-maskable-512.png', size: 512, pad: 0.12, radius: false },
  // iOS applica da sé gli angoli arrotondati
  { file: 'public/apple-touch-icon.png', size: 180, pad: 0, radius: false },
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const t of targets) {
  const inner = Math.round(t.size * (1 - t.pad * 2));
  const art = t.radius ? svg : svg.replace('rx="112"', 'rx="0"');
  await page.setViewportSize({ width: t.size, height: t.size });
  await page.setContent(`<html><body style="margin:0;background:${t.radius ? "transparent" : "#141B33"};display:grid;place-items:center;width:${t.size}px;height:${t.size}px">
    <div style="width:${inner}px;height:${inner}px">${art.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body></html>`);
  await page.screenshot({ path: resolve(root, t.file), omitBackground: t.radius });
  console.log('icona', t.file);
}
await browser.close();
