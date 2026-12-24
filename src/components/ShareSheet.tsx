import { useEffect, useState } from 'react';
import { Copy, Image as ImageIcon, MessageCircle, Share2 } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { toast } from '@/components/ui/toast';
import { skyNow } from '@/components/SceneImage';
import { IMAGE_FORMATS, IMAGE_THEMES, renderVerseImage, shareImage, shareText, whatsappUrl, type ImageFormat, type ImageTheme } from '@/lib/share';

const RESULT_MSG = {
  shared: 'Condiviso',
  copied: 'Testo copiato negli appunti',
  downloaded: 'Immagine salvata',
  cancelled: '',
  failed: 'Condivisione non riuscita',
} as const;

/** Pulsante + foglio di condivisione. Se `verseImage` è presente si può creare un'immagine elegante. */
export function ShareButton({ title, text, verseImage, compact = true }: { title: string; text: string; verseImage?: { text: string; reference: string }; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {compact ? (
        <button onClick={() => setOpen(true)} className="rounded-full p-2 text-muted transition hover:bg-card-2" aria-label="Condividi">
          <Share2 className="size-5" />
        </button>
      ) : (
        <button onClick={() => setOpen(true)} className="btn-ghost">
          <Share2 className="size-4" />
          Condividi
        </button>
      )}
      <ShareSheet open={open} onClose={() => setOpen(false)} title={title} text={text} verseImage={verseImage} />
    </>
  );
}

export function ShareSheet({ open, onClose, title, text, verseImage }: { open: boolean; onClose: () => void; title: string; text: string; verseImage?: { text: string; reference: string } }) {
  const [mode, setMode] = useState<'menu' | 'image'>('menu');
  const [theme, setTheme] = useState<ImageTheme>(() => skyNow());
  const [format, setFormat] = useState<ImageFormat>('story');
  const [preview, setPreview] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!open) setMode('menu');
  }, [open]);

  useEffect(() => {
    if (mode !== 'image' || !verseImage) return;
    let url: string | null = null;
    let alive = true;
    renderVerseImage(verseImage.text, verseImage.reference, theme, format).then((b) => {
      if (!alive) return;
      url = URL.createObjectURL(b);
      setBlob(b);
      setPreview(url);
    });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [mode, theme, format, verseImage]);

  const doShareText = async () => {
    const r = await shareText(title, text);
    if (RESULT_MSG[r]) toast(RESULT_MSG[r], r === 'failed' ? 'info' : 'ok');
    if (r !== 'cancelled') onClose();
  };
  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast('Testo copiato negli appunti');
    } catch {
      toast('Copia non riuscita', 'info');
    }
    onClose();
  };
  const doShareImage = async () => {
    if (!blob || !verseImage) return;
    const name = `${verseImage.reference.replace(/[^\w]+/g, '-')}${format === 'story' ? '-storia' : ''}.jpg`;
    const r = await shareImage(blob, name, verseImage.reference);
    if (RESULT_MSG[r]) toast(RESULT_MSG[r]);
    if (r !== 'cancelled') onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={mode === 'menu' ? 'Condividi' : 'Immagine del versetto'}>
      {mode === 'menu' ? (
        <div className="grid gap-2">
          {verseImage && (
            <button onClick={() => setMode('image')} className="card-tap flex items-center gap-3.5 p-3 pr-4 text-left">
              <span className="ico tinta"><ImageIcon className="size-5" /></span>
              <div>
                <p className="font-semibold">Crea un'immagine</p>
                <p className="text-[0.87rem] leading-snug text-muted">Il versetto su un paesaggio, anche in formato Storia per Instagram e WhatsApp</p>
              </div>
            </button>
          )}
          <a href={whatsappUrl(text)} target="_blank" rel="noopener noreferrer" onClick={onClose} className="card-tap flex items-center gap-3.5 p-3 pr-4 text-left">
            <span className="ico tinta-fede"><MessageCircle className="size-5" /></span>
            <div>
              <p className="font-semibold">Invia su WhatsApp</p>
              <p className="text-[0.87rem] text-muted">Apre WhatsApp con il testo pronto</p>
            </div>
          </a>
          <button onClick={doShareText} className="card-tap flex items-center gap-3.5 p-3 pr-4 text-left">
            <span className="ico tinta"><Share2 className="size-5" /></span>
            <div>
              <p className="font-semibold">Condividi il testo</p>
              <p className="text-[0.87rem] text-muted">Messaggi, email, social</p>
            </div>
          </button>
          <button onClick={doCopy} className="card-tap flex items-center gap-3.5 p-3 pr-4 text-left">
            <span className="ico tinta-cammino"><Copy className="size-5" /></span>
            <div>
              <p className="font-semibold">Copia</p>
              <p className="text-[0.87rem] text-muted">Copia il testo negli appunti</p>
            </div>
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-3 flex justify-center gap-2">
            {(Object.keys(IMAGE_FORMATS) as ImageFormat[]).map((f) => (
              <button key={f} onClick={() => setFormat(f)} className={`chip ${format === f ? 'chip-active' : ''}`} aria-pressed={format === f}>
                {IMAGE_FORMATS[f].label}
              </button>
            ))}
          </div>
          <div className={`mx-auto w-full overflow-hidden rounded-2xl border border-line bg-card-2 ${format === 'story' ? 'aspect-[9/16] max-w-[13rem]' : 'aspect-[4/5] max-w-xs'}`}>
            {preview ? <img src={preview} alt={`Anteprima: ${verseImage?.reference}`} className="size-full object-cover" /> : <div className="grid size-full place-items-center text-sm text-muted">Creazione dell'immagine…</div>}
          </div>
          <div className="fila mt-4 pb-1" role="group" aria-label="Sfondo">
            {(Object.keys(IMAGE_THEMES) as ImageTheme[]).map((t) => (
              <button key={t} onClick={() => setTheme(t)} className={`chip shrink-0 ${theme === t ? 'chip-active' : ''}`} aria-pressed={theme === t}>
                <span className="size-4 rounded-full border border-line" style={{ background: `linear-gradient(180deg, ${IMAGE_THEMES[t].bg[0]}, ${IMAGE_THEMES[t].bg[1]})` }} />
                {IMAGE_THEMES[t].label}
              </button>
            ))}
          </div>
          <button onClick={doShareImage} disabled={!blob} className="btn-primary mt-5 w-full">
            <Share2 className="size-4" />
            Condividi o salva l'immagine
          </button>
          <p className="mt-3 text-center text-xs text-muted">
            {format === 'story'
              ? 'Per le Storie: scegli Instagram (o WhatsApp) nel menu di condivisione, oppure salva l’immagine e caricala dalla galleria.'
              : IMAGE_FORMATS.post.hint}
          </p>
        </div>
      )}
    </Sheet>
  );
}
