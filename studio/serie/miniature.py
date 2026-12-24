"""
Le locandine piccole per elenchi e file che scorrono: public/cartoni/mini (640 × 360, WebP). Pesano un quarto: gli elenchi
si aprono molto prima. Si rifanno tutte in pochi secondi; lo chiama anche pubblica.py.

  python miniature.py
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

DEST = Path(__file__).resolve().parent.parent.parent / 'public' / 'cartoni'


def una(f):
    g = DEST / 'mini' / f.relative_to(DEST).with_suffix('.webp')
    g.parent.mkdir(parents=True, exist_ok=True)
    Image.open(f).convert('RGB').resize((640, 360), Image.LANCZOS).save(g, 'WEBP', quality=78, method=6)
    return g.stat().st_size


def tutte():
    F = [*DEST.glob('*.jpg'), *DEST.glob('storie/*.jpg')]
    with ThreadPoolExecutor(4) as ex:
        n = list(ex.map(una, F))
    print(f'{len(n)} locandine piccole, {sum(n) / len(n) / 1000:.0f} KB in media')


if __name__ == '__main__':
    tutte()
