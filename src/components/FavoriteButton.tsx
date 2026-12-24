import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useIsFavorite, useUser, type FavType } from '@/store/userStore';
import { toast } from '@/components/ui/toast';

export interface FavInput {
  key: string;
  type: FavType;
  title: string;
  subtitle?: string;
  href: string;
}

export function FavoriteButton({ fav, variant = 'icon' }: { fav: FavInput; variant?: 'icon' | 'pill' }) {
  const active = useIsFavorite(fav.key);
  const toggle = useUser((s) => s.toggleFavorite);
  const onClick = () => {
    const added = toggle(fav);
    toast(added ? 'Salvato nei preferiti' : 'Rimosso dai preferiti', added ? 'ok' : 'info');
  };
  const Icon = active ? BookmarkCheck : Bookmark;
  if (variant === 'pill')
    return (
      <button onClick={onClick} className={active ? 'btn-soft' : 'btn-ghost'} aria-pressed={active}>
        <Icon className="size-4" />
        {active ? 'Salvato' : 'Salva'}
      </button>
    );
  return (
    <button
      onClick={onClick}
      className={`rounded-full p-2 transition hover:bg-card-2 ${active ? 'text-accent' : 'text-muted'}`}
      aria-label={active ? 'Rimuovi dai preferiti' : 'Salva nei preferiti'}
      aria-pressed={active}
    >
      <Icon className="size-5" fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}
