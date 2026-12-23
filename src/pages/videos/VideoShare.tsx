import { useEffect, useRef, useState } from 'react';
import { Download, LoaderCircle, MessageCircle, Send } from 'lucide-react';
import { Section } from '@/components/ui/primitives';
import { toast } from '@/components/ui/toast';
import { whatsappUrl } from '@/lib/share';
import { lowerFirst } from '@/lib/text';
import { cartoonOf } from '@/lib/cartoons';
import { formatMB, videoFile, type VideoFile } from '@/lib/videoFiles';
import type { VideoStory } from '@/types/content';

type Stage = { s: 'idle' } | { s: 'loading'; got: number } | { s: 'ready'; file: File } | { s: 'error'; offline: boolean };

/** Il browser sa passare un file video alle altre app (foglio di condivisione di iPhone e Android)? */
function canShareVideo(): boolean {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([new Uint8Array(8)], 'prova.mp4', { type: 'video/mp4' })] });
  } catch {
    return false;
  }
}

function fmtDuration(sec: number) {
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * «Scarica e condividi»: il video-racconto come file MP4 (con voce e sottotitoli) da salvare sul telefono
 * o da inviare su WhatsApp, più il link alla pagina. I pulsanti del file compaiono solo se l'MP4 esiste
 * ed è aggiornato al copione attuale.
 */
export function VideoShare({ video }: { video: VideoStory }) {
  const file = videoFile(video);
  const pageUrl = window.location.href;
  const cartoon = !!cartoonOf(video);
  const message = `${video.title}: ${lowerFirst(video.tagline)}.\nUn ${cartoon ? 'cartone animato' : 'video-racconto'} da «La Parola»\n${pageUrl}`;

  return (
    <Section title="Scarica e condividi">
      <div className="card p-4">
        {file ? (
          <>
            <p className="text-sm text-ink-soft">
              {cartoon ? 'Il cartone completo, con le voci e la musica,' : 'Il video completo, con la voce narrante e i sottotitoli,'} come file MP4 ({formatMB(file.bytes)} · {fmtDuration(file.duration)}). Puoi salvarlo sul telefono o inviarlo su WhatsApp a chi
              ne ha bisogno.
            </p>
            <FileActions video={video} file={file} />
          </>
        ) : (
          <p className="text-sm text-ink-soft">Invia questo video-racconto a chi ne ha bisogno: riceverà il link per guardarlo nell'app.</p>
        )}
        <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-2 w-full">
          <MessageCircle className="size-4" />
          Invia il link su WhatsApp
        </a>
      </div>
    </Section>
  );
}

function FileActions({ video, file }: { video: VideoStory; file: VideoFile }) {
  const [shareable] = useState(canShareVideo);
  const [stage, setStage] = useState<Stage>({ s: 'idle' });
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  // Primo tocco: il file viene scaricato nell'app (con l'avanzamento). Secondo tocco: si apre il foglio di
  // condivisione del telefono. Due passaggi perché iPhone apre la condivisione solo subito dopo un tocco.
  async function prepare() {
    const ctrl = new AbortController();
    abort.current = ctrl;
    setStage({ s: 'loading', got: 0 });
    try {
      const res = await fetch(file.src, { signal: ctrl.signal });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const chunks: BlobPart[] = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.byteLength;
        setStage({ s: 'loading', got });
      }
      setStage({ s: 'ready', file: new File(chunks, file.filename, { type: 'video/mp4' }) });
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return;
      setStage({ s: 'error', offline: !navigator.onLine });
    }
  }

  async function share(f: File) {
    try {
      await navigator.share({ files: [f], title: video.title });
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return;
      toast('Condivisione non riuscita: scarica il video e invialo da WhatsApp', 'info');
    }
  }

  const pct = stage.s === 'loading' ? Math.min(100, Math.round((stage.got / file.bytes) * 100)) : 0;

  return (
    <div className="mt-3 grid gap-2">
      {shareable && stage.s === 'idle' && (
        <button onClick={prepare} className="btn-primary w-full">
          <Send className="size-4" />
          Condividi il video
        </button>
      )}
      {stage.s === 'loading' && (
        <div className="rounded-2xl border border-line bg-card-2 px-4 py-3" role="status">
          <p className="flex items-center gap-2 text-sm text-ink-soft">
            <LoaderCircle className="size-4 animate-spin text-gold" />
            Preparo il video… {pct}%
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-gold transition-[width]" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}
      {stage.s === 'ready' && (
        <>
          <button onClick={() => share(stage.file)} className="btn-primary w-full">
            <Send className="size-4" />
            Video pronto: invialo ora
          </button>
          <p className="px-1 text-xs text-muted">Si apre la condivisione del telefono: scegli WhatsApp o un'altra app.</p>
        </>
      )}
      {stage.s === 'error' && (
        <p className="rounded-2xl border border-rose/40 px-4 py-3 text-sm text-ink-soft" role="alert">
          {stage.offline ? 'Serve la connessione a Internet per preparare il video.' : 'Non è stato possibile preparare il video.'}{' '}
          <button onClick={prepare} className="font-medium text-gold">
            Riprova
          </button>
        </p>
      )}
      <a href={file.src} download={file.filename} className={shareable ? 'btn-ghost w-full' : 'btn-primary w-full'}>
        <Download className="size-4" />
        Scarica il video (MP4 · {formatMB(file.bytes)})
      </a>
      {!shareable && <p className="px-1 text-xs text-muted">Dopo averlo scaricato puoi allegarlo in una chat di WhatsApp come qualunque altro video.</p>}
    </div>
  );
}
