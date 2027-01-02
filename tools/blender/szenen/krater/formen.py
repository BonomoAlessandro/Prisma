# Formen und Farben des Kraters (szene.py daneben), nur numpy: das entworfene Netz der Fugen mit seinen Feldern
# (Abstand, Glut, Phase), die Platten der Kruste und ihre gemalten Farben.
# Gemalt statt beleuchtet: Farben stehen als Zielwerte im Spielbild (sRGB-Hex der Art Direction,
# .scratch/skybox-vulkan); szenenwert() rechnet sie durch den Malstil (stile.py krater) auf Szenenwerte zurück. Dieselben
# Funktionen färben den See im Panorama und die Kulisse, die das Spiel zeichnet.
# Koordinaten: Blender (x, y, z) = Spiel (x, −z, y), Brett im Ursprung. Azimut in Grad von +y (Ausgangsansicht) über +x.
import math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
from wald_lib import Perlin, fbm, smoothstep, aces_game, srgb_encode
from stile import stil

SEE = -9.0            # Seespiegel
N1, N2, N3, N4, N5, N6 = (Perlin(s) for s in (907, 911, 919, 929, 937, 941))
STERN = np.array((-0.45, 0.52, 0.72)) / np.linalg.norm((-0.45, 0.52, 0.72))   # Sternenlicht (Hauptlicht des Spiels)


# ---------------------------------------------------------------- Farben

def hexfarbe(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.0


PALETTE = {k: hexfarbe(v) for k, v in {
    # Kruste: Ring 0 (zwei Töne), Tonfeld; Ring 1; Altkruste; Saum an der Glut, Risse, Ufer
    'kruste': '#6F5F86', 'kruste2': '#675B80', 'tonfeld': '#4F466E', 'ring1': '#564C76', 'ring1dunkel': '#3D3358',
    'alt': '#494067', 'altmitte': '#42385E', 'altdunkel': '#2A2145', 'erloschen': '#1D1636',
    'saum': '#8E6A78', 'riss': '#2F2748', 'ufer': '#281A33', 'haar': '#4A3F68',
    # Glut: Glimmen bis 15 m, offen dahinter, Krusteninsel darin
    'glimm': '#A2582A', 'glimmrand': '#8A5A50', 'glut': '#DC823D', 'glutmitte': '#CF6D2E', 'glutrand': '#7E3440', 'insel': '#4A2C50',
    # Fels: Oberseite, zum Stern, Flanke zur Glut, streifend, abgewandt, Fuge, Kantenlicht warm und kühl, Schwefel
    'oben': '#55507A', 'obenhell': '#635D8C', 'warm': '#A8705A', 'streif': '#74505C', 'seite': '#3A3160', 'abgewandt': '#2A2145', 'fuge': '#1D1636',
    'glutkante': '#C98258', 'sternkante': '#7B74A3', 'schwefel': '#959B62',
    # Hang: Lichthof innen und aussen, Nachtsand, oben im Schatten, Lehmlagen, Glutdunst, Russ, kühler Schleier, Dünen
    'hofinnen': '#AE8264', 'hof': '#8F6450', 'sand': '#5C4368', 'sandtief': '#33254D', 'sandmitte': '#47345B', 'lehm': '#7C7098', 'dunst': '#A87B66',
    'russ': '#2A2145', 'schleier': '#4B4A7C', 'duene': '#3E4A86', 'duenetief': '#2C3263', 'hangfuss': '#A8705A',
    # Kegel, Rauch, Himmel
    'lavaband': '#F0A050', 'krone': '#FFC878', 'kegelstern': '#4E4A82', 'kegelnacht': '#33295A', 'rauchwarm': '#C47E5E', 'rauch': '#5E3A62', 'rauchtief': '#2B2048',
}.items()}

_IN = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
_OUT = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
LUM = np.array([0.2126, 0.7152, 0.0722])


def _decode(c):
    return np.where(c <= 0.04045, c / 12.92, ((np.maximum(c, 0) + 0.055) / 1.055) ** 2.4)


def _aces_zurueck(d):
    """anime.aces_inverse (dort abhängig vom gewählten Stil, darum hier noch einmal)"""
    y = np.clip(d @ np.linalg.inv(_OUT).T, 0.0, 1.0)
    a, b, c = 1 - 0.983729 * y, 0.0245786 - 0.4329510 * y, -0.000090537 - 0.238081 * y
    x = (-b + np.sqrt(np.maximum(b * b - 4 * a * c, 0))) / (2 * np.maximum(a, 1e-4))
    return np.maximum(x @ np.linalg.inv(_IN).T, 0) * 0.6


def szenenwert(ziel):
    """Zielfarbe im Spielbild (sRGB 0 … 1) -> Szenenwert, aus dem Belichtung und Malstil (anime.grade) sie machen"""
    st = stil('krater')
    ziel = np.asarray(ziel, float)
    d = ziel.copy()
    for _ in range(30):
        lum = (d @ LUM)[..., None]
        col = ziel / (1 + smoothstep(0.35, 0.85, lum) * (np.array(st.get('licht', (1, 1, 1))) - 1)) - (1 - smoothstep(0.0, 0.45, lum)) * np.array(st['schatten'])
        l = (col @ LUM)[..., None]
        d = np.clip(l + (col - l) / st['saettigung'], 0, 1)
    return _aces_zurueck(_decode(d)) / st['belichtung']


def helligkeit(c):
    """L* einer Farbe (sRGB 0 … 1)"""
    y = _decode(np.asarray(c, float)) @ LUM
    return np.where(y > 0.008856, 116 * np.cbrt(y) - 16, 903.3 * y)


def heller(c, dl):
    """Farbe um dl (L*) heller oder dunkler, Farbton bleibt"""
    L = helligkeit(c); f = (np.maximum(L + dl, 1.0) + 16) / (L + 16)
    return np.clip(np.asarray(c) * np.asarray(f)[..., None] ** 1.18, 0, 1)


def misch(a, b, t):
    return a + (b - a) * np.asarray(t)[..., None]


# ---------------------------------------------------------------- Netz der Fugen

def pol(az, r):
    a = np.radians(az)
    return np.stack([r * np.sin(a), r * np.cos(a)], -1)


def azimut(x, y):
    return np.degrees(np.arctan2(x, y))


def ab(a, b):
    """Winkel a − b auf −180 … 180"""
    return (np.asarray(a) - b + 180.0) % 360.0 - 180.0


# Die Fugen: Art, Punkte (Azimut, Radius, halbe Breite in m). Entworfen in sieben Gruppen: Aus jeder kommt eine Fuge von
# der Mutterscholle her, öffnet sich im lebendigen Ring (15 bis 18,5 m) und verzweigt sich in zwei Arme, die spitz
# auslaufen und sich mit den Armen der Nachbarn überlappen: kein Ring, sondern Staffeln. Nahe einer Strahlrichtung (Gitter und
# Diagonalen des Bretts) läuft keine Fuge länger als 1,8 m (entwurf.py misst und sucht die Punkte)
#   glut   Glimmen bis 15 m, offen dahinter; haar: dünne, geschlossene Fuge ohne Glut
FUGEN = [
    # 1 Leitfuge in S-Form zum Glutauge, seine zwei Arme
    ('glut', [(46.0, 7.2, .02), (45.1, 9.2, .20), (32.5, 10.9, .27), (29.9, 13.4, .22), (20.7, 15.2, .42), (20.0, 16.4, .50)]),
    ('glut', [(12.0, 16.6, .50), (3.8, 17.5, .34), (351.9, 16.7, .22), (346.0, 17.9, .03)]),
    ('glut', [(33.0, 16.9, .50), (40.6, 17.0, .30), (47.5, 14.8, .18), (57.0, 15.9, .02)]),
    # 2 zur Schlotinsel
    ('glut', [(101.0, 7.9, .02), (94.0, 10.0, .19), (88.3, 11.9, .15), (85.6, 14.3, .26), (78.0, 16.0, .40)]),
    ('glut', [(78.0, 16.0, .40), (70.1, 16.0, .44), (60.7, 18.2, .24), (53.0, 17.7, .02)]),
    ('glut', [(78.0, 16.0, .40), (88.7, 16.9, .26), (100.2, 17.8, .32), (105.6, 15.9, .42), (112.8, 15.9, .46), (120.9, 16.4, .34), (128.5, 17.3, .22), (136.0, 17.9, .02)]),
    # 3
    ('glut', [(163.0, 7.4, .02), (154.0, 9.0, .18), (156.0, 11.6, .24), (147.6, 13.7, .20), (147.0, 15.8, .44)]),
    ('glut', [(147.0, 15.8, .44), (138.2, 16.0, .26), (131.0, 15.5, .02)]),
    ('glut', [(147.0, 15.8, .44), (156.0, 16.9, .40), (165.8, 17.2, .24), (176.0, 18.0, .02)]),
    # 4 im Südwesten; davor ist der Ring erloschen
    ('glut', [(224.0, 8.2, .02), (233.3, 9.7, .18), (229.8, 12.4, .22), (237.6, 14.5, .20), (238.0, 16.1, .44)]),
    ('glut', [(238.0, 16.1, .44), (228.5, 17.7, .26), (220.0, 17.0, .02)]),
    ('glut', [(238.0, 16.1, .44), (245.8, 16.2, .30), (256.8, 16.4, .36), (268.0, 17.9, .02)]),
    # 5 Fugenstern
    ('glut', [(279.0, 7.3, .02), (280.6, 9.1, .17), (284.7, 11.7, .25), (292.4, 13.4, .20), (292.0, 16.4, .40)]),
    ('glut', [(292.0, 16.4, .40), (283.2, 15.1, .28), (272.2, 16.2, .16), (263.0, 15.6, .02)]),
    ('glut', [(292.0, 16.4, .40), (301.9, 17.0, .30), (310.4, 17.4, .22), (318.0, 18.1, .02)]),
    # 6
    ('glut', [(330.0, 8.1, .02), (340.4, 9.5, .19), (336.7, 12.1, .15), (338.6, 14.2, .24), (335.0, 15.9, .42)]),
    ('glut', [(335.0, 15.9, .42), (326.5, 17.5, .42), (317.2, 16.2, .22), (308.0, 15.6, .02)]),
    ('glut', [(335.0, 15.9, .42), (342.3, 16.2, .24), (351.0, 15.5, .02)]),
    # Rand der Mutterscholle, erloschen; und der erloschene Ring bei den gestürzten Säulen
    ('haar', [(46, 7.2, .05), (38, 6.0, .05), (12, 6.4, .03), (350, 5.4, .06), (330, 6.6, .04), (330, 8.1, .05)]),
    ('haar', [(330, 6.6, .05), (308, 5.6, .03), (281, 5.9, .06), (279, 7.3, .05)]),
    ('haar', [(281, 5.9, .06), (256, 5.1, .03), (229, 6.5, .05), (224, 8.2, .05)]),
    ('haar', [(229, 6.5, .05), (205, 5.3, .03), (180, 6.2, .05), (163, 5.8, .05), (163, 7.4, .05)]),
    ('haar', [(163, 5.8, .05), (140, 6.6, .03), (118, 5.6, .05), (100, 6.6, .05), (101, 7.9, .05)]),
    ('haar', [(100, 6.6, .05), (78, 5.5, .03), (58, 6.4, .05), (38, 6.0, .05)]),
    ('haar', [(176, 18.0, .03), (187, 17.0, .16), (198, 17.8, .11), (210, 17.2, .17), (220, 17.0, .03)]),
    ('haar', [(53, 17.7, .03), (48, 16.9, .05), (44, 16.5, .05)]), ('haar', [(136, 17.9, .03), (139, 17.0, .06), (140, 16.2, .05)]),
    ('haar', [(268, 17.9, .03), (272, 17.2, .06), (272, 16.4, .05)]), ('haar', [(318, 18.1, .03), (320, 17.2, .06), (320, 16.4, .05)]),
    ('haar', [(346, 17.9, .03), (342, 17.0, .06), (341, 16.2, .05)]),
]
# Fenster: Mitte (Azimut, Radius), Halbachsen, Richtung der langen Achse (Azimut): Glutauge, vor der Schlotinsel, Fugenstern
FENSTER = [(22, 16.5, 3.5, 1.30, 111), (111, 15.9, 1.9, 0.62, 22), (292, 16.6, 1.20, 0.55, 22)]
# Kruste in der Glut: Mitte, Halbachsen, Richtung. Sockel des Basaltbündels, dann treibende Schollen
INSELN = [(28, 16.9, 1.25, 0.66, 112)]
SCHOLLEN = [(16, 16.2, 0.62, 0.24, 68), (21, 17.1, 0.50, 0.20, 112), (13, 16.9, 0.36, 0.15, 22), (67, 16.9, 0.34, 0.14, 22), (110, 15.9, 0.40, 0.15, 68), (325, 16.8, 0.36, 0.14, 112)]
# erloschene Fugen der Altkruste (nur im Panorama): Linienzüge
ALTFUGEN = [[(62, 17.9), (64, 21.0), (57, 24.5), (62, 31)], [(96, 16.6), (93, 20), (99, 24), (94, 32)], [(128, 17.5), (121, 21), (127, 26), (122, 32)],
            [(166, 17.2), (169, 21.5), (162, 26.0), (168, 32)], [(198, 17.8), (194, 21.5), (201, 25.5), (196, 32)], [(229, 17.1), (236, 20.5), (230, 25), (237, 32)],
            [(256, 17.5), (263, 20.5), (257, 25), (264, 32)], [(301, 17.6), (297, 21.5), (304, 26), (299, 32)], [(4, 17.5), (357, 21), (3, 25), (357, 32)],
            [(326, 16.8), (332, 20.5), (327, 25.5), (333, 32)],
            [(57, 24.5), (76, 25.4), (99, 24)], [(99, 24), (112, 25.0), (127, 26)], [(162, 26), (181, 25.0), (201, 25.5)], [(201, 25.5), (216, 24.0), (230, 25)],
            [(257, 25), (281, 26.8), (304, 26)], [(304, 26), (314, 24.6), (327, 25.5)], [(3, 25), (30, 26.8), (57, 24.5)]]
SCHRITT = 0.15


def spline(P, per=40):
    """Catmull-Rom durch die Punkte, dicht"""
    P = np.asarray(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []
    for i in range(len(P) - 1):
        a, b, c, d = Q[i:i + 4]
        t = np.linspace(0, 1, per, endpoint=False)[:, None]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [P[-1:]])


def gleichmaessig(P, weit):
    """Linienzug in gleichen Schritten; dazu die Lage jedes Punkts entlang (m) und die Länge"""
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]
    t = np.linspace(0, s[-1], max(int(round(s[-1] / weit)), 2) + 1)
    return np.stack([np.interp(t, s, P[:, a]) for a in range(P.shape[1])], -1), t, s[-1]


def linie(k, art, Q):
    """Fuge k: Punkte in gleichen Schritten, halbe Breite (schwankt), Weg entlang; zwischen den Stützpunkten leicht
    gekrümmt: nirgends gerade"""
    Q = np.array(Q, float)
    P, m, L = gleichmaessig(spline(np.c_[pol(Q[:, 0], Q[:, 1]), Q[:, 2]]), SCHRITT)
    P, hw = P[:, :2], np.maximum(P[:, 2], 0.0)
    hw = (0.62 if art == 'haar' else 1.04) * hw * (1 + 0.35 * N1(m / 1.7 + 31 * k, 0.5) + 0.15 * N2(m / 0.7 + 17 * k, 0.5))
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    frei = smoothstep(0, 0.8, m) * smoothstep(0, 0.8, L - m)
    P = P + np.c_[-T[:, 1], T[:, 0]] * (0.24 * N3(m / 2.1 + 13 * k, 0.5) * frei)[:, None]
    return dict(art=art, P=P, hw=hw, m=m, L=L)


class Netz:
    """Die Fugen als Linienzüge mit Breite, Glut und Phase"""

    def __init__(self, fugen=None):
        fugen = fugen or FUGEN
        self.linien = [linie(k, a, Q) for k, (a, Q) in enumerate(fugen)]
        # Weg bis zum Glutauge (m), stetig, wo Fugen zusammenhängen: Die Welle wandert darauf zu. Jede Gruppe beginnt an
        # ihrem Knoten mit dem Bogen bis zum Glutauge
        for l, (a, Q) in zip(self.linien, fugen):
            az, r = Q[-1][:2] if Q[0][2] < 0.1 else Q[0][:2]   # Ende am Knoten der Gruppe
            l['weg'] = 17.0 * math.radians(abs(float(ab(az, 22)))) + (l['L'] - l['m'] if Q[0][2] < 0.1 else l['m'])

    def punkte(self, art):
        return [l for l in self.linien if l['art'] == art]


def _naechste(x, y, l, weit=4.0, block=20000):
    """Abstand zur Linie l minus halbe Breite dort und Nummer des nächsten Punkts; weiter als weit: 99"""
    P, hw = l['P'], l['hw']
    out, nr = np.full(len(x), 99.0), np.zeros(len(x), int)
    nah = np.flatnonzero((x > P[:, 0].min() - weit) & (x < P[:, 0].max() + weit) & (y > P[:, 1].min() - weit) & (y < P[:, 1].max() + weit))
    A, E = P[:-1], np.diff(P, axis=0); EE = (E ** 2).sum(1)
    for i in range(0, len(nah), block):
        t = nah[i:i + block]
        dx, dy = x[t, None] - A[None, :, 0], y[t, None] - A[None, :, 1]
        u = np.clip((dx * E[:, 0] + dy * E[:, 1]) / EE, 0, 1)
        d = np.hypot(dx - u * E[:, 0], dy - u * E[:, 1]) - (hw[:-1] + u * np.diff(hw))
        j = d.argmin(1); r = np.arange(len(t))
        out[t] = d[r, j]; nr[t] = j + (u[r, j] > 0.5)
    return out, nr


def _smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def _hash(cx, cy, seed):
    h = (cx * 374761393 + cy * 668265263 + seed * 1274126177) & 0xffffffff
    out = []
    for k in range(4):
        h = ((h ^ (h >> 13)) * 1274126177 + k * 1013904223) & 0xffffffff
        out.append(((h ^ (h >> 16)) & 0xffff) / 65535.0)
    return out


def kantig(x, y, zelle, seed):
    """Rauschen aus ebenen Stücken mit Knicken (−1 … 1): Die Ufer brechen in Kanten, nicht in Wellen"""
    gx, gy = np.floor(x / zelle).astype(np.int64), np.floor(y / zelle).astype(np.int64)
    best, h = np.full(x.shape, np.inf), np.zeros(x.shape)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            r = _hash(gx + dx, gy + dy, seed)
            px, py = (gx + dx + 0.1 + 0.8 * r[0]) * zelle, (gy + dy + 0.1 + 0.8 * r[1]) * zelle
            d2 = (x - px) ** 2 + (y - py) ** 2
            a = r[2] * 2 * np.pi
            hp = 1.1 * (r[3] - 0.5) + 1.2 * (np.cos(a) * (x - px) + np.sin(a) * (y - py)) / zelle
            m = d2 < best
            best, h = np.where(m, d2, best), np.where(m, hp, h)
    return h


def oval(x, y, az, r, a, b, richtung, rau=0.13):
    """Feld einer länglichen Form (m, negativ innen), Rand kantig"""
    c = pol(az, r); w = math.radians(richtung); e = np.array([math.sin(w), math.cos(w)])
    u, v = (x - c[0]) * e[0] + (y - c[1]) * e[1], -(x - c[0]) * e[1] + (y - c[1]) * e[0]
    q = np.hypot(u / a, v / b) * (1 + rau * kantig(x, y, 0.9 * b + 0.25, int(az)) + 0.4 * rau * N5(x * 1.3, y * 1.3 + az))
    return (q - 1) * b * (0.45 + 0.55 * np.minimum(q, 1.6))


class Feld: pass


_NETZ = {}
def netz():
    if not _NETZ:
        _NETZ['n'] = Netz()
    return _NETZ['n']


def _altlinien():
    if 'alt' not in _NETZ:
        _NETZ['alt'] = []
        for k, A in enumerate(ALTFUGEN):
            P, m, L = gleichmaessig(spline(pol(*np.array(A, float).T)), 0.3)
            _NETZ['alt'].append(dict(P=P + 0.45 * np.c_[N1(m / 2.1 + 9 * k, 0.5), N1(m / 2.1 + 9 * k, 7.5)], hw=0.12 * (1 + 0.6 * N2(m / 2.5 + 5 * k, 0.5))))
    return _NETZ['alt']


def felder(x, y, n=None):
    """An den Stellen (x, y): d Abstand zum Rand der Glut (m, negativ darin), hw halbe Breite der Fuge dort, weg (Phase, m),
    haar Abstand zur erloschenen Fuge, alt dasselbe zu denen der Altkruste (nur Panorama), r, az"""
    n = n or netz()
    x, y = np.asarray(x, float).ravel(), np.asarray(y, float).ravel()
    f = Feld(); f.r, f.az = np.hypot(x, y), azimut(x, y)
    d, hw, weg, best = (np.full(len(x), v) for v in (99.0, 0.2, 0.0, 99.0))
    f.haar, f.alt = np.full(len(x), 99.0), np.full(len(x), 99.0)
    nah = np.flatnonzero((f.r > 3.5) & (f.r < 23.0))
    xn, yn = x[nah], y[nah]
    for l in n.punkte('glut'):
        di, nr = _naechste(xn, yn, l)
        d[nah] = _smin(d[nah], di, 0.26)
        b = di < best[nah]; best[nah[b]] = di[b]; hw[nah[b]] = l['hw'][nr[b]]; weg[nah[b]] = l['weg'][nr[b]]
    for F in FENSTER:
        di = oval(xn, yn, *F)
        d[nah] = _smin(d[nah], di, 0.26); hw[nah] = np.maximum(hw[nah], 0.62 * F[3] * smoothstep(0.9, -0.5, di))   # stetig, sonst endet der Kern an einer Schnittkante
    # Ufer: links und rechts für sich gebrochen, an schmalen Stellen weniger
    # (gemittelt: an den Grenzen der ebenen Stücke eine kurze Schräge statt eines Sprungs, sonst steht dort eine Treppe)
    d[nah] += np.minimum(0.13, 0.40 * hw[nah]) * sum(kantig(xn + a, yn + b, 1.25, 5) for a, b in ((0, 0), (0.11, 0.05), (-0.11, -0.05), (-0.05, 0.11), (0.05, -0.11))) / 5
    f.scholle = np.full(len(x), 99.0)
    for S in SCHOLLEN:
        f.scholle[nah] = np.minimum(f.scholle[nah], oval(xn, yn, *S))
    for I in INSELN:
        d[nah] = np.maximum(d[nah], -oval(xn, yn, *I))
    f.d, f.hw, f.weg = d, hw, weg
    for l in n.punkte('haar'):
        di, _ = _naechste(xn, yn, l); f.haar[nah] = np.minimum(f.haar[nah], di)
    fern = np.flatnonzero((f.r > 15.0) & (f.r < 40.0))
    for l in _altlinien():
        di, _ = _naechste(x[fern], y[fern], l); f.alt[fern] = np.minimum(f.alt[fern], di)
    return f


def hitze(r, az):
    """Glut je Stelle: 0 Glimmen (bis 15 m) … 1 offen (ab 16 m); kalt: 1 jenseits des lebendigen Rings"""
    return smoothstep(15.0, 16.0, r), smoothstep(18.6, 19.4, r)


def glutfarbe(f, kern):
    """Zielfarbe der Glut (kern: im Kern, sonst am Rand)"""
    heiss, kalt = hitze(f.r, f.az)
    P = PALETTE
    a = misch(P['glimm'], P['glut'], heiss) if kern else misch(P['glimmrand'], P['glutmitte'], heiss)
    return misch(a, P['altdunkel'] if kern else P['erloschen'], kalt)


# ---------------------------------------------------------------- Platten und Farbe des Sees

RASTER, WEITE = 0.125, 40.0


class Kruste:
    """Platten auf einem Raster: Nummer, Abstand zum Rand und seine Richtung, je Platte Mitte und Zufall"""

    def __init__(self):
        n = int(2 * WEITE / RASTER) + 1
        g = np.linspace(-WEITE, WEITE, n)
        X, Y = np.meshgrid(g, g)
        f = felder(X, Y)
        rand = np.minimum(np.minimum(f.d, f.haar), f.alt).reshape(n, n)
        frei = rand > 0.10
        nr = np.zeros((n, n), int); zahl = 0
        for s in np.flatnonzero(frei.ravel()):   # Flutfüllung je Platte
            if nr.flat[s]:
                continue
            zahl += 1; stapel = [s]; nr.flat[s] = zahl
            while stapel:
                p = stapel.pop(); i, j = divmod(p, n)
                for a, b in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
                    if 0 <= a < n and 0 <= b < n and frei[a, b] and not nr[a, b]:
                        nr[a, b] = zahl; stapel.append(a * n + b)
        for _ in range(12):   # Ränder der nächsten Platte zuschlagen
            for ax in (0, 1):
                for s in (1, -1):
                    q = np.roll(nr, s, ax); nr = np.where(nr == 0, q, nr)
        self.n, self.nr = n, nr
        flaeche = np.bincount(nr.ravel(), minlength=zahl + 1) * RASTER ** 2
        zx = np.bincount(nr.ravel(), X.ravel(), zahl + 1) / np.maximum(flaeche / RASTER ** 2, 1)
        zy = np.bincount(nr.ravel(), Y.ravel(), zahl + 1) / np.maximum(flaeche / RASTER ** 2, 1)
        self.flaeche, self.mitte = flaeche, np.c_[zx, zy]
        rng = np.random.default_rng(12)
        self.z = rng.uniform(0, 1, (zahl + 1, 6))
        e = np.clip(rand, 0, 3.0)
        for _ in range(3):   # etwas glätten
            e = (e + np.roll(e, 1, 0) + np.roll(e, -1, 0) + np.roll(e, 1, 1) + np.roll(e, -1, 1)) / 5
        gy, gx = np.gradient(e, RASTER)
        self.gx, self.gy = gx, gy

    def an(self, x, y):
        i = np.clip(np.round((np.asarray(y) + WEITE) / RASTER).astype(int), 0, self.n - 1)
        j = np.clip(np.round((np.asarray(x) + WEITE) / RASTER).astype(int), 0, self.n - 1)
        return self.nr[i, j], self.gx[i, j], self.gy[i, j]


_KRUSTE = {}
def kruste():
    if not _KRUSTE:
        _KRUSTE['k'] = Kruste()
    return _KRUSTE['k']


SCHATTEN = []    # (x, y, Halbmesser, Stärke): Fuss von Blöcken und Inseln (szene.py trägt sie ein)


def see_farbe(x, y, f=None):
    """Gemalte Farbe der Kruste (sRGB-Zielwert), ohne Dunst"""
    x, y = np.asarray(x, float).ravel(), np.asarray(y, float).ravel()
    f = f or felder(x, y)
    P, K = PALETTE, kruste()
    nr, gx, gy = K.an(x, y)
    z, mitte, gross = K.z[nr], K.mitte[nr], np.sqrt(np.maximum(K.flaeche[nr], 1.0))
    r = f.r + 0.5 * N3(x * 0.3, y * 0.3)
    col = misch(P['kruste'], P['kruste2'], z[:, 0])
    col = misch(col, misch(P['ring1'], P['tonfeld'], z[:, 0]), smoothstep(14.4, 16.2, r))
    col = misch(col, misch(P['alt'], P['altmitte'], 0.25 + 0.75 * z[:, 0]), smoothstep(17.6, 20.0, r))
    col = misch(col, P['altmitte'], 0.5 * smoothstep(20.5, 25.0, r))
    # Ton je Platte: leicht gekippt, grosse Aschewehen, Stricklava in Bögen
    w = z[:, 1] * 2 * np.pi
    kipp = ((x - mitte[:, 0]) * np.cos(w) + (y - mitte[:, 1]) * np.sin(w)) / gross
    dl = 2.6 * np.clip(kipp, -1, 1) + 2.2 * (z[:, 2] - 0.5) + 2.4 * fbm(N4, x * 0.17 + 5 * z[:, 3], y * 0.17, 2)
    a = z[:, 3] * 2 * np.pi
    zx, zy = mitte[:, 0] + 0.95 * gross * np.cos(a), mitte[:, 1] + 0.95 * gross * np.sin(a)
    rho = np.hypot(x - zx, y - zy) + 0.55 * N5(x * 0.35, y * 0.35)
    bogen = smoothstep(0.15, 0.5, z[:, 4]) * smoothstep(0.30, 0.55, rho / gross) * smoothstep(0.98, 0.74, rho / gross) * smoothstep(-0.15, 0.35, N6(x * 0.22 + 7 * z[:, 5], y * 0.22) + 0.2)
    dl = dl + 2.1 * bogen * np.sin(rho * 2 * np.pi / 0.95)
    dl = dl * smoothstep(1.2, 4.0, f.r)   # am Nadir zöge der Pinsel sonst Strahlen
    # gewölbt: zum Sternenlicht geneigte Ränder heller, abgewandte dunkler
    rand = np.minimum(np.minimum(f.d, f.haar), f.alt)
    kante = np.exp(-np.maximum(rand, 0) / 0.55)
    dl = dl - 3.5 * kante * (gx * STERN[0] + gy * STERN[1]) / math.hypot(STERN[0], STERN[1]) - 1.2 * kante
    col = heller(col, dl)
    feld = smoothstep(0.16, 0.34, fbm(N6, x * 0.20 + 11, y * 0.20 - 3, 2)) * smoothstep(0.5, 1.3, rand) * smoothstep(3.0, 6.0, f.r)
    col = misch(col, heller(col, -4.0) * np.array([0.98, 0.98, 1.03]), 0.75 * feld)
    # Schwefel an Schlot und gestürzten Säulen liegt in der Kulisse; hier Widerschein der Glut auf der Kruste
    heiss, kalt = hitze(f.r, f.az)
    dd = np.maximum(f.d, 0)
    warm = (0.50 * np.exp(-dd / 0.20) * (1 - heiss) + (0.62 * np.exp(-dd / 0.45) + 0.16 * np.exp(-dd / 1.5)) * heiss) * (1 - kalt)
    col = misch(col, P['saum'], np.clip(warm, 0, 1))
    for sx, sy, sr, st in SCHATTEN:
        q = np.hypot(x - sx, y - sy)
        nah = q < 2.2 * sr
        if nah.any():
            col[nah] = misch(col[nah], P['altdunkel'], st * smoothstep(1.7 * sr, 0.8 * sr, q[nah]))
    # Fugen weich darunter: Die scharfe Form zeichnet das Spiel
    col = misch(col, P['haar'], 0.8 * smoothstep(0.05, -0.03, f.haar))
    col = misch(col, P['erloschen'], smoothstep(0.10, -0.06, f.alt))
    col = misch(col, P['ufer'], smoothstep(0.16, 0.02, f.d))
    return misch(col, misch(glutfarbe(f, False), glutfarbe(f, True), smoothstep(-0.05, -0.25, f.d)), smoothstep(0.02, -0.06, f.d))


# ---------------------------------------------------------------- Flächen der Glut (Kulisse und Entwurf)

def breite_ufer(x, y):
    """Dunkles Ufer als Pinselstrich wechselnder Breite (m)"""
    return 0.060 + 0.045 * (N5(x * 0.8 + 3, y * 0.8) + 0.5)


def breite_saum(x, y, heiss):
    """Warme Plattenkante: nur streckenweise, an den Enden spitz (m, negativ: keiner)"""
    return (0.10 + 0.07 * heiss) * np.clip(2.6 * N6(x * 0.26 - 9, y * 0.26) + 0.35, -1, 1.25)


def kernfeld(f, x, y):
    """Negativ im hellen Kern der Glut"""
    return f.d + f.hw * (0.42 + 0.34 * N3(x * 0.7, y * 0.7 + 4))


def flaechen(x, y, f):
    """Art je Stelle: 0 Kruste, 1 Saum, 2 Ufer, 3 Glut am Rand, 4 Kern, 5 Haarfuge, 6 treibende Scholle"""
    heiss, kalt = hitze(f.r, f.az)
    u = breite_ufer(x, y)
    s = breite_saum(x, y, heiss) * (1 - kalt)
    art = np.zeros(len(f.d), int)
    art[(f.haar < 0) & (f.d > 0)] = 5
    art[(f.d >= u) & (f.d < u + s)] = 1
    art[(f.d >= 0) & (f.d < u)] = 2
    art[f.d < 0] = 3
    art[(f.d < 0) & (kernfeld(f, x, y) < 0)] = 4
    art[(f.d < 0) & (f.scholle < 0)] = 6
    return art


# ---------------------------------------------------------------- Hang, Rand

# Rand des Kraters: Azimut, Höhe über dem Horizont flach gesehen (Grad), Abstand (m), Fuss des Hangs (m)
#   A Sattel 335–035, B Feuertreppe 035–125, C Rinnenhang 125–200, D Feuernische 200–290, E Stiller Hang 290–335
RAND = np.array([(0, 0.55, 84, 37.5), (14, 0.9, 85, 38), (30, 1.4, 88, 39), (42, 2.7, 97, 38), (56, 3.2, 102, 36.5), (70, 3.9, 105, 37), (84, 3.4, 103, 38.5), (98, 3.7, 103, 37),
                 (112, 3.0, 99, 38), (126, 2.4, 94, 39.5), (140, 2.1, 92, 38), (158, 2.4, 93, 37), (174, 1.8, 91, 38.5), (190, 2.1, 91, 39), (204, 2.9, 94, 38), (218, 3.3, 99, 40),
                 (232, 2.8, 104, 44), (246, 2.6, 105, 46.5), (260, 2.9, 104, 44.5), (274, 3.4, 99, 40), (288, 2.6, 93, 38), (302, 1.7, 88, 37.5), (316, 1.2, 86, 38.5), (330, 1.5, 86, 38),
                 (344, 0.9, 84, 37)], float)
# Terrassen: Azimut der Mitte, halbe Breite (Grad), Lage am Hang bei der Mitte (0 Fuss … 1 Rand), Steigung (je 10°), Stufe (m), Lehm an der Kante (0 … 1)
TERRASSEN = [(20, 20, 0.34, 0.03, 1.1, 0.1), (346, 17, 0.52, -0.02, 0.9, 0.1),
             (58, 22, 0.22, 0.045, 3.0, 0.5), (80, 24, 0.50, 0.045, 3.4, 0.6), (104, 24, 0.74, 0.03, 3.2, 0.7), (112, 15, 0.30, -0.04, 1.9, 0.4),
             (160, 38, 0.56, 0.008, 2.6, 0.5),
             (222, 20, 0.44, -0.05, 2.8, 0.7), (246, 32, 0.63, 0.0, 3.6, 1.0), (270, 20, 0.42, 0.05, 2.6, 0.7), (246, 26, 0.27, 0.0, 1.6, 0.4), (250, 30, 0.90, 0.01, 2.0, 1.0),
             (312, 22, 0.38, 0.02, 1.0, 0.1)]
# Rinnen: Azimut, Tiefe (m), halbe Breite am Rand (Grad), Kerbe im Rand
RINNEN = [(134, 2.0, 2.4, 0), (146, 3.4, 3.2, 1), (157, 1.7, 2.2, 0), (168, 3.0, 2.9, 0), (181, 3.6, 3.3, 1), (193, 2.0, 2.4, 0), (51, 1.5, 2.2, 0), (91, 1.4, 2.2, 0), (209, 1.5, 2.4, 0), (285, 1.3, 2.4, 0), (325, 0.9, 3.4, 0)]


def _rundum(az, spalte):
    """Werte aus RAND rundum, glatt (kubisch nach Catmull-Rom)"""
    A = np.r_[RAND[-2:, 0] - 360, RAND[:, 0], RAND[:3, 0] + 360]; W = np.r_[RAND[-2:, spalte], RAND[:, spalte], RAND[:3, spalte]]
    az = np.asarray(az, float) % 360.0
    i = np.clip(np.searchsorted(A, az, 'right') - 1, 1, len(A) - 3)
    t = (az - A[i]) / (A[i + 1] - A[i])
    m0, m1 = (W[i + 1] - W[i - 1]) / (A[i + 1] - A[i - 1]) * (A[i + 1] - A[i]), (W[i + 2] - W[i]) / (A[i + 2] - A[i]) * (A[i + 1] - A[i])
    return (2 * t ** 3 - 3 * t ** 2 + 1) * W[i] + (t ** 3 - 2 * t ** 2 + t) * m0 + (3 * t ** 2 - 2 * t ** 3) * W[i + 1] + (t ** 3 - t ** 2) * m1


def _um(az, r, n, massstab, versatz=0.0):
    """Rauschen in der Ebene (nahtlos rundum), massstab in m"""
    a = np.radians(az); return n(r * np.sin(a) / massstab + versatz, r * np.cos(a) / massstab - versatz)


def randlinie(az):
    """Abstand und Höhe des Randes, Fuss des Hangs"""
    R = _rundum(az, 2) + 2.2 * _um(az, 90.0, N2, 13.0)
    grad = _rundum(az, 1) + 0.28 * _um(az, 90.0, N3, 16.0, 3.0) + 0.16 * _um(az, 90.0, N4, 6.0, 5.0)
    fuss = _rundum(az, 3) + 1.3 * _um(az, 38.0, N1, 7.0)
    return R, 4.8 + np.tan(np.radians(grad)) * (R + 27.6), fuss


def hang(az, r):
    """Höhe des Hangs (z) und t (0 Fuss … 1 Rand), rinne (0 … 1, nur die Sohle) und die nächste Abbruchkante: lage (−1 Fuss …
    1 Lippe), gewicht (0 … 1), lehm (0 … 1)"""
    az, r = np.broadcast_arrays(np.asarray(az, float), np.asarray(r, float))
    R, zr, fuss = randlinie(az)
    t = (r - fuss) / (R - fuss)
    u = np.clip(t, 0, 1)
    H = zr - SEE
    form = 0.80 * u ** 1.28 + 0.20 * u ** 3.0            # hohl: unten flach, zum Rand steiler
    z = H * form
    lehm, kl, kw = np.zeros(z.shape), np.full(z.shape, -99.0), np.zeros(z.shape)
    for a, b, lage, steig, hoch, l in TERRASSEN:
        w = ab(az, a); weg = smoothstep(b, 0.55 * b, np.abs(w))
        if not (weg > 0).any():
            continue
        c = lage + steig * w / 10.0 + 0.030 * _um(az, 70.0, N5, 7.0, a) + 0.012 * kantig(np.radians(az) * 70.0, np.full(az.shape, a), 3.2, 3)
        # Stufe: davor eine fast ebene Bank, dann die Kante
        br = 0.009 + 0.0035 * hoch
        k = smoothstep(c - br, c + br, u) - smoothstep(c - 0.20, c + br, u) * 0.55 - smoothstep(c - br, c + 0.22, u) * 0.45
        z = z + hoch * weg * k
        s = (u - c) / br; nah = (np.abs(s) < 6) & (weg * smoothstep(7, 1, np.abs(s)) > kw * smoothstep(7, 1, np.abs(kl)))
        kl, kw, lehm = np.where(nah, s, kl), np.where(nah, weg, kw), np.where(nah, l, lehm)
    rinne = np.zeros(z.shape)
    for a, tief, b, kerbe in RINNEN:
        w = ab(az, a) + 2.6 * N2(u * 2.9 + a, 0.5) + 0.8 * N4(u * 8.0 + a, 0.5)
        br = b * (0.22 + 0.60 * u)
        s = np.maximum(0, 1 - np.abs(w) / br)
        auf = smoothstep(0.02, 0.30, u) * (1 - (0.0 if kerbe else 0.85) * smoothstep(0.62, 0.95, u))
        # runde Mulde, höchstens 1,7 m tief: Steile Wangen sind für das Netz des Panoramas ein Tiefensprung und wandern
        # beim Schwanken der Kamera falsch (Wald, Ticket 07); die Rinne trägt vor allem ihre Farbe
        z = z - 0.47 * tief * auf * s * s * (3 - 2 * s)
        # Fächer an der Mündung
        z = z + 0.33 * tief * np.exp(-(w / (2.2 * b)) ** 2) * np.exp(-((u - 0.06) / 0.075) ** 2)
        rinne = np.maximum(rinne, auf * smoothstep(0.62, 0.90, s))
    z = z + (0.55 * _um(az, r, N3, 9.0) + 0.22 * _um(az, r, N4, 3.6)) * smoothstep(0.0, 0.25, u) * smoothstep(1.0, 0.9, u)
    z = SEE + np.where(t <= 0, 0.0, z)
    # jenseits des Rands fällt das Land sanft ab
    aussen = np.maximum(r - R, 0)
    z = np.where(t > 1, zr - 7.0 * (1 - np.exp(-aussen / 22.0)) + (z - SEE - H) * 0, z)
    # Kamerakegel der Spec
    grenze = np.where(r < 40, -6.0, -6.0 + 0.30 * (r - 40)) - 0.15
    z = np.where((r < 64) & (z > grenze - 1.0), grenze - np.exp(-(z - grenze + 1.0)), z)
    return z, t, rinne, kl, kw, lehm


def ort(az, t):
    """Punkt am Hang (Blender-Koordinaten) bei Azimut und Lage t"""
    R, _, fuss = randlinie(np.asarray(az, float)); r = fuss + t * (R - fuss)
    return np.r_[pol(az, float(r)), hang(az, r)[0]]


# Feuernester: Azimut, Lage am Hang (0 … 1), Breite des Glutbetts (m), Zungen. 38 in fünf Gruppen, 6 Brücken
NESTER = [  # A Sattel: tief am Hang, Pause unter dem Kegel (000 bis 010)
          (341, .12, 1.5, 2), (354, .20, 1.3, 1), (11.5, .17, 1.4, 2), (27, .10, 1.5, 2),
          # B Feuertreppe: Schräge von links unten nach rechts oben
          (43, .10, 2.4, 3), (49, .16, 3.4, 5), (56, .12, 1.5, 2), (61, .26, 2.3, 3), (67, .34, 3.5, 5), (73, .27, 1.4, 2), (79, .45, 2.2, 3), (86, .56, 3.1, 5), (93, .50, 1.4, 1), (99, .63, 2.1, 3),
          (108, .72, 2.0, 3), (117, .68, 1.3, 1),
          # C Rinnenhang: in den Mündungen
          (133, .13, 2.1, 3), (145, .10, 2.5, 3), (148, .30, 1.3, 1), (157, .14, 2.0, 3), (168, .11, 2.3, 3), (180, .09, 2.5, 3), (183, .34, 1.3, 1), (193, .15, 1.5, 2),
          # D Feuernische: offener Bogen
          (207, .24, 1.5, 2), (216, .36, 2.2, 3), (224, .22, 2.4, 3), (232, .44, 2.1, 3), (239, .13, 3.3, 5), (249, .50, 1.4, 1), (256, .11, 3.0, 5), (264, .42, 2.2, 3), (272, .25, 2.3, 3), (281, .35, 1.5, 2),
          # E Stiller Hang: klein, hoch, fern
          (297, .58, 1.3, 1), (307, .66, 1.2, 1), (319, .54, 1.3, 1), (327, .62, 1.2, 1),
          # Brücken
          (125, .42, 1.4, 1), (163, .62, 1.2, 1), (200, .55, 1.3, 1), (290, .20, 1.5, 2), (313, .16, 1.4, 1), (36, .38, 1.3, 1)]


_NESTER = {}
def nester():
    """Nester mit Ort, Bett und Helligkeit"""
    if 'n' not in _NESTER:
        L = []
        for k, (az, t, b, g) in enumerate(NESTER):
            p = ort(az, t)
            L.append(dict(az=az, t=t, b=b, g=g, p=p, hell=float(np.interp(t, (0.1, 0.75), (1.0, 0.72))), nr=k))
        _NESTER['n'] = L
    return _NESTER['n']


def hang_farbe(az, r, z, t, rinne, kl, kw, lehm, N):
    """Gemalte Farbe des Hangs (sRGB-Ziel). N: Normalen; kl, kw, lehm: nächste Abbruchkante (hang)"""
    P = PALETTE
    a = np.radians(az); x, y = r * np.sin(a), r * np.cos(a); bogen = a * 70.0
    u = np.clip(t, 0, 1)
    innen = np.stack([-np.sin(a), -np.cos(a), np.zeros(len(a))], -1)
    stern = N @ STERN
    # Nachtsand in drei Tönen: Bänke hell, abgewandte und obere Flächen dunkel
    w = 0.60 - 0.50 * u + 0.34 * _um(az, r, N1, 24.0) + 1.1 * (stern - 0.72)
    col = misch(P['sandtief'], P['sandmitte'], smoothstep(0.05, 0.20, w))
    col = misch(col, P['sand'], smoothstep(0.34, 0.50, w))
    col = misch(col, P['schleier'], 0.40 * smoothstep(0.84, 0.95, stern) * smoothstep(0.3, 0.7, u))
    # Abbruchkanten, gezeichnet: Schatten auf der Bank davor, dunkle Wand mit ein, zwei gebrochenen Lehmlagen, helle Lippe
    s = kl + 0.22 * kantig(bogen, z, 2.4, 7)
    bruch = smoothstep(-0.12, 0.12, N5(bogen / 7.5, 3.3) + 0.5 * N4(bogen / 2.6, 8.1) + 0.45 * lehm - 0.12)
    wand = kw * smoothstep(-1.15, -0.95, s) * smoothstep(1.12, 0.95, s)
    col = misch(col, P['sandtief'], 0.55 * kw * smoothstep(-5.0, -1.2, s) * (s < 0))
    col = misch(col, P['sandtief'], 0.92 * wand)
    oben, unten = smoothstep(0.28, 0.36, s) * smoothstep(0.90, 0.82, s), smoothstep(-0.34, -0.27, s) * smoothstep(-0.02, -0.09, s)
    col = misch(col, P['lehm'], np.clip(lehm * 1.15, 0, 1) * kw * bruch * 0.88 * oben)
    col = misch(col, misch(P['sandmitte'], P['lehm'], 0.5), np.clip(lehm * 1.15, 0, 1) * kw * bruch * 0.80 * unten)
    col = misch(col, misch(P['sand'], P['lehm'], 0.45), 0.75 * kw * smoothstep(0.98, 1.10, s) * smoothstep(1.9, 1.35, s))
    col = misch(col, P['sandtief'], 0.60 * rinne)
    # Lichthöfe der Nester: drei Töne, hangaufwärts gestreckt; Wände, die das Feuer nicht sehen, bleiben dunkel
    hof = np.zeros(len(r))
    for n in nester():
        nah = np.flatnonzero(np.abs(ab(az, n['az'])) < 14)
        if not len(nah):
            continue
        q = np.c_[x[nah], y[nah], z[nah]]; d = n['p'] + [0, 0, 0.5 + 0.30 * n['b']] - q
        rad = -innen[nah][:, :2]; laengs = -(d[:, 0] * rad[:, 0] + d[:, 1] * rad[:, 1]); quer = np.sqrt(np.maximum((d[:, :2] ** 2).sum(1) - laengs ** 2, 0))
        weit = 1.5 + 1.45 * n['b']
        e = np.hypot(quer / 1.35, np.where(laengs > 0, laengs / 1.45, laengs / 0.85)) / weit
        e = e * (1 + 0.20 * _um(az[nah], r[nah], N5, 2.4, n['nr']) + 0.10 * kantig(x[nah], y[nah], 1.3, n['nr']))
        nl = (N[nah] * d).sum(1) / np.maximum(np.linalg.norm(d, axis=1), 1e-6)
        h = n['hell'] * np.exp(-1.15 * e ** 1.35) * np.clip(0.40 + 1.15 * nl, 0, 1.2)
        hof[nah] = np.maximum(hof[nah], h) + 0.30 * np.minimum(hof[nah], h)
    col = misch(col, P['sand'], 0.9 * smoothstep(0.05, 0.20, hof))
    col = misch(col, P['hof'], 0.85 * smoothstep(0.20, 0.46, hof))
    col = misch(col, P['hofinnen'], smoothstep(0.52, 0.84, hof))
    # Hangfuss im Schein des Sees: kräftig und gebrochen unter den Gruppen B und D, sonst nur ein Hauch
    gruppe = np.maximum(smoothstep(50, 34, np.abs(ab(az, 78))), smoothstep(52, 36, np.abs(ab(az, 246))))
    fuss = smoothstep(0.13, 0.015, u + 0.05 * _um(az, r, N2, 6.0) + 0.02 * kantig(bogen, r, 2.2, 9)) * (0.34 + 0.66 * gruppe * smoothstep(-0.30, 0.20, N3(bogen / 9.0, 1.7)))
    col = misch(col, P['hof'], 0.80 * smoothstep(0.12, 0.42, fuss))
    col = misch(col, P['hangfuss'], smoothstep(0.62, 0.86, fuss))
    # Glutbetten und Russ
    for n in nester():
        nah = np.flatnonzero(np.abs(ab(az, n['az'])) < 9)
        if not len(nah):
            continue
        si, co = math.sin(math.radians(n['az'])), math.cos(math.radians(n['az']))
        dx, dy = x[nah] - n['p'][0], y[nah] - n['p'][1]
        laengs, quer = dx * si + dy * co, dx * co - dy * si
        b = 0.5 * n['b']
        rau = 1 + 0.20 * kantig(dx, dy, 0.5 * b + 0.2, 31 + n['nr'])
        bett = np.hypot(quer / b, laengs / (0.40 * b)) / rau
        russ = np.hypot((quer - 0.25 * laengs) / (0.95 * b), np.where(laengs > 0, laengs / (2.3 * b), laengs / (0.62 * b))) / rau
        C = col[nah]
        C = misch(C, P['russ'], 0.62 * smoothstep(1.25, 0.55, russ))
        C = misch(C, P['glutrand'], smoothstep(1.15, 1.0, bett))
        C = misch(C, P['glut'] if n['t'] < 0.45 else P['glutmitte'], smoothstep(0.94, 0.80, bett))
        col[nah] = C
    # Dunst: am Ufer warm (dicht in A und E), in C ein kühler Schleier im oberen Viertel
    dicht = 0.30 + 0.28 * np.maximum(smoothstep(40, 20, np.abs(ab(az, 5))), smoothstep(32, 14, np.abs(ab(az, 312)))) - 0.10 * smoothstep(45, 25, np.abs(ab(az, 80)))
    col = misch(col, P['dunst'], dicht * np.exp(-np.maximum(z - SEE, 0) / 2.6) * smoothstep(29.0, 40.0, r))
    return misch(col, P['schleier'], 0.22 * smoothstep(40, 26, np.abs(ab(az, 163))) * smoothstep(0.62, 0.95, u))


def ufer_farbe(x, y):
    """See jenseits der Altkruste (30 bis 40 m): Schein von Hang und Dunst"""
    f = Feld(); r, az = np.hypot(x, y), azimut(x, y)
    return 0.42 * smoothstep(27.0, 38.0, r) * (0.8 + 0.5 * _um(az, r, N2, 9.0))


# ---------------------------------------------------------------- Ferne: Nachtdünen, Kegel, Himmel

KEGEL = dict(az=5.0, weit=2600.0, hoch=4.6)   # Achse, Abstand, Gipfel über dem Horizont (Grad, vom Brett aus)


def himmel_farbe(az, el):
    """Gemalter Himmel (sRGB-Ziel) nach Azimut und Höhe (Grad): Verlauf, Schein hinter dem Kegel, Rauchfahne nach links"""
    P = PALETTE
    tief = misch(hexfarbe('#2A2150'), hexfarbe('#1A1540'), smoothstep(1.0, 26.0, el))
    col = misch(tief, hexfarbe('#0E0C26'), smoothstep(26.0, 78.0, el))
    schein = np.exp(-(ab(az, KEGEL['az']) / 46.0) ** 2) * np.exp(-np.maximum(el, 0) / 5.5) + 0.35 * np.exp(-np.maximum(el, 0) / 3.0)
    col = misch(col, hexfarbe('#5A2E58'), np.clip(schein, 0, 1))
    # Rauch: geformte Ballen in drei Tönen entlang einer Linie vom Gipfel nach links, breiter und dünner mit der Strecke
    nah = np.flatnonzero((el > 0.5) & (el < 10.5) & (ab(az, KEGEL['az']) < 12) & (ab(az, KEGEL['az']) > -80))
    if len(nah):
        A, E = ab(az[nah], KEGEL['az']), el[nah]
        rng = np.random.default_rng(8)
        hoehe = np.full(len(nah), -1.0); licht = np.zeros(len(nah)); dicht = np.zeros(len(nah))
        for i in range(150):   # erst steil aus dem Krater, dann flach nach links; Ballen in drei Grössen
            s = (i / 149.0) ** 1.3
            ma = -58.0 * s ** 1.15 - 0.15; me = KEGEL['hoch'] + 0.15 + 3.2 * (1 - math.exp(-s * 9.0)) + 0.9 * math.sin(5.5 * s) * s
            gross = (0.30 + 1.05 * s ** 0.55) * (1.0, 0.62, 0.40)[i % 3]; streu = (0.30 + 1.05 * s ** 0.55) * (0.15, 0.55, 0.85)[i % 3]
            ma += rng.normal(0, 1.5 * streu); me += rng.uniform(-0.55, 0.85) * streu
            q = np.hypot((A - ma) / (1.30 * gross), (E - me) / gross)
            h = np.sqrt(np.maximum(1 - q ** 2, 0)) * gross + (0.0, 0.12, 0.2)[i % 3]
            b = (q < 1) & (h > np.maximum(hoehe, 0))
            hoehe[b] = h[b]; licht[b] = (-(E - me) / gross)[b] * 0.9 + 0.55 * (1 - 3.2 * s) - 0.1; dicht[b] = 1 - smoothstep(0.55, 1.0, s)
        ton = misch(P['rauchtief'], P['rauch'], smoothstep(-0.75, -0.45, licht))
        ton = misch(ton, P['rauchwarm'], 0.9 * smoothstep(0.42, 0.72, licht))
        col[nah] = misch(col[nah], ton, smoothstep(0.0, 0.05, hoehe) * (0.25 + 0.75 * dicht) * smoothstep(-66, -46, A))
    return col


def duene_hoehe(az, r):
    """Nachtdünen hinter dem Rand: Kämme bei 320 bis 1100 m, flach gesehen bis rund 1,8°"""
    z = np.full(np.shape(r), -2.0)
    for k, (weit, grad) in enumerate(((330.0, 1.15), (560.0, 1.5), (980.0, 1.75))):
        kamm = weit * (1 + 0.10 * _um(az, 100.0, N3, 42.0, 9.0 * k))
        g = grad + 0.55 * _um(az, 100.0, N4, 34.0, 7.0 * k + 2) + 0.18 * _um(az, 100.0, N5, 12.0, 3.0 * k)
        h = 4.8 + np.tan(np.radians(np.maximum(g, 0.1))) * kamm
        d = (r - kamm) / (0.16 * kamm)
        z = np.maximum(z, h * np.exp(-np.where(d < 0, 0.9 * np.abs(d) ** 1.3, 2.2 * np.abs(d))) - 2.0)
    return z
