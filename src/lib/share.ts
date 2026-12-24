import { sceneSrc, type SkyName } from '@/components/SceneImage';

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

export type ImageTheme = SkyName | 'avorio';

/** Sfondi delle immagini: i paesaggi dell'app nelle ore del giorno, oppure un fondo chiaro senza figure. */
export const IMAGE_THEMES: Record<ImageTheme, { label: string; bg: [string, string]; photo?: SkyName; text: string; ref: string }> = {
  notte: { label: 'Notte', bg: ['#26337a', '#0b0f2c'], photo: 'notte', text: '#ffffff', ref: '#f0c877' },
  alba: { label: 'Alba', bg: ['#f3c6a4', '#8a6a86'], photo: 'alba', text: '#ffffff', ref: '#ffe2a8' },
  giorno: { label: 'Giorno', bg: ['#6fa3d8', '#7f8f5c'], photo: 'giorno', text: '#ffffff', ref: '#ffe2a8' },
  tramonto: { label: 'Tramonto', bg: ['#6d5a92', '#c98a62'], photo: 'tramonto', text: '#ffffff', ref: '#ffe2a8' },
  natale: { label: 'Natale', bg: ['#1d2a6b', '#0b0f2c'], photo: 'natale', text: '#ffffff', ref: '#f0c877' },
  avorio: { label: 'Avorio', bg: ['#fffdf8', '#f1e8d8'], text: '#171a31', ref: '#8d610d' },
};

const loadImage = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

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
  const [img] = await Promise.all([
    t.photo ? loadImage(sceneSrc(`cielo-${t.photo}`)) : null,
    // se i caratteri non si caricano si usano quelli del dispositivo
    document.fonts.load('400 48px "Newsreader Variable"').catch(() => null),
    document.fonts.load('700 48px "Plus Jakarta Sans Variable"').catch(() => null),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, t.bg[0]);
  g.addColorStop(1, t.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (img) {
    // il paesaggio riempie l'immagine e resta appoggiato in basso, dove c'è la terra
    const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    ctx.drawImage(img, (W - w) / 2, H - h, w, h);
  }
  if (t.photo) {
    // velo blu notte dietro al testo: si legge bene con ogni cielo
    const veil = ctx.createLinearGradient(0, 0, 0, H);
    veil.addColorStop(0, 'rgba(9,13,46,0.6)');
    veil.addColorStop(0.55, 'rgba(9,13,46,0.46)');
    veil.addColorStop(0.8, 'rgba(9,13,46,0.12)');
    veil.addColorStop(1, 'rgba(9,13,46,0.62)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, W, H);
  }

  // piccola croce
  ctx.fillStyle = t.ref;
  ctx.fillRect(W / 2 - 3, top, 6, 54);
  ctx.fillRect(W / 2 - 20, top + 16, 40, 6);
  if (t.photo) {
    ctx.shadowColor = 'rgba(8,10,34,0.5)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 2;
  }

  // testo del versetto, dimensione adattiva
  const maxW = W - 190;
  let size = story ? 74 : 64;
  let lines: string[] = [];
  const quote = `«${text.replace(/\s*\n\s*/g, ' ').trim()}»`;
  const room = bottom - top - (story ? 420 : 350);
  for (; size >= 30; size -= 2) {
    ctx.font = `400 ${size}px "Newsreader Variable", Georgia, serif`;
    lines = wrap(ctx, quote, maxW);
    if (lines.length * size * 1.36 < room) break;
  }
  const lh = size * 1.36;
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
  ctx.font = `700 ${story ? 42 : 36}px "Plus Jakarta Sans Variable", system-ui, sans-serif`;
  ctx.fillStyle = t.ref;
  ctx.fillText(reference, W / 2, y + 50);

  // firma
  ctx.font = '600 25px "Plus Jakarta Sans Variable", system-ui, sans-serif';
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = t.text;
  ctx.fillText('LA PAROLA · Ogni giorno con Dio', W / 2, bottom - 32);
  ctx.font = '500 20px "Plus Jakarta Sans Variable", system-ui, sans-serif';
  ctx.fillText('Bibbia Riveduta (Luzzi), dominio pubblico', W / 2, bottom);
  ctx.globalAlpha = 1;

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/jpeg', 0.92));
}

export async function shareImage(blob: Blob, filename: string, title: string): Promise<ShareResult> {
  const file = new File([blob], filename, { type: blob.type });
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
