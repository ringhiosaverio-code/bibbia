"""
Riorganizza un MP3 (MPEG-2 Layer III, come le voci dell'app) senza perdite: i dati dell'audio restano
identici, cambia solo come sono distribuiti nei blocchi (ogni blocco il più piccolo possibile).
"""
import sys
from pathlib import Path

KBPS = (0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160)
HZ = (22050, 24000, 16000)


def leggi(b):
    """(prefisso ID3, lista dei blocchi (testata, lato, inizio dati, lunghezza dati), flusso dei dati)"""
    i = 0
    if b[:3] == b'ID3':
        i = 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9])
    id3, blocchi, flusso = b[:i], [], bytearray()
    while i + 4 <= len(b):
        h = b[i:i + 4]
        if h[0] != 0xFF or h[1] & 0xFE != 0xF2 or h[3] >> 6 != 3 or not h[1] & 1:     # MPEG-2 III mono senza CRC
            raise ValueError(f'blocco non previsto al byte {i}')
        br, sr = KBPS[h[2] >> 4], HZ[(h[2] >> 2) & 3]
        n = 72000 * br // sr + ((h[2] >> 1) & 1)
        if not br or i + n > len(b):
            raise ValueError(f'blocco troncato al byte {i}')
        lato = b[i + 4:i + 13]
        blocchi.append((bytes(h), bytes(lato), len(flusso), n))
        flusso += b[i + 13:i + n]
        i += n
    if i != len(b):
        raise ValueError(f'{len(b) - i} byte in coda')
    return id3, blocchi, flusso


def crc16(d):
    c = 0
    for x in d:
        c ^= x
        for _ in range(8):
            c = (c >> 1) ^ 0xA001 if c & 1 else c >> 1
    return c


def ripacca(b):
    """il file riorganizzato; None se non c'è nulla da guadagnare"""
    id3, bl, flusso = leggi(b)
    h0, lato0, p0, n0 = bl[0]
    tag = b[len(id3):len(id3) + n0]
    info = tag[13:17] in (b'Xing', b'Info')
    audio = bl[1:] if info else bl
    hz = HZ[(h0[2] >> 2) & 3]
    if hz != 24000:
        raise ValueError('frequenza non prevista')
    dati = []
    for h, lato, inizio, n in audio:
        indietro = lato[0]
        lung = ((((lato[1] << 8 | lato[2]) >> 3) & 0xFFF) + 7) // 8     # 8 bit puntatore, 1 privato, 12 lunghezza
        a = inizio - indietro
        if a < 0 or a + lung > len(flusso):
            raise ValueError('puntatore fuori dai dati')
        dati.append(bytes(flusso[a:a + lung]))
    capienze = [3 * k - 13 for k in KBPS[1:]]
    serve = [0] * (len(dati) + 1)                       # spazio che ogni blocco deve trovare già libero prima di sé
    for k in range(len(dati) - 1, -1, -1):
        serve[k] = max(0, len(dati[k]) + serve[k + 1] - capienze[-1])
        if serve[k] > 255:
            raise ValueError('non ci sta')
    scelte, libero, nuovo, fine = [], 0, bytearray(), 0
    posti, puntatori = [], []
    inizio_blocco = 0
    for k, d in enumerate(dati):
        ci = next(i for i, c in enumerate(capienze) if c >= len(d) + serve[k + 1] - libero)
        c = capienze[ci]
        scelte.append(ci + 1)
        puntatori.append(libero)
        posti.append(inizio_blocco - libero)
        inizio_blocco += c
        libero = min(255, libero + c - len(d))
    nuovo = bytearray(inizio_blocco)
    for d, a in zip(dati, posti):
        nuovo[a:a + len(d)] = d
    out, pos, inizi = bytearray(), 0, []
    for (h, lato, _, _), br, ind, d in zip(audio, scelte, puntatori, dati):
        c = 3 * KBPS[br] - 13
        inizi.append(len(out))
        out += bytes((h[0], h[1], br << 4 | (h[2] & 0x0D), h[3])) + bytes((ind,)) + lato[1:] + nuovo[pos:pos + c]
        pos += c
    if info:
        t = bytearray(tag)
        totale = n0 + len(out)
        flag = int.from_bytes(t[17:21], 'big')
        o = 21
        if flag & 1:
            o += 4
        if flag & 2:
            t[o:o + 4] = totale.to_bytes(4, 'big')
            o += 4
        if flag & 4:                                    # indice per saltare avanti e indietro
            n = len(inizi)
            t[o:o + 100] = bytes(min(255, (n0 + inizi[min(n - 1, q * n // 100)]) * 256 // totale) for q in range(100))
            o += 100
        if flag & 8:
            o += 4
        if len(set(scelte)) > 1:
            t[13:17] = b'Xing'
        if t[o:o + 4] in (b'LAME', b'Lavf', b'Lavc') and len(t) >= o + 36 and t[o + 28:o + 32] != bytes(4):
            t[o + 28:o + 32] = totale.to_bytes(4, 'big')
            if len(t) >= 192:
                t[o + 34:o + 36] = crc16(t[:o + 34]).to_bytes(2, 'big')
        out = bytes(t) + out
    fatto = bytes(id3) + bytes(out)
    return fatto if len(fatto) < len(b) else None


if __name__ == '__main__':                              # mp3pack.py file... : riscrive sul posto quelli che dimagriscono
    for f in map(Path, sys.argv[1:]):
        r = ripacca(f.read_bytes())
        if r:
            f.write_bytes(r)
