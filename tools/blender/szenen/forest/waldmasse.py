# Waldmasse (szene.py daneben): der gemalte Wald zwischen den Fichten des Spiels (R_NEAR) und der Ferne (ferne.py), als
# geschlossenes, zum Betrachter geneigtes Kronendach. Das Panorama liegt im Spiel auf einem groben Tiefennetz: Wo hinter
# einer Spitze plötzlich etwas viel Ferneres steht, verbiegt sich der Baum, sobald die Kamera schwankt (Ticket 07,
# .scratch/skybox-wald/diagnose-07.md). Darum steigt das Dach nach hinten an, sonst läge hinter einer Spitze von 3 m erst
# 15 m weiter wieder Wald (der Blick streift es mit 6 bis 20°). Zwischen den Kronen schliesst ein Schleier die Lücken: eine
# Fläche knapp unter den Spitzen, in die jede Krone nach unten ausläuft (ferne.py, mat_waldmasse). So steht jede Reihe dunkel
# vor dem helleren Fuss der nächsten, wie gemalt, ohne dass die Tiefe springt.
# Nur für die Kamera: Licht und Schatten in der Lichtung geben weiter die Bäume aus streuung() (szene.py).
import math
import numpy as np
from wald_lib import Perlin, smoothstep

W1, W2, W3 = Perlin(907), Perlin(911), Perlin(919)
INNEN, AUSSEN = 35.5, 92.0   # vorn schliesst er an die Fichten des Spiels an, hinten an die Ferne
# Spitzen der Kronen auf ebenem Grund: Abstand, Grad unter dem Horizont. Vorn Jungwuchs (der Waldmantel), nach hinten höher;
# die Oberkante bleibt unter den Nebelbänken und Rücken der Ferne
BLICK = ((35.5, 23.4), (37, 21.6), (40, 18.6), (45, 14.4), (50, 11.8), (55, 10.1), (60, 8.8), (67, 7.5), (76, 6.8), (92, 6.4))
GRUPPEN = 110                # Gruppen von zwei bis fünf grossen Kronen
TIEF = 3.0                   # so weit unter den Spitzen liegt der Schleier
SAUM = 1.6                   # er beginnt so weit hinter den vordersten Kronen: Sie stehen frei auf dem Boden


def dach(x, y, hang, frei=(), zurueck=0.0):
    """Höhe der Spitzen über dem Boden: nach dem Abstand, der Rand vorn ausgebuchtet, in Wellen höher und niedriger (quer
    zum Blick, nie in seiner Richtung), am Hang niedriger (er steigt schon selbst), um die Felsen des Hangs
    (frei: x, y, Halbmesser) offen. zurueck: so viel weiter hinten beginnt es (m)"""
    r, a = np.hypot(x, y), np.arctan2(x, y)
    s, c = np.sin(a), np.cos(a)
    bucht = 0.6 + 0.8 * W1(s * 9, c * 9) + 0.4 * W2(s * 23, c * 23)   # m
    X, G = np.array(BLICK, float).T
    R = np.linspace(X[0], X[-1], 111)
    hoch = 3.0 - R * np.tan(np.radians(np.interp(np.log(R), np.log(X), G))) + 13.0 + 0.055 * (R - 30.0)
    h = np.interp(r - (np.clip(bucht, 0, 1.4) + zurueck) * smoothstep(58.0, 40.0, r), R, hoch, left=0.0)
    h = h * (1 - 0.16 * hang) * (1 + (0.13 * W2(s * 5 + 3, c * 5) + 0.07 * W3(s * 14, c * 14)) * smoothstep(42.0, 60.0, r))
    for fx, fy, weit in frei:
        h = np.minimum(h, np.maximum(1.1 * (np.hypot(x - fx, y - fy) - weit), 0.0))
    return h


def _glatt(boden, x, y):
    """Boden ohne seine Absätze und Buckel: Mittel im Umkreis von 4 m"""
    a = np.arange(8) * np.pi / 4
    z = boden(x, y)[None]
    for w, k in ((2.0, a), (4.0, a + 0.4)):
        z = np.r_[z, [boden(x + w * math.cos(b), y + w * math.sin(b)) for b in k]]
    return z.mean(0)


def _orte(rng, n=42000):
    """Ort und Grösse (1 üblich) der Kronen. Zuerst Gruppen von grossen, dann dicht dazwischen übliche und kleine: Ein
    gleicher Mindestabstand für alle sähe nach Muster aus"""
    def wurf(k):
        a, r = rng.uniform(-np.pi, np.pi, k), np.sqrt(rng.uniform(INNEN ** 2, AUSSEN ** 2, k))
        return np.c_[np.sin(a) * r, np.cos(a) * r]
    mitte = np.repeat(wurf(GRUPPEN), rng.integers(2, 6, GRUPPEN), 0)
    P = np.r_[mitte + rng.normal(0, 2.4, mitte.shape), wurf(n)]
    s = np.r_[rng.uniform(1.35, 1.75, len(mitte)), np.where(rng.random(n) < 0.4, rng.uniform(0.68, 0.85, n), rng.uniform(0.9, 1.1, n))]
    r = np.hypot(*P.T)
    eng = np.interp(r, (38, 50, 80), (1.4, 1.8, 2.35)) * s / 2   # halber Abstand zur nächsten
    fach, aus, drin = {}, [], (r > INNEN) & (r < AUSSEN)   # Fächer von 4,5 m
    for (x, y), g, e in zip(P[drin], s[drin], eng[drin]):
        i, j = int(x // 4.5), int(y // 4.5)
        if all((x - p) ** 2 + (y - q) ** 2 >= (e + f) ** 2 for k in (i - 1, i, i + 1) for l in (j - 1, j, j + 1) for p, q, f in fach.get((k, l), ())):
            fach.setdefault((i, j), []).append((x, y, e)); aus.append((x, y, g))
    return np.array(aus)


def kronen(boden, hang, hoechstens, frei=(), seed=907):
    """Fichten der Masse: Fuss (x, y, z), Breite, Höhe, Nummer der Vorlage, Ton, Anteil der Höhe über dem Schleier"""
    rng = np.random.default_rng(seed)
    x, y, s = _orte(rng).T; n = len(x); r = np.hypot(x, y)
    h = dach(x, y, hang(x, y), frei)
    mehr = np.where(s > 1.2, 1.7 * (s - 1) * smoothstep(38.0, 48.0, r), 1.5 * (s - 1)) * np.minimum(h / 4.0, 1.0)
    mehr += h * rng.uniform(-0.05, 0.05, n)
    # Überhälter nur hinten: Dort steht dahinter schon die Ferne, die das Netz auf dieselbe Schale legt
    mehr += np.where(rng.random(n) < 0.09, rng.uniform(0.9, 2.3, n), 0) * smoothstep(64.0, 74.0, r)
    spitze = np.minimum(_glatt(boden, x, y) + h + mehr, hoechstens(r) - 0.25)
    H = np.maximum(h + 0.3 + np.maximum(mehr, 0), 1.5)
    B = H * rng.uniform(1.30, 1.75, n) * np.minimum(s, 1.45) ** 0.8   # breit: Auf der Höhe des Schleiers berühren sich die Kronen
    ton = 0.50 + 0.65 * W1(x * 0.05 + 7, y * 0.05) + 0.35 * W2(x * 0.13, y * 0.13) - 0.18 * hang(x, y) + rng.normal(0, 0.07, n)
    v = np.where(H < 3.2, 3, rng.integers(0, 3, n)); B = np.where(v == 3, 0.72 * B, B)
    gut = spitze - boden(x, y) > 1.5   # was weniger aus dem Boden schaut, stände als Stummel vor der ersten Reihe
    return np.c_[x, y, spitze - H][gut], B[gut], H[gut], v[gut], np.clip(ton, 0, 1)[gut], (np.maximum(schleier(h) + mehr, 0.4) / H)[gut]


def schleier(h):
    """So weit unter den Spitzen liegt der Schleier, wo sie h hoch sind (vorn weniger, dort geht er in den Boden über)"""
    return np.minimum(TIEF, 0.75 * h + 0.35)


def flaeche(boden, hang, frei=(), n=720):
    """Schleier zwischen den Kronen: Ecken, Vierecke, Deckung je Ecke (vorn läuft er aus, sonst stände dort eine Kante)"""
    R = np.r_[np.arange(INNEN, 50.0, 0.7), np.arange(50.0, AUSSEN + 1, 1.2)]
    a = np.arange(n) * 2 * np.pi / n
    x, y = (np.outer(R, f(a)).ravel() for f in (np.sin, np.cos))
    h = dach(x, y, hang(x, y), frei, SAUM)
    z = _glatt(boden, x, y) + h - schleier(h)
    i, k = (q.ravel() for q in np.mgrid[0:len(R) - 1, 0:n])
    F = np.c_[i * n + k, (i + 1) * n + k, (i + 1) * n + (k + 1) % n, i * n + (k + 1) % n][:, ::-1]
    return np.c_[x, y, z], F, smoothstep(1.0, 3.4, h)
