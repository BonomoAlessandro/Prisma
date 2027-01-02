# Entwurf des Sees ohne Rendern: Grundriss und der Blick der Spielkamera von oben in acht Richtungen, dazu die Masszahlen
# der Spec (Anteil der Glut, ruhige Fenster, Fugenstücke im Bild, Kreuzungen mit dem Umriss des Bretts, Richtungen der
# Fugen). Nur numpy, mit dem Python von Blender:
#   C:/tools/Blender/5.3/python/bin/python.exe tools/blender/szenen/krater/entwurf.py <ordner>
import math, os, struct, sys, zlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import formen as F


def png(pfad, bild):
    b = (np.clip(bild, 0, 1) * 255 + 0.5).astype(np.uint8); h, w = b.shape[:2]
    roh = np.c_[np.zeros((h, 1), np.uint8), b.reshape(h, -1)].tobytes()
    teil = lambda a, d: struct.pack('>I', len(d)) + a + d + struct.pack('>I', zlib.crc32(a + d))
    with open(pfad, 'wb') as fh:
        fh.write(b'\x89PNG\r\n\x1a\n' + teil(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + teil(b'IDAT', zlib.compress(roh, 6)) + teil(b'IEND', b''))


def farben(x, y):
    f = F.felder(x, y); P = F.PALETTE
    col = F.see_farbe(x, y, f); art = F.flaechen(np.ravel(x), np.ravel(y), f)
    for a, c in ((1, P['saum']), (2, P['ufer']), (5, P['haar'])):
        col[art == a] = c
    col[art == 6] = P['insel']
    col[art == 3] = F.glutfarbe(f, False)[art == 3]; col[art == 4] = F.glutfarbe(f, True)[art == 4]
    return col, art, f


def strahlen(az, w=393, h=873, fov=44.0, phi=0.46, weit=28.0):
    """Schnitt der Blickstrahlen mit dem See; Blick nach Azimut az"""
    v = np.array([math.sin(math.radians(az)), math.cos(math.radians(az)), 0.0])
    ziel = -0.35 * v; cam = ziel - weit * math.sin(phi) * v + np.array([0, 0, weit * math.cos(phi)])
    vorn = (ziel - cam) / weit; rechts = np.cross(vorn, (0, 0, 1.0)); rechts /= np.linalg.norm(rechts); hoch = np.cross(rechts, vorn)
    t = math.tan(math.radians(fov) / 2)
    yy, xx = np.mgrid[0:h, 0:w] + 0.5
    d = vorn + ((xx / w * 2 - 1) * t * w / h)[..., None] * rechts + ((1 - yy / h * 2) * t)[..., None] * hoch
    def treffer(z):
        s = (z - cam[2]) / d[..., 2]; return cam[:2] + s[..., None] * d[..., :2]
    return treffer(F.SEE), treffer(0.0)


def blick(az):
    S, B = strahlen(az)
    col, art, f = farben(S[..., 0], S[..., 1])
    h, w = S.shape[:2]
    col, art = col.reshape(h, w, 3), art.reshape(h, w)
    brett = np.abs(B).max(-1) < 5.15
    fy = ((np.arange(h) + 0.5) / h)[:, None] * np.ones((1, w)); fx = ((np.arange(w) + 0.5) / w)[None] * np.ones((h, 1))
    knopf = (fx > 0.54) & (fx < 0.97) & (fy > 0.915) & (fy < 0.985)
    welt = ~brett & ~knopf & (fy > 0.15)
    glut = (art >= 3) & (art < 5) & (F.hitze(f.r, f.az)[1].reshape(h, w) < 0.5)
    unten = welt & (fy > (0.708 if az % 90 == 0 else 0.80)); oben = welt & (fy < 0.30)
    L = F.helligkeit(col)
    hb, wb = h // 8, w // 8
    b = lambda q: q[:hb * 8, :wb * 8].reshape(hb, 8, wb, 8).mean((1, 3))
    Lb, frei = b(L), b(welt.astype(float)) > 0.99
    def ruhe(zone):
        fr = frei & (b(zone.astype(float)) > 0.99); alle = ruhig = 0
        for i in range(hb - 4):
            for j in range(wb - 4):
                if fr[i:i + 5, j:j + 5].all():
                    q = Lb[i:i + 5, j:j + 5]; alle += 1; ruhig += q.max() - q.min() < 8
        return 100 * ruhig / max(alle, 1)
    # Kreuzungen: Läufe der Glut entlang des Umrisses, 0,25 m ausserhalb
    t = np.linspace(-1, 1, 400, endpoint=False); k = 5.4
    U = np.concatenate([np.c_[t * k, np.full(400, -k)], np.c_[np.full(400, k), t * k], np.c_[-t * k, np.full(400, k)], np.c_[np.full(400, -k), -t * k]])
    d2 = ((B[None, ::3, ::3] - U[::4, None, None]) ** 2).sum(-1).reshape(len(U[::4]), -1); nr = d2.argmin(1); ok = d2.min(1) < 0.04
    a = glut[::3, ::3].ravel()[nr] & ok
    kreuz = int((a & ~np.roll(a, 1)).sum())
    kopf = L[:int(0.15 * h)]
    print('BLICK %03d: Glut Welt %.1f %%, unten %.1f %%, oben %.1f %% | ruhig Welt %.0f %%, unten %.0f %% | kreuzt Umriss %d | L Median %.0f, unter 12 %.1f %% | Kopf L %.0f, 5–95 %% %.0f–%.0f' % (
        az, 100 * glut[welt].mean(), 100 * glut[unten].mean(), 100 * glut[oben].mean(), ruhe(welt), ruhe(unten), kreuz, np.median(L[welt]), 100 * (L[welt] < 12).mean(),
        kopf.mean(), *np.percentile(kopf, (5, 95))), flush=True)
    col[brett] = (0.25, 0.235, 0.22); col[brett & (np.abs(B).max(-1) > 4.6)] = (0.27, 0.25, 0.24)
    return col


def gerade(P, tol=0.06):
    """Längstes Stück (m), das höchstens tol von seiner Sehne abweicht"""
    best = 0.0
    for i in range(0, len(P), 2):
        for j in range(i + 6, len(P), 2):
            e = P[j] - P[i]; n = np.linalg.norm(e)
            if np.abs((P[i:j, 0] - P[i, 0]) * e[1] - (P[i:j, 1] - P[i, 1]) * e[0]).max() / n > tol:
                break
            best = max(best, n)
    return best


def richtungen():
    """Wie lange läuft eine Fuge am Stück näher als 15° an einer Strahlrichtung, wie lange gerade (Abweichung unter 6 cm)"""
    for k, l in enumerate(F.netz().punkte('glut')):
        P = l['P']; T = np.diff(P, axis=0); w = np.degrees(np.arctan2(T[:, 1], T[:, 0])) % 45; nah = np.minimum(w, 45 - w) < 15
        lauf = best = 0
        for q in nah:
            lauf = lauf + 1 if q else 0; best = max(best, lauf)
        print('FUGE %d: %.1f m, am Stück nahe einer Strahlrichtung %.1f m (Anteil %.0f %%), gerade %.1f m, Breite %.2f bis %.2f m' % (
            k, l['L'], best * F.SCHRITT, 100 * nah.mean(), gerade(P), 2 * np.percentile(l['hw'], 15), 2 * l['hw'].max()), flush=True)


def suche(n=3000, seed=3):
    """Stützpunkte so verschieben, dass keine Fuge länger als 1,8 m nahe einer Strahlrichtung oder gerade läuft; Knoten und
    Enden bleiben. Druckt die Liste für formen.py"""
    rng = np.random.default_rng(seed)
    def strafe(k, Q, Q0):
        l = F.linie(k, 'glut', Q); P = l['P']; T = np.diff(P, axis=0)
        w = np.degrees(np.arctan2(T[:, 1], T[:, 0])); q = w % 45; nah = np.minimum(q, 45 - q) < 15
        lauf = best = 0; ueber = 0.0
        for i, a in enumerate(nah):
            lauf = lauf + 1 if a else 0
            ueber += lauf * F.SCHRITT > 1.7
        dreh = np.abs((np.diff(w) + 180) % 360 - 180)
        eng = np.maximum(dreh / F.SCHRITT - 75, 0).sum() * 0.02   # Krümmung unter etwa 0,8 m Halbmesser
        weg = np.hypot(*(F.pol(Q[:, 0], Q[:, 1]) - F.pol(Q0[:, 0], Q0[:, 1])).T)
        rad = np.maximum(Q[:, 1] - 18.3, 0).sum() * 4
        lang = 6 * max(gerade(P) - 1.8, 0)
        return ueber + lang + eng + 0.9 * (weg ** 2).sum() + rad, ueber + lang
    for k, (art, Q) in enumerate(F.FUGEN):
        if art != 'glut':
            continue
        Q0 = np.array(Q, float); Q = Q0.copy(); s, u = strafe(k, Q, Q0); s0 = s
        for i in range(n):
            R = Q.copy(); j = rng.integers(1, len(Q) - 1) if len(Q) > 2 else 0
            v = rng.normal(0, 0.45 if i < n / 2 else 0.15, 2); p = F.pol(R[j, 0], R[j, 1]) + v
            R[j, :2] = round(float(F.azimut(*p)) % 360, 1), round(float(np.hypot(*p)), 1)   # gerundet wie in der Liste
            t, ut = strafe(k, R, Q0)
            if t < s:
                Q, s, u = R, t, ut
        print('    (\'glut\', [%s]),   # %d: %.1f -> %.1f, Verstoss %.1f' % (', '.join('(%.1f, %.1f, %s)' % (a, r, ('%.2f' % b).lstrip('0')) for a, r, b in Q), k, s0, s, u), flush=True)


if __name__ == '__main__':
    if sys.argv[1] == 'suche':
        suche(); sys.exit()
    ordner = sys.argv[1]; os.makedirs(ordner, exist_ok=True)
    richtungen()
    if sys.argv[2:] == ['nur-richtungen']:
        sys.exit()
    g = np.linspace(-32, 32, 1100); X, Y = np.meshgrid(g, -g)
    png(os.path.join(ordner, 'grundriss.png'), farben(X, Y)[0].reshape(1100, 1100, 3))
    K = F.kruste(); print('Platten bis 15 m:', [(int(k), round(float(np.hypot(*K.mitte[k])), 1), round(float(K.flaeche[k]))) for k in np.unique(K.nr) if k and np.hypot(*K.mitte[k]) < 13 and K.flaeche[k] > 2])
    B = [blick(a) for a in range(0, 360, 45)]
    png(os.path.join(ordner, 'blicke.png'), np.vstack([np.hstack(B[:4]), np.hstack(B[4:])]))
