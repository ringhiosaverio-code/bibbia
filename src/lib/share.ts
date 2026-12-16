/** Condivisione di testi e di versetti come immagine (Canvas + Web Share API, con alternative). */

export type ShareResult = 'shared' | 'copied' | 'downloaded' | 'cancelled' | 'failed';

export async function shareText(title: string, text: string, url?: string): Promise<ShareResult> {
  const full = url ? `${text}\n\n${url}` : text;
  if (navigator.share) {
    try {
      await navigator.share({ title, text: full });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(full);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/** Apre WhatsApp con il testo pronto da inviare (link ufficiale wa.me, funziona su telefono e computer). */
export function whatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export type ImageTheme = 'notte' | 'avorio' | 'alba';

export const IMAGE_THEMES: Record<ImageTheme, { label: string; bg: [string, string]; text: string; ref: string; accent: string }> = {
  notte: { label: 'Notte', bg: ['#1f2a4d', '#0d1226'], text: '#f6efe2', ref: '#e0c275', accent: '#e0c275' },
  avorio: { label: 'Avorio', bg: ['#fffdf8', '#efe4cf'], text: '#1b2340', ref: '#a8802f', accent: '#b8913a' },
  alba: { label: 'Alba', bg: ['#f6d9b8', '#c98f73'], text: '#2a2036', ref: '#5b3a2a', accent: '#fff4e0' },
};

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        out.push(line);
        line = w;
      } else line = test;
    }
    if (line) out.push(line);
  }
  return out;
}

/** post = 4:5 (1080×1350, feed); story = 9:16 (1080×1920, Storie di Instagram / Stato di WhatsApp) */
export type ImageFormat = 'post' | 'story';

export const IMAGE_FORMATS: Record<ImageFormat, { label: string; hint: string; w: number; h: number }> = {
  post: { label: 'Post 4:5', hint: 'Per il feed dei social', w: 1080, h: 1350 },
  story: { label: 'Storia 9:16', hint: 'Per le Storie di Instagram e lo Stato di WhatsApp', w: 1080, h: 1920 },
};

export async function renderVerseImage(text: string, reference: string, theme: ImageTheme, format: ImageFormat = 'post'): Promise<Blob> {
  const W = IMAGE_FORMATS[format].w;
  const H = IMAGE_FORMATS[format].h;
  const story = format === 'story';
  // nelle Storie l'interfaccia copre circa 250 px in alto e 300 px in basso: il contenuto resta nel mezzo
  const top = story ? 300 : 130;
  const bottom = story ? H - 330 : H - 80;
  const t = IMAGE_THEMES[theme];
  try {
    await Promise.all([
      document.fonts.load('italic 400 48px "Lora Variable"'),
      document.fonts.load('600 48px "Cormorant Garamond"'),
      document.fonts.load('500 30px "Inter Variable"'),
    ]);
  } catch {
    /* si usano i font di sistema */
  }
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, t.bg[0]);
  g.addColorStop(1, t.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // alone luminoso
  const glow = ctx.createRadialGradient(W / 2, top + 60, 10, W / 2, top + 60, W * 0.7);
  glow.addColorStop(0, theme === 'notte' ? 'rgba(224,194,117,0.22)' : 'rgba(255,255,255,0.45)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // cornice sottile
  ctx.strokeStyle = t.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, W - 108, H - 108);
  ctx.globalAlpha = 1;

  // nelle Storie: raggi di luce morbidi dall'alto
  if (story) {
    ctx.save();
    const rays = ctx.createLinearGradient(0, top, 0, H * 0.85);
    rays.addColorStop(0, theme === 'notte' ? 'rgba(243,223,166,0.13)' : 'rgba(255,255,255,0.4)');
    rays.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rays;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + i * 14, top + 20);
      ctx.lineTo(W / 2 + i * 300 - 70, H);
      ctx.lineTo(W / 2 + i * 300 + 70, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // piccola croce
  ctx.fillStyle = t.accent;
  ctx.fillRect(W / 2 - 3, top, 6, 54);
  ctx.fillRect(W / 2 - 20, top + 16, 40, 6);

  // testo del versetto, dimensione adattiva
  const maxW = W - 220;
  let size = story ? 66 : 58;
  let lines: string[] = [];
  const quote = `«${text.replace(/\s*\n\s*/g, ' ').trim()}»`;
  const room = bottom - top - (story ? 420 : 350);
  for (; size >= 30; size -= 2) {
    ctx.font = `italic 400 ${size}px "Lora Variable", Georgia, serif`;
    lines = wrap(ctx, quote, maxW);
    if (lines.length * size * 1.45 < room) break;
  }
  const lh = size * 1.45;
  const blockH = lines.length * lh;
  let y = (top + 54 + bottom - 140 - blockH) / 2 + size * 0.3;
  ctx.fillStyle = t.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const l of lines) {
    ctx.fillText(l, W / 2, y);
    y += lh;
  }

  // riferimento
  ctx.font = `600 ${story ? 54 : 46}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = t.ref;
  ctx.fillText(reference, W / 2, y + 50);

  // firma
  ctx.font = '500 24px "Inter Variable", system-ui, sans-serif';
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = t.text;
  ctx.fillText('LA PAROLA · Ogni giorno con Dio', W / 2, bottom - 32);
  ctx.font = '400 20px "Inter Variable", system-ui, sans-serif';
  ctx.fillText('Bibbia Riveduta (Luzzi), dominio pubblico', W / 2, bottom);
  ctx.globalAlpha = 1;

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/png'));
}

export async function shareImage(blob: Blob, filename: string, title: string): Promise<ShareResult> {
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}
