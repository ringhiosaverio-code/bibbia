import { TopBar, Page, PageTitle } from '@/components/layout/TopBar';
import { Tile } from '@/components/blocks';
import { THEMES } from '@/content';
import { useTitle } from '@/lib/hooks';

export function ThemesList() {
  useTitle('Motivazione e fede');
  return (
    <>
      <TopBar title="Motivazione e fede" back="/momenti" />
      <Page>
        <PageTitle
          title="Motivazione e fede"
          text="Per crescere nella fiducia e nella perseveranza, con un tono onesto: la fede non garantisce il successo, ma dà un senso, una forza e una compagnia anche quando le cose non vanno come speravamo."
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {THEMES.map((t) => (
            <Tile key={t.id} to={`/motivazione/${t.id}`} icon={t.icon} scene={t.scene} title={t.title} />
          ))}
        </div>
      </Page>
    </>
  );
}
