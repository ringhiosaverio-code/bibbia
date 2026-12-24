import { Link } from 'react-router';
import { AskBox } from '@/components/AskBox';
import { ContentIcon } from '@/components/ContentIcon';
import { MOMENTS } from '@/content';

/** «Come ti senti?»: ogni risposta porta ai versetti, alle storie e alla preghiera per quel momento; oppure si scrive. */
export function FeelingPills() {
  return (
    <div>
      <div className="no-scrollbar -mx-5 overflow-x-auto px-5 pb-1">
        <div className="grid w-max grid-flow-col grid-rows-2 gap-2">
          {MOMENTS.map((m) => (
            <Link key={m.id} to={`/momenti/${m.id}`} className="chip tinta-momenti">
              <ContentIcon name={m.icon} className="size-4 text-tinta" />
              {m.short}
            </Link>
          ))}
        </div>
      </div>
      <AskBox className="mt-3 border border-line shadow-soft" />
    </div>
  );
}
