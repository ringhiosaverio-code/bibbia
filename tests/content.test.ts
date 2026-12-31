import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  MOMENTS,
  PATHS,
  PRAYERS,
  PRAYER_GROUPS,
  PSALMS as SALMI_ELENCO,
  PSALM_TOPICS,
  THEMES,
  THOUGHTS,
  VERSES,
  PSALM_BY_NUMBER,
  PRAYER_BY_ID,
  STORY_BY_ID,
  VIDEO_THEMES,
  VIDEO_ALSO,
  VIDEOS as VIDEOS_LIGHT,
  MOMENT_BY_ID,
} from '@/content';
import { PSALMS } from '@/content/psalms';
import { PSALM_91_STUDY } from '@/content/salmo91';
import { ALTRI_SALMI } from '@/content/salmi/tutti';
import { STORIES } from '@/content/stories';
import { VIDEOS, VIDEO_BY_ID } from '@/content/videos';
import { loadVideos } from '@/content/loadVideos';
import { loadAllStories } from '@/content/loadStory';
import { IMAGE_THEMES } from '@/lib/share';
import { sceneCues, sceneNarration, sceneText, tidyQuote, videoMinutes } from '@/lib/video';
import { audioEntry, narrationHash, videoAudio } from '@/lib/videoAudio';
import { VIDEO_ENGINE, videoFile } from '@/lib/videoFiles';
import videoFiles from '@/content/videoFiles.json';
import cartoons from '@/content/cartoons.json';
import { CARTOON_CATEGORIES, CARTOON_INFO, CARTOON_ONLY_NAMES } from '@/content/cartoonInfo';
import { CARTOON_STATUS_LABEL, cartoonOf, cartoonStatus, cartoonsIn, relatedVideos } from '@/lib/cartoons';
import { CHARACTER_BY_ID } from '@/content/characters';
import { isValidPassage, isValidRef } from '@/lib/bible/reference';
import { getQuoted } from '@/lib/bible/quoted';
import { DEFAULT_PROFILE, FEELINGS, TRAITS } from '@/content/prayerTags';
import { MOMENTS_OF_DAY, composePrayer, matchPrayers, momentNow } from '@/lib/prayerMatch';
import { chapterSegments, prayerSegments, spokenText, storySegments, verseSegments, type ListenSegment } from '@/lib/listen';
import { recordedReading } from '@/lib/readAudio';

// i versetti citati nelle storie arrivano con le storie, come nell'app
const LOADED = await loadAllStories();
await loadVideos();
import { greekPsalmNumber, psalmNumberingNote } from '@/lib/psalms';
import { upcomingCelebrations } from '@/lib/liturgy';
import { buildMass } from '@/lib/mass';
import { massRefs, stepSegments } from '@/lib/massListen';
import { parseRef } from '@/lib/bible/reference';
import type { Ref } from '@/types/content';

function expectRef(ref: Ref, where: string) {
  expect(isValidRef(ref), `${where}: riferimento non valido "${ref}"`).toBe(true);
  expect(getQuoted(ref), `${where}: testo non estratto per "${ref}"`).toBeDefined();
}

const bibleCache = new Map<string, { v: string[] }[]>();

/** Versetti presi dai file della Bibbia pubblicati, come fa la pagina della Messa. */
function bibleLines(ref: Ref): [number, string][] {
  const r = parseRef(ref)!;
  if (!bibleCache.has(r.book)) bibleCache.set(r.book, JSON.parse(readFileSync(resolve(__dirname, `../public/bible/${r.book}.json`), 'utf8')).chapters);
  const v = bibleCache.get(r.book)![r.chapter - 1].v;
  const from = r.from ?? 1;
  return Array.from({ length: (r.to ?? r.from ?? v.length) - from + 1 }, (_, i) => [from + i, v[from + i - 1]] as [number, string]).filter((l) => l[1]);
}

function unique(ids: (string | number)[], label: string) {
  const seen = new Set<string | number>();
  for (const id of ids) {
    expect(seen.has(id), `${label} duplicato: ${id}`).toBe(false);
    seen.add(id);
  }
}

describe('Versetti spiegati', () => {
  it('hanno riferimenti validi e testi completi', () => {
    unique(VERSES.map((v) => v.ref), 'versetto');
    for (const v of VERSES) {
      expectRef(v.ref, 'VERSES');
      expect(v.explanation.length).toBeGreaterThan(40);
      expect(v.meaning.length).toBeGreaterThan(20);
      expect(v.application.length).toBeGreaterThan(20);
    }
  });
});

describe('Momenti', () => {
  it('sono 21 con 5-10 versetti spiegati e collegamenti validi', () => {
    expect(MOMENTS).toHaveLength(21);
    unique(MOMENTS.map((m) => m.id), 'momento');
    const explained = new Set(VERSES.map((v) => v.ref));
    for (const m of MOMENTS) {
      expect(m.verses.length, m.id).toBeGreaterThanOrEqual(5);
      expect(m.verses.length, m.id).toBeLessThanOrEqual(10);
      for (const r of m.verses) {
        expectRef(r, m.id);
        expect(explained.has(r), `${m.id}: manca la spiegazione di ${r}`).toBe(true);
      }
      expect(m.stories.length, m.id).toBeGreaterThan(0);
      for (const s of m.stories) expect(STORY_BY_ID.has(s), `${m.id}: storia ${s}`).toBe(true);
      for (const p of m.psalms) expect(PSALM_BY_NUMBER.has(p), `${m.id}: salmo ${p}`).toBe(true);
      for (const p of m.prayers) expect(PRAYER_BY_ID.has(p), `${m.id}: preghiera ${p}`).toBe(true);
      expect(m.prayer.length).toBeGreaterThan(0);
      expect(m.reflection.length).toBeGreaterThan(0);
      expect(m.encouragement.length).toBeGreaterThan(20);
      expect(m.keywords.length).toBeGreaterThan(3);
    }
  });

  it('include l\'esempio richiesto: paura di non essere all\'altezza → Isaia 41:10 e Giosuè', () => {
    for (const id of ['non-abbastanza', 'paura-di-fallire']) {
      const m = MOMENTS.find((x) => x.id === id);
      expect(m, id).toBeDefined();
      expect(m!.verses, id).toContain('ISA 41:10');
      expect(m!.stories, id).toContain('giosue');
    }
  });
});

describe('Storie', () => {
  it('coprono AT e NT con tutte le sezioni', () => {
    unique(STORIES.map((s) => s.id), 'storia');
    expect(LOADED, 'storie da rigenerare: npm run verses:build').toEqual(JSON.parse(JSON.stringify(STORIES)));
    const required = [
      'adamo-ed-eva', 'noe', 'abramo', 'giuseppe', 'mose', 'davide-e-golia', 'salomone', 'elia', 'eliseo', 'daniele', 'giobbe', 'giona', 'ester', 'rut',
      'nascita-di-gesu', 'battesimo', 'tentazioni', 'chiamata-discepoli', 'nicodemo', 'zaccheo', 'bartimeo', 'samaritana', 'figliol-prodigo',
      'buon-samaritano', 'tempesta-sedata', 'moltiplicazione', 'lazzaro', 'pietro-rinnegamento', 'crocifissione', 'risurrezione', 'pentecoste',
    ];
    for (const id of required) expect(STORY_BY_ID.has(id), `manca la storia ${id}`).toBe(true);
    for (const s of STORIES) {
      expect(isValidPassage(s.passage), `${s.id}: passaggio ${s.passage}`).toBe(true);
      expectRef(s.keyVerse, s.id);
      expect(s.context.length, s.id).toBeGreaterThan(0);
      const quotes = s.narrative.filter((b) => typeof b !== 'string');
      const prose = s.narrative.filter((b) => typeof b === 'string');
      expect(quotes.length, `${s.id}: citazioni`).toBeGreaterThanOrEqual(2);
      expect(prose.join(' ').length, `${s.id}: racconto troppo breve`).toBeGreaterThan(1200);
      for (const b of s.narrative) if (typeof b !== 'string') expectRef(b.v, s.id);
      expect(s.keyPassages.length, s.id).toBeGreaterThanOrEqual(2);
      for (const k of s.keyPassages) expectRef(k.ref, s.id);
      expect(s.meaning.length && s.lessons.length && s.application.length && s.prayer.length, s.id).toBeTruthy();
    }
  });
});

describe('Salmi', () => {
  it('ogni salmo ha argomenti validi, versetto chiave, spiegazione, approfondimento e preghiera', () => {
    unique(PSALMS.map((p) => p.number), 'salmo');
    expect(PSALM_TOPICS.map((t) => t.id)).toEqual(['protezione', 'fiducia', 'coraggio', 'ansia', 'paura', 'solitudine', 'sofferenza', 'pentimento', 'gratitudine', 'lode', 'speranza', 'pace', 'perdono', 'giustizia']);
    const valid = new Set<string>(PSALM_TOPICS.map((t) => t.id));
    for (const p of PSALMS) {
      expect(p.number >= 1 && p.number <= 150, `salmo ${p.number}`).toBe(true);
      expect(p.topics.length > 0 && p.topics.every((t) => valid.has(t)), `Salmo ${p.number}: argomenti`).toBe(true);
      expect(new Set(p.topics).size, `Salmo ${p.number}: argomenti ripetuti`).toBe(p.topics.length);
      expectRef(p.keyVerse, `Salmo ${p.number}`);
      expect(p.keyVerse.startsWith(`PSA ${p.number}:`), `Salmo ${p.number}: versetto chiave`).toBe(true);
      expect(p.summary.length, `Salmo ${p.number}: spiegazione semplice`).toBeGreaterThan(40);
      expect(p.explanation.length, `Salmo ${p.number}: approfondimento`).toBeGreaterThanOrEqual(2);
      expect(p.when.length, `Salmo ${p.number}: quando`).toBeGreaterThan(0);
      expect(p.prayer.join(' ').length, `Salmo ${p.number}: preghiera`).toBeGreaterThan(120);
    }
    for (const t of PSALM_TOPICS) expect(PSALMS.some((p) => p.topics.includes(t.id)), `nessun salmo per ${t.id}`).toBe(true);
    for (const s of PSALM_91_STUDY.sections) for (const r of s.refs) expectRef(r, 'Studio Salmo 91');
  });

  it('la numerazione greco-latina è indicata correttamente', () => {
    const cases: [number, string | null][] = [[1, null], [8, null], [9, '9'], [10, '9'], [11, '10'], [23, '22'], [51, '50'], [91, '90'], [113, '112'], [114, '113'], [115, '113'], [116, '114-115'], [117, '116'], [119, '118'], [146, '145'], [147, '146-147'], [148, null], [150, null]];
    for (const [n, g] of cases) expect(greekPsalmNumber(n), `Salmo ${n}`).toBe(g);
    expect(psalmNumberingNote(23)).toContain('Salmo 22');
    expect(psalmNumberingNote(150)).toContain('coincide');
  });
});

describe('Preghiere', () => {
  it('hanno categorie valide, testo completo e versetti validi', () => {
    expect(PRAYERS.length).toBeGreaterThanOrEqual(150);
    const groups = new Set(PRAYER_GROUPS.map((g) => g.id));
    expect(groups.size).toBe(19);
    for (const g of groups) expect(PRAYERS.some((p) => p.group === g), `categoria vuota: ${g}`).toBe(true);
    for (const p of PRAYERS) expect(groups.has(p.group), `${p.id}: categoria ${p.group}`).toBe(true);
    unique(PRAYERS.map((p) => p.id), 'preghiera');
    unique(PRAYERS.map((p) => p.title), 'titolo di preghiera');
    for (const p of PRAYERS) {
      expect(p.text.length, p.id).toBeGreaterThanOrEqual(3);
      expect(p.text.at(-1), p.id).toMatch(/Amen\.$/);
      expect(p.verses.length, p.id).toBeGreaterThan(0);
      for (const r of p.verses) expectRef(r, p.id);
    }
  });

  it('mattina, sera, ansia e partita hanno abbastanza preghiere, senza paragrafi copiati', () => {
    const count = (...g: string[]) => PRAYERS.filter((p) => g.includes(p.group)).length;
    expect(count('mattino')).toBeGreaterThanOrEqual(28);
    expect(count('sera', 'notte')).toBeGreaterThanOrEqual(28);
    expect(count('ansia')).toBeGreaterThanOrEqual(30);
    expect(count('partita')).toBeGreaterThanOrEqual(32);
    const seen = new Map<string, string>();
    for (const p of PRAYERS)
      for (const t of p.text) {
        expect(seen.get(t), `paragrafo ripetuto in ${p.id}`).toBeUndefined();
        seen.set(t, p.id);
      }
  });

  it('ogni preghiera ha gli stati d\'animo per la scelta su misura e nessuna promette la vittoria', () => {
    const feelings = new Set(FEELINGS.map((f) => f.id));
    const traits = new Set(TRAITS.map((t) => t.id));
    for (const p of PRAYERS) {
      expect(p.feelings?.length, p.id).toBeGreaterThan(0);
      expect(p.traits?.length, p.id).toBeGreaterThan(0);
      for (const f of p.feelings ?? []) expect(feelings.has(f), `${p.id}: ${f}`).toBe(true);
      for (const t of p.traits ?? []) expect(traits.has(t), `${p.id}: ${t}`).toBe(true);
      expect(p.text.join(' '), p.id).not.toMatch(/\b(fammi|facci) vincere\b|\bvinceremo di sicuro\b/i);
    }
    // ogni stato d'animo trova almeno qualche preghiera
    for (const f of feelings) expect(PRAYERS.filter((p) => p.feelings?.includes(f)).length, f).toBeGreaterThanOrEqual(5);
  });

  it('la preghiera su misura si compone per ogni momento e ogni scelta, con versetti veri', () => {
    for (const m of MOMENTS_OF_DAY)
      for (const f of FEELINGS)
        for (const t of TRAITS) {
          const c = composePrayer({ feelings: [f.id], traits: [t.id] }, m.id, 'Nome', 1, new Date(2027, 0, 10));
          expect(c.paragraphs.length, `${m.id}/${f.id}/${t.id}`).toBe(4);
          expect(c.paragraphs[0]).toContain('Nome');
          expect(c.paragraphs.at(-1)).toMatch(/Amen\.$/);
          for (const r of c.verses) expectRef(r, `su misura ${f.id}`);
        }
    // senza scelte resta comunque una preghiera completa
    expect(composePrayer({ feelings: [], traits: [] }, 'sempre').paragraphs.length).toBe(2);
    // «Componine un'altra» cambia davvero il testo
    const turns = [0, 1, 2, 3].map((n) => composePrayer(DEFAULT_PROFILE, 'partita', '', n, new Date(2027, 0, 10)).paragraphs.join('|'));
    expect(new Set(turns).size).toBe(4);
  });

  it('la scelta segue gli stati d\'animo e fa scendere le preghiere appena aperte', () => {
    const day = new Date(2027, 0, 10, 9);
    for (const f of FEELINGS) {
      const first = matchPrayers({ feelings: [f.id], traits: [] }, 'sempre', {}, day)[0];
      expect(first.prayer.feelings, f.id).toContain(f.id);
    }
    for (const m of MOMENTS_OF_DAY) {
      const before = matchPrayers(DEFAULT_PROFILE, m.id, {}, day);
      expect(before.length, m.id).toBeGreaterThanOrEqual(20);
      const top = before[0].prayer.id;
      const after = matchPrayers(DEFAULT_PROFILE, m.id, { [`prayer:${top}`]: day.getTime() - 1000 }, day);
      expect(after[0].prayer.id, m.id).not.toBe(top);
    }
    // le preghiere della domenica solo di domenica; quelle legate a un fatto mai per prime
    for (let i = 0; i < 7; i++) {
      const d = new Date(2027, 0, 10 + i, 9);
      for (const m of MOMENTS_OF_DAY) {
        const { prayer } = matchPrayers(DEFAULT_PROFILE, m.id, {}, d)[0];
        expect(prayer.weekday ?? d.getDay(), `${m.id} ${prayer.id}`).toBe(d.getDay());
        expect(prayer.occasion ?? false, `${m.id} ${prayer.id}`).toBe(false);
      }
    }
    expect(momentNow(new Date(2027, 0, 10, 8))).toBe('mattino');
    expect(momentNow(new Date(2027, 0, 10, 15))).toBe('sempre');
    expect(momentNow(new Date(2027, 0, 10, 22))).toBe('sera');
    expect(momentNow(new Date(2027, 0, 10, 2))).toBe('sera');
  });
});

describe('Temi, percorsi, pensieri', () => {
  it('temi: 13 con storie e versetti validi', () => {
    expect(THEMES).toHaveLength(13);
    unique(THEMES.map((t) => t.id), 'tema');
    for (const t of THEMES) {
      for (const r of t.verses) expectRef(r, t.id);
      for (const s of t.stories) expect(STORY_BY_ID.has(s), `${t.id}: storia ${s}`).toBe(true);
      expect(t.realism.length).toBeGreaterThan(40);
    }
  });

  it('percorsi: 7 con il numero di giorni dichiarato', () => {
    const expected: Record<string, number> = { 'fede-7': 7, 'coraggio-7': 7, 'paura-7': 7, 'gratitudine-7': 7, 'pace-7': 7, 'vicino-a-dio-21': 21, 'vita-di-gesu-30': 30 };
    expect(PATHS.map((p) => p.id).sort()).toEqual(Object.keys(expected).sort());
    for (const p of PATHS) {
      expect(p.days, p.id).toHaveLength(expected[p.id]);
      for (const d of p.days) {
        expectRef(d.ref, `${p.id}/${d.title}`);
        expect(d.exercise.length).toBeGreaterThan(10);
      }
    }
  });

  it('pensieri: almeno 60, con riferimenti validi', () => {
    expect(THOUGHTS.length).toBeGreaterThanOrEqual(60);
    for (const t of THOUGHTS) if (t.ref) expectRef(t.ref, t.text.slice(0, 30));
  });
});

describe('Video-racconti', () => {
  it('81 storie in quattro temi, collegate a storie e momenti esistenti', () => {
    expect(VIDEOS).toHaveLength(81);
    expect(VIDEO_THEMES.map((t) => t.id)).toEqual(['solitudine', 'motivazione', 'difficolta', 'insicurezza']);
    // l'ordine dei video segue quello dei temi (il pulsante «Prossimo» va al video successivo)
    expect([...new Set(VIDEOS.map((v) => v.theme))]).toEqual(VIDEO_THEMES.map((t) => t.id));
    expect(VIDEOS.filter((v) => v.theme === 'solitudine').map((v) => v.id)).toEqual(['elia', 'rut', 'giuseppe', 'samaritana', 'zaccheo', 'bartimeo', 'figliol-prodigo', 'giobbe', 'agar', 'anna', 'giacobbe-betel', 'getsemani', 'lebbroso', 'vedova-nain', 'maria-maddalena', 'mefibosheth', 'natale', 'cananea', 'pecora-smarrita', 'io-sono-con-voi', 'buon-samaritano', 'ultima-cena', 'davide-e-gionata']);
    expect(VIDEOS.filter((v) => v.theme === 'motivazione').map((v) => v.id)).toEqual(['pesca-miracolosa', 'emmaus', 'neemia', 'ossa-secche', 'betesda', 'tsiklag', 'giona', 'noe', 'risurrezione', 'manna', 'braccia-alzate', 'gerico', 'magi', 'tentazioni', 'seminatore', 'pentecoste']);
    expect(VIDEOS.filter((v) => v.theme === 'difficolta').map((v) => v.id)).toEqual(['daniele', 'fornace', 'naufragio', 'lazzaro', 'giosafat', 'paolo-e-sila', 'vedova-sarepta', 'iairo', 'mar-rosso', 'abramo-isacco', 'giacobbe-lotta', 'paralitico', 'pietro-carcere', 'ansia-gigli', 'venite-a-me', 'marta-maria', 'donna-perdonata', 'nozze-di-cana', 'donna-che-tocca-il-mantello', 'crocifissione', 'casa-sulla-roccia']);
    expect(VIDEOS.filter((v) => v.theme === 'insicurezza').map((v) => v.id)).toEqual(['mose', 'gedeone', 'giosue', 'davide-e-golia', 'abramo', 'ester', 'tempesta-sedata', 'pietro-rinnegamento', 'eliseo', 'pietro-acque', 'cinque-pani', 'samuele', 'centurione', 'tommaso', 'talenti', 'battesimo', 'annuncio-a-maria', 'ingresso-a-gerusalemme', 'conversione-di-paolo', 'fariseo-e-pubblicano', 'salomone']);
    unique(VIDEOS.map((v) => v.id), 'video');
    unique(VIDEOS.flatMap((v) => (v.storyId ? [v.storyId] : [])), 'storia collegata a un video');
    for (const [story, video] of Object.entries(VIDEO_ALSO)) {
      expect(STORY_BY_ID.has(story), `${story}: storia inesistente`).toBe(true);
      expect(VIDEO_BY_ID.has(video), `${story}: video inesistente ${video}`).toBe(true);
      expect(VIDEOS.some((v) => v.storyId === story), `${story}: ha già il suo video`).toBe(false);
    }
    for (const v of VIDEOS) {
      if (v.storyId) expect(STORY_BY_ID.has(v.storyId), `${v.id}: storia inesistente`).toBe(true);
      expect(isValidPassage(v.passage), `${v.id}: passo non valido ${v.passage}`).toBe(true);
      for (const m of v.moments) expect(MOMENT_BY_ID.has(m), `${v.id}: momento inesistente ${m}`).toBe(true);
      const minutes = videoMinutes(v);
      expect(minutes, `${v.id}: durata`).toBeGreaterThanOrEqual(2);
      expect(minutes, `${v.id}: durata`).toBeLessThanOrEqual(6);
    }
  });

  it('ogni video ha introduzione, racconto, Parola, messaggio e preghiera; le citazioni vengono dalla Riveduta', () => {
    for (const v of VIDEOS) {
      expect(v.scenes.length, v.id).toBeGreaterThanOrEqual(9);
      expect(v.scenes[0].kind, `${v.id}: prima scena`).toBe('intro');
      expect(v.scenes[v.scenes.length - 1].kind, `${v.id}: ultima scena`).toBe('prayer');
      for (const k of ['story', 'word', 'message'] as const) expect(v.scenes.some((s) => s.kind === k), `${v.id}: manca ${k}`).toBe(true);
      v.scenes.forEach((s, i) => {
        const where = `${v.id} scena ${i + 1}`;
        if (s.kind === 'word') {
          expect(s.ref, where).toBeDefined();
          expect(s.text, `${where}: una citazione non deve avere testo scritto a mano`).toBeUndefined();
          expectRef(s.ref!, where);
        } else {
          expect(s.ref, where).toBeUndefined();
          expect((s.text ?? '').length, where).toBeGreaterThan(40);
        }
        expect(sceneText(s).length, where).toBeGreaterThan(20);
        expect(sceneNarration(s, v, i), where).not.toMatch(/[«»]/);
      });
    }
  });

  it('ogni video ha la narrazione registrata, aggiornata al copione e con i tempi di scene e sottotitoli', () => {
    for (const v of VIDEOS) {
      const e = audioEntry(v.id);
      expect(e, `${v.id}: audio mancante (vedi scripts/video-audio/build_audio.py)`).toBeDefined();
      expect(e!.hash, `${v.id}: il copione è cambiato, rigenera l'audio (vedi scripts/video-audio/build_audio.py)`).toBe(narrationHash(v));
      expect(videoAudio(v), v.id).not.toBeNull();
      expect(e!.starts.length, v.id).toBe(v.scenes.length);
      const file = resolve(__dirname, `../public/video-audio/${v.id}.mp3`);
      expect(existsSync(file), `${v.id}: file MP3 mancante`).toBe(true);
      expect(statSync(file).size, v.id).toBeGreaterThan(100_000);
      let last = -1;
      v.scenes.forEach((s, i) => {
        expect(e!.cues[i].length, `${v.id} scena ${i + 1}: sottotitoli`).toBe(sceneCues(s, v, i).length);
        expect(e!.starts[i], `${v.id} scena ${i + 1}`).toBeGreaterThan(last);
        for (const c of e!.cues[i]) {
          expect(c, `${v.id} scena ${i + 1}: tempi in ordine`).toBeGreaterThanOrEqual(e!.starts[i]);
          last = c;
        }
      });
      expect(e!.duration, v.id).toBeGreaterThan(last);
      expect(e!.duration / 60, `${v.id}: durata`).toBeLessThan(6);
    }
  });

  it('i file MP4 da scaricare e condividere corrispondono al copione, alla voce e alla narrazione registrata', () => {
    // un video senza file resta condivisibile con il link (VideoShare); un file elencato deve essere quello giusto
    const listed = (videoFiles as unknown as { videos: Record<string, { bytes: number; duration: number; audio: string }> }).videos;
    expect(VIDEOS.filter((v) => !cartoonOf(v) && !listed[v.id]).map((v) => v.id), 'video senza cartone e senza file MP4').toEqual([]);
    for (const [id, f] of Object.entries(listed)) {
      const v = VIDEO_BY_ID.get(id);
      expect(v, `${id}: video inesistente nel manifesto dei file MP4`).toBeDefined();
      const file = resolve(__dirname, `../public/video-files/${id}.mp4`);
      expect(existsSync(file), `${id}: file MP4 mancante`).toBe(true);
      expect(statSync(file).size, `${id}: il file MP4 non corrisponde al manifesto`).toBe(f.bytes);
      const mp3 = readFileSync(resolve(__dirname, `../public/video-audio/${id}.mp3`));
      expect(f.audio, `${id}: la narrazione è stata registrata di nuovo, rifai l'MP4 (scripts/video-render/render-mp4.mjs)`).toBe(createHash('sha1').update(mp3).digest('hex').slice(0, 12));
      expect(cartoonOf(v!), `${id}: il cartone sostituisce il vecchio MP4 (studio/serie/pubblica.py lo toglie)`).toBeNull();
      const offered = videoFile(v!);
      expect(offered, `${id}: MP4 non aggiornato al copione o alla voce (vedi scripts/video-render/render-mp4.mjs)`).not.toBeNull();
      expect(Math.abs(offered!.duration - audioEntry(id)!.duration), `${id}: durata dell'MP4`).toBeLessThan(5);
    }
    // lo script che registra i file e l'app usano la stessa versione del motore (regia, musica, 24 fps)
    const script = readFileSync(resolve(__dirname, '../scripts/video-render/render-mp4.mjs'), 'utf8');
    expect(Number(script.match(/const ENGINE = (\d+);/)?.[1]), 'ENGINE in render-mp4.mjs').toBe(VIDEO_ENGINE);
  });

  it('i cartoni animati pubblicati hanno video, locandina e sottotitoli, e corrispondono al copione attuale', () => {
    const { episodes, status } = cartoons as unknown as { episodes: Record<string, { bytes: number; duration: number }>; status: Record<string, string> };
    for (const [id, e] of Object.entries(episodes)) {
      const v = VIDEO_BY_ID.get(id);
      expect(v, `${id}: cartone di un video inesistente`).toBeDefined();
      const c = cartoonOf(v!);
      expect(c, `${id}: il copione è cambiato, il cartone va rifatto (studio/serie)`).not.toBeNull();
      expect(cartoonStatus(v!)).toBe('pubblicato');
      const f = (ext: string) => resolve(__dirname, `../public/cartoni/${id}.${ext}`);
      expect(existsSync(resolve(__dirname, `../public/cartoni/mini/${id}.webp`)), `${id}: manca la locandina piccola (python3 studio/serie/miniature.py)`).toBe(true);
      expect(existsSync(f('mp4')) && statSync(f('mp4')).size, `${id}: il file non corrisponde al manifesto`).toBe(e.bytes);
      expect(e.bytes, `${id}: troppo pesante per un telefono`).toBeLessThan(13 * 1048576);
      expect(readFileSync(f('mp4')).subarray(4, 8).toString(), `${id}: non è un MP4`).toBe('ftyp');
      expect([...readFileSync(f('jpg')).subarray(0, 2)], `${id}: locandina`).toEqual([0xff, 0xd8]);
      expect(e.duration, id).toBeGreaterThan(60);
      expect(e.duration, id).toBeLessThan(360);
      // sottotitoli in ordine, dentro la durata, con tutte le frasi del racconto
      const vtt = readFileSync(f('vtt'), 'utf8');
      expect(vtt.startsWith('WEBVTT'), `${id}: sottotitoli`).toBe(true);
      const sec = (t: string) => t.split(':').reduce((a, x) => a * 60 + Number(x), 0);
      const times = [...vtt.matchAll(/^([\d:.]+) --> ([\d:.]+)/gm)].map((m) => [sec(m[1]), sec(m[2])]);
      expect(times.length, `${id}: sottotitoli`).toBeGreaterThan(10);
      times.forEach(([a, b], i) => {
        expect(b, `${id}: sottotitolo ${i + 1}`).toBeGreaterThan(a);
        if (i) expect(a, `${id}: sottotitolo ${i + 1} in ordine`).toBeGreaterThanOrEqual(times[i - 1][0]);
        expect(b, `${id}: sottotitolo ${i + 1} oltre la fine`).toBeLessThanOrEqual(e.duration + 0.5);
      });
    }
    for (const [id, st] of Object.entries(status)) {
      expect(VIDEO_BY_ID.has(id), `stato di un video inesistente: ${id}`).toBe(true);
      expect(Object.keys(CARTOON_STATUS_LABEL), `${id}: stato`).toContain(st);
      expect(episodes[id] && st !== 'pubblicato', `${id}: pubblicato ma con un altro stato`).toBeFalsy();
    }
  });

  it('ogni ambiente usato nei contenuti ha il suo paesaggio, e la Home ha i cieli di tutte le ore', () => {
    const used = new Set<string>([...STORIES.map((x) => x.scene), ...VIDEOS.flatMap((v) => v.scenes.map((x) => x.scene)), ...MOMENTS.map((m) => m.scene), ...THEMES.map((t) => t.scene), ...PATHS.map((x) => x.scene)]);
    const skies = Object.values(IMAGE_THEMES).flatMap((t) => (t.photo ? [`cielo-${t.photo}`] : []));
    expect(skies.sort()).toEqual(['cielo-alba', 'cielo-giorno', 'cielo-natale', 'cielo-notte', 'cielo-tramonto']);
    for (const name of [...used, ...skies]) {
      const f = resolve(__dirname, `../public/scene/${name}.webp`);
      expect(existsSync(f), `manca il paesaggio ${name}`).toBe(true);
      expect(readFileSync(f).subarray(8, 12).toString(), `${name}: non è un'immagine WebP`).toBe('WEBP');
      expect(statSync(f).size, `${name}: troppo pesante`).toBeLessThan(160_000);
    }
  });

  it('ogni cartone ha la sua scheda: descrizione, insegnamento, personaggi con un nome, categorie', () => {
    expect(Object.keys(CARTOON_INFO).sort()).toEqual(VIDEOS.map((v) => v.id).sort());
    const about = new Set<string>();
    for (const v of VIDEOS) {
      const i = CARTOON_INFO[v.id];
      expect(i.about.length, v.id).toBeGreaterThan(80);
      expect(i.about.length, `${v.id}: descrizione troppo lunga`).toBeLessThan(260);
      expect(i.teaching.length, v.id).toBeGreaterThan(40);
      about.add(i.about);
      expect(i.characters.length, v.id).toBeGreaterThan(0);
      for (const c of i.characters) expect(CHARACTER_BY_ID.has(c) !== c in CARTOON_ONLY_NAMES, `${v.id}: personaggio «${c}»`).toBe(true);
      expect(i.categories.length, v.id).toBeGreaterThan(0);
      const rel = relatedVideos(v);
      expect(rel.length, v.id).toBe(4);
      expect(rel.some((r) => r.id === v.id), v.id).toBe(false);
    }
    expect(about.size).toBe(VIDEOS.length);
    // nessuna categoria vuota
    for (const c of CARTOON_CATEGORIES) expect(cartoonsIn(c.id, VIDEOS).length, c.title).toBeGreaterThan(0);
  });

  it('ci sono tutti i 150 Salmi, con l’elenco leggero uguale alle schede e citazioni prese dal salmo', () => {
    const psa = JSON.parse(readFileSync(resolve(__dirname, '../public/bible/PSA.json'), 'utf8')) as { chapters: { v: string[] }[] };
    const piano = (t: string) => t.replace(/\s+/g, ' ').replace(/’/g, "'").toLowerCase();
    expect(PSALMS.map((p) => p.number)).toEqual(Array.from({ length: 150 }, (_, i) => i + 1));
    const riga = (p: { number: number; title: string; keyVerse: string; topics: string[] }) => `${p.number}|${p.title}|${p.keyVerse}|${p.topics}`;
    expect(SALMI_ELENCO.map(riga)).toEqual(PSALMS.map(riga));
    const nomi = new Set(['perché', 'canti dei pellegrinaggi']); // parole tra virgolette che non sono citazioni
    for (const p of ALTRI_SALMI) {
      const testo = piano(psa.chapters[p.number - 1].v.join(' '));
      for (const [, q] of [p.summary, ...p.explanation, p.context ?? '', p.why ?? '', ...(p.reflection ?? [])].join(' ').matchAll(/«([^»]+)»/g))
        if (!nomi.has(q)) expect(testo, `Salmo ${p.number}: «${q}»`).toContain(piano(q).replace(/^[ .,;:]+|[ .,;:]+$/g, ''));
    }
  });

  it('storie, preghiere, salmi e versetti del giorno hanno la voce registrata, aggiornata al testo', () => {
    const psa = JSON.parse(readFileSync(resolve(__dirname, '../public/bible/PSA.json'), 'utf8')) as { chapters: { v: string[] }[] };
    const missing: string[] = [];
    const recorded: string[] = [];
    const check = (label: string, segs: ListenSegment[]) => {
      const r = recordedReading(segs);
      if (!r) return missing.push(label);
      recorded.push(label);
      expect(existsSync(resolve(__dirname, `../public/read-audio/${r.key}.mp3`)), `${label}: file MP3 mancante`).toBe(true);
      expect(r.starts.length, label).toBe(segs.length);
      r.starts.forEach((t, i) => i && expect(t, label).toBeGreaterThan(r.starts[i - 1]));
      expect(r.duration, label).toBeGreaterThan(r.starts[r.starts.length - 1]);
    };
    for (const st of STORIES) {
      check(`storia ${st.id}`, storySegments(st));
      if (st.prayer) check(`preghiera della storia ${st.id}`, prayerSegments(st.prayer));
    }
    for (const p of PRAYERS) check(`preghiera ${p.id}`, prayerSegments(p.text));
    for (const m of MOMENTS) check(`preghiera del momento ${m.id}`, prayerSegments(m.prayer));
    for (const t of THEMES) if (t.prayer) check(`preghiera del tema ${t.id}`, prayerSegments(t.prayer));
    // le schede nuove (salmi/tutti.ts) si registrano con la nuova voce, ancora da scegliere:
    // fino ad allora si ascoltano con la voce del dispositivo. Quando ci sono gli MP3, togliere l'eccezione.
    const senzaVoce = new Set(ALTRI_SALMI.map((p) => p.number));
    for (const p of PSALMS.filter((x) => !senzaVoce.has(x.number))) {
      if (p.prayer) check(`preghiera del salmo ${p.number}`, prayerSegments(p.prayer));
      check(`salmo ${p.number}`, chapterSegments(psa.chapters[p.number - 1].v));
    }
    check('preghiera dello studio sul Salmo 91', prayerSegments(PSALM_91_STUDY.prayer));
    for (const p of PATHS) p.days.forEach((d, i) => check(`percorso ${p.id}, giorno ${i + 1}`, prayerSegments([d.prayer])));
    for (const v of VERSES) {
      const text = (getQuoted(v.ref) ?? [])
        .map((l) => l[1])
        .join(' ')
        .replace(/\s*\n\s*/g, ' ');
      check(`versetto ${v.ref}`, verseSegments(v.ref, text));
    }
    // Messe registrate finora (il periodo si allunga con scripts/video-audio/export-readings.mjs)
    for (const c of upcomingCelebrations(new Date(2026, 11, 24), 32)) {
      const steps = buildMass(c);
      const verses = Object.fromEntries(massRefs(steps).map((ref) => [ref, bibleLines(ref)]));
      for (const st of steps) {
        const segs = stepSegments(st, verses);
        if (segs.length) check(`messa ${c.key} ${st.id}`, segs);
      }
    }
    // Elenco dei testi che hanno già la voce registrata: se uno di questi viene modificato la registrazione
    // non vale più (il testo cambia l'impronta) e va rifatta. I testi nuovi, non ancora registrati, si
    // ascoltano con la voce del dispositivo. Per aggiornare l'elenco: UPDATE_AUDIO_BASELINE=1 npx vitest run
    const baselineFile = resolve(__dirname, 'audio-baseline.json');
    if (process.env.UPDATE_AUDIO_BASELINE) writeFileSync(baselineFile, JSON.stringify(recorded.sort(), null, 1) + '\n');
    const baseline = new Set<string>(JSON.parse(readFileSync(baselineFile, 'utf8')));
    const lost = missing.filter((m) => baseline.has(m));
    expect(lost, 'testi che avevano la voce registrata e sono cambiati: rigenera con scripts/video-audio/build_readings.py').toEqual([]);
    expect(recorded.length, 'meno registrazioni di prima').toBeGreaterThanOrEqual(baseline.size);
    if (missing.length) console.info(`Letture senza registrazione (voce del dispositivo): ${missing.length}`);
  });

  it('i riferimenti biblici vengono letti a parole', () => {
    expect(spokenText('Elia. 1 Re 17–19.')).toBe('Elia. primo libro dei Re, capitoli da 17 a 19.');
    expect(spokenText('(Giovanni 3:16).')).toBe('(Giovanni 3, versetto 16).');
    expect(spokenText('Salmo 23:1-3')).toBe('Salmo 23, versetti da 1 a 3');
    expect(spokenText('Genesi 6:9–9:17')).toBe('Genesi 6, versetto 9, fino al capitolo 9, versetto 17');
    expect(spokenText('«Non temere»')).toBe('Non temere');
  });

  it('le parole tra « » nei racconti sono identiche alla Riveduta', () => {
    const exact: Record<string, string> = {
      'Dammi da bere': 'JHN 4:7',
      'Io che ti parlo, son desso': 'JHN 4:26',
      'Mosè! Mosè!': 'EXO 3:4',
      Eccomi: 'EXO 3:4',
      'io non sono un parlatore': 'EXO 4:10',
      'Chi son io': 'EXO 3:11',
      'io sarò teco': 'EXO 3:12',
      'uomo forte e valoroso': 'JDG 6:12',
      'io non ti lascerò e non ti abbandonerò': 'JOS 1:5',
      'Gesù, Figliuol di Davide, abbi pietà di me!': 'MRK 10:47',
      'Chiamatelo!': 'MRK 10:49',
      "Sta' di buon cuore! Alzati! Egli ti chiama": 'MRK 10:49',
      'tu sei sempre meco': 'LUK 15:31',
      'consolatori molesti': 'JOB 16:2',
      "s'io debbo perire ch'io perisca!": 'EST 4:16',
      "Passiamo all'altra riva": 'MRK 4:35',
      'Donna, io non lo conosco': 'LUK 22:57',
      'È il Signore!': 'JHN 21:7',
      'Abba, Padre!': 'MRK 14:36',
      'però, alla tua parola, calerò le reti': 'LUK 5:5',
      'Rimani con noi, perché si fa sera': 'LUK 24:29',
      'la nostra speranza è perita': 'EZK 37:11',
      'Signore, se tu fossi stato qui, mio fratello non sarebbe morto': 'JHN 11:32',
      "Celebrate l'Eterno, perché la sua benignità dura in perpetuo!": '2CH 20:21',
      'Dio ha visitato il suo popolo': 'LUK 7:16',
      'Dacci oggi il nostro pane cotidiano': 'MAT 6:11',
      'Non temere; solo abbi fede!': 'MRK 5:36',
      'Vieni!': 'MAT 14:29',
      'Signore, salvami!': 'MAT 14:30',
      'Signore, aiutami!': 'MAT 15:25',
      'Pace a voi!': 'JHN 20:20',
    };
    const verse = (ref: string) => {
      const [book, cv] = ref.split(' ');
      const [c, n] = cv.split(':').map(Number);
      const data = JSON.parse(readFileSync(resolve(__dirname, `../public/bible/${book}.json`), 'utf8')) as { chapters: { v: string[] }[] };
      return data.chapters[c - 1].v[n - 1];
    };
    let checked = 0;
    for (const v of VIDEOS)
      for (const s of v.scenes)
        for (const m of (s.text ?? '').matchAll(/«([^»]+)»/g)) {
          const ref = exact[m[1]];
          expect(ref, `${v.id}: citazione «${m[1]}» non verificata`).toBeDefined();
          expect(verse(ref), `${v.id}: «${m[1]}» non si trova in ${ref}`).toContain(m[1]);
          checked++;
        }
    expect(checked).toBe(32);
  });

  it('i ritocchi tipografici delle citazioni non cambiano le parole', () => {
    expect(tidyQuote("L'Eterno ti rimuneri di quel che hai fatto, a rifugiarti!'")).toBe("L'Eterno ti rimuneri di quel che hai fatto, a rifugiarti!");
    expect(tidyQuote("Ma Ruth rispose: 'Non insistere, il tuo Dio sarà il mio Dio;")).toBe("Ma Ruth rispose: 'Non insistere, il tuo Dio sarà il mio Dio…'");
    expect(tidyQuote("ma egli s'inoltrò nel deserto, dicendo: 'Basta!'")).toBe("…ma egli s'inoltrò nel deserto, dicendo: 'Basta!'");
    expect(tidyQuote("perché l'Eterno, il tuo Dio, sarà teco dovunque andrai'.")).toBe("…perché l'Eterno, il tuo Dio, sarà teco dovunque andrai.");
    // virgolette aperte e chiuse nello stesso versetto: nessun ritocco
    expect(tidyQuote("Ella rispose: 'Possa la tua serva trovar grazia agli occhi tuoi!' Così la donna se ne andò.")).toBe("Ella rispose: 'Possa la tua serva trovar grazia agli occhi tuoi!' Così la donna se ne andò.");
    expect(tidyQuote("e diceva: 'Le loro mani si rilasseranno'. Ma tu, o Dio, fortifica ora le mie mani!")).toBe("…e diceva: 'Le loro mani si rilasseranno'. Ma tu, o Dio, fortifica ora le mie mani!");
    // chiusura di una citazione iniziata prima, seguita dal trattino della Riveduta
    expect(tidyQuote("e non sappiamo che fare, ma gli occhi nostri sono su te!' -")).toBe("…e non sappiamo che fare, ma gli occhi nostri sono su te!");
    // le elisioni non sono virgolette
    expect(tidyQuote("Gesù gli disse: Va', la tua fede ti ha salvato.")).toBe("Gesù gli disse: Va', la tua fede ti ha salvato.");
    const strip = (t: string) => t.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    for (const v of VIDEOS)
      for (const s of v.scenes)
        if (s.kind === 'word') expect(strip(sceneText(s))).toBe(strip(getQuoted(s.ref!)!.map((l) => l[1]).join(' ')));
  });
});

describe('Regia dei video (personaggi)', () => {
  it('ogni scena di racconto, citazione o apertura ha i suoi personaggi, scritti correttamente', async () => {
    const { VIDEO_CAST } = await import('@/content/videoCast');
    const { castProblems } = await import('@/components/Figures');
    const { VIDEOS } = await import('@/content/videos');
    const problems: string[] = [];
    for (const v of VIDEOS) {
      const cast = VIDEO_CAST[v.id];
      if (!cast) {
        problems.push(`${v.id}: nessuna regia`);
        continue;
      }
      v.scenes.forEach((s, i) => {
        const needed = s.kind === 'story' || s.kind === 'intro' || (s.kind === 'word' && !['dawn', 'olive', 'rainbow'].includes(s.scene));
        if (needed && !cast[i]) problems.push(`${v.id} #${i} (${s.kind}): senza personaggi`);
      });
      for (const [i, spec] of Object.entries(cast)) {
        if (!v.scenes[Number(i)]) problems.push(`${v.id} #${i}: scena inesistente`);
        for (const p of castProblems(spec)) problems.push(`${v.id} #${i}: ${p}`);
      }
    }
    for (const id of Object.keys(VIDEO_CAST)) if (!VIDEOS.some((v) => v.id === id)) problems.push(`${id}: video inesistente`);
    expect(problems).toEqual([]);
  });
});
