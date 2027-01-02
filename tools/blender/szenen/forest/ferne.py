# Ferne der Mondlichtung (szene.py daneben): Waldrücken in drei Entfernungen, Nebelbänke dazwischen, Berge mit einem
# Hauptgipfel geradeaus. Aufgebaut wie gemalte Kulissen: dunkler Waldrand, heller Nebel, Rücken, Nebel, Rücken, Nebel,
# Berge vor dunklem Himmel; je weiter, desto heller und blauer. Flach gedreht sieht das Handy bis 12° über den Horizont,
# unter der Kopfzeile bis 6°, quer bis 6°: Alles Wichtige steht zwischen −5° und 6,6°.
# Winkel: Azimut in Grad von +y über +x. Blickrichtung des Spiels bei Drehung g: Azimut −g (90° blickt nach −90°, dort
# steht der Mond über dem offenen Tal). Höhen sind Blender-z, das Auge liegt bei z = 3 bis 5.
import math
import numpy as np
from wald_lib import Perlin, fbm, smoothstep

N1, N2, N3 = Perlin(811), Perlin(821), Perlin(823)

# Waldrücken: Azimut, halbe Breite (Grad), Abstand, Höhe des Geländes am Kamm. Auf der Mondseite (um −100°) bleiben sie
# tief: offenes Tal mit Nebelmeer
RUECKEN = [(30, 21, 190, -9.5), (-40, 15, 215, -17.0), (172, 24, 185, -10.0), (-150, 15, 225, -16.0),
           (-10, 25, 500, -5.0), (47, 21, 560, 4.0), (150, 23, 520, 0.0), (-165, 17, 600, -7.0), (-68, 13, 560, -18.0), (-118, 12, 620, -19.0), (98, 20, 430, 9.0),
           (13, 30, 1180, 21.0), (-46, 25, 1300, 13.0), (96, 30, 1250, 38.0), (176, 30, 1200, 20.0), (-112, 24, 1280, -8.0), (-80, 9, 1420, -4.0),
           (-95, 9, 430, -11.0)]   # Waldinsel im Nebelmeer unter dem Mond
# Berge: Azimut, Abstand (km), Höhe (Grad über dem Horizont), halbe Breite (Grad), Zufall. Ein Hauptgipfel geradeaus mit
# seinen Schultern, zwei Nebengipfel mit rund 0,6 davon, der Rest niedrig; zur Mondseite hin nur eine ferne, blasse Kette
BERGE = [(5.5, 7.0, 6.5, 8.0, 3), (0.2, 7.3, 4.7, 6.0, 41), (11.0, 7.2, 4.2, 6.5, 42), (-5.0, 7.5, 3.0, 5.5, 43), (16.5, 7.6, 3.1, 6.0, 44),
         (-15.5, 7.9, 4.0, 6.0, 8), (-21.0, 8.1, 2.8, 6.0, 45), (-10.5, 8.2, 2.5, 5.0, 46), (27.0, 8.2, 3.7, 6.5, 14), (33.0, 8.5, 2.6, 6.0, 47), (21.8, 8.4, 2.5, 5.0, 48),
         (-28, 9.0, 2.2, 6.5, 21), (-36, 9.3, 1.8, 7, 24), (-45, 9.8, 1.9, 7, 49), (-54, 10.4, 1.5, 7, 50), (40, 9.0, 2.2, 7, 22), (48, 9.4, 1.8, 7, 23), (57, 9.6, 2.3, 7, 25), (66, 9.6, 1.9, 7, 26),
         (76, 9.4, 2.6, 7, 27), (152, 9.4, 2.4, 7, 28), (161, 9.4, 2.0, 7, 29), (170, 9.0, 2.7, 7.5, 30), (179, 9.2, 3.2, 7.5, 31), (-172, 9.6, 2.2, 7, 32), (-163, 9.9, 1.8, 7, 51),
         (-153, 10.4, 1.9, 7, 33), (-143, 11.0, 1.4, 8, 52), (-131, 11.5, 1.2, 9, 34), (-118, 12.0, 0.9, 9, 35), (-88, 12.0, 1.0, 9, 36), (-75, 11.4, 1.3, 9, 37), (-64, 10.8, 1.5, 8, 53)]

# Szenenwerte (vor Belichtung und Malstil)
DUNST = ((0.0105, 0.0205, 0.0375), (0.0144, 0.0264, 0.0486))        # Luftperspektive: nah L 38, fern 44
DUNST_MOND = ((0.0125, 0.0250, 0.0430), (0.0223, 0.0462, 0.0725))   # zur Mondseite hin: 42, 59
NEBEL = ((0.0150, 0.0280, 0.0520), (0.0233, 0.0411, 0.0752), (0.0270, 0.0475, 0.0860))        # L 46, 56, 60: nah, mittel, weit
NEBEL_MOND = ((0.0220, 0.0440, 0.0720), (0.0400, 0.0770, 0.1200), (0.0420, 0.0800, 0.1230))   # L 57, 71, 72
NADEL = ((0.0042, 0.0074, 0.0128), (0.0066, 0.0144, 0.0192), (0.0100, 0.0240, 0.0288))        # L 18, 28, 39
FELS = ((0.0112, 0.0168, 0.0335), (0.0250, 0.0362, 0.0610))         # Schatten L 34, Mondseite 54
SCHNEE = ((0.0210, 0.0345, 0.0640), (0.0660, 0.1120, 0.1850))       # 51, 77

AIR_DIST = 700.0      # Luftperspektive nach dieser Strecke knapp zwei Drittel; gilt auch für die Fichten des Spiels
MOND_AZ = -98.0       # der gemalte Mond steht hier (stile.py nacht), dorthin wird alles heller


def winkel(x, y):
    return np.degrees(np.arctan2(x, y))


def _ab(a, b):
    return (a - b + 180.0) % 360.0 - 180.0


def gelaende(x, y):
    """Höhe des Geländes ab rund 110 m: ein Talboden unter dem Nebel, daraus die Waldrücken"""
    d, a = np.hypot(x, y), winkel(x, y)
    grund = -13.0 - 0.055 * np.minimum(np.maximum(d - 30.0, 0), 170) - 0.030 * np.clip(d - 200.0, 0, 420)
    z = grund + 3.0 * N1(x / 60.0, y / 60.0)
    for k, (az, breit, weit, kamm) in enumerate(RUECKEN):
        da = _ab(a, az)
        nah = np.abs(da) < breit * 1.25
        if not nah.any():
            continue
        da, dd, xx, yy = da[nah], d[nah], x[nah], y[nah]
        u = weit / 100.0
        d0 = weit * (1 + 0.10 * N2(da / 9.0 + 11 * k, 0.3 * k) + 0.003 * da * (-1) ** k)
        p = smoothstep(1.0, 0.25, np.abs(da) / breit + 0.16 * N3(da / 5.0, 7.0 * k + 1)) * smoothstep(1.22, 0.95, np.abs(da) / breit)
        hoch = (kamm - grund[nah]) * p * (1 + 0.24 * N2(da / 6.5, 3.0 * k + 5) + 0.10 * N3(da / 2.2, 5.0 * k + 2))
        form = np.where(dd < d0, smoothstep(0.60, 1.0, dd / d0) ** 1.15, 1 - smoothstep(1.0, 1.36, dd / d0))
        z[nah] = np.maximum(z[nah], grund[nah] + hoch * form + 0.35 * u * N1(xx / (9 * u), yy / (9 * u)) * form)
    return z


def nebel_hoehe(d):
    """Oberkante des Nebels (Höhe z) nach Abstand, dazu Schwankung und Weichheit"""
    l = np.log10(np.maximum(d, 1.0))
    X = np.log10([40, 100, 150, 250, 450, 600, 1000, 1500, 3000, 12000])
    return (np.interp(l, X, [-20, -15.5, -14.5, -13.5, -9, -7, 2, 9, 30, 60]), np.interp(l, X, [1, 2.5, 3, 4, 8, 10, 15, 20, 30, 40]),
            np.interp(l, X, [1, 2, 2.5, 4, 7, 9, 13, 18, 30, 40]))


def wald(rng, frei, aussen=92.0):
    """Fichten der Ferne: Ort, Grösse, Ton. Je weiter, desto grösser und lockerer gesetzt (die Wipfel bleiben als Umriss
    lesbar); wo der Nebel sie ganz deckte, stehen keine. frei(x, y): Höhe des Geländes"""
    P, H, T = [], [], []
    d = aussen
    while d < 1750:
        gross = np.interp(d, [90, 260, 500, 900, 1700], [10.5, 12.5, 16.5, 21.0, 29.0])
        eng = gross * np.interp(d, [90, 260, 700, 1700], [0.40, 0.36, 0.40, 0.46])
        n = int(2 * np.pi * d / eng)
        a = (np.arange(n) + rng.uniform(-0.42, 0.42, n)) * 2 * np.pi / n
        r = d + rng.uniform(-0.45, 0.45, n) * eng
        x, y = np.sin(a) * r, np.cos(a) * r
        z = frei(x, y)
        h = gross * np.where(rng.random(n) < 0.22, rng.uniform(0.55, 0.75, n), rng.uniform(0.85, 1.18, n))
        oben, schwank, _ = nebel_hoehe(r)
        luecke = N2(x / (0.16 * d + 12), y / (0.16 * d + 12))
        gut = (z + h > oben - 0.5 * schwank) & ((luecke < 0.30) | (z > oben + 0.2 * h))
        if d < 130:
            gut &= rng.random(n) < 0.75
        P.append(np.c_[x, y, z - 0.05 * h][gut]); H.append(h[gut])
        T.append(np.clip(0.5 + 0.9 * N3(x / (0.10 * d + 15), y / (0.10 * d + 15)), 0, 1)[gut])
        d += eng * 0.92
    return np.concatenate(P), np.concatenate(H), np.concatenate(T)


def berg(az, km, hoch, breit, seed, spuren=11, stufen=4):
    """Ein Berg aus grossen ebenen Flächen: vom Gipfel laufen Grate und Runsen nach aussen, dazwischen spannen sich die
    Wände. Rückgabe Ecken, Dreiecke, grat je Ecke (1 auf dem Grat, 0 in der Runse)"""
    rng = np.random.default_rng(seed)
    d = km * 1000.0
    H, R = d * math.tan(math.radians(hoch)), d * math.tan(math.radians(breit))
    a = math.radians(az)
    vor, quer = np.array([math.sin(a), math.cos(a)]), np.array([math.cos(a), -math.sin(a)])
    spuren += spuren % 2   # Grat und Runse im Wechsel
    w = (np.arange(spuren) + rng.uniform(-0.30, 0.30, spuren)) * 2 * np.pi / spuren + rng.uniform(0, 6)
    schief = rng.choice((-1, 1)) * rng.uniform(0.10, 0.22)   # eine Flanke steil, die andere lang
    t = np.array([0.0, 0.16, 0.38, 0.66, 1.0])[:stufen + 1]
    V, G = [np.array([schief * R * 0.6, 0.0, H])], [1.0]
    schulter = rng.permutation(spuren // 2)[:2] * 2
    for k in range(spuren):
        grat = k % 2 == 0
        weit = R * rng.uniform(0.85, 1.15)
        knick = 0.0
        for i in range(1, stufen + 1):
            f = (1 - t[i]) ** (1.15 if grat else 1.75) * rng.uniform(0.92, 1.06)
            if grat and k in schulter and i == 2:
                f = min(f * 1.28, 0.86)   # Vorgipfel auf dem Grat
            knick += rng.normal(0, 0.10)
            r = weit * t[i] * (1 if grat else 0.94)
            p = np.array([math.cos(w[k] + knick) * r, math.sin(w[k] + knick) * r * 0.8, H * f if i < stufen else -0.25 * H])
            p[0] += schief * R * 0.6 * (1 - t[i])
            V.append(p); G.append(1.0 if grat else 0.0)
    ix = lambda k, i: 0 if i == 0 else 1 + (k % spuren) * stufen + i - 1
    F = []
    for k in range(spuren):
        F.append([0, ix(k, 1), ix(k + 1, 1)])
        for i in range(1, stufen):
            q = [ix(k, i), ix(k, i + 1), ix(k + 1, i + 1), ix(k + 1, i)]
            F += [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] if k % 2 else [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]
    V = np.array(V)
    W = np.c_[V[:, 0, None] * quer + V[:, 1, None] * vor + d * vor, V[:, 2] + 3.0]
    F = [f if np.cross(W[f[1]] - W[f[0]], W[f[2]] - W[f[0]])[2] >= 0 else f[::-1] for f in F]
    return W, F, np.array(G)


# ---------------------------------------------------------------- Materialien

def _mondseite(t, pos):
    """1 in der Richtung des Monds, 0 ab rund 75° daneben"""
    a = math.radians(MOND_AZ)
    c = t.vmath('DOT_PRODUCT', t.vmath('NORMALIZE', t.vmath('MULTIPLY', pos, (1, 1, 0))), (math.sin(a), math.cos(a), 0.0))
    return t.maprange(c, 0.25, 1.0)


def _stufen(t, wert, punkte):
    """Farbe nach wert (0 … 1) über die Stufen [(Lage, Farbe)]"""
    ramp = t.node('ShaderNodeValToRGB'); cr = ramp.color_ramp
    cr.elements[0].position, cr.elements[0].color = punkte[0][0], (*punkte[0][1], 1)
    cr.elements[1].position, cr.elements[1].color = punkte[-1][0], (*punkte[-1][1], 1)
    for p, c in punkte[1:-1]:
        cr.elements.new(p).color = (*c, 1)
    t.link(wert, ramp.inputs['Fac'])
    return ramp.outputs['Color']


def _kurve(t, l, werte):
    """Zahl nach l = log10(Abstand) zwischen den Stützstellen von nebel_hoehe"""
    X = np.log10([40, 100, 150, 250, 450, 600, 1000, 1500, 3000, 12000])
    lo, hi = min(werte), max(werte)
    col = _stufen(t, t.maprange(l, X[0], X[-1], interp='LINEAR'), [((x - X[0]) / (X[-1] - X[0]), (((w - lo) / (hi - lo)),) * 3) for x, w in zip(X, werte)])
    s = t.node('ShaderNodeSeparateXYZ'); t.link(col, s.inputs[0])
    return t.math('ADD', t.math('MULTIPLY', s.outputs['X'], hi - lo), lo)


def luft_group(S):
    """Gruppe „Luft“ (S.air setzt sie in jedes Material): Dunst nach dem Weg, dazu Nebelbänke, die bis zu einer nach
    Abstand und Ort wechselnden Höhe stehen und oben weich auslaufen. Nur für die Kamera"""
    ng, t, gi, go = S._group('Luft', [('Shader', 'NodeSocketShader')], [('Shader', 'NodeSocketShader')])
    lp, geo = t.node('ShaderNodeLightPath'), t.node('ShaderNodeNewGeometry')
    pos = geo.outputs['Position']
    sep = t.node('ShaderNodeSeparateXYZ'); t.link(pos, sep.inputs[0])
    flach = t.vmath('MULTIPLY', pos, (1, 1, 0))
    d = t.vmath('LENGTH', flach)
    l = t.math('LOGARITHM', t.math('MAXIMUM', d, 1.0), 10.0)
    mond = _mondseite(t, pos)
    weit = t.maprange(l, 2.0, 3.1)
    dunst = t.mix(mond, t.mix(weit, (*DUNST[0], 1), (*DUNST[1], 1)), t.mix(weit, (*DUNST_MOND[0], 1), (*DUNST_MOND[1], 1)))
    # ab dem Waldrand rascher: Jede Baumreihe hebt sich von der dahinter ab
    tau = t.math('ADD', t.math('DIVIDE', lp.outputs['Ray Length'], AIR_DIST), t.maprange(d, 50.0, 160.0, 0.0, 0.55))
    tau = t.math('ADD', tau, t.maprange(d, 35.0, 50.0, 0.0, 0.75))   # gleich hinter den Fichten des Spiels: Ihre Schattenseiten stehen davor
    f = t.math('SUBTRACT', 1.0, t.math('EXPONENT', t.math('MULTIPLY', tau, -1.0)))
    # Nebel: Rauschen nach Richtung und (logarithmisch) Abstand, so sind die Schwaden in jeder Entfernung gleich gross im Bild
    k = t.node('ShaderNodeCombineXYZ'); t.link(t.math('MULTIPLY', l, 7.0), k.inputs['Z'])
    ort = t.vmath('ADD', t.vmath('MULTIPLY', t.vmath('NORMALIZE', flach), (5.0, 5.0, 0.0)), k.outputs[0])
    n1 = t.node('ShaderNodeTexNoise', in_Scale=1.0, in_Detail=2.0, in_Roughness=0.45); t.link(ort, n1.inputs['Vector'])
    X = [40, 100, 150, 250, 450, 600, 1000, 1500, 3000, 12000]
    H, A, W = zip(*[[float(v) for v in nebel_hoehe(np.array(float(x)))] for x in X])
    hoehe = t.math('ADD', _kurve(t, l, H), t.math('MULTIPLY', t.math('MULTIPLY', t.math('SUBTRACT', n1.outputs['Fac'], 0.5), 3.4), _kurve(t, l, A)))
    tief = t.math('DIVIDE', t.math('SUBTRACT', hoehe, sep.outputs['Z']), _kurve(t, l, W))   # 1: eine Randbreite unter der Oberkante
    m = t.math('MULTIPLY', t.maprange(tief, -1.0, 1.1), t.maprange(d, 62.0, 125.0))
    # Farbe des Nebels nur nach der Blickrichtung (Höhe über dem Horizont, Azimut): Was ganz in ihm steckt, verschwindet
    hoch = t.math('MULTIPLY', t.math('DIVIDE', t.math('SUBTRACT', sep.outputs['Z'], 3.0), t.math('MAXIMUM', d, 1.0)), 57.3)
    k2 = t.node('ShaderNodeCombineXYZ'); t.link(t.math('MULTIPLY', hoch, 0.75), k2.inputs['Z'])
    n2 = t.node('ShaderNodeTexNoise', in_Scale=1.0, in_Detail=1.0)
    t.link(t.vmath('ADD', t.vmath('MULTIPLY', t.vmath('NORMALIZE', flach), (4.0, 4.0, 0.0)), k2.outputs[0]), n2.inputs['Vector'])
    s = t.maprange(hoch, -7.0, 0.8, interp='LINEAR')
    nebel = t.mix(mond, _stufen(t, s, list(zip((0.05, 0.6, 1.0), NEBEL))), _stufen(t, s, list(zip((0.05, 0.6, 1.0), NEBEL_MOND))))
    nebel = t.vmath('MULTIPLY', nebel, t.mix(t.maprange(n2.outputs['Fac'], 0.40, 0.62), (0.86, 0.87, 0.90, 1), (1.08, 1.07, 1.05, 1)))
    farbe = t.mix(m, dunst, nebel)
    anteil = t.math('SUBTRACT', 1.0, t.math('MULTIPLY', t.math('SUBTRACT', 1.0, f), t.math('SUBTRACT', 1.0, m)))
    anteil = t.math('MULTIPLY', anteil, lp.outputs['Is Camera Ray'])
    em = t.node('ShaderNodeEmission', in_Strength=1.0); t.link(farbe, em.inputs['Color'])
    mx = t.node('ShaderNodeMixShader')
    t.link(anteil, mx.inputs[0]); t.link(gi.outputs['Shader'], mx.inputs[1]); t.link(em.outputs[0], mx.inputs[2])
    t.link(mx.outputs[0], go.inputs['Shader'])
    return ng


def mat_fernwald(material, S, mond):
    """Fichten der Ferne, gemalt: Fuss dunkel, Spitzen und Mondseite heller, dazu ein Ton je Baum (ganze Gruppen heller
    oder dunkler). Wenig Kontrast in der Masse, damit ein Rücken als eine Form gelesen wird"""
    m, t, out = material('Fernwald')
    geo = t.node('ShaderNodeNewGeometry')
    tone = t.node('ShaderNodeAttribute'); tone.attribute_name = 'tone'
    ton = t.node('ShaderNodeAttribute'); ton.attribute_type = 'INSTANCER'; ton.attribute_name = 'ton'
    nl = t.math('MAXIMUM', t.vmath('DOT_PRODUCT', geo.outputs['Normal'], tuple(mond)), 0.0)
    v = t.math('ADD', t.math('MULTIPLY', nl, 0.42), t.math('MULTIPLY', tone.outputs['Fac'], 0.28))
    v = t.math('ADD', v, t.math('MULTIPLY', t.math('SUBTRACT', ton.outputs['Fac'], 0.5), 0.55))
    em = t.node('ShaderNodeEmission', in_Strength=1.0)
    t.link(_stufen(t, v, list(zip((0.05, 0.50, 0.95), NADEL))), em.inputs['Color'])
    m.cycles.emission_sampling = 'NONE'
    t.link(S.air(t, em.outputs[0]), out.inputs['Surface'])
    return m


def mat_waldmasse(material, mond):
    """Gemalter Wald gleich hinter den Fichten des Spiels (waldmasse.py): jede Krone oben dunkel, mit hellerer Mondseite, nach
    unten in den Schleier auslaufend; die Fläche dazwischen ist ganz Schleier. Vorn satt und dunkel, nach hinten mehr Dunst.
    Attribute hoch (0 Fuss, 1 Spitze), tone, rand (Deckung); je Instanz ton und tief (Anteil der Höhe über dem Schleier, 0: nur Schleier)"""
    m, t, out = material('Waldmasse')
    geo = t.node('ShaderNodeNewGeometry')
    def att(name, art='GEOMETRY'):
        a = t.node('ShaderNodeAttribute'); a.attribute_type = art; a.attribute_name = name
        return a.outputs['Fac']
    pos = geo.outputs['Position']
    d = t.vmath('LENGTH', t.vmath('MULTIPLY', pos, (1, 1, 0)))
    nl = t.math('MAXIMUM', t.vmath('DOT_PRODUCT', geo.outputs['Normal'], tuple(mond)), 0.0)
    v = t.math('ADD', t.math('MULTIPLY', nl, 0.34), t.math('MULTIPLY', att('tone'), 0.22))   # dunkler als der Schleier, auch mit dem Mond im Rücken
    v = t.math('ADD', v, t.math('MULTIPLY', t.math('SUBTRACT', att('ton', 'INSTANCER'), 0.5), 0.40))
    baum = _stufen(t, v, list(zip((0.05, 0.50, 0.95), NADEL)))
    seite = _mondseite(t, pos)
    dunst = t.mix(seite, (*DUNST[0], 1), (*DUNST_MOND[0], 1))
    n = t.node('ShaderNodeTexNoise', in_Scale=0.11, in_Detail=1.0); t.link(pos, n.inputs['Vector'])
    dunst = t.vmath('MULTIPLY', dunst, t.mix(t.maprange(n.outputs['Fac'], 0.36, 0.64), (0.82, 0.84, 0.88, 1), (1.10, 1.08, 1.05, 1)))
    dunst = t.vmath('MULTIPLY', dunst, t.mix(t.maprange(d, 42.0, 84.0, interp='LINEAR'), (0.80, 0.84, 0.84, 1), (1.02, 1.02, 1.02, 1)))
    unter = t.math('DIVIDE', t.math('SUBTRACT', 1.0, att('hoch')), t.math('MAXIMUM', att('tief', 'INSTANCER'), 0.01))   # 0 Spitze, 1 am Schleier
    schleier = t.math('ADD', t.math('MULTIPLY', t.maprange(unter, 0.30, 1.10), 0.80), t.maprange(unter, 1.0, 1.7, 0.0, 0.20))
    weit = _stufen(t, t.maprange(d, 37.0, 92.0, interp='LINEAR'), [(p, (w,) * 3) for p, w in ((0.0, 0.04), (0.24, 0.18), (0.5, 0.32), (1.0, 0.52))])
    s = t.node('ShaderNodeSeparateXYZ'); t.link(weit, s.inputs[0])
    anteil = t.math('SUBTRACT', 1.0, t.math('MULTIPLY', t.math('SUBTRACT', 1.0, schleier), t.math('SUBTRACT', 1.0, s.outputs['X'])))
    em = t.node('ShaderNodeEmission', in_Strength=1.0); t.link(t.mix(anteil, baum, dunst), em.inputs['Color'])
    m.cycles.emission_sampling = 'NONE'
    mx = t.node('ShaderNodeMixShader'); t.link(att('rand'), mx.inputs[0])
    t.link(t.node('ShaderNodeBsdfTransparent').outputs[0], mx.inputs[1]); t.link(em.outputs[0], mx.inputs[2])
    t.link(mx.outputs[0], out.inputs['Surface'])
    return m


def mat_berge(material):
    """Berge, gemalt: je Fläche Mondseite oder Schatten, Schnee auf allem Flachen und oben, mit gezackter Grenze und in den
    Runsen tiefer hinab; am Fuss im Dunst. Attribute hoch (0 Fuss, 1 Gipfel), grat, blass (ferne Kette)"""
    m, t, out = material('Berge')
    geo = t.node('ShaderNodeNewGeometry')
    att = lambda n: (lambda a: (setattr(a, 'attribute_name', n), a.outputs['Fac'])[1])(t.node('ShaderNodeAttribute'))
    nrm = geo.outputs['True Normal']
    ns = t.node('ShaderNodeSeparateXYZ'); t.link(nrm, ns.inputs[0])
    a = math.radians(MOND_AZ)   # flach wie der gemalte Mond: Mit der hohen Lampe der Szene lägen alle Flanken im Licht
    nl = t.vmath('DOT_PRODUCT', nrm, (0.97 * math.sin(a), 0.97 * math.cos(a), 0.24))
    licht = t.maprange(nl, 0.17, 0.21)
    fels = t.mix(licht, (*FELS[0], 1), (*FELS[1], 1))
    fels = t.vmath('MULTIPLY', fels, t.mix(att('zufall'), (0.90, 0.90, 0.92, 1), (1.12, 1.12, 1.10, 1)))
    n = t.node('ShaderNodeTexNoise', in_Scale=0.0048, in_Detail=1.0, in_Roughness=0.6); t.link(geo.outputs['Position'], n.inputs['Vector'])
    grenze = t.math('ADD', t.math('MULTIPLY', t.math('SUBTRACT', n.outputs['Fac'], 0.5), 0.70), t.math('MULTIPLY', t.math('SUBTRACT', ns.outputs['Z'], 0.70), 1.1))
    hoch = att('hoch')
    schnee = t.maprange(t.math('ADD', t.math('ADD', hoch, grenze), t.math('SUBTRACT', t.math('MULTIPLY', t.math('SUBTRACT', 0.5, att('grat')), 0.10), t.math('MULTIPLY', att('blass'), 0.08))), 0.50, 0.52)
    weiss = t.mix(licht, (*SCHNEE[0], 1), (*SCHNEE[1], 1))
    weiss = t.vmath('MULTIPLY', weiss, t.mix(att('zufall'), (0.90, 0.91, 0.93, 1), (1.05, 1.05, 1.04, 1)))
    col = t.mix(schnee, fels, weiss)
    mondseite = _mondseite(t, geo.outputs['Position'])
    dunst = t.mix(mondseite, (*NEBEL[2], 1), (*NEBEL_MOND[2], 1))
    himmel = t.mix(mondseite, (*DUNST[0], 1), (0.0200, 0.0410, 0.0640, 1))
    col = t.mix(t.math('ADD', 0.14, t.math('MULTIPLY', att('blass'), 0.52)), col, himmel)   # Luft davor
    n2 = t.node('ShaderNodeTexNoise', in_Scale=0.0007, in_Detail=2.0); t.link(geo.outputs['Position'], n2.inputs['Vector'])
    ps = t.node('ShaderNodeSeparateXYZ'); t.link(geo.outputs['Position'], ps.inputs[0])
    fuss = t.math('ADD', ps.outputs['Z'], t.math('MULTIPLY', t.math('SUBTRACT', n2.outputs['Fac'], 0.5), 420.0))
    col = t.mix(t.maprange(fuss, 330.0, 20.0), col, dunst)
    em = t.node('ShaderNodeEmission', in_Strength=1.0); t.link(col, em.inputs['Color'])
    m.cycles.emission_sampling = 'NONE'
    t.link(em.outputs[0], out.inputs['Surface'])
    return m
