import { Link } from 'react-router';
import { Users } from 'lucide-react';
import type { Character } from '@/types/content';

/** Ritratto del personaggio: lo stesso volto che ha nei cartoni (studio/serie/ritratti.py). I gruppi hanno solo l'icona. */
export const faceSrc = (id: string) => `${import.meta.env.BASE_URL}personaggi/${id}.jpg`;

export const hasFace = (c: Character) => c.kind !== 'gruppo';

/** «Giuseppe, figlio di Giacobbe» sta stretto sotto un volto: qui basta il nome. */
export const shortName = (c: Character) => c.name.replace(/, (?=[a-zà-ù]).*$/, '').replace(/ \(.*\)$/, '');

export function Face({ character, className = 'size-16', eager = false }: { character: Character; className?: string; eager?: boolean }) {
  if (!hasFace(character))
    return (
      <span className={`grid shrink-0 place-items-center rounded-full bg-accent-bg text-accent ${className}`}>
        <Users className="size-2/5" strokeWidth={1.8} aria-hidden="true" />
      </span>
    );
  return <img src={faceSrc(character.id)} alt="" width={288} height={288} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`shrink-0 rounded-full bg-bg-soft object-cover ${className}`} />;
}

/** Fila di volti: ognuno porta alla pagina del personaggio, con tutte le sue storie. */
export function FaceRow({ characters, label = 'Personaggi' }: { characters: Character[]; label?: string }) {
  return (
    <ul className="fila pb-1" aria-label={label}>
      {characters.map((c) => (
        <li key={c.id} className="shrink-0">
          <Link to={`/personaggi/${c.id}`} className="group block w-[4.9rem] text-center transition active:scale-95">
            <Face character={c} className="mx-auto size-[4.4rem] ring-2 ring-card shadow-soft transition duration-300 group-hover:scale-[1.04]" />
            <span className="mt-2 line-clamp-2 text-[0.8rem] leading-tight font-semibold">{shortName(c)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
