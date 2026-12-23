"""I calcoli pesanti, compilati (numba): pelle sulle ossa, normali, stoffa in movimento, ciocche di capelli."""
import os
from pathlib import Path

os.environ.setdefault('NUMBA_CACHE_DIR', str(Path(__file__).resolve().parents[1] / 'out' / 'numba'))
import numpy as np  # noqa: E402
from numba import njit  # noqa: E402

J = dict(fastmath=True, cache=True, nogil=True)


@njit(**J)
def pelle(v, B, W, M, out):
    """porta i punti a riposo nella posa: 4 ossa per punto, M = matrici 3x4"""
    for i in range(v.shape[0]):
        x, y, z = v[i, 0], v[i, 1], v[i, 2]
        a = b = c = 0.0
        for k in range(4):
            w = W[i, k]
            if w > 0:
                m = M[B[i, k]]
                a += w * (m[0, 0] * x + m[0, 1] * y + m[0, 2] * z + m[0, 3])
                b += w * (m[1, 0] * x + m[1, 1] * y + m[1, 2] * z + m[1, 3])
                c += w * (m[2, 0] * x + m[2, 1] * y + m[2, 2] * z + m[2, 3])
        out[i, 0], out[i, 1], out[i, 2] = a, b, c


@njit(**J)
def gira(d, B, W, M, out):
    """come pelle, ma per direzioni (senza spostamento)"""
    for i in range(d.shape[0]):
        x, y, z = d[i, 0], d[i, 1], d[i, 2]
        a = b = c = 0.0
        for k in range(4):
            w = W[i, k]
            if w > 0:
                m = M[B[i, k]]
                a += w * (m[0, 0] * x + m[0, 1] * y + m[0, 2] * z)
                b += w * (m[1, 0] * x + m[1, 1] * y + m[1, 2] * z)
                c += w * (m[2, 0] * x + m[2, 1] * y + m[2, 2] * z)
        l = np.sqrt(a * a + b * b + c * c) + 1e-9
        out[i, 0], out[i, 1], out[i, 2] = a / l, b / l, c / l


@njit(**J)
def normali(v, tri, out):
    out[:] = 0
    for f in range(tri.shape[0]):
        a, b, c = tri[f, 0], tri[f, 1], tri[f, 2]
        ux, uy, uz = v[b, 0] - v[a, 0], v[b, 1] - v[a, 1], v[b, 2] - v[a, 2]
        wx, wy, wz = v[c, 0] - v[a, 0], v[c, 1] - v[a, 1], v[c, 2] - v[a, 2]
        nx, ny, nz = uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx
        for i in (a, b, c):
            out[i, 0] += nx
            out[i, 1] += ny
            out[i, 2] += nz
    for i in range(v.shape[0]):
        l = np.sqrt(out[i, 0] ** 2 + out[i, 1] ** 2 + out[i, 2] ** 2) + 1e-12
        out[i, 0] /= l
        out[i, 1] /= l
        out[i, 2] /= l


@njit(**J)
def viso(v, fi, U, w, out):
    """somma le espressioni attive ai punti del viso"""
    out[:] = v
    for k in range(U.shape[0]):
        a = w[k]
        if abs(a) > 1e-4:
            for j in range(fi.shape[0]):
                i = fi[j]
                out[i, 0] += U[k, j, 0] * a
                out[i, 1] += U[k, j, 1] * a
                out[i, 2] += U[k, j, 2] * a


@njit(**J)
def ciocche(P, nrm, w, bulge, V, N):
    """nastri a tetto (sinistra, colmo, destra) lungo le ciocche. P (n,k,3), nrm = verso l'esterno per ogni punto"""
    n, k = P.shape[0], P.shape[1]
    o = 0
    for i in range(n):
        for j in range(k):
            a, b = max(j - 1, 0), min(j + 1, k - 1)
            tx, ty, tz = P[i, b, 0] - P[i, a, 0], P[i, b, 1] - P[i, a, 1], P[i, b, 2] - P[i, a, 2]
            l = np.sqrt(tx * tx + ty * ty + tz * tz) + 1e-9
            tx, ty, tz = tx / l, ty / l, tz / l
            nx, ny, nz = nrm[i, j, 0], nrm[i, j, 1], nrm[i, j, 2]
            d = nx * tx + ny * ty + nz * tz
            nx, ny, nz = nx - d * tx, ny - d * ty, nz - d * tz
            l = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9
            nx, ny, nz = nx / l, ny / l, nz / l
            bx, by, bz = ty * nz - tz * ny, tz * nx - tx * nz, tx * ny - ty * nx
            r = w[i, j]
            h = r * bulge
            for s in (-1.0, 0.0, 1.0):
                u = h * (1 - abs(s))
                V[o, 0] = P[i, j, 0] + bx * r * s + nx * u
                V[o, 1] = P[i, j, 1] + by * r * s + ny * u
                V[o, 2] = P[i, j, 2] + bz * r * s + nz * u
                N[o, 0], N[o, 1], N[o, 2] = nx, ny, nz
                o += 1


@njit(**J)
def distanze(v, caps, r_max, out):
    """per ogni punto a riposo: quanto è già lontano da ogni parte del corpo (mai più del raggio)"""
    for i in range(v.shape[0]):
        for c in range(caps.shape[0]):
            ax, ay, az, bx, by, bz, r0, r1 = caps[c]
            ux, uy, uz = bx - ax, by - ay, bz - az
            px, py, pz = v[i, 0] - ax, v[i, 1] - ay, v[i, 2] - az
            t = min(1.0, max(0.0, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz + 1e-9)))
            qx, qy, qz = px - ux * t, py - uy * t, pz - uz * t
            r = r0 + (r1 - r0) * t
            out[i, c] = max(min(r, np.sqrt(qx * qx + qy * qy + qz * qz) * .97), r * .86)


@njit(**J)
def stoffa(x, xp, T, Tn, Tg, rad, back, inv, goal, E, L, ks, caps, cr, floor, g, wind, damp, it, dt, ph):
    """
    Un passo della stoffa. x, xp = posizioni attuali e precedenti; T, Tn = dove la vorrebbe lo scheletro e verso l'esterno;
    Tg = dove punta il "basso" della forma già drappeggiata (se il corpo è dritto il peso è già nelle pieghe);
    rad = quanto può allontanarsi; back = quanto può rientrare; inv = 1 libera, 0 ferma; goal = quanto tiene la forma;
    E, L = fili e lunghezze; caps = (n, 8): due estremi, due raggi; cr = raggio per punto e parte del corpo.
    """
    n = x.shape[0]
    for i in range(n):
        if inv[i] <= 0:
            for k in range(3):
                xp[i, k] = T[i, k]
                x[i, k] = T[i, k]
            continue
        vx, vy, vz = (x[i, 0] - xp[i, 0]) * damp, (x[i, 1] - xp[i, 1]) * damp, (x[i, 2] - xp[i, 2]) * damp
        m = np.sqrt(vx * vx + vy * vy + vz * vz)
        if m > .16:
            vx, vy, vz = vx * .16 / m, vy * .16 / m, vz * .16 / m
        xp[i, 0], xp[i, 1], xp[i, 2] = x[i, 0], x[i, 1], x[i, 2]
        a = Tn[i, 0] * wind[0] + Tn[i, 1] * wind[1] + Tn[i, 2] * wind[2]
        q = .55 + .45 * np.sin(ph * 5.3 + T[i, 0] * 3.1 + T[i, 2] * 4.7) + .30 * np.sin(ph * 9.1 + T[i, 1] * 6.3 - T[i, 2] * 7.9)
        f = (abs(a) * .8 + .35) * q * dt * dt * inv[i]
        w = g * dt * dt * inv[i]
        k = goal[i]
        x[i, 0] += vx + wind[0] * f - Tg[i, 0] * w + (T[i, 0] - x[i, 0]) * k
        x[i, 1] += vy + wind[1] * f - Tg[i, 1] * w + (T[i, 1] - x[i, 1]) * k
        x[i, 2] += vz + wind[2] * f - (1 + Tg[i, 2]) * w + (T[i, 2] - x[i, 2]) * k
    for s in range(it):
        for e in range(E.shape[0]):
            i, j = E[e, 0], E[e, 1]
            wi, wj = inv[i], inv[j]
            w = wi + wj
            if w <= 0:
                continue
            dx, dy, dz = x[j, 0] - x[i, 0], x[j, 1] - x[i, 1], x[j, 2] - x[i, 2]
            d = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9
            c = (d - L[e]) / d
            c *= ks[e] if c > 0 else ks[e] * .5
            c /= w
            x[i, 0] += dx * c * wi
            x[i, 1] += dy * c * wi
            x[i, 2] += dz * c * wi
            x[j, 0] -= dx * c * wj
            x[j, 1] -= dy * c * wj
            x[j, 2] -= dz * c * wj
        for i in range(n):
            if inv[i] <= 0:
                continue
            for c in range(caps.shape[0]):
                r = cr[i, c]
                ax, ay, az, bx, by, bz = caps[c, 0], caps[c, 1], caps[c, 2], caps[c, 3], caps[c, 4], caps[c, 5]
                ux, uy, uz = bx - ax, by - ay, bz - az
                px, py, pz = x[i, 0] - ax, x[i, 1] - ay, x[i, 2] - az
                t = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz + 1e-9)
                t = min(1.0, max(0.0, t))
                qx, qy, qz = px - ux * t, py - uy * t, pz - uz * t
                d2 = qx * qx + qy * qy + qz * qz
                if d2 < r * r:
                    d = np.sqrt(d2) + 1e-9
                    k = (r - d) / d
                    x[i, 0] += qx * k
                    x[i, 1] += qy * k
                    x[i, 2] += qz * k
            dx, dy, dz = x[i, 0] - T[i, 0], x[i, 1] - T[i, 1], x[i, 2] - T[i, 2]
            d = np.sqrt(dx * dx + dy * dy + dz * dz)
            if d > rad[i]:
                k = rad[i] / (d + 1e-9)
                x[i, 0], x[i, 1], x[i, 2] = T[i, 0] + dx * k, T[i, 1] + dy * k, T[i, 2] + dz * k
                dx, dy, dz = dx * k, dy * k, dz * k
            h = dx * Tn[i, 0] + dy * Tn[i, 1] + dz * Tn[i, 2]
            if h < -back[i]:
                k = -back[i] - h
                x[i, 0] += Tn[i, 0] * k
                x[i, 1] += Tn[i, 1] * k
                x[i, 2] += Tn[i, 2] * k
            if x[i, 2] < floor:
                x[i, 2] = floor


@njit(**J)
def liscia(v, E, n, k, giri):
    """ammorbidisce una superficie lungo i fili (per le pieghe spigolose)"""
    S = np.zeros_like(v)
    for _ in range(giri):
        S[:] = 0
        for e in range(E.shape[0]):
            i, j = E[e, 0], E[e, 1]
            for c in range(3):
                S[i, c] += v[j, c]
                S[j, c] += v[i, c]
        for i in range(v.shape[0]):
            if n[i] > 0:
                for c in range(3):
                    v[i, c] += (S[i, c] / n[i] - v[i, c]) * k
