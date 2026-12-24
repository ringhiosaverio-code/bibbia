import { useState } from 'react';
import { useParams } from 'react-router';
import { TopBar, Page } from '@/components/layout/TopBar';
import { NotFoundBlock, StoryCard } from '@/components/blocks';
import { Face, FaceRow } from '@/components/Face';
import { ShareButton } from '@/components/ShareSheet';
import { Section } from '@/components/ui/primitives';
import { VideoCard } from '@/components/VideoCard';
import { VIDEO_BY_STORY } from '@/content';
import { cartoonOf } from '@/lib/cartoons';
import { CHARACTER_BY_ID, companionsOf, storiesOfCharacter } from '@/lib/characters';
import { useTitle } from '@/lib/hooks';
import { FaceNote } from './CharactersList';

const FIRST = 8;

export function CharacterDetail() {
  const { id = '' } = useParams();
  return <Card key={id} id={id} />;
}

function Card({ id }: { id: string }) {
  const c = CHARACTER_BY_ID.get(id);
  const [all, setAll] = useState(false);
  useTitle(c?.name ?? 'Personaggio');
  const stories = storiesOfCharacter(id);
  if (!c || !stories.length)
    return (
      <>
        <TopBar title="Personaggi" back="/personaggi" />
        <Page>
          <NotFoundBlock what="Personaggio" />
        </Page>
      </>
    );
  const cartoons = [...new Set(stories.flatMap((s) => VIDEO_BY_STORY.get(s.id) ?? []))].filter((v) => cartoonOf(v));
  const companions = companionsOf(id);
  const where = c.kind === 'parabola' ? 'Personaggio di una parabola' : { AT: 'Antico Testamento', NT: 'Nuovo Testamento', 'AT+NT': 'Antico e Nuovo Testamento' }[c.testament];
  const shown = all || stories.length <= FIRST + 2 ? stories : stories.slice(0, FIRST);
  return (
    <>
      <TopBar title={c.name} back actions={<ShareButton title={c.name} text={`${c.name}\n${c.role}`} />} />
      <Page>
        <header className="flex flex-col items-center pt-2 text-center">
          <Face character={c} eager className="size-40 ring-4 ring-card shadow-lift" />
          <p className="eyebrow mt-5">{where}</p>
          <h1 className="title-display mt-0.5 text-[1.95rem] leading-[1.12] text-balance">{c.name}</h1>
          <p className="mt-2.5 max-w-md text-[1.02rem] leading-relaxed text-ink-soft text-pretty">{c.role}</p>
        </header>

        {cartoons.length > 0 && (
          <Section title={cartoons.length === 1 ? 'Nel cartone' : 'Nei cartoni'}>
            {cartoons.length === 1 ? (
              <VideoCard video={cartoons[0]} />
            ) : (
              <div className="fila pb-1">
                {cartoons.map((v) => (
                  <VideoCard key={v.id} video={v} tile className="w-[14.5rem] shrink-0" />
                ))}
              </div>
            )}
          </Section>
        )}

        <Section title={stories.length === 1 ? 'La sua storia' : `Le sue storie (${stories.length})`}>
          <div className="grid gap-3">
            {shown.map((s) => (
              <StoryCard key={s.id} story={s} />
            ))}
          </div>
          {shown.length < stories.length && (
            <button className="btn-ghost mt-4 w-full" onClick={() => setAll(true)}>
              Mostra tutte e {stories.length} le storie
            </button>
          )}
        </Section>

        {companions.length > 0 && (
          <Section title="Nelle stesse storie">
            <FaceRow characters={companions} />
          </Section>
        )}
        <FaceNote />
      </Page>
    </>
  );
}
