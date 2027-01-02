# Modelle der Wald-Skybox (szene.py daneben), gebaut mit Builder aus szenen/beach/pflanzen.py. Jedes Modell hat die Höhe
# 1 (Fuss im Ursprung, Blender-Achsen: z oben); die Instanzen skalieren es. Rückgabe wie dort: V, F, M, T, P.
# Material: 0 Holz, 1 Nadeln, 2 Kern der Krone (dunkel), 3 Kraut, 4 dürres Kraut, 5 Moos, 6 Pilz.
# Formensprache wie die Felsen am Strand: ebene Flächen mit harten Kanten, je Fläche ein Ton. Eine Astmasse ist ein Dach
# aus zwei ebenen Hälften (First vom Stamm zur Spitze), jede Hälfte ein eigenes Vieleck ohne gemeinsame Ecken: Blender
# und das Spiel (Normalen aus den Dreiecken) schattieren sie darum flach. Als Blatt (Form 'blatt') rundete der Shader
# des Spiels das Sechseck zur Zunge und mittelte die Normalen am First: Die Kante verschwände.
import numpy as np

HOLZ, NADELN, KERN, KRAUT, DUERR, MOOS, PILZ = range(7)
# Umriss einer Asthälfte (entlang, quer in halben Breiten) mit einer Kerbe und Ton je Ecke: innen dunkel (dort liegt der
# Schatten der Etage darüber, lesbar auch mit dem Mond im Rücken), die Spitze hell
HAELFTE = np.array([(0.0, 0.0), (1.0, 0.0), (0.68, 0.38), (0.52, 1.0)])
HAELFTE_TON = np.array([-0.40, 0.40, 0.02, 0.06])


def _rohr(b, pts, radien, seiten, mat, ton):
    b.tube(pts, radien, seiten, mat, tone=ton)


def _ast(b, rng, fuss, az, neigung, L, W, falte, ton, mat=NADELN, fein=True):
    """Astmasse vom Punkt fuss nach aussen (Azimut az, Neigung in rad, negativ hängend): Länge L, halbe Breite W, falte:
    Neigung der beiden Hälften zur Seite (rad). fein: gezackter Umriss, sonst Dreieck"""
    d = np.array([np.cos(neigung) * np.cos(az), np.cos(neigung) * np.sin(az), np.sin(neigung)])
    s = np.array([-np.sin(az), np.cos(az), 0.0])
    n = np.cross(d, s)
    form, tf = (HAELFTE, HAELFTE_TON) if fein else (HAELFTE[[0, 1, 3]], HAELFTE_TON[[0, 1, 3]])
    for seite in (1, -1):
        q = s * seite * np.cos(falte) - n * np.sin(falte)
        u, v = form[:, 0].copy(), form[:, 1].copy()
        u[1:] *= rng.uniform(0.94, 1.06, len(u) - 1); v[2:] *= rng.uniform(0.88, 1.12, len(v) - 2)
        P = fuss + np.outer(u * L, d) + np.outer(v * W, q)
        # gespiegelt läuft der Umriss andersherum, beginnt aber wieder am Stamm (Ecke 0): Das Spiel zerlegt die Fläche als
        # Fächer ab ihrer ersten Ecke, und nur von dort läuft die Diagonale durch die Kerbe
        rund = list(range(len(P)))
        b.add(P, [rund if seite == 1 else rund[:1] + rund[:0:-1]], mat, np.clip(ton + rng.normal(0, 0.05) + tf, 0, 1))


def fichte(Builder, seed, etagen=7, breite=0.25, ansatz=0.10, aeste=8, schlank=0.9, schief=0.02, luecken=0.06,
           haengen=-0.72, feine=99):
    """Fichte aus Etagen hängender Astmassen: je Etage ein Kranz grosser Dächer und darüber, um eine halbe Teilung
    versetzt, ein kürzerer. Von oben eine Rosette aus Ringen, von der Seite gestufte, gezackte Röcke. breite:
    Halbmesser der untersten Etage, ansatz: wo die Krone beginnt (Anteil der Höhe), luecken: Anteil fehlender Äste,
    haengen: Neigung der untersten Äste (rad), feine: so viele Etagen von unten haben gekerbte Äste, darüber Dreiecke.
    Im Inneren ein dunkler Kegel, sonst sähe man durch die Krone"""
    rng = np.random.default_rng(seed)
    b = Builder()
    bieg = rng.normal(0, schief, 2)
    mitte = lambda t: np.array([bieg[0] * t * t, bieg[1] * t * t, t])
    zs = np.array([0.0, 0.04, ansatz + 0.10])
    _rohr(b, [mitte(t) for t in zs], [0.030, 0.020, 0.016], 5, HOLZ, 0.5)
    radius = lambda u: breite * (1 - u) ** schlank + 0.018
    # Kern: sechsseitiger Kegel
    a = np.arange(6) * np.pi / 3
    z0, z1 = ansatz + 0.03, 0.90
    ring = [mitte(z0) + np.array([np.cos(x), np.sin(x), 0]) * breite * 0.46 for x in a]
    for k in range(6):
        b.add([ring[k], ring[(k + 1) % 6], mitte(z1)], [[0, 1, 2]], KERN, 0.0)
    for i in range(etagen):
        # Spitzen der Etagen: unten weiter auseinander, oben dichter und steiler (sonst schaut der Kern hervor)
        u = 1 - (1 - (i + rng.uniform(-0.10, 0.10) * (0 < i < etagen - 1)) / (etagen - 0.1)) ** 1.25
        R = radius(u) * rng.uniform(0.94, 1.06)
        neigung = haengen * (1 + 0.40 * u) + rng.normal(0, 0.03)
        zspitze = ansatz + (0.90 - ansatz) * u
        m = max(5, int(round(aeste - 2.6 * u)))
        az0 = rng.uniform(0, 2 * np.pi)
        kipp, kippaz = rng.normal(0, 0.05), rng.uniform(0, 2 * np.pi)   # die Etage liegt nie ganz waagrecht
        for lage in ((0, 1) if u < 0.66 else (0,)):   # oben deckt der nächste Kranz die Zwischenlage zu
            for k in range(m):
                if lage == 0 and rng.random() < luecken and u < 0.8:
                    continue
                az = az0 + (k + 0.5 * lage) * 2 * np.pi / m + rng.normal(0, 0.09)
                lang = (1.0 if lage == 0 else 0.66) * rng.uniform(0.86, 1.10) * (1.16 if lage == 0 and rng.random() < 0.10 else 1.0)
                nb = neigung + kipp * np.cos(az - kippaz) + (0.10 if lage else 0.0)
                L = R * lang / np.cos(nb)
                fuss = mitte(min(zspitze - R * np.tan(nb) * (1.0 if lage == 0 else 0.86), 0.97))
                W = 1.05 * np.pi * R / m * (1.0 if lage == 0 else 0.72)
                ton = 0.42 + 0.16 * u + (0.12 if lage else 0.0) + rng.choice([-0.10, 0.0, 0.10])
                _ast(b, rng, fuss, az, nb, L, W, 0.50 - 0.1 * u, ton, fein=lage == 0 and u < 0.85 and i < feine)
    # Wipfel: schlanke Pyramide
    fuss, r = mitte(0.83), 0.034
    spitze = mitte(1.0)
    w = rng.uniform(0, 2 * np.pi) + np.arange(4) * np.pi / 2
    q = [fuss + r * np.array([np.cos(x), np.sin(x), 0]) for x in w]
    for k in range(4):
        b.add([q[k], q[(k + 1) % 4], spitze], [[0, 1, 2]], NADELN, [0.5, 0.5, 0.95])
    return b.result()


def duerrstaender(Builder, seed):
    """Abgestorbene Fichte: kahler, leicht geneigter Stamm mit abgebrochener Spitze und wenigen Aststümpfen"""
    rng = np.random.default_rng(seed)
    b = Builder()
    bieg = rng.normal(0, 0.06, 2)
    mitte = lambda t: np.array([bieg[0] * t * t, bieg[1] * t * t, t])
    zs = np.array([0.0, 0.05, 0.35, 0.7, 0.94, 1.0])
    _rohr(b, [mitte(t) for t in zs], [0.048, 0.034, 0.028, 0.021, 0.014, 0.003], 6, HOLZ, 0.60)
    for k in range(15):
        t = rng.uniform(0.28, 0.93)
        az, L = k * 2.4 + rng.normal(0, 0.3), rng.uniform(0.08, 0.20) * (1.15 - t)
        d = np.array([np.cos(az), np.sin(az), rng.uniform(-0.45, 0.15)])
        _rohr(b, [mitte(t), mitte(t) + d * L], [0.011, 0.003], 3, HOLZ, 0.5)
    return b.result()


# ---------------------------------------------------------------- Unterwuchs

def farn(Builder, seed, zacken=7):
    """Farn: Trichter aus gebogenen Wedeln, jeder ein schmales Dach mit gezacktem Rand (zacken je Seite); rund 2,4 × so
    breit wie hoch"""
    rng = np.random.default_rng(seed)
    b = Builder()
    n = int(rng.integers(5, 8))
    for k in range(n):
        az = k * 2 * np.pi / n + rng.normal(0, 0.22)
        L = rng.uniform(1.0, 1.35)
        aus, s = np.array([np.cos(az), np.sin(az), 0.0]), np.array([-np.sin(az), np.cos(az), 0.0])
        ton = rng.uniform(0.35, 0.75)
        m = zacken
        t = np.linspace(0, 1, m + 1)
        mittel = np.outer(L * (0.08 + 0.92 * t), aus) + np.outer(0.95 * np.sin(t * 2.2) - 0.25 * t * t, [0, 0, 1.0])
        for i in range(m):
            w = 0.25 * np.sin(np.pi * min(1.0, 0.12 + 0.88 * (i + 0.5) / m)) ** 0.7
            for seite in (1, -1):
                q = s * seite * 0.92 - np.array([0, 0, 0.35])
                p0, p1 = mittel[i], mittel[i + 1]
                spitze = p0 * 0.35 + p1 * 0.65 + q * w + (p1 - p0) * 0.35
                b.add([p0, p1, spitze], [[0, 1, 2][::seite]], KRAUT, np.clip([ton - 0.25, ton - 0.1, ton + 0.25], 0, 1))
    return b.result()


def grasbueschel(Builder, seed, mat=KRAUT, halme=(3, 6), breit=0.20, stufen=3):
    """Büschel aus drei bis fünf kurzen, breiten Halmen (wie einzeln gesetzte Pinselstriche), alle nach +x geweht: von
    oben ein kleiner Fächer, kein Stern. stufen: Abschnitte je Halm"""
    rng = np.random.default_rng(seed)
    b = Builder()
    wind = 0.0
    for k in range(int(rng.integers(*halme))):
        az, L = wind + rng.normal(0, 0.30), rng.uniform(0.8, 1.2)
        seitlich = rng.choice([-1, 1]) * rng.uniform(0.03, 0.15)   # Bogen zur Seite
        w = 0.5 * breit * rng.uniform(0.75, 1.25)
        p = np.array([-np.sin(wind), np.cos(wind), 0.0]) * rng.normal(0, 0.24) - 0.2 * np.array([np.cos(wind), np.sin(wind), 0.0]) * rng.uniform(0, 2)
        V, hoehe = [], rng.uniform(0.30, 0.65)
        t = np.array([0, 0.35, 0.7, 1.0] if stufen == 3 else [0, 0.5, 1.0])
        dicke = (0.7, 1.0, 0.75, 0) if stufen == 3 else (0.7, 1.0, 0)
        for i in range(stufen + 1):
            a = az + seitlich * t[i] * 2
            q = p + L * t[i] * np.array([np.cos(a), np.sin(a), 0.0]) + [0, 0, hoehe * np.sin(min(t[i] * 2.0, 1.75))]
            s = np.array([-np.sin(a), np.cos(a), 0.0]) * w * dicke[i]
            V += [q - s, q + s] if i < stufen else [q]
        ton = rng.uniform(0.25, 0.85)
        b.add(V, [[0, 1, 3, 2], [2, 3, 5, 4], [4, 5, 6]] if stufen == 3 else [[0, 1, 3, 2], [2, 3, 4]], mat,
              np.clip([0, 0, *([ton - 0.1] * 2 if stufen == 3 else []), ton, ton, ton + 0.2], 0, 1))
    return b.result()


def blumen(Builder, seed, zahl=(9, 15), blatt=2):
    """Buschwindröschen: zahl kleine blasse Blüten verstreut über dunkleren Blättern (blatt je Blüte); rund fünfmal so
    breit wie hoch"""
    rng = np.random.default_rng(seed)
    b = Builder()
    for k in range(int(rng.integers(*zahl))):
        az, d = rng.uniform(0, 2 * np.pi), 2.6 * rng.uniform(0, 1) ** 0.7
        m, h = np.array([np.cos(az) * d, np.sin(az) * d, 0.0]), rng.uniform(0.6, 1.0)
        r = rng.uniform(0.26, 0.40)
        a = rng.uniform(0, 6) + np.arange(5) * 2 * np.pi / 5
        b.add(m + np.c_[np.cos(a) * r, np.sin(a) * r, np.full(5, h)], [[0, 1, 2, 3, 4]], PILZ, rng.uniform(0.55, 0.9))
        for j in range(blatt):
            c = rng.uniform(0, 2 * np.pi); q = np.array([np.cos(c), np.sin(c), 0]); s = np.array([-q[1], q[0], 0])
            b.add([m, m + q * 0.5 + s * 0.25 + [0, 0, 0.35], m + q * 1.0 + [0, 0, 0.3], m + q * 0.5 - s * 0.25 + [0, 0, 0.35]], [[0, 1, 2, 3]], MOOS, rng.uniform(0.1, 0.4))
    return b.result()


def _kuppe(rng, ringe=4, seiten=12):
    """Halbkugel (Halbmesser 1, unten offen), leicht verbeult: Ecken, Flächen"""
    V = [np.array([0, 0, 1.0])]
    for i in range(1, ringe + 1):
        w = i / ringe * np.pi / 2
        for k in range(seiten):
            a = (k + 0.5 * (i % 2)) * 2 * np.pi / seiten
            V.append(np.array([np.sin(w) * np.cos(a), np.sin(w) * np.sin(a), np.cos(w)]) * rng.uniform(0.93, 1.05))
    F = [[0, 1 + k, 1 + (k + 1) % seiten] for k in range(seiten)]
    for i in range(ringe - 1):
        o, u = 1 + i * seiten, 1 + (i + 1) * seiten
        for k in range(seiten):
            j = (k + (1 if i % 2 == 0 else 0)) % seiten   # versetzte Ringe
            F += [[o + k, u + k, o + (k + 1) % seiten], [o + (k + 1) % seiten, u + k, u + (k + 1) % seiten]] if i % 2 else \
                 [[o + k, u + (k - 1) % seiten, u + k], [o + k, u + k, o + (k + 1) % seiten]]
    return np.array(V), F


def moospolster(Builder, seed, zahl=(3, 8), seiten=7):
    """Moospolster: zahl ineinander liegende kantige Kissen, flach (rund 4 × so breit wie hoch)"""
    rng = np.random.default_rng(seed)
    b = Builder()
    n = int(rng.integers(*zahl))
    for k in range(n):
        V, F = _kuppe(rng, 2, seiten)
        r = rng.uniform(0.9, 1.5) if k == 0 else rng.uniform(0.45, 1.0)
        az, d = rng.uniform(0, 2 * np.pi), 0 if k == 0 else rng.uniform(0.8, 1.9)
        h = 0.55 * r ** 0.7
        P = V * np.array([r, r * rng.uniform(0.8, 1.0), h]) + np.array([np.cos(az) * d, np.sin(az) * d, 0])
        b.add(P, F, MOOS, np.clip(rng.uniform(0.3, 0.6) + 0.35 * (V[:, 2] - 0.4), 0, 1))
    return b.result()


def pilze(Builder, seed, hut=(2, 8), stiel=5):
    """Handvoll blasser Pilze: flache Hüte (Ringe, Seiten) auf kurzen Stielen (Seiten)"""
    rng = np.random.default_rng(seed)
    b = Builder()
    for k in range(int(rng.integers(4, 7))):
        az, d, h = rng.uniform(0, 2 * np.pi), rng.uniform(0.2, 1.3), rng.uniform(0.45, 1.0)
        fuss = np.array([np.cos(az) * d, np.sin(az) * d, 0.0])
        b.tube([fuss, fuss + [0, 0, h * 0.8]], [0.07, 0.06], stiel, PILZ, tone=0.35)
        V, F = _kuppe(rng, *hut)
        b.add(V * np.array([0.34, 0.34, 0.22]) * h ** 0.5 + fuss + [0, 0, h * 0.75], F, PILZ, 0.5 + 0.4 * V[:, 2])
    return b.result()


def stumpf(Builder, seed):
    """Baumstumpf: kurzer Stamm mit Wurzelanläufen, oben eine schräge, helle Schnittfläche mit Jahrringen"""
    rng = np.random.default_rng(seed)
    b = Builder()
    n = 14
    a = np.arange(n) * 2 * np.pi / n
    wurzel = 1 + 0.55 * np.maximum(np.cos(a * 3 + rng.uniform(0, 6)), 0) ** 2 + rng.uniform(-0.05, 0.05, n)
    ring = lambda r, z: np.c_[np.cos(a) * r, np.sin(a) * r, np.broadcast_to(z, n)]
    oben = 0.9 + 0.10 * np.cos(a + 1.0)
    R = [ring(0.95 * wurzel, 0.0), ring(0.70 * (0.6 + 0.4 * wurzel), 0.28), ring(0.58, 0.6), ring(0.56, oben)]
    for i in range(3):
        for k in range(n):
            j = (k + 1) % n
            b.add([R[i][k], R[i][j], R[i + 1][j], R[i + 1][k]], [[0, 1, 2, 3]], HOLZ, 0.30 + 0.15 * (k % 3 == 0) + 0.06 * i)
    for r0, r1, t in ((0.56, 0.47, 0.45), (0.47, 0.34, 0.95), (0.34, 0.20, 0.78), (0.20, 0.0, 1.0)):   # Jahrringe
        o, u = ring(r0, oben * 1.0), ring(r1, 0.9 + 0.10 * r1 / 0.56 * np.cos(a + 1.0))
        for k in range(n):
            j = (k + 1) % n
            b.add([o[k], o[j], u[j], u[k]] if r1 > 0 else [o[k], o[j], u[k]], [[0, 1, 2, 3] if r1 > 0 else [0, 1, 2]], HOLZ, t)
    return b.result()


def liegestamm(Builder, seed):
    """Liegender Stamm entlang x: achtseitig, abgebrochene Enden, Aststümpfe; Länge rund neunmal die Dicke"""
    rng = np.random.default_rng(seed)
    b = Builder()
    L, n = 9.0, 7
    x = np.linspace(0, L, n)
    r = np.linspace(0.52, 0.34, n) * rng.uniform(0.95, 1.05, n)
    a = np.arange(8) * np.pi / 4
    P = [np.c_[np.full(8, x[i]) + (rng.uniform(-0.25, 0.25, 8) if i in (0, n - 1) else 0), np.cos(a) * r[i] + 0.2 * np.sin(i * 0.8),
               np.sin(a) * r[i] + 0.45] for i in range(n)]
    for i in range(n - 1):
        for k in range(8):
            j = (k + 1) % 8
            b.add([P[i][k], P[i][j], P[i + 1][j], P[i + 1][k]], [[0, 1, 2, 3]], HOLZ, 0.35 + 0.2 * ((k + i) % 3 == 0))
    for e, t in ((0, 1.0), (n - 1, 0.9)):   # Bruchflächen
        c = P[e].mean(0)
        for k in range(8):
            b.add([P[e][k], P[e][(k + 1) % 8], c], [[0, 1, 2]], HOLZ, t)
    for k in range(4):
        p = np.array([rng.uniform(1.5, 8.0), 0.1, 0.6]); d = np.array([rng.uniform(0.3, 0.8), rng.choice([-1, 1]) * 0.9, rng.uniform(0.3, 0.9)])
        b.tube([p, p + d * rng.uniform(0.8, 1.6)], [0.13, 0.04], 5, HOLZ, tone=0.5)
    return b.result()
