/**
 * Test end-to-end su un iPhone emulato (Chromium + Playwright), sulla build di produzione.
 *
 *   npm run build && npm run e2e
 *
 * - avvia `vite preview` e quattro gruppi di controlli in parallelo (uno solo: node scripts/e2e.mjs --parte 3);
 * - percorre tutte le pagine (anche ogni momento, storia, salmo, preghiera, tema e percorso)
 *   e fallisce se compaiono errori JavaScript o pagine vuote;
 * - prova le funzioni principali: lettore, evidenziazione, note, preferiti, assistente,
 *   ricerca nel testo biblico, percorsi, diario, Messa della domenica, tema scuro;
 * - salva alcuni screenshot in test-results/screens.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium, devices } from './playwright.mjs';

const PORT = 4178;
const BASE = `http://localhost:${PORT}/`;
const OUT = 'test-results/screens';
mkdirSync(OUT, { recursive: true });

// ——— ID dei contenuti, letti dai sorgenti (senza importare TypeScript) ———
const ids = (file, re) => [...readFileSync(file, 'utf8').matchAll(re)].map((m) => m[1]);
const momentIds = [...ids('src/content/moments/part1.ts', /^    id: '([a-z-]+)'/gm), ...ids('src/content/moments/part2.ts', /^    id: '([a-z-]+)'/gm)];
const characterIds = [...readFileSync('src/content/characters.ts', 'utf8').matchAll(/^  \{ id: '([a-z0-9-]+)'/gm)].map((m) => m[1]);
const storyIds = readdirSync('src/content/stories')
  .filter((f) => /^[on]t\d+\.ts$/.test(f))
  .flatMap((f) => ids(`src/content/stories/${f}`, /^    id: '([a-z0-9-]+)'/gm));
const psalmNums = Array.from({ length: 150 }, (_, i) => i + 1); // tutti i Salmi hanno una scheda
const prayerIds = ['prayers', 'prayersMattino', 'prayersSera', 'prayersAnsia', 'prayersPartita', 'prayersAltre'].flatMap((f) => ids(`src/content/${f}.ts`, /^    id: '([a-z0-9-]+)'/gm));
const themeIds = ids('src/content/themes.ts', /^    id: '([a-z-]+)'/gm);
const videoIds = [...ids('src/content/videos.ts', /^    id: '([a-z-]+)'/gm), ...ids('src/content/videosNew.ts', /^      id: '([a-z-]+)'/gm)];
const pathIds = [...ids('src/content/paths/short.ts', /^    id: '([a-z0-9-]+)'/gm), ...ids('src/content/paths/long.ts', /^    id: '([a-z0-9-]+)'/gm)];

const cartoons = JSON.parse(readFileSync(new URL('../src/content/cartoons.json', import.meta.url), 'utf8')).episodes;

const PARTI = 4;
const parte = Number(process.argv[process.argv.indexOf('--parte') + 1 || Infinity]) || 0;
const figlio = process.argv.includes('--figlio');

// gruppo di processi separato: alla fine si chiude anche il processo figlio di npx
const server = figlio ? null : spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'], detached: true });
const stopServer = () => {
  if (!server) return;
  try {
    process.kill(-server.pid, 'SIGTERM');
  } catch {
    /* già chiuso */
  }
};
let failures = 0;
const fail = (msg) => {
  failures++;
  console.error(`✗ ${msg}`);
};
const ok = (msg) => console.log(`✓ ${msg}`);

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(BASE);
      if (r.ok) return;
    } catch {
      /* non ancora pronto */
    }
    await sleep(250);
  }
  throw new Error('vite preview non risponde');
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['iPhone 13'], locale: 'it-IT', serviceWorkers: 'block' });
  const errors = [];
  const newPage = async (ctx = context) => {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`${p.url()} → ${e.message}`));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(`${p.url()} → console: ${m.text()}`);
    });
    return p;
  };
  const page = await newPage();

  const open = async (p, path) => {
    await p.goto(`${BASE}#${path}`);
    await p.waitForLoadState('networkidle');
    await p.waitForSelector('main', { timeout: 10000 });
  };
  const go = (path) => open(page, path);
  const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` });

  if (parte === 1) {
  // 1. Tutte le pagine si aprono senza errori e con contenuto
  const routes = [
    '/', '/oggi', '/oggi?passo=preghiera', '/oggi?passo=fine', '/video?categoria=parabole', '/preghiere?categoria=mattino', '/giorno/2026-12-25', '/bibbia', '/bibbia/GEN', '/bibbia/PSA/23', '/storie', '/salmi', '/salmi/91/approfondimento', '/momenti', '/motivazione', '/preghiere',
    '/percorsi', '/parla', '/cerca', '/profilo', '/profilo/preferiti', '/profilo/cronologia', '/profilo/diario', '/profilo/diario/nuovo', '/profilo/note',
    '/profilo/calendario', '/profilo/impostazioni', '/il-mio-momento', '/il-mio-momento?come=partita', '/info', '/pagina-inesistente', '/video', '/preghiere/per-te', '/preghiere/per-te?momento=partita',
    '/messa', '/messa/anno', '/messa/anno/2028', '/messa/2026-12-25', '/messa/2027-01-03', '/messa/2027-02-10', '/messa/2027-03-21', '/messa/2027-03-25', '/messa/2027-03-26', '/messa/2027-03-27', '/messa/2027-03-28', '/messa/2027-05-16',
    ...videoIds.map((id) => `/video/${id}`),
    ...momentIds.map((id) => `/momenti/${id}`),
    ...storyIds.map((id) => `/storie/${id}`),
    '/storie/davide-e-golia?parte=significato', '/storie/davide-e-golia?parte=per-te', '/storie?emozione=paura', '/storie?epoca=patriarchi&formato=cartone', '/personaggi', '/personaggi?gruppo=parabole',
    ...characterIds.map((id) => `/personaggi/${id}`),
    ...psalmNums.map((n) => `/salmi/${n}`),
    ...prayerIds.map((id) => `/preghiere/${id}`),
    ...themeIds.map((id) => `/motivazione/${id}`),
    ...pathIds.flatMap((id) => [`/percorsi/${id}`, `/percorsi/${id}/1`]),
  ];
  // più schede in parallelo: le pagine sono centinaia
  const todo = [...routes];
  const visit = async (p) => {
    for (let r = todo.shift(); r; r = todo.shift()) {
      await open(p, r);
      // i contenuti che si caricano a parte (Bibbia, letture) hanno qualche secondo per comparire
      await p.waitForFunction(() => (document.querySelector('main')?.textContent.trim().length ?? 0) >= 40, null, { timeout: 8000 }).catch(() => fail(`pagina vuota: ${r}`));
      const text = (await p.textContent('main'))?.trim() ?? '';
      // nessuna pagina deve essere più larga dello schermo del telefono
      const wide = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (wide > 0) fail(`pagina più larga dello schermo (+${wide}px): ${r}`);
      if (/non trovat/i.test(text) && r !== '/pagina-inesistente') fail(`contenuto non trovato: ${r}`);
    }
  };
  const tabs = await Promise.all(Array.from({ length: 5 }, () => newPage()));
  await Promise.all(tabs.map(visit));
  await Promise.all(tabs.map((p) => p.close()));
  if (videoIds.length !== 57) fail(`video-racconti attesi: 57, trovati ${videoIds.length}`);
  ok(`${routes.length} pagine aperte (${videoIds.length} video, ${momentIds.length} momenti, ${storyIds.length} storie, ${characterIds.length} personaggi, ${psalmNums.length} salmi, ${prayerIds.length} preghiere, ${themeIds.length} temi, ${pathIds.length} percorsi)`);

  }

  if (parte === 2) {
  // 2. Home
  await go('/');
  await page.waitForSelector('blockquote');
  const verse = await page.textContent('blockquote');
  if (!verse || verse.length < 20) fail('versetto del giorno vuoto');
  for (const t of ['Versetto di oggi', 'I tuoi passi di oggi', 'Come ti senti oggi?', 'Cartoni della Bibbia', 'La preghiera di adesso', 'Santa Messa', 'Esplora']) if (!(await page.getByText(t, { exact: false }).count())) fail(`Home: manca «${t}»`);
  for (const l of ['/storie', '/salmi', '/percorsi', '/motivazione', '/messa', '/video', '/momenti', '/preghiere', '/profilo', '/cerca', '/bibbia']) if (!(await page.locator(`a[href="#${l}"]`).count())) fail(`Home: manca il collegamento a ${l}`);
  await shot('01-home');
  ok('Home con versetto, passi del giorno, stati d’animo, cartoni, preghiera, Messa e collegamenti');

  // 2a. Il momento di oggi: quattro passi guidati, che restano segnati
  await page.getByRole('link', { name: /Inizia il momento di oggi/ }).click();
  for (const [t, next] of [['Versetto · 1 di 4', 'Avanti'], ['Storia · 2 di 4', 'Avanti'], ['Pensiero · 3 di 4', 'Avanti'], ['Preghiera · 4 di 4', 'Amen']]) {
    await page.getByText(t).waitFor({ timeout: 5000 }).catch(() => fail(`Momento di oggi: manca il passo «${t}»`));
    await page.getByRole('button', { name: next, exact: true }).click();
  }
  await page.getByText('Oggi hai fatto spazio a Dio').waitFor({ timeout: 5000 }).catch(() => fail('Momento di oggi: manca la conclusione'));
  await shot('01a-oggi');
  await page.getByRole('link', { name: 'Torna alla Home' }).click();
  await page.getByText('Il momento di oggi è completo').waitFor({ timeout: 5000 }).catch(() => fail('Home: i passi fatti non restano segnati'));
  if ((await page.getByRole('img', { name: 'Fatto' }).count()) !== 4) fail('Home: i quattro passi non risultano fatti');
  // dalla Home si scrive come si sta e si riceve subito una risposta
  await page.getByRole('textbox', { name: 'Scrivi con parole tue come stai' }).fill('Ho paura di fallire');
  await page.getByRole('button', { name: 'Invia' }).click();
  await page.getByText('Versetti per te').waitFor({ timeout: 8000 }).catch(() => fail('Home → «Parla con la Parola»: nessuna risposta'));
  if (!page.url().endsWith('#/parla')) fail(`Il testo scritto non deve comparire nell'indirizzo (${page.url()})`);
  await go('/preghiere?categoria=ansia');
  if ((await page.locator('main a[href^="#/preghiere/"]').count()) < 5) fail('Preghiere: la categoria «ansia» non mostra le sue preghiere');
  await go('/');
  ok('Momento di oggi guidato, scrittura dalla Home e categorie delle preghiere');

  // 2b. Condivisione del versetto: WhatsApp e immagine in formato Storia (9:16) o post (4:5)
  await page.locator('article').filter({ has: page.locator('blockquote') }).first().getByRole('button', { name: 'Condividi', exact: true }).click();
  const wa = await page.getByRole('link', { name: /Invia su WhatsApp/ }).getAttribute('href');
  if (!wa?.startsWith('https://wa.me/?text=') || !decodeURIComponent(wa).includes('Riveduta')) fail(`Condivisione: link WhatsApp inatteso (${wa})`);
  await page.getByRole('button', { name: /Crea un'immagine/ }).click();
  const imgSize = async () => {
    await page.waitForFunction(() => document.querySelector('img[alt^="Anteprima"]')?.complete, null, { timeout: 8000 });
    return page.locator('img[alt^="Anteprima"]').evaluate((i) => `${i.naturalWidth}x${i.naturalHeight}`);
  };
  if ((await imgSize()) !== '1080x1920') fail(`Immagine del versetto: formato Storia atteso 1080x1920, trovato ${await imgSize()}`);
  await shot('01b-versetto-storia');
  await page.getByRole('button', { name: 'Post 4:5' }).click();
  await page.waitForFunction(() => document.querySelector('img[alt^="Anteprima"]')?.naturalHeight === 1350, null, { timeout: 8000 }).catch(() => {});
  if ((await imgSize()) !== '1080x1350') fail(`Immagine del versetto: formato post atteso 1080x1350, trovato ${await imgSize()}`);
  await page.keyboard.press('Escape');
  ok('Condivisione del versetto: WhatsApp, immagine Storia 9:16 e post 4:5');

  // 3. Momento con l'esempio richiesto (Isaia 41:10 + Giosuè)
  await go('/momenti/paura-di-fallire');
  await page.waitForSelector('text=Isaia 41:10');
  if (!(await page.getByText('Giosuè', { exact: false }).count())) fail('Momento: manca la storia di Giosuè');
  await shot('02-momento');
  ok('Momento «paura di fallire»: Isaia 41:10 e storia di Giosuè');

  // 4. Lettore: versetto evidenziato da ?v=, evidenziazione, nota, preferito
  await go('/bibbia/JHN/3?v=16');
  await page.waitForSelector('#v16');
  const v16 = await page.textContent('#v16');
  if (!v16?.includes('ha tanto amato il mondo')) fail(`Giovanni 3:16 inatteso: ${v16}`);
  await page.click('#v16');
  await page.click('button[aria-label="Evidenzia: Oro"]');
  if (!(await page.getAttribute('#v16', 'class'))?.includes('hl-gold')) fail('evidenziazione non applicata');
  await page.click('#v17');
  await page.getByRole('button', { name: 'Nota' }).click();
  await page.fill('textarea', 'Nota di prova');
  await page.getByRole('button', { name: 'Salva nota' }).click();
  await page.click('#v16');
  await page.getByRole('button', { name: 'Salva', exact: true }).click();
  await page.getByRole('button', { name: 'Annulla selezione' }).click().catch(() => {});
  await shot('03-lettore');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('la-parola:user') ?? '{}').state);
  if (stored?.highlights?.['JHN 3:16'] !== 'gold') fail('evidenziazione non salvata');
  if (stored?.notes?.['JHN 3:17']?.text !== 'Nota di prova') fail('nota non salvata');
  if (!stored?.favorites?.some((f) => f.key === 'verse:JHN 3:16')) fail('preferito non salvato');
  if (stored?.bookmark?.book !== 'JHN') fail('segnalibro non salvato');
  ok('Lettore: evidenziazione, nota, preferito e segnalibro salvati');

  // 5. Assistente
  await go('/parla');
  await page.fill('textarea', "Ho paura di non essere all'altezza della partita di domani");
  await page.click('button[aria-label="Invia"]');
  await page.waitForSelector('text=Preghiera prima di una partita o competizione');
  if (!(await page.getByText('Isaia 41:10').count())) console.log('  (nota) Isaia 41:10 non tra i 3 versetti scelti per questa frase');
  await shot('04-assistente');
  await page.fill('textarea', 'non voglio più vivere');
  await page.click('button[aria-label="Invia"]');
  await page.waitForSelector('text=Chiedi aiuto adesso');
  if (!(await page.locator('a[href="tel:112"]').count())) fail('assistente: manca il numero 112 nella risposta di crisi');
  ok('Assistente: risposta con preghiera per la partita; contatti di aiuto per i segnali di crisi');

  // 6. Ricerca
  await go('/cerca?q=Zaccheo');
  await page.waitForSelector('text=Zaccheo');
  await page.getByRole('button', { name: /in tutta la Bibbia/ }).click();
  await page.waitForSelector('text=/\\d+ versett/', { timeout: 30000 });
  const count = await page.textContent('text=/\\d+ versett/');
  ok(`Ricerca: contenuti + testo biblico (${count?.trim()})`);
  await shot('05-ricerca');
  await go('/cerca?q=Giovanni 3:16');
  await page.waitForSelector('text=ha tanto amato il mondo');
  ok('Ricerca per riferimento («Giovanni 3:16»)');
  // il volto del personaggio, il filtro per tipo, la ricerca ricordata
  await go('/cerca?q=pietro');
  await page.locator('main a[href="#/personaggi/pietro"] img').waitFor({ timeout: 15000 });
  await page.getByRole('group', { name: 'Mostra solo' }).getByRole('button', { name: /^Storie/ }).click();
  if (await page.locator('main a[href="#/personaggi/pietro"]').count()) fail('Ricerca: il filtro «Storie» mostra anche i personaggi');
  await page.locator('main a[href="#/storie/pietro-rinnegamento"], main a[href^="#/storie/"]').first().click();
  await page.waitForSelector('role=tab[name="Il racconto"]');
  await go('/cerca');
  if (!(await page.getByRole('button', { name: 'pietro' }).count())) fail('Ricerca: manca la ricerca recente «pietro»');
  await page.getByRole('button', { name: 'Cancella' }).click();
  if (await page.getByText('Ricerche recenti').count()) fail('Ricerca: «Cancella» non toglie le ricerche recenti');
  ok('Ricerca: personaggi con il volto, filtro per tipo, ricerche recenti');

  // 6b. Storie: si sfoglia, si filtra, la scheda in tre parti, «indietro» ritrova il punto
  await go('/storie');
  if ((await page.locator('main section').count()) < 12) fail('Storie: mancano i gruppi del catalogo');
  await page.locator('#mose-esodo').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => window.scrollY);
  await page.locator('#mose-esodo a[href="#/storie/nascita-di-mose"]').click();
  await page.getByRole('tab', { name: 'Per te' }).click();
  await page.waitForSelector('text=Domande per riflettere');
  if (!page.url().includes('parte=per-te')) fail('Storia: la parte scelta non è nell\'indirizzo');
  await page.getByRole('tab', { name: 'Il significato' }).click();
  await page.waitForSelector('text=Versetti collegati');
  await page.goBack();
  await page.waitForSelector('#mose-esodo');
  await page.waitForTimeout(900);
  const after = await page.evaluate(() => window.scrollY);
  if (before < 500 || Math.abs(after - before) > 60) fail(`Storie: «indietro» non ritrova il punto (${before} → ${after})`);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole('button', { name: 'Filtri' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Solitudine' }).click();
  await page.getByRole('dialog').getByLabel('Personaggio').selectOption('gesu');
  await page.getByRole('dialog').getByRole('button', { name: /^Mostra \d+ stori/ }).click();
  const found = await page.locator('main a[href^="#/storie/"]').count();
  if (found < 2) fail(`Storie: i filtri «Solitudine» + «Gesù» trovano ${found} storie`);
  await page.getByRole('button', { name: 'Togli il filtro Solitudine' }).click();
  await page.waitForFunction((n) => document.querySelectorAll('main a[href^="#/storie/"]').length > n, found, { timeout: 4000 }).catch(() => fail('Storie: togliere un filtro non allarga i risultati'));
  await go('/personaggi/rut');
  if (!(await page.locator('main a[href="#/storie/rut"]').count())) fail('Personaggio Rut: manca la sua storia');
  ok(`Storie e personaggi: catalogo, filtri (${found} storie), scheda in tre parti, «indietro» al punto giusto`);

  // 7. Percorso: completa il giorno 1
  await go('/percorsi/fede-7/1');
  await page.getByRole('button', { name: 'Segna come completato' }).click();
  await page.waitForURL(/percorsi\/fede-7\/2/);
  const paths = await page.evaluate(() => JSON.parse(localStorage.getItem('la-parola:user') ?? '{}').state.paths);
  if (!paths?.['fede-7']?.completed?.includes(1)) fail('progresso del percorso non salvato');
  ok('Percorso: giorno completato e progresso salvato');

  // 8. Diario
  await go('/profilo/diario/nuovo');
  await page.fill('input[aria-label="Titolo"]', 'Prima pagina');
  await page.fill('textarea[aria-label="Testo"]', 'Oggi ringrazio per la mia famiglia.');
  await page.getByRole('button', { name: 'Grato' }).click();
  await page.fill('input[placeholder^="es. Salmo"]', 'sal 23');
  await page.getByRole('button', { name: 'Salva', exact: true }).click();
  await page.waitForSelector('text=Prima pagina');
  ok('Diario: pagina salvata con versetto collegato');

  // 8b. Il mio momento: respiro, versetto, cartone, preghiera, diario
  await go('/il-mio-momento');
  await page.getByRole('button', { name: 'Ansia' }).click();
  await page.getByRole('button', { name: 'Salta il respiro' }).click();
  await page.getByRole('button', { name: 'Avanti' }).click();
  await page.getByRole('button', { name: 'Vai alla preghiera' }).click();
  await page.getByRole('button', { name: 'Avanti' }).click();
  await page.fill('#riga', 'Oggi respiro con calma.');
  await page.getByRole('button', { name: 'Salva e concludi' }).click();
  await page.waitForSelector('text=La tua riga è nel diario.');
  await shot('il-mio-momento');
  ok('Il mio momento: cinque passi e riga salvata nel diario');

  // 8c. Cartone salvato: si guarda la copia sul telefono anche se il file non si scarica più
  await go('/video/samaritana');
  await page.getByRole('button', { name: /Salva per dopo/ }).click();
  await page.waitForSelector('text=Salvato: si vede senza rete', { timeout: 60000 });
  await page.route('**/*.mp4*', (r) => r.abort());
  await page.reload();
  await page.waitForFunction(() => document.querySelector('video source')?.src.startsWith('blob:'), null, { timeout: 20000 });
  await go('/video');
  if (!(await page.locator('#salvati a[href="#/video/samaritana"]').count())) fail('Cartoni: il salvato non è in elenco');
  await page.unroute('**/*.mp4*');
  ok('Cartoni: salvato, riletto dalla memoria e in elenco tra i salvati');

  // 9. Preferiti, note, calendario
  await go('/profilo/preferiti');
  await page.waitForSelector('text=Giovanni 3:16');
  await go('/profilo/note');
  await page.waitForSelector('text=Nota di prova');
  await go('/profilo/calendario');
  await shot('06-calendario');
  ok('Preferiti, note e calendario mostrano i dati salvati');

  // 10. Storia con ascolto/trascrizione, salmo con testo integrale
  await go('/storie/davide-e-golia');
  await shot('07-storia');
  await go('/salmi/91');
  await page.waitForSelector('text=Chi dimora nel ritiro dell');
  ok('Salmo 91: testo integrale caricato');
  // le schede complete si caricano a parte; l'elenco si filtra anche per ansia e solitudine
  await go('/salmi/142');
  await page.waitForSelector('text=Nessuno si cura di me');
  await page.waitForSelector('text=Che cosa dice, letto con calma');
  await go('/salmi?argomento=solitudine');
  await page.waitForSelector('a[href="#/salmi/142"]');
  if (await page.locator('a[href="#/salmi/1"]').count()) fail('filtro solitudine: compare anche il Salmo 1');
  ok('Salmi: scheda completa e filtro per solitudine');

  // 10c. Ascolto con la voce registrata (storia): il mini-lettore avanza da solo di paragrafo in paragrafo
  await go('/storie/elia');
  await page.getByRole('button', { name: 'Ascolta il racconto' }).click();
  await page.getByText(/Parte 1 di \d+ · voce registrata/).waitFor({ timeout: 5000 });
  await page.getByText(/Parte [2-9] di \d+ · voce registrata/).waitFor({ timeout: 12000 });
  if (!(await page.locator('.tts-active').count())) fail('Ascolto: il paragrafo in lettura non è evidenziato');
  await page.getByRole('button', { name: 'Paragrafo successivo' }).click();
  await page.getByRole('button', { name: 'Interrompi ascolto' }).click();
  await page.waitForTimeout(300);
  if (await page.getByRole('button', { name: 'Interrompi ascolto' }).count()) fail('Ascolto: «Interrompi» non chiude il mini-lettore');
  ok('Ascolto delle storie con la voce registrata');

  // 11. Tema scuro
  await go('/profilo/impostazioni');
  await page.getByRole('button', { name: 'Scuro' }).click();
  if (!(await page.evaluate(() => document.documentElement.classList.contains('dark')))) fail('tema scuro non applicato');
  await go('/');
  await shot('08-home-scuro');
  ok('Tema scuro');

  // 12. I messaggi temporanei (toast) scompaiono da soli
  await page.waitForTimeout(3000);
  const leftover = await page.locator('[aria-live="polite"] > div').count();
  if (leftover) fail(`${leftover} messaggi temporanei ancora visibili dopo 3 secondi`);
  else ok('I messaggi temporanei scompaiono da soli');

  }

  if (parte === 3) {
  // 10b. Video-racconti: elenco, collegamenti e lettore (audio MP3 registrato, scene animate)
  await go('/video');
  for (const t of ['Quando ti senti solo', 'Quando ti senti insicuro', 'Elia sotto la ginestra', 'Davide e il gigante']) if (!(await page.getByText(t).count())) fail(`Video: manca «${t}»`);
  await shot('09-video-elenco');
  await go('/storie/elia');
  if (!(await page.locator('a[href="#/video/elia"]').count())) fail('Storia di Elia: manca il collegamento al video-racconto');
  await go('/momenti/solo');
  if (!(await page.locator('a[href="#/video/elia"]').count())) fail('Momento «solo»: manca il video di Elia');
  await page.getByRole('button', { name: /Mostra tutti i \d+ video/ }).click();
  const soloVideos = await page.locator('a[href^="#/video/"]').count();
  if (soloVideos < 10) fail(`Momento «solo»: dopo «Mostra tutti» attesi almeno 10 video, trovati ${soloVideos}`);
  await go('/video/agar');
  if (!(await page.locator('a[href="#/bibbia/GEN/16"]').count())) fail('Video di Agar: manca il collegamento al testo biblico');
  if (await page.locator('a[href^="#/storie/"]').count()) fail('Video di Agar: collegamento a una storia che non esiste');
  await go('/');
  if (!(await page.locator('a[href="#/video"]').count())) fail('Home: manca il collegamento ai video-racconti');
  // fila dei cartoni in Home e scheda «Cartoni» nella barra in basso
  if (!(await page.locator('a[href^="#/video/"]').count())) fail('Home: manca la fila dei cartoni');
  const navVideo = page.getByRole('navigation', { name: 'Navigazione principale' }).getByRole('link', { name: 'Cartoni' });
  if (!(await navVideo.count())) fail('Barra in basso: manca la scheda «Cartoni»');
  await go('/video#tema-difficolta');
  await page.waitForTimeout(1200);
  const themeTop = await page.locator('#tema-difficolta').evaluate((el) => el.getBoundingClientRect().top);
  if (themeTop < 0 || themeTop > 200) fail(`«Nei momenti difficili»: la pagina non scorre al gruppo (top ${themeTop})`);
  if ((await navVideo.getAttribute('aria-current')) !== 'page') fail('Barra in basso: la scheda «Cartoni» non risulta attiva');

  // il lettore illustrato: da solo, oppure sotto al cartone animato quando la storia ne ha uno
  const goIllustrated = async (id) => {
    await go(`/video/${id}`);
    if (cartoons[id]) await page.getByTestId('versione-illustrata').locator('summary').click();
  };
  await goIllustrated('elia');
  const caption = () => page.getByTestId('video-caption').textContent();
  const audio = page.locator('audio');
  const audioSrc = await audio.getAttribute('src');
  if (!audioSrc?.endsWith('video-audio/elia.mp3')) fail(`Video: audio registrato mancante (${audioSrc})`);
  const mp3 = await page.request.get(new URL(audioSrc, page.url()).href);
  if (mp3.status() !== 200 || (await mp3.body()).length < 100_000) fail(`Video: il file audio non si scarica (${mp3.status()})`);
  if (!(await page.getByText('Elia sotto la ginestra').first().count())) fail('Video: manca il titolo iniziale');
  await page.getByRole('button', { name: 'Guarda il video: Elia sotto la ginestra' }).click();
  await page.getByTestId('video-caption').waitFor({ timeout: 8000 });
  if (!(await caption())?.includes('stanco di tutto')) fail(`Video: sottotitolo iniziale inatteso (${await caption()})`);
  const playing = await audio.evaluate((a) => ({ t: a.currentTime, paused: a.paused }));
  if (playing.paused || !(playing.t > 1)) fail(`Video: l'audio non sta suonando (${JSON.stringify(playing)})`);
  // le scene si muovono davvero: animazioni CSS in corso dentro il disegno
  const anims = await page.evaluate(() =>
    [...document.querySelectorAll('.video-frame svg.scene-anim')].reduce((n, svg) => n + svg.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length, 0),
  );
  if (anims < 5) fail(`Video: la scena non è animata (${anims} animazioni)`);
  const bar = await page
    .locator('.video-frame + div .bg-gold-soft')
    .first()
    .evaluate((el) => parseFloat(el.style.width));
  if (!(bar > 0)) fail('Video: la barra di avanzamento non si muove');
  if (!/^0:0\d \/ \d:\d\d$/.test((await page.getByText(/^\d:\d\d \/ \d:\d\d$/).textContent()) ?? '')) fail('Video: tempo trascorso / durata non mostrati');
  await page.screenshot({ path: `${OUT}/10-video-player.png` });
  await page.getByRole('button', { name: "Disattiva l'audio" }).click();
  if (!(await audio.evaluate((a) => a.muted))) fail("Video: «Disattiva l'audio» non funziona");
  await page.getByRole('button', { name: "Attiva l'audio" }).click();
  // capitoli: la trascrizione porta alla scena con la citazione
  await page.locator('ol button').nth(3).click();
  await page.waitForTimeout(500);
  if (!(await caption())?.includes("s'inoltrò nel deserto")) fail(`Video: citazione 1 Re 19:4 non mostrata (${await caption()})`);
  if (!(await page.getByText('1 Re 19:4 · Riveduta').count())) fail('Video: manca il riferimento della citazione');
  const at = await audio.evaluate((a) => a.currentTime);
  const eliaAudio = JSON.parse(readFileSync(new URL('../src/content/videoAudio.json', import.meta.url), 'utf8')).videos.elia;
  if (Math.abs(at - eliaAudio.starts[3]) > 1.5) fail(`Video: il salto di capitolo non sposta l'audio (${at}, atteso ${eliaAudio.starts[3]})`);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/11-video-citazione.png` });
  await page.locator('ol button').last().click();
  await page.waitForTimeout(400);
  if (!(await caption())?.includes('Signore, a volte mi sento solo')) fail('Video: la trascrizione non porta alla scena scelta');
  // verso la fine con la barra del tempo
  await page.getByRole('slider', { name: 'Posizione nel video' }).fill(String(Math.floor(eliaAudio.duration - 2)));
  await page.getByText('Fine del video-racconto').waitFor({ timeout: 8000 });
  await page.screenshot({ path: `${OUT}/12-video-fine.png` });
  await page.getByRole('button', { name: 'Rivedi' }).click();
  await page.waitForTimeout(600);
  if ((await audio.evaluate((a) => a.currentTime)) > 3) fail("Video: «Rivedi» non riparte dall'inizio");
  if (!(await page.getByRole('button', { name: 'Pausa' }).count())) fail('Video: dopo «Rivedi» il video non è in riproduzione');
  await page.getByRole('button', { name: 'Pausa' }).last().click();
  ok('Video-racconti: elenco, collegamenti, lettore animato con audio registrato, capitoli, citazioni e fine');
  // 10b-ter. Regia di camera, musica e suoni d'ambiente, scene avanti/indietro, volumi separati e tre modalità
  await goIllustrated('davide-e-golia');
  const dg = JSON.parse(readFileSync(new URL('../src/content/videoAudio.json', import.meta.url), 'utf8')).videos['davide-e-golia'];
  const box = page.locator('[data-mode]');
  if ((await box.getAttribute('data-mode')) !== 'cinema') fail('Video: la modalità iniziale non è «Video»');
  await page.getByRole('button', { name: 'Guarda il video: Davide e il gigante' }).click();
  await page.getByTestId('video-caption').waitFor({ timeout: 8000 });
  if (!(await page.waitForFunction(() => document.querySelector('[data-mode]')?.getAttribute('data-music') === 'on', null, { timeout: 8000 }).catch(() => null)))
    fail("Video: la musica e i suoni d'ambiente non partono");
  // la camera si muove davvero: l'inquadratura del disegno (viewBox) cambia mentre il video scorre
  const view = () => page.locator('.video-frame svg.scene-anim').first().getAttribute('viewBox');
  const v1 = await view();
  await page.waitForTimeout(1200);
  const v2 = await view();
  if (!v1 || v1 === v2 || v1 === '0 0 400 220') fail(`Video: la camera non si muove (${v1} → ${v2})`);
  if ((await page.evaluate(() => navigator.mediaSession?.metadata?.title)) !== 'Davide e il gigante') fail('Video: titolo mancante nei comandi multimediali del sistema');
  const now = () => audio.evaluate((a) => a.currentTime);
  const sceneOf = (t) => dg.starts.findLastIndex((st) => st <= t + 0.05);
  const k0 = sceneOf(await now());
  await page.getByRole('button', { name: 'Scena successiva' }).click();
  await page.waitForTimeout(300);
  const tNext = await now();
  if (Math.abs(tNext - dg.starts[k0 + 1]) > 1.2) fail(`Video: «Scena successiva» non porta alla scena ${k0 + 2} (${tNext}, atteso ${dg.starts[k0 + 1]})`);
  await page.getByRole('button', { name: 'Scena precedente' }).click();
  await page.waitForTimeout(300);
  const tPrev = await now();
  if (Math.abs(tPrev - dg.starts[k0]) > 1.2) fail(`Video: «Scena precedente» non torna alla scena ${k0 + 1} (${tPrev}, atteso ${dg.starts[k0]})`);
  // volumi separati di voce, musica e suoni
  await page.getByRole('button', { name: 'Volume di voce, musica e suoni' }).click();
  const mixer = page.getByTestId('video-mixer');
  await mixer.waitFor({ timeout: 4000 });
  await mixer.getByRole('slider', { name: 'Volume: voce' }).fill('40');
  if (Math.abs((await audio.evaluate((a) => a.volume)) - 0.4) > 0.01) fail('Video: il volume della voce non cambia');
  await mixer.getByRole('slider', { name: 'Volume: musica' }).fill('20');
  await mixer.getByRole('slider', { name: "Volume: suoni d'ambiente" }).fill('35');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('la-parola:user') ?? '{}').state?.settings?.video);
  if (saved?.voice !== 0.4 || saved?.music !== 0.2 || saved?.amb !== 0.35) fail(`Video: i volumi non vengono ricordati (${JSON.stringify(saved)})`);
  await page.screenshot({ path: `${OUT}/12b-video-volumi.png` });
  // Racconto illustrato: immagini con movimenti leggeri e testo narrato, la frase in corso evidenziata
  await page.getByRole('radio', { name: /Illustrato/ }).click();
  await page.getByTestId('video-narration').waitFor({ timeout: 4000 });
  if ((await box.getAttribute('data-mode')) !== 'illustrato') fail('Video: la modalità «Illustrato» non si attiva');
  // (mentre la voce legge il titolo del video nessuna frase del racconto è ancora in corso)
  if (!(await page.getByTestId('video-narration').locator('[aria-current="true"]').first().waitFor({ timeout: 6000 }).then(() => true, () => false)))
    fail('Illustrato: la frase in corso non è evidenziata');
  if (await audio.evaluate((a) => a.paused)) fail("Illustrato: cambiando modalità la voce si è fermata");
  await page.screenshot({ path: `${OUT}/12c-video-illustrato.png` });
  // Solo audio: niente disegni animati, la frase in corso e i comandi; si può bloccare lo schermo
  await page.getByRole('radio', { name: /Solo audio/ }).click();
  await page.getByText(/^Solo audio · scena \d+ di \d+$/).waitFor({ timeout: 4000 });
  if (await page.locator('.video-frame svg.scene-anim').count()) fail('Solo audio: lo schermo mostra ancora le scene animate');
  if (await page.getByRole('button', { name: 'Schermo intero' }).count()) fail('Solo audio: offre lo schermo intero');
  if ((await audio.evaluate((a) => a.paused)) || (await box.getAttribute('data-music')) !== 'on') fail('Solo audio: voce o musica ferme');
  await page.screenshot({ path: `${OUT}/12d-video-solo-audio.png` });
  await page.getByRole('button', { name: 'Pausa' }).last().click();
  if ((await box.getAttribute('data-music')) !== 'off') fail('Video: in pausa la musica continua');
  // si torna alla modalità video e ai volumi iniziali
  await page.getByRole('radio', { name: /^Video/ }).click();
  for (const [n, v] of [['Volume: voce', '100'], ['Volume: musica', '70'], ["Volume: suoni d'ambiente", '70']]) await mixer.getByRole('slider', { name: n }).fill(v);
  ok('Video-racconti: regia di camera, musica e suoni d\'ambiente, scene avanti/indietro, volumi separati, modalità Illustrato e Solo audio');
  }

  if (parte === 4) {
  // 10b-bis. Scarica e condividi: file MP4 aggiornato e link per WhatsApp (un video del primo gruppo e uno nuovo,
  // tra quelli che hanno il file), e un video senza file che offre solo il link
  // solo i file registrati con il motore attuale (regia, musica e suoni) vengono offerti dall'app
  const engine = Number(readFileSync(new URL('../src/lib/videoFiles.ts', import.meta.url), 'utf8').match(/VIDEO_ENGINE = (\d+)/)[1]);
  const fileEntries = JSON.parse(readFileSync(new URL('../src/content/videoFiles.json', import.meta.url), 'utf8')).videos;
  const withFile = [...Object.keys(cartoons), ...Object.keys(fileEntries).filter((id) => fileEntries[id].engine === engine && !cartoons[id])];
  const newIds = ids('src/content/videosNew.ts', /^      id: '([a-z-]+)'/gm);
  const picks = [...new Set([withFile.find((id) => cartoons[id]), withFile.find((id) => !cartoons[id] && !newIds.includes(id)), withFile.find((id) => !cartoons[id] && newIds.includes(id))])].filter(Boolean);
  if (!picks.length) fail('Video-racconti: nessun video ha il file MP4');
  for (const id of picks) {
    await go(`/video/${id}`);
    const card = page.locator('section', { hasText: 'Scarica e condividi' });
    await card.waitFor({ timeout: 8000 });
    const href = await card.locator('a[download]').getAttribute('href');
    if (!(cartoons[id] ? href?.includes(`cartoni/${id}.mp4`) : href?.endsWith(`video-files/${id}.mp4`))) fail(`Video ${id}: manca il file MP4 da scaricare (${href})`);
    else {
      const mp4 = await page.request.get(new URL(href, BASE).href);
      const body = await mp4.body();
      if (mp4.status() !== 200 || body.length < 500_000 || body.subarray(4, 8).toString() !== 'ftyp') fail(`Video ${id}: il file MP4 non si scarica (${mp4.status()}, ${body.length} byte)`);
    }
    const link = await card.getByRole('link', { name: 'Invia il link su WhatsApp' }).getAttribute('href');
    if (!link?.startsWith('https://wa.me/?text=') || !decodeURIComponent(link).includes(`/video/${id}`)) fail(`Video ${id}: link WhatsApp inatteso (${link})`);
  }
  // 10b-quater. Cartoni animati: il file si vede davvero, con locandina, sottotitoli, scheda e categorie
  const cartoonIds = Object.keys(cartoons);
  for (const id of [...new Set([cartoonIds[0], cartoonIds.at(-1)])].filter(Boolean)) {
    await go(`/video/${id}`);
    const box = page.locator('[data-cartoon]');
    await box.waitFor({ timeout: 8000 });
    const el = box.locator('video');
    for (const [what, url] of Object.entries(await el.evaluate((v) => ({ locandina: v.poster, sottotitoli: v.querySelector('track').src })))) {
      const r = await page.request.get(url);
      if (r.status() !== 200 || (await r.body()).length < 500) fail(`Cartone ${id}: ${what} non disponibile (${r.status()})`);
    }
    await page.getByRole('button', { name: 'Guarda episodio', exact: true }).click();
    if (!(await page.waitForFunction(() => document.querySelector('[data-cartoon] video').currentTime > 1.5, null, { timeout: 15000 }).catch(() => null))) fail(`Cartone ${id}: il video non parte`);
    const v = await el.evaluate((x) => ({ w: x.videoWidth, d: x.duration, paused: x.paused, muted: x.muted, cues: x.textTracks[0]?.cues?.length ?? 0, mode: x.textTracks[0]?.mode }));
    if (v.w !== 1280 || Math.abs(v.d - cartoons[id].duration) > 1 || v.paused || v.muted) fail(`Cartone ${id}: riproduzione inattesa (${JSON.stringify(v)})`);
    if (v.cues < 10 || v.mode !== 'showing') fail(`Cartone ${id}: sottotitoli mancanti (${JSON.stringify(v)})`);
    await page.screenshot({ path: `${OUT}/12e-cartone-${id}.png` });
    await el.evaluate((x) => { x.currentTime = x.duration - 0.6; });
    await page.getByText("Fine dell'episodio").waitFor({ timeout: 8000 });
    for (const t of ['Personaggi', 'La spiegazione', 'Episodi collegati']) if (!(await page.getByRole('heading', { name: t }).count())) fail(`Cartone ${id}: manca la sezione «${t}»`);
  }
  if (cartoonIds.length) {
    await go('/video');
    const shown = await page.locator('main a[href^="#/video/"]').evaluateAll((l) => l.map((a) => a.getAttribute('href').slice(8)));
    if (shown[0] !== cartoonIds.at(-1)) fail(`Cartoni: in cima non c'è l'ultimo episodio (${shown[0]})`);
    for (const id of cartoonIds) if (!shown.includes(id)) fail(`Cartoni: manca l'episodio pubblicato ${id}`);
    await go('/video?categoria=antico-testamento');
    if ((await page.locator('main a[href^="#/video/"]').count()) < 15) fail("Cartoni: la categoria «L'Antico Testamento» non mostra le sue storie");
    ok(`Cartoni animati: ${cartoonIds.length} pubblicati, riproduzione, locandina, sottotitoli, scheda e sezione dedicata`);
  }
  const noFile = videoIds.find((id) => !withFile.includes(id));
  if (noFile) {
    await go(`/video/${noFile}`);
    const card = page.locator('section', { hasText: 'Scarica e condividi' });
    await card.waitFor({ timeout: 8000 });
    if (await card.locator('a[download]').count()) fail(`Video ${noFile}: offre un file MP4 che non esiste`);
    if (!(await card.getByText(/riceverà il link/).count())) fail(`Video ${noFile}: manca la spiegazione dell'invio del link`);
    const link = await card.getByRole('link', { name: 'Invia il link su WhatsApp' }).getAttribute('href');
    if (!decodeURIComponent(link ?? '').includes(`/video/${noFile}`)) fail(`Video ${noFile}: link WhatsApp inatteso (${link})`);
  }
  ok(`Video-racconti: MP4 da scaricare e condividere (${picks.join(', ')}), link per WhatsApp${noFile ? ` (senza file: ${noFile})` : ''}`);
  // 10d. Santa Messa: dalla Home alla celebrazione guidata, fino alla fine
  await go('/');
  await page.getByRole('link', { name: /^Segui la/ }).click();
  const guide = page.locator('[role="dialog"]').first();
  await guide.waitFor({ timeout: 8000 });
  const steps = Number(/di (\d+)/.exec(await guide.innerText())?.[1]);
  const seenSteps = new Set();
  for (let i = 0; i < steps; i++) {
    seenSteps.add(await guide.locator('h2').first().innerText());
    if (i < steps - 1) await page.getByRole('button', { name: 'Avanti', exact: true }).click();
  }
  if (!(steps >= 12) || seenSteps.size !== steps) fail(`Messa: passi attesi ${steps}, visti ${seenSteps.size}`);
  await page.getByRole('button', { name: 'Concludi' }).click();
  if (!(await page.getByText(/L'hai pregata il/).waitFor({ timeout: 4000 }).then(() => true, () => false))) fail('Messa: la celebrazione completata non viene ricordata');
  // il tasto indietro chiude la guida senza uscire dalla pagina
  await go('/messa/2027-01-17');
  await page.getByText('Passo', { exact: false }).count();
  await page.getByRole('button', { name: 'Inizia la Messa' }).click();
  await page.getByRole('button', { name: 'Avanti', exact: true }).click();
  await page.goBack();
  await page.waitForTimeout(300);
  if ((await page.locator('[role="dialog"]').count()) || !page.url().endsWith('#/messa/2027-01-17')) fail(`Messa: «indietro» non torna alla pagina (${page.url()})`);
  // intenzione personale: resta sul dispositivo
  await go('/messa/2027-01-17?passo=fedeli');
  await guide.getByPlaceholder(/Per chi o per che cosa/).fill('Per la mia squadra');
  await page.reload();
  await guide.waitFor({ timeout: 8000 });
  if ((await guide.getByPlaceholder(/Per chi o per che cosa/).inputValue()) !== 'Per la mia squadra') fail("Messa: l'intenzione personale non viene salvata");
  await shot('13-messa-guidata');
  await go('/messa/2027-01-17');
  await shot('14-messa');
  ok(`Santa Messa: ${steps} passi guidati, celebrazione ricordata, tasto indietro, intenzione personale`);

  // 10e. Ascolto continuo della Messa, con una voce di prova che "legge" subito (nel browser dei test non ci sono voci)
  const voiced = await browser.newContext({ ...devices['iPhone 13'], locale: 'it-IT', serviceWorkers: 'block' });
  await voiced.addInitScript(() => {
    // le parti fisse della Messa hanno la voce registrata: nel test scorre otto volte più in fretta
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.defaultPlaybackRate = this.playbackRate = 8;
      return play.call(this);
    };
    let timer = 0;
    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices: () => [{ lang: 'it-IT', localService: true, name: 'prova', voiceURI: 'prova' }],
      speak(u) {
        synth.speaking = true;
        timer = setTimeout(() => {
          synth.speaking = false;
          u.onend?.({});
        }, 250);
      },
      cancel() {
        clearTimeout(timer);
        synth.speaking = false;
      },
      pause() {},
      resume() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    window.SpeechSynthesisUtterance = class {
      constructor(t) {
        this.text = t;
      }
    };
  });
  const vp = await newPage(voiced);
  await open(vp, '/messa/2070-01-19?passo=pace');
  await vp.getByRole('button', { name: 'Ascolta da qui' }).click();
  if (!(await vp.waitForFunction(() => document.querySelector('[role="dialog"] .tts-active'), null, { timeout: 4000 }).then(() => true, () => false))) fail('Messa: il paragrafo in lettura non è evidenziato');
  if (!(await vp.waitForFunction(() => /passo=agnello/.test(location.hash), null, { timeout: 9000 }).then(() => true, () => false))) fail(`Messa: l'ascolto continuo non passa al passo successivo (${vp.url()})`);
  await voiced.close();
  ok('Santa Messa: ascolto continuo da un passo al successivo');

  // 10f. «Ascolta»: raccolte come un audiolibro, avanzamento da solo, casuale, scarico e ascolto senza rete
  const lettore = await browser.newContext({ ...devices['iPhone 13'], locale: 'it-IT', serviceWorkers: 'block' });
  const ap = await newPage(lettore);
  await open(ap, '/ascolta');
  await ap.getByRole('button', { name: 'Ascolta Tutte le preghiere' }).waitFor({ timeout: 20000 });
  const raccolte = await ap.locator('main li.card').count();
  if (raccolte < 25) fail(`Ascolta: solo ${raccolte} raccolte`);
  const titolo = () => ap.locator('section[aria-label="Ora in ascolto"] h2').textContent();
  const suona = () => ap.waitForFunction(() => { const a = document.querySelector('audio[data-ascolto]'); return a && !a.paused && a.currentTime > 0.4; }, null, { timeout: 15000 }).then(() => true, () => false);
  const finisci = async (chi) => {
    const prima = await titolo();
    await ap.evaluate(() => { const a = document.querySelector('audio[data-ascolto]'); a.currentTime = a.duration - 0.6; });
    const cambia = await ap.waitForFunction((p) => document.querySelector('section[aria-label="Ora in ascolto"] h2').textContent !== p, prima, { timeout: 15000 }).then(() => true, () => false);
    if (!cambia || !(await suona())) fail(`Ascolta: ${chi}, non passa da solo al brano successivo`);
  };
  await ap.getByRole('button', { name: 'Ascolta Prima di dormire' }).click();
  if (!(await suona())) fail('Ascolta: la raccolta non parte');
  // la barra in basso si apre nel lettore a tutto schermo, come in un'app di musica
  const lettoreAperto = ap.getByRole('dialog', { name: 'Ora in ascolto' });
  const apri = () => ap.getByRole('button', { name: /^Apri il lettore/ }).click();
  await apri();
  if (!(await lettoreAperto.waitFor({ timeout: 5000 }).then(() => true, () => false))) fail('Ascolta: il lettore non si apre');
  await finisci('in ordine');
  await lettoreAperto.getByRole('button', { name: 'Casuale' }).click();
  if ((await lettoreAperto.getByRole('button', { name: 'Casuale' }).getAttribute('aria-pressed')) !== 'true') fail('Ascolta: «Casuale» non si attiva');
  await finisci('casuale');
  await lettoreAperto.getByRole('button', { name: 'Timer per addormentarsi' }).click();
  await lettoreAperto.getByRole('button', { name: '10 min' }).click();
  if (!(await lettoreAperto.getByRole('button', { name: 'Timer per addormentarsi' }).textContent()).includes('10 min')) fail('Ascolta: il timer non parte');
  await ap.screenshot({ path: `${OUT}/16-lettore.png` });
  await ap.goBack();
  if (!(await lettoreAperto.waitFor({ state: 'detached', timeout: 5000 }).then(() => true, () => false))) fail('Ascolta: «indietro» non chiude il lettore');
  if (!(await suona())) fail('Ascolta: chiudendo il lettore la voce si ferma');
  await ap.getByRole('button', { name: /^Scarica Prima di dormire/ }).click();
  if (!(await ap.getByRole('button', { name: 'Scaricata: togli Prima di dormire' }).waitFor({ timeout: 40000 }).then(() => true, () => false))) fail('Ascolta: lo scarico non finisce');
  await ap.screenshot({ path: `${OUT}/15-ascolta.png` });
  const noti = errors.length;
  await lettore.setOffline(true);
  await ap.getByRole('button', { name: 'Ascolta Prima di dormire' }).click();
  if (!(await suona())) fail('Ascolta: senza rete la raccolta scaricata non parte');
  await apri();
  await finisci('senza rete');
  await lettoreAperto.getByRole('button', { name: 'Chiudi il lettore' }).click();
  await lettore.setOffline(false);
  // senza rete le richieste fallite sono previste
  errors.splice(noti, errors.length, ...errors.slice(noti).filter((e) => !e.includes('ERR_INTERNET_DISCONNECTED')));
  await ap.getByRole('button', { name: 'Interrompi ascolto' }).click();
  await open(ap, '/');
  await open(ap, '/ascolta');
  if (!(await ap.getByText('Riprendi da dove eri').waitFor({ timeout: 10000 }).then(() => true, () => false))) fail('Ascolta: manca «Riprendi da dove eri»');
  await lettore.close();
  ok(`Ascolta: ${raccolte} raccolte, avanzamento automatico in ordine e casuale, scarico e ascolto senza rete, ripresa`);

  }

  if (errors.length) {
    for (const e of errors) fail(e);
  } else ok('Nessun errore JavaScript');

  await browser.close();
}

/** i quattro gruppi insieme: ognuno è un altro processo di questo stesso file, sullo stesso server */
async function tutte() {
  await waitForServer();
  const run = (n) =>
    new Promise((done) => {
      const p = spawn(process.execPath, [fileURLToPath(import.meta.url), '--figlio', '--parte', String(n)], { stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '';
      for (const f of [p.stdout, p.stderr]) f.on('data', (d) => (out += d));
      p.on('close', (code) => {
        process.stdout.write(out);
        failures += code ? Math.max(1, (out.match(/^✗/gm) ?? []).length) : 0;
        done();
      });
    });
  await Promise.all((parte ? [parte] : Array.from({ length: PARTI }, (_, k) => k + 1)).map(run));
}

(figlio ? main() : tutte())
  .catch((e) => fail(e.stack ?? String(e)))
  .finally(() => {
    stopServer();
    if (!figlio) console.log(failures ? `\n${failures} problemi` : '\nTutti i controlli superati');
    process.exit(failures ? 1 : 0);
  });
