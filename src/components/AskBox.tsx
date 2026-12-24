import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowUp } from 'lucide-react';

/**
 * Casella «Parla con la Parola»: si scrive qui e la risposta si apre nella sua pagina.
 * Il testo passa solo dentro l'app: non entra nell'indirizzo, non viene salvato, non lascia il dispositivo.
 */
export function AskBox({ className = '' }: { className?: string }) {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const t = text.trim();
        navigate('/parla', t ? { state: { text: t } } : undefined);
      }}
      className={`flex items-center gap-2 rounded-full bg-card p-1.5 pl-5 text-ink focus-within:shadow-[0_0_0_4px_var(--accent-bg)] ${className}`}
      aria-label="Parla con la Parola"
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={600}
        placeholder="Scrivi come stai…"
        aria-label="Scrivi con parole tue come stai"
        enterKeyHint="send"
        className="min-h-11 min-w-0 flex-1 bg-transparent text-base placeholder:text-muted focus:outline-none"
      />
      <button type="submit" className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-brand-ink transition active:scale-95" aria-label="Invia">
        <ArrowUp className="size-5" strokeWidth={2.4} />
      </button>
    </form>
  );
}
