import { Link } from 'react-router';
import { UserRound } from 'lucide-react';
import { useUser } from '@/store/userStore';

/** Porta al profilo: l'iniziale del nome, se è stato scritto nelle Impostazioni. */
export function Avatar({ className = '' }: { className?: string }) {
  const name = useUser((s) => s.settings.name.trim());
  return (
    <Link to="/profilo" aria-label="Profilo" className={`grid size-10 shrink-0 place-items-center rounded-full font-bold transition active:scale-95 ${className || 'bg-accent-bg text-accent'}`}>
      {name ? name[0].toUpperCase() : <UserRound className="size-5" strokeWidth={2} />}
    </Link>
  );
}
