import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  MOMENTS,
  PATHS,
  PRAYERS,
  PSALMS,
  PSALM_91_STUDY,
  STORIES,
  THEMES,
  THOUGHTS,
  VERSES,
  PSALM_BY_NUMBER,
  PRAYER_BY_ID,
  STORY_BY_ID,
  VIDEOS,
  VIDEO_THEMES,
  MOMENT_BY_ID,
} from '@/content';
import { sceneNarration, sceneText, tidyQuote, videoMinutes } from '@/lib/video';
import { isValidPassage, isValidRef } from '@/lib/bible/reference';
import { getQuoted } from '@/lib/bible/quoted';
import type { Ref } from '@/types/content';

function expectRef(ref: Ref, where: string) {
  expect(isValidRef(ref), `${where}: riferimento non valido "${ref}"`).toBe(true);
  expect(getQuoted(ref), `${where}: testo non estratto per "${ref}"`).toBeDefined();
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
  it('contengono i 25 salmi richiesti nei 5 gruppi', () => {
    const expected: Record<string, number[]> = {
      protezione: [23, 27, 46, 91, 121, 140],
      forza: [18, 31, 34, 62, 138],
      fiducia: [16, 37, 42, 56, 63],
      sofferenza: [6, 13, 22, 51, 130],
      lode: [100, 103, 117, 150],
    };
    unique(PSALMS.map((p) => p.number), 'salmo');
    for (const [group, nums] of Object.entries(expected)) {
      expect(PSALMS.filter((p) => p.group === group).map((p) => p.number).sort((a, b) => a - b)).toEqual(nums);
    }
    for (const p of PSALMS) {
      expectRef(p.keyVerse, `Salmo ${p.number}`);
      expect(p.keyVerse.startsWith(`PSA ${p.number}:`)).toBe(true);
      expect(p.when.length).toBeGreaterThan(0);
    }
    for (const s of PSALM_91_STUDY.sections) for (const r of s.refs) expectRef(r, 'Studio Salmo 91');
  });
});

describe('Preghiere', () => {
  it('sono 22, con versetti validi', () => {
    expect(PRAYERS).toHaveLength(22);
    unique(PRAYERS.map((p) => p.id), 'preghiera');
    for (const p of PRAYERS) {
      expect(p.text.length, p.id).toBeGreaterThanOrEqual(3);
      for (const r of p.verses) expectRef(r, p.id);
    }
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
  it('30 storie in quattro temi, collegate a storie e momenti esistenti', () => {
    expect(VIDEOS).toHaveLength(44);
    expect(VIDEO_THEMES.map((t) => t.id)).toEqual(['solitudine', 'motivazione', 'difficolta', 'insicurezza']);
    // l'ordine dei video segue quello dei temi (il pulsante «Prossimo» va al video successivo)
    expect([...new Set(VIDEOS.map((v) => v.theme))]).toEqual(VIDEO_THEMES.map((t) => t.id));
    expect(VIDEOS.filter((v) => v.theme === 'solitudine').map((v) => v.id)).toEqual(['elia', 'rut', 'giuseppe', 'samaritana', 'zaccheo', 'bartimeo', 'figliol-prodigo', 'giobbe', 'agar', 'anna', 'giacobbe-betel', 'getsemani', 'lebbroso', 'vedova-nain', 'maria-maddalena', 'mefibosheth']);
    expect(VIDEOS.filter((v) => v.theme === 'motivazione').map((v) => v.id)).toEqual(['pesca-miracolosa', 'emmaus', 'neemia', 'ossa-secche', 'betesda', 'tsiklag', 'giona', 'noe']);
    expect(VIDEOS.filter((v) => v.theme === 'difficolta').map((v) => v.id)).toEqual(['daniele', 'fornace', 'naufragio', 'lazzaro', 'giosafat', 'paolo-e-sila', 'vedova-sarepta', 'iairo', 'mar-rosso']);
    expect(VIDEOS.filter((v) => v.theme === 'insicurezza').map((v) => v.id)).toEqual(['mose', 'gedeone', 'giosue', 'davide-e-golia', 'abramo', 'ester', 'tempesta-sedata', 'pietro-rinnegamento', 'eliseo', 'pietro-acque', 'cinque-pani']);
    unique(VIDEOS.map((v) => v.id), 'video');
    unique(VIDEOS.flatMap((v) => (v.storyId ? [v.storyId] : [])), 'storia collegata a un video');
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
    expect(checked).toBe(29);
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
