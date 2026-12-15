import { TopBar, Page } from '@/components/layout/TopBar';
import { Tile } from '@/components/blocks';
import { THEMES } from '@/content';
import { useTitle } from '@/lib/hooks';

export function ThemesList() {
  useTitle('Motivazione e fede');
  return (
    <>
      <TopBar title="Motivazione e fede" back="/momenti" />
      <Page>
        <h1 className="title-display px-1 text-[2.2rem] leading-tight">Forza per il cammino</h1>
        <p className="reading mt-1 px-1">
          Temi per crescere nella fiducia e nella perseveranza, con versetti, storie, riflessioni e preghiere. Con un tono onesto: la fede non garantisce il successo, ma dà un senso, una forza e una compagnia anche quando le cose non vanno come speravamo.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {THEMES.map((t) => (
            <Tile key={t.id} to={`/motivazione/${t.id}`} icon={t.icon} scene={t.scene} title={t.title} />
          ))}
        </div>
      </Page>
    </>
  );
}
