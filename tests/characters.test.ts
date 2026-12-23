import { describe, expect, it } from 'vitest';
import { STORIES } from '@/content';
import { CHARACTERS, CHARACTER_GROUPS, CHARACTER_OVERRIDES, characterIdsOf, otherCharactersOf } from '@/content/characters';
import { LOOKS } from '@/components/Figures';
import { STORIES_OF_CHARACTER, LISTED_CHARACTERS } from '@/lib/characters';
import { normalize } from '@/lib/text';

describe('Catalogo dei personaggi', () => {
  it('ogni personaggio ha id unico, descrizione e un aspetto che esiste', () => {
    const ids = new Set<string>();
    for (const c of CHARACTERS) {
      expect(ids.has(c.id), `id duplicato: ${c.id}`).toBe(false);
      ids.add(c.id);
      expect(/^[a-z0-9-]+$/.test(c.id), `id non valido: ${c.id}`).toBe(true);
      expect(c.role.length, `${c.id}: descrizione troppo corta`).toBeGreaterThan(25);
      expect(c.look, `${c.id}: manca l'aspetto`).toBeTruthy();
      expect(LOOKS[c.look!], `${c.id}: aspetto «${c.look}» inesistente in LOOKS`).toBeDefined();
    }
  });

  it('non ci sono nomi o alias ripetuti nello stesso testamento', () => {
    const seen = new Map<string, string>();
    for (const c of CHARACTERS) {
      const tests = c.testament === 'AT+NT' ? ['AT', 'NT'] : [c.testament];
      for (const t of tests)
        for (const n of [c.name, ...(c.aliases ?? [])]) {
          const k = `${t}|${normalize(n)}`;
          const other = seen.get(k);
          expect(other === undefined || other === c.id, `«${n}» (${t}) indica sia ${other} sia ${c.id}`).toBe(true);
          seen.set(k, c.id);
        }
    }
  });

  it('le scorciatoie per le storie ambigue e per i gruppi puntano a personaggi e storie esistenti', () => {
    const ids = new Set(CHARACTERS.map((c) => c.id));
    const storyIds = new Set(STORIES.map((s) => s.id));
    for (const [sid, map] of Object.entries(CHARACTER_OVERRIDES)) {
      expect(storyIds.has(sid), `storia ${sid} inesistente`).toBe(true);
      for (const [raw, id] of Object.entries(map)) {
        expect(ids.has(id), `${sid}: personaggio ${id} inesistente`).toBe(true);
        expect(STORIES.find((s) => s.id === sid)!.characters, `${sid}: manca «${raw}»`).toContain(raw);
      }
    }
    for (const list of Object.values(CHARACTER_GROUPS)) for (const id of list) expect(ids.has(id), `gruppo: ${id} inesistente`).toBe(true);
  });

  it('ogni personaggio compare in almeno una storia (nessuna scheda vuota)', () => {
    const empty = CHARACTERS.filter((c) => !(STORIES_OF_CHARACTER.get(c.id)?.length)).map((c) => c.id);
    expect(empty, `senza storie: ${empty.join(', ')}`).toEqual([]);
    expect(LISTED_CHARACTERS.length).toBe(CHARACTERS.length);
  });

  it('i personaggi con un nome proprio nelle storie sono tutti nel catalogo', () => {
    // le sole eccezioni ammesse: Dio e il Tentatore (non si raffigurano) e figure senza scheda propria
    const ok = new Set(['Dio', 'Gesù (voce)']);
    const missing = new Set<string>();
    for (const s of STORIES)
      for (const raw of otherCharactersOf(s)) if (/^[A-ZÀ-Ý]/.test(raw) && !ok.has(raw)) missing.add(`${raw} (${s.id})`);
    expect([...missing], `nomi propri senza scheda: ${[...missing].join(' · ')}`).toEqual([]);
  });

  it('la stessa parola indica persone diverse a seconda del testamento e della storia', () => {
    const find = (id: string) => STORIES.find((s) => s.id === id)!;
    expect(characterIdsOf(find('giuseppe-venduto'))).toContain('giuseppe');
    expect(characterIdsOf(find('nascita-di-gesu'))).toContain('giuseppe-sposo-di-maria');
    expect(characterIdsOf(find('nascita-di-gesu'))).not.toContain('giuseppe');
    expect(characterIdsOf(find('marta-e-maria'))).toContain('maria-di-betania');
    expect(characterIdsOf(find('filippo-e-l-eunuco'))).toContain('filippo-evangelista');
    expect(characterIdsOf(find('moltiplicazione'))).toContain('filippo');
    expect(characterIdsOf(find('lavanda-dei-piedi'))).toContain('giuda-iscariota');
    expect(characterIdsOf(find('giuseppe-perdona-i-fratelli'))).toContain('giuda-figlio-di-giacobbe');
  });
});
