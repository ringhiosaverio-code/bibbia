"""Montaggio: tempi assoluti di inquadrature, battute, dissolvenze."""


def dissolve(s):
    return (s.post or {}).get('dissolve', 0.0)


def timeline(shots):
    """inizio di ogni inquadratura sulla linea del tempo e durata totale (le dissolvenze sovrappongono coda e testa)"""
    t, at = 0.0, {}
    for s in shots:
        at[s.id] = t
        t += s.dur - dissolve(s)
    return at, t + dissolve(shots[-1])


def spoken(shots, voices):
    """battute in ordine: (id, inizio, fine, inquadratura)"""
    at, _ = timeline(shots)
    out = [(k, at[s.id] + a, at[s.id] + a + voices.dur(k), s.id) for s in shots for k, a in [*s.said.items(), *s.free.items()]]
    return sorted(out, key=lambda r: r[1])
