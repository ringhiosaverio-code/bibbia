/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

// BASE_PATH permette la pubblicazione in una sottocartella (es. GitHub Pages: /nome-repo/)
const base = process.env.BASE_PATH ?? '/';

/** con i filmati su un altro sito (VITE_CARTONI_URL) non si pubblicano anche accanto all'app */
function senzaFilmati(): Plugin {
  let dir = '';
  return {
    name: 'senza-filmati',
    apply: 'build',
    configResolved(c) {
      dir = join(c.root, c.build.outDir, 'cartoni');
    },
    closeBundle() {
      if (process.env.VITE_CARTONI_URL) for (const f of readdirSync(dir)) if (f.endsWith('.mp4')) rmSync(join(dir, f));
    },
  };
}

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  plugins: [
    react(),
    tailwindcss(),
    senzaFilmati(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'bible/FONTE.txt'],
      manifest: {
        id: base,
        name: 'LA PAROLA – Ogni giorno con Dio',
        short_name: 'La Parola',
        description:
          'La Bibbia ogni giorno: versetto del giorno, storie bibliche, Salmi, preghiere e la Parola per ogni momento della vita.',
        lang: 'it',
        dir: 'ltr',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#faf8f4',
        theme_color: '#12163a',
        categories: ['books', 'lifestyle', 'education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,txt}'],
        // I libri della Bibbia (4 MB) non sono pre-scaricati: vengono salvati alla prima lettura
        // oppure tutti insieme dal pulsante "Scarica la Bibbia per l'offline" nelle Impostazioni.
        // Dei caratteri serve solo l'alfabeto latino.
        globIgnores: ['bible/*.json', '**/*-{cyrillic,cyrillic-ext,vietnamese,greek}-*.woff2'],
        // il libro dei Salmi è usato in molte pagine: sempre disponibile offline
        additionalManifestEntries: [{ url: 'bible/PSA.json', revision: 'riveduta-1' }],
        importScripts: ['sw-notifications.js'],
        navigateFallback: `${base}index.html`,
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            // paesaggi, locandine e volti: salvati la prima volta che si vedono
            urlPattern: ({ url }) => /\/(scene\/[a-z-]+\.webp|cartoni\/(mini\/)?(storie\/)?[a-z-]+\.(jpg|webp)|personaggi\/[a-z-]+\.jpg)$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'immagini-v1',
              expiration: { maxEntries: 320 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ url }) => /\/bible\/[0-9A-Z]{3}\.json$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'bibbia-riveduta-v1',
              expiration: { maxEntries: 80 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Voce registrata (MP3) di video-racconti e letture: salvata al primo ascolto, poi disponibile offline.
            // Le richieste "a pezzi" (Range) del lettore audio vanno direttamente in rete: Safari su iPhone
            // non riproduce bene l'audio servito dal service worker. Offline l'app legge il file dalla cache.
            urlPattern: ({ url, request }) => /\/(video|read)-audio\/[a-z0-9-]+\.mp3$/.test(url.pathname) && !request.headers.has('range') && !request.headers.has('x-scarica'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'voce-registrata-v1',
              expiration: { maxEntries: 200 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // i test che leggono centinaia di file audio possono essere lenti con la cache fredda (CI)
    testTimeout: 30000,
  },
});
