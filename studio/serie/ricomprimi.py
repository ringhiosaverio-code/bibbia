#!/usr/bin/env python3
"""Fa posto sul sito (limite di GitHub Pages: 1 GB): ricomprime i cartoni pubblicati senza differenze visibili.

    python3 studio/serie/ricomprimi.py            # tutti i cartoni non ancora ricompressi
    python3 studio/serie/ricomprimi.py sid…       # solo quelli indicati

Video H.264 «veryslow» a qualità costante, audio AAC 64k. Il file si sostituisce solo se cala almeno del 10%,
la durata resta identica e la somiglianza (SSIM) con quello di prima è almeno 0,975.
"""
import hashlib
import json
import re
import subprocess
import sys
import threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / 'public' / 'cartoni'
MAN = ROOT / 'src' / 'content' / 'cartoons.json'
CRF = 30
BLOCCO = threading.Lock()


def durata(f):
    return float(subprocess.run(['ffprobe', '-v', 'quiet', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True, check=True).stdout)


def registra(sid):
    """Peso e impronta nuovi nel registro, subito: file e registro restano sempre d'accordo."""
    video = DEST / f'{sid}.mp4'
    with BLOCCO:
        m = json.loads(MAN.read_text())
        e = m['episodes'][sid]
        # stessa impronta di pubblica.py: cambia l'indirizzo, così i telefoni prendono il file nuovo
        e['v'] = hashlib.sha1(video.read_bytes() + (DEST / f'{sid}.vtt').read_bytes() + (DEST / f'{sid}.jpg').read_bytes()).hexdigest()[:8]
        e['bytes'] = video.stat().st_size
        MAN.write_text(json.dumps(m, ensure_ascii=False, indent=1) + '\n')


def comprimi(sid):
    vecchio, nuovo = DEST / f'{sid}.mp4', DEST / f'{sid}.nuovo.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(vecchio), '-map', '0', '-map_metadata', '0', '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation',
                    '-profile:v', 'high', '-level', '4.0', '-g', '144', '-crf', str(CRF), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                    '-color_range', 'tv', '-threads', '2', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(nuovo)], check=True)
    out = subprocess.run(['ffmpeg', '-v', 'info', '-i', str(nuovo), '-i', str(vecchio), '-lavfi', '[0:v][1:v]ssim', '-f', 'null', '-'], capture_output=True, text=True).stderr
    ssim = float(re.findall(r'All:([0-9.]+)', out)[-1])
    prima, dopo = vecchio.stat().st_size, nuovo.stat().st_size
    ok = dopo < prima * 0.9 and ssim >= 0.975 and abs(durata(nuovo) - durata(vecchio)) < 0.1
    if ok:
        nuovo.replace(vecchio)
        registra(sid)
    else:
        nuovo.unlink()
    print(f'{sid}: {prima / 1e6:.1f} → {dopo / 1e6:.1f} MB, somiglianza {ssim:.4f}{"" if ok else " (tenuto quello di prima)"}', flush=True)
    return sid, ok


def main():
    m = json.loads(MAN.read_text())
    scelti = sys.argv[1:] or list(m['episodes'])
    with ThreadPoolExecutor(2) as ex:
        fatti = [sid for sid, ok in ex.map(comprimi, scelti) if ok]
    print(f'ricompressi {len(fatti)} su {len(scelti)}')


if __name__ == '__main__':
    main()
