# Baut die Blender-Szene „Mondlichtung im Bergwald“ (Skybox forest, Neubau des Walds im Zeichenstil des Strands,
# .scratch/skybox-wald). Ohne MCP: kopflos.py -- bau forest baut sie und speichert tools/blender/forest.blend.
# Das Brett schwebt 13 m über einer hellen, ruhigen Lichtung: Gras und Moos in klaren Tonfeldern, ein Wildpfad in
# S-Form, ein Bach mit Tümpel, vier Blickpunkte im Abstand von 90° (Felsgruppe mit liegendem Stamm, Tümpel, alte Fichte,
# Baumstumpf im Farn). Ringsum dunkler Waldrand aus Baumgruppen mit Lücken, rechts vorn ein Hang in Stufen. Mondlicht
# mintkühl von links, 45° hoch, die Schatten indigo bis violett, nie schwarz. Dahinter Waldrücken,
# Nebelbänke und Berge (ferne.py); Himmel, Mond und Wolken malt anime.py (stile.py nacht) ins Panorama.
# Koordinaten: Blender (x, y, z) = Spiel (x, −z, y). Brett im Ursprung, Panorama-Mittelpunkt (0, 0, 3).
# Was das Spiel selbst zeichnet (Fichten näher als R_NEAR, alles Scharfe bis R_KULISSE, kulisse.py), liegt in der
# Sammlung „Spiel“: Die Panoramakamera sieht es nicht, nur seine Schatten.
import bpy, bmesh, math, os, sys, time, importlib.util
import numpy as np
from mathutils import Vector, Euler, Matrix
from mathutils.geometry import tessellate_polygon
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
from wald_lib import Perlin, fbm, smoothstep
from wald_scene import make_mesh, NT


def _modul(name, *pfad):
    if name not in sys.modules:
        spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'szenen', *pfad))
        mod = importlib.util.module_from_spec(spec)
        sys.modules[name] = mod
        spec.loader.exec_module(mod)
    return sys.modules[name]


S = _modul('szene_beach', 'beach', 'szene.py')         # Baumodul der Strand-Szene: Ringgitter, Instanzen, Luft
P = _modul('pflanzen_beach', 'beach', 'pflanzen.py')   # Builder
M = _modul('fichte_forest', 'forest', 'fichte.py')
K = _modul('kulisse_forest', 'forest', 'kulisse.py')
FERNE = _modul('ferne_forest', 'forest', 'ferne.py')
MASSE = _modul('waldmasse_forest', 'forest', 'waldmasse.py')
T0 = time.time()
def log(*a):
    print('[%6.1fs]' % (time.time() - T0), *a, flush=True)


PANO_CENTER = (0.0, 0.0, 3.0)
BODEN = -13.0         # Lichtung unter dem Brett
WASSER = BODEN - 0.30
R_NEAR = 36.5         # näher zeichnet das Spiel die Fichten selbst (Parallaxe); weiter kostete quer am Handy über 50 000 Ecken
R_BAUM = 92.0         # so weit reicht der Waldrand (ab R_NEAR gemalt, waldmasse.py), dahinter die Ferne (ferne.py)
EXTENT = 12000.0
MOND_HOCH = 45.0      # Grad über dem Horizont: Schatten höchstens so lang wie die Bäume
MOND_AZ = math.atan2(-0.8, -0.25)   # von links, leicht von vorn (wie der Wald bisher)
MOND = Vector((math.sin(MOND_AZ) * math.cos(math.radians(MOND_HOCH)), math.cos(MOND_AZ) * math.cos(math.radians(MOND_HOCH)),
               math.sin(math.radians(MOND_HOCH)))).normalized()
# Licht, so dass Grundfarbe × Licht durch Belichtung und Malstil (stile.py) die Palette ergibt: Mond (Bestrahlung / π),
# Füllung vom Himmel (rundum), Grundlicht (Anteil der eigenen Farbe). Schatten = Grundfarbe × (Füllung + Grundlicht)
MOND_FARBE, MOND_LICHT = (0.78, 0.95, 1.0), 0.25
FUELLUNG = (0.051, 0.037, 0.084)
GRUND = (0.025, 0.020, 0.042)
GRUND_NADEL = (0.048, 0.042, 0.070)   # im Inneren der Kronen sonst schwarz
GRUND_MOND = (0.052, 0.034, 0.057)    # Lichtung: Schlagschatten eine Stufe heller als die Schattenseite der Kronen
B1, B2, B3, B4, B5 = (Perlin(s) for s in (701, 709, 719, 727, 733))

# Grundfarben (Szenenwerte), aus der Palette der Art Direction zurückgerechnet
FARBE = {
    'mond': (0.0675, 0.1700, 0.1430), 'wiese': (0.0600, 0.1455, 0.1255), 'rand': (0.0492, 0.1100, 0.0975),
    'wald': (0.026, 0.050, 0.060), 'gras_dunkel': (0.030, 0.062, 0.070),
    'moos': (0.0420, 0.1060, 0.0700), 'moos_dunkel': (0.030, 0.071, 0.057), 'streu': (0.034, 0.058, 0.062),
    'pfad': (0.120, 0.124, 0.083), 'erde': (0.038, 0.046, 0.050),
}


def sc():
    return bpy.context.scene


link = S.link


# ---------------------------------------------------------------- Gelände

def top_max(r):
    """Kamerakegel: so hoch dürfen Dinge beim Radius r höchstens ragen (sonst stehen sie vor dem Brett)"""
    return np.where(r <= 38.0, -1.5, -1.5 + 0.35 * (r - 38.0))


def _spline(P, per=24):
    """Catmull-Rom durch die Punkte, dicht"""
    P = np.asarray(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []
    for i in range(len(P) - 1):
        a, b, c, d = Q[i:i + 4]
        t = np.linspace(0, 1, per, endpoint=False)[:, None]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [P[-1:]])


# Der Pfad läuft in einem S unter dem Brett durch: In jeder der acht Drehungen kommt er schräg unter ihm hervor, mit
# beiden Rändern; nirgends schaut nur ein Lappen unter der Kante heraus. Bach und Tümpel liegen ganz ausserhalb von 15 m
PFAD = _spline([(13, -62), (11, -44), (10.5, -31), (7.8, -23.5), (5.6, -18.0), (1.2, -14.0), (1.3, -10.2), (3.0, -7.0), (2.8, -4.0), (1.1, -1.6),
                (-1.1, 1.5), (-2.8, 4.0), (-2.9, 7.2), (-0.6, 10.6), (3.4, 13.8), (5.9, 18.0), (4.8, 23.5), (1.5, 31), (5, 42), (4, 62)])
BACH = _spline([(-1, -62), (-4, -42), (-8.5, -32), (-11.5, -23), (-12.9, -16.8), (-14.9, -13.0), (-17.7, -9.8), (-19.5, -6.0), (-19.4, -2.4), (-20.6, 2.2),
                (-26, 8), (-34, 12), (-44, 21), (-60, 26)])
TUEMPEL = (-18.7, 0.2, 3.1, 2.3, 35.0)   # Mitte, Halbachsen, Drehung (Grad)
LICHTUNG = 17.0   # bis hier ist der Boden hell und frei von Schlagschatten: So weit reicht der Umriss des Bretts im Bild von oben


def _abstand(x, y, L):
    """Abstand zur Linie L (Punkte)"""
    d2 = np.full(x.shape, np.inf)
    for a, b in zip(L[:-1], L[1:]):
        e = b - a
        t = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (e @ e), 0, 1)
        d2 = np.minimum(d2, (x - a[0] - t * e[0]) ** 2 + (y - a[1] - t * e[1]) ** 2)
    return np.sqrt(d2)


def _welle(x, y):
    """Unregelmässiges Ufer (m)"""
    return 0.22 * B2(x * 0.55, y * 0.55) + 0.10 * B3(x * 1.6, y * 1.6)


def bachbreite(x, y):
    """Halbe Breite des Bachs"""
    return 0.62 * (1 + 0.3 * B3(x * 0.25 + 5, y * 0.25))


def pfadbreite(x, y):
    """Halbe Breite des Pfads"""
    return 0.52 * (1 + 0.5 * B5(x * 0.45, y * 0.45 + 9))


def ufer(x, y):
    """Abstand zur Wasserlinie von Bach und Tümpel (m, negativ im Wasser)"""
    wob = _welle(x, y)
    bach = _abstand(x, y, BACH) - bachbreite(x, y)
    cx, cy, a, b, w = TUEMPEL
    c, s = math.cos(math.radians(w)), math.sin(math.radians(w))
    u, v = (x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c
    q = np.sqrt((u / a) ** 2 + (v / b) ** 2)
    return np.minimum(bach, (q - 1) * b) + wob


def rand(a):
    """Halbmesser der Lichtung in Richtung a (rad von +y über +x): in den vier Blickrichtungen weiter, dazwischen
    drängen Baumgruppen herein; unregelmässig, nie enger als der helle Boden braucht"""
    return np.maximum(18.6 + 1.9 * np.cos(4 * a) + 1.5 * np.sin(1.0 * a + 0.6) * np.sin(2 * a) + 0.8 * np.sin(7 * a + 1.3), LICHTUNG + 1.0)


class Boden: pass


def ground(x, y):
    """Höhe z und Masken des Bodens: pfad (1 in der Mitte, 0 am Rand, darunter aussen), ufer (m)"""
    x = np.asarray(x, float); y = np.asarray(y, float)
    r = np.hypot(x, y)
    g = Boden()
    hang = smoothstep(-0.1, 0.9, (x * 0.8 - y * 0.6) / np.maximum(r, 1.0))
    g.ufer = ufer(x, y)
    tal = smoothstep(1.5, 9.0, g.ufer)
    h = (5.2 * smoothstep(17.0, 48.0, r) * hang + 0.15 * np.clip(r - 48.0, 0, 70) * smoothstep(0.30, 0.95, (x * 0.8 - y * 0.6) / np.maximum(r, 1.0))) * tal
    h = h + 0.5 * B4(x * 0.08, y * 0.08) * smoothstep(10.0, 22.0, r) * smoothstep(0.3, 2.0, h)
    # Absätze: flache Stellen, dazwischen kurze Böschungen (die Felsen darin sind eigene Blöcke, GRUPPEN und hangfelsen)
    st = 1.6
    k = np.floor(h / st); f = h / st - k
    h = h + (st * (k + 0.45 * f + 0.55 * smoothstep(0.45, 0.95, f)) - h) * smoothstep(0.5, 1.2, h) * (1 - smoothstep(44.0, 60.0, r))
    fern = -0.055 * np.clip(r - 30.0, 0, 170) * (1 - hang * (1 - smoothstep(118.0, 170.0, r)))
    z = BODEN + h * (1 - smoothstep(118.0, 170.0, r)) + fern + 0.16 * B1(x * 0.16, y * 0.16) * smoothstep(3.0, 10.0, r) + 0.17 * B5(x * 0.38, y * 0.38)
    g.pfad = 1 - _abstand(x, y, PFAD) / pfadbreite(x, y)
    z = z + (BODEN - z) * (1 - smoothstep(0.8, 3.5, g.ufer)) * (1 - smoothstep(22.0, 28.0, r))   # am Wasser eben
    g.eben = z   # ohne das Bett des Wassers
    wasser = WASSER + fern
    bett = wasser + np.clip(g.ufer, -2.0, 0.8) * 0.45
    z = np.where(g.ufer < 0.9, np.minimum(z, bett + 0.55 * smoothstep(0.35, 0.9, g.ufer)), z)
    # unter den flachen Formen des Netzes (wege) kein Bett: Es schaute von oben als weicher Streifen unter ihrem Saum hervor
    g.netz = 1 - smoothstep(NETZ_BIS + 0.5, NETZ_BIS + 1.0, r)
    z = z + (g.eben - z) * g.netz
    weit = np.atleast_1d(r) > 118.0
    if weit.any():
        z = np.array(z, float)
        z[weit] += (FERNE.gelaende(x[weit], y[weit]) - z[weit]) * smoothstep(118.0, 170.0, r[weit])
    g.z, g.wasser, g.r, g.hang = z, wasser, r, hang
    return g


def mondseite(x, y):
    """Winkel zur Richtung des Monds (Grad, 0 … 180): Dort bleibt der Waldrand niedrig (kurze Schatten, offenes Tal)"""
    a = np.arctan2(x, y) - MOND_AZ
    return np.degrees(np.abs((a + np.pi) % (2 * np.pi) - np.pi))


def _zufall(rng, n, r0, r1):
    a, r = rng.uniform(0, 2 * np.pi, n), np.sqrt(rng.uniform(r0 ** 2, r1 ** 2, n))
    return np.c_[np.sin(a) * r, np.cos(a) * r]


# ---------------------------------------------------------------- Fichten: wo

BAUM_KRONE = [0.25, 0.235, 0.27, 0.38, 0.05]   # Halbmesser der Krone je Höhe (Modelle w00 …)
# von Hand gesetzt: x, y, Höhe, Modell. Weder Kronen noch Schatten berühren den hellen Boden um den Umriss des Bretts:
# unter dem Brett kleine Fichten, ungleich verteilt (sie rahmen die Gegenrichtung am unteren Bildrand), die übrigen ab
# 17 m. Alte Fichte frei in der Lichtung (Blickpunkt 3), auf der Mondseite nur Jungwuchs
BAEUME = [(-1.0, -19.4, 11.0, 0),
          (4.6, 9.0, 3.6, 0), (3.3, 8.0, 2.2, 3), (-6.4, 7.4, 2.4, 3), (-9.0, 3.4, 3.0, 0), (-8.2, -5.9, 2.5, 3), (-4.9, -9.3, 3.2, 0),
          (3.9, -9.2, 3.6, 0), (5.2, -8.3, 2.2, 3), (8.9, 3.2, 3.9, 2), (8.2, -4.9, 2.9, 0),
          (9.6, -16.4, 5.4, 0), (16.6, 9.8, 6.0, 2), (10.5, 15.5, 4.6, 0),
          (-15.0, -9.0, 2.6, 3), (-13.0, -11.0, 2.6, 3), (-8.6, -16.2, 3.0, 3), (-16.6, 9.6, 3.0, 3), (-15.4, 11.4, 3.4, 2), (-10.2, 15.2, 2.8, 3)]
# kleine Blickpunkte in den Diagonalen (Bild von oben bei 45°, 225°, 315°): Farninsel mit Blüten, zweiter Stumpf
MOTIVE = [(-13.5, 13.3), (13.4, -13.2), (13.7, 13.2)]   # 19 m: davor verdeckt sie die Ecke des Bretts


def streuung(seed=5):
    """Fichten: Ort, Modell, Höhe, Breite, Drehung; dicht gedrängte Gruppen am Waldrand, dahinter geschlossener Wald"""
    rng = np.random.default_rng(seed)
    X, H, W, V = np.zeros((6000, 2)), [], [], []
    def setze(p, z, h, v, breit=None, eng=0.70):
        h = min(h, float(top_max(math.hypot(*p))) - 0.25 - z)
        if eng and mondseite(*p) < 75:   # Waldmantel: am Saum niedrig, nach aussen höher; der Schatten endet vor dem hellen Boden
            h = min(h, 3.5 + 0.8 * (math.hypot(*p) - float(rand(math.atan2(*p)))), math.hypot(*p) - LICHTUNG + 0.5)
        if eng:   # Mond auf die Felsgruppen: davor nur so hoch, dass der Schatten (45°: so lang wie hoch) vorher endet
            for gx, gy, teile in GRUPPEN:
                dx, dy = p[0] - gx, p[1] - gy
                vor = (dx * MOND[0] + dy * MOND[1]) / math.hypot(MOND[0], MOND[1])
                if vor > 0 and math.sqrt(max(dx * dx + dy * dy - vor * vor, 0)) < 0.5 * teile[0][2] + 1.0:
                    h = min(h, 0.9 * vor)
        if h < 1.4:
            return
        n = len(H); w = h * (breit or rng.uniform(0.90, 1.12))
        if n and (np.hypot(*(X[:n] - p).T) < eng * (np.array(KR) + BAUM_KRONE[v] * w)).any():
            return
        X[n] = p; H.append(h); W.append(w); V.append(v); KR.append(BAUM_KRONE[v] * w)
    KR = []
    von_hand = np.array([b[:2] for b in BAEUME])
    for (x, y, h, v), z in zip(BAEUME, ground(*von_hand.T).z):
        setze(np.array([x, y]), z, h, v, 1.35 if h > 10 else 1.08, 0.0)
    # erst die grossen, dann die mittleren, dann Jungwuchs in den Lücken
    for n, (h0, h1), luft, mod in ((3600, (8.5, 11.5), 0.3, (0, 1, 2)), (4200, (5.2, 7.6), -0.4, (0, 1, 2)), (1500, (2.4, 4.2), -2.0, (3, 3, 2))):
        Q = _zufall(rng, n, 15.0, R_BAUM)
        g = ground(*Q.T)
        e = rand(np.arctan2(*Q.T))
        gut = (g.r > np.maximum(e + luft, LICHTUNG + 0.6)) & (g.ufer > 1.3) & (_abstand(*Q.T, PFAD) > np.where(g.r < 34, 1.8, 1.2))
        gut &= (B4(Q[:, 0] * 0.07 + 3, Q[:, 1] * 0.07) < np.where(g.r > 50, 0.14, 0.34)) | (g.r < e + 3)   # Lichtungen im Wald: Lücken mit Boden und Nebel
        zug = 1 + 0.32 * B5(Q[:, 0] * 0.045, Q[:, 1] * 0.045) * smoothstep(34.0, 46.0, g.r)   # hohe und niedrige Gruppen
        gut &= np.hypot(Q[:, 0] - BAEUME[0][0], Q[:, 1] - BAEUME[0][1]) > 8.0   # die alte Fichte steht frei
        for x, y, frei in [(*o, 3.4) for o in MOTIVE] + [(gx, gy, 0.5 * teile[0][2] + 1.9) for gx, gy, teile in GRUPPEN]:
            gut &= np.hypot(Q[:, 0] - x, Q[:, 1] - y) > frei
        if h1 < 5:
            gut &= (g.r < e + 9) | (rng.random(n) < 0.3)
        for p, z, hz in zip(Q[gut], g.z[gut], zug[gut]):
            d = math.hypot(*p)
            v = 1 if d > 18 and h0 > 5 and rng.random() < 0.92 else int(rng.choice(mod))   # dahinter der dunkle Ring, die hellen Modelle am Saum
            if h0 > 5 and rng.random() < 0.012 and d > rand(math.atan2(*p)) + 6 and mondseite(*p) > 85:
                v = 4   # Dürrständer nie am Saum und nie vor dem Mond: Ihr Schatten ist ein Strich
            setze(p, z, rng.uniform(h0, h1) * hz, v)
    n = len(H)
    X, H, W, V = X[:n], np.array(H), np.array(W), np.array(V)
    g = ground(X[:, 0], X[:, 1])
    rot = np.c_[rng.normal(0, 0.035, n), rng.normal(0, 0.035, n), rng.uniform(0, 2 * np.pi, n)]
    return np.c_[X, g.z - 0.08], V, np.c_[W, W, H], rot


_BAUM = {}
def baeume():
    if not _BAUM:
        _BAUM['d'] = streuung()
    return _BAUM['d']


# ---------------------------------------------------------------- Felsen

# Felsgruppen: Mitte x, y; je Block dx, dy, Breite, Höhe, Drehung (Grad), Nummer der Form. Gross, mittel, klein,
# ineinandergeschoben, alle auf der „Bühne“ (16 bis 22 m) und nahe an den vier Blickrichtungen: So schneidet sie der
# Bildrand auch in den Diagonalen nicht an
GRUPPEN = [
    # Blickpunkt 1: daneben der liegende Stamm
    (-3.5, 19.3, [(0, 0, 3.9, 3.1, 20, 0), (2.1, -0.5, 2.5, 1.7, 75, 1), (-1.6, -1.0, 2.0, 1.2, 130, 2), (0.6, -1.9, 1.5, 0.8, 10, 3),
                  (3.4, -1.3, 1.0, 0.55, 50, 4), (-2.9, -2.1, 0.9, 0.45, 90, 5)]),
    # am Tümpel (Blickpunkt 2)
    (-18.2, 4.4, [(0, 0, 2.8, 1.7, 60, 2), (1.5, 0.4, 1.7, 1.0, 0, 4), (-1.2, -0.9, 1.0, 0.5, 20, 5)]),
    (-17.2, -4.0, [(0, 0, 1.6, 1.0, 10, 0), (0.9, 0.9, 0.9, 0.5, 70, 4)]),
    # am Fuss der alten Fichte (Blickpunkt 3)
    (-4.1, -18.5, [(0, 0, 2.7, 1.7, 100, 1), (1.4, 0.5, 1.6, 1.0, 30, 3), (-1.1, 0.9, 0.9, 0.45, 5, 5)]),
    # beim Baumstumpf (Blickpunkt 4) und am Hang
    (19.3, 4.0, [(0, 0, 2.9, 2.0, 15, 3), (-2.2, -1.5, 1.7, 1.05, 60, 0), (0.1, -2.1, 1.0, 0.5, 140, 5)]),
    (20.0, -4.6, [(0, 0, 2.8, 1.9, 80, 1), (-1.9, 1.3, 1.6, 1.0, 20, 2), (-2.4, 0.2, 0.8, 0.4, 60, 4)]),
]

# hellster Ton je Gruppe oder Block (Gruppe, Block): Was der Bildrand in den Diagonalen anschneidet, bleibt unter L 50; am
# Hang tritt eine der beiden Gruppen hinter den Stumpf zurück
RUHIG = {1: 'licht', 3: 'licht', 5: 'mittehell', (0, 5): 'licht'}


_HANG = []
def hangfelsen(seed=15, n=6):
    """Felsgruppen in den Lücken des Hangs (rechts vorn): zwei bis drei Blöcke; erst ab 32 m, der Ring davor liegt von oben
    im Band der Kopfzeile und bleibt dunkel. Einmal gerechnet"""
    if _HANG:
        return _HANG
    rng = np.random.default_rng(seed)
    bp, bv, bs, _ = baeume()
    kr = np.array(BAUM_KRONE)[bv] * bs[:, 0]
    out = []
    for p in _zufall(rng, 4000, 32.5, 46.0):
        g = ground(np.array([p[0]]), np.array([p[1]]))
        if g.hang[0] < 0.35 or _abstand(np.array([p[0]]), np.array([p[1]]), PFAD)[0] < 3.0 or (np.hypot(bp[:, 0] - p[0], bp[:, 1] - p[1]) < 0.8 * kr + 1.2).any():
            continue
        if any(math.hypot(o[0] - p[0], o[1] - p[1]) < 8.0 for o in out):
            continue
        b = rng.uniform(2.6, 3.8); a = rng.uniform(0, 360)
        teile = [(0, 0, b, b * rng.uniform(0.6, 0.8), a, int(rng.integers(6)))]
        for c in (0.58, 0.45)[:int(rng.integers(1, 3))]:
            w = rng.uniform(0, 2 * np.pi)
            teile.append((0.5 * b * math.cos(w), 0.5 * b * math.sin(w), c * b, max(c * b * rng.uniform(0.6, 0.8), 1.0), rng.uniform(0, 360), int(rng.integers(6))))
        out.append((p[0], p[1], teile))
        if len(out) == n:
            break
    _HANG.extend(out)
    return _HANG


HOLZTOENE = ((0.2, (0.050, 0.040, 0.045)), (0.6, (0.125, 0.098, 0.095)), (1.0, (0.24, 0.20, 0.165)))
# Material der Vorlagen des Unterwuchses -> Stufen (Ton, Grundfarbe)
RAMPEN = {M.HOLZ: HOLZTOENE,
          M.KRAUT: ((0.0, (0.032, 0.082, 0.068)), (0.45, (0.037, 0.096, 0.077)), (1.0, (0.043, 0.112, 0.086))),
          M.DUERR: ((0.0, (0.100, 0.093, 0.052)), (0.45, (0.134, 0.121, 0.058)), (1.0, (0.172, 0.149, 0.066))),
          M.MOOS: ((0.0, (0.026, 0.066, 0.052)), (0.5, (0.033, 0.084, 0.058)), (1.0, (0.042, 0.108, 0.068))),
          M.PILZ: ((0.0, (0.11, 0.115, 0.105)), (1.0, (0.23, 0.25, 0.225)))}
AUF = {M.HOLZ: 0.0, M.KRAUT: 0.8, M.DUERR: 0.8, M.MOOS: 0.3, M.PILZ: 0.6}   # so weit ist ein Material wie der Boden beleuchtet, statt nach seiner Fläche
_KULISSE = {}


# Flache Formen im Netz der Kulisse: Im Panorama deckt ein Texel am Handy rund 5 px, eine gezeichnete Kante braucht ein
# bis zwei. Farben als Palettenwert im vollen Mond (Szenenwerte). Im Panorama liegt darunter dasselbe, schmaler und weich
FLACH = {'saum': (0.0135, 0.0302, 0.0331),        # L 45: überwachsener Rand des Pfads
         'pfad': (0.0372, 0.0349, 0.0274),        # 52, so hell wie der Boden
         'pfadkuehl': (0.0150, 0.0245, 0.0240),   # 41: im Wald
         'ufer': (0.0062, 0.0128, 0.0165),        # 26: feuchte Erde
         'nacht': (0.0054, 0.0088, 0.0170),       # 21: Waldboden, in dem sich der Pfad verliert
         'flach': (0.0100, 0.0200, 0.0310), 'mitte': (0.0073, 0.0148, 0.0245), 'tief': (0.0053, 0.0102, 0.0185),   # Wasser: L 35, 29, 22
         'mond': (0.0310, 0.0560, 0.0640), 'mondmatt': (0.0195, 0.0370, 0.0470)}   # Mond auf dem Wasser: L 63, 52
NETZ_BIS = 21.5   # so weit zeichnet das Netz Pfad und Bach, dahinter das Panorama
# Der Mond auf dem Wasser, Striche: x, y, halbe Länge, halbe Dicke, Drehung (Grad von +x), Farbe. Im Tümpel quer zum Blick
# bei 90°, im Bach bei 135°
STRICHE = [(-19.75, 0.55, 0.36, 0.050, 90, 'mondmatt'), (-19.20, 0.15, 0.68, 0.085, 92, 'mond'), (-18.65, 0.50, 0.46, 0.070, 88, 'mond'),
           (-18.15, 0.10, 0.30, 0.055, 91, 'mondmatt'), (-17.60, 0.38, 0.18, 0.045, 89, 'mondmatt'),
           (-17.75, -9.55, 0.34, 0.050, 135, 'mondmatt'), (-15.55, -12.10, 0.42, 0.055, 133, 'mondmatt'), (-14.20, -14.30, 0.26, 0.045, 138, 'mondmatt')]


def wege(k):
    """Pfad, Bach und Tümpel als flache, gemalte Formen mit gezeichneter Kante, übereinandergelegt"""
    L = {n: np.array(c) for n, c in FLACH.items()}
    oben = np.array([0, 0, 1.0])
    def hoch(P, h):
        g = ground(P[:, 0], P[:, 1])
        return np.c_[P, g.eben + h]
    def linie(Q, weit):
        """Mittellinie und Senkrechte in gleichen Schritten"""
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]
        t = np.linspace(0, s[-1], max(int(s[-1] / weit), 2) + 1)
        P = np.stack([np.interp(t, s, Q[:, a]) for a in (0, 1)], -1)
        d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]
        return P, np.c_[-d[:, 1], d[:, 0]]
    rng = np.random.default_rng(31)
    # Pfad: dunklerer Saum, darüber die helle Erde; beide Ränder für sich unregelmässig
    Q = PFAD[np.hypot(*PFAD.T) < NETZ_BIS]
    P, q = linie(Q, 0.50)
    n = len(P); b = pfadbreite(*P.T); r = np.hypot(*P.T)
    a, c = b * (1 + rng.uniform(-0.10, 0.10, n)), b * (1 + rng.uniform(-0.10, 0.10, n))
    innen = np.array([k.sicht(p, oben) for p in hoch(P, 0.06)])
    aus = smoothstep(LICHTUNG + 0.5, NETZ_BIS, r)[:, None]   # zum Wald hin schmaler und dunkel wie der Boden
    a, c = a * (1 - 0.6 * aus[:, 0]), c * (1 - 0.6 * aus[:, 0])
    licht = ((0.45 + 0.55 * innen) * (1 + 0.05 * B5(P[:, 0] * 0.5, P[:, 1] * 0.5)))[:, None]
    erde = (L['pfadkuehl'] + (L['pfad'] - L['pfadkuehl']) * innen[:, None]) * licht
    def streifen(l, r, h, farbe, art):
        k.band(hoch(P + q * l[:, None], h), hoch(P - q * r[:, None], h), farbe, art)
    streifen(a + rng.uniform(0.04, 0.10, n), c + rng.uniform(0.04, 0.10, n), 0.05, L['saum'] * licht * (1 - aus) + L['nacht'] * aus, 'weg')
    streifen(a, c, 0.075, erde * (1 - aus) + L['nacht'] * aus, 'weg')
    # Bach: Erde, darauf das Wasser
    Q = BACH[(np.hypot(*BACH.T) < NETZ_BIS + 1.0) & (BACH[:, 1] < 0.5)]
    P, q = linie(Q, 0.75)
    n = len(P); b = bachbreite(*P.T) - _welle(*P.T)
    nacht = 1 - 0.45 * smoothstep(LICHTUNG + 2.0, NETZ_BIS + 1.0, np.hypot(*P.T))[:, None]
    z = lambda P, h: np.c_[P, np.full(len(P), BODEN + h)]
    k.band(z(P + q * (b + rng.uniform(0.04, 0.22, n))[:, None], 0.05), z(P - q * (b + rng.uniform(0.04, 0.22, n))[:, None], 0.05), L['ufer'] * nacht, 'wasser')
    # Tümpel: Erde, flaches, tieferes und tiefes Wasser
    cx, cy, ha, hb, w = TUEMPEL
    def form(m, mass, rau, versatz=(0.0, 0.0)):
        t = np.arange(m) * 2 * np.pi / m
        u, v = ha * np.cos(t), hb * np.sin(t)
        E = np.c_[u * math.cos(math.radians(w)) - v * math.sin(math.radians(w)), u * math.sin(math.radians(w)) + v * math.cos(math.radians(w))]
        R = 1 - _welle(cx + E[:, 0], cy + E[:, 1]) / hb
        return np.array([cx, cy]) + np.array(versatz) + E * (R * mass + rng.uniform(-rau, rau, m))[:, None]
    k.form(z(form(36, 1.06, 0.028), 0.055), L['ufer'], 'wasser')
    k.band(z(P + q * b[:, None], 0.07), z(P - q * b[:, None], 0.07), L['flach'] * nacht, 'wasser')   # unter dem Tümpel: gleich hoch stritten sie um die Tiefe
    k.form(z(form(36, 1.0, 0.012), 0.08), L['flach'], 'wasser')
    k.form(z(form(18, 0.74, 0.04, (-0.10, 0.05)), 0.10), L['mitte'], 'wasser')
    k.form(z(form(13, 0.44, 0.05, (-0.25, 0.10)), 0.12), L['tief'], 'wasser')
    for x, y, lang, dick, dreh, farbe in STRICHE:
        k.strich((x, y, BODEN + 0.15), lang, dick, math.radians(dreh), L[farbe], 'wasser')


def kulisse():
    """Alles Scharfe nah am Brett als ein Netz mit gemalten Farben (kulisse.py): Ecken, Flächen, Farbe je Ecke
    (Szenenwerte), Art je Fläche. Einmal gerechnet"""
    if _KULISSE:
        return _KULISSE['d']
    hoehe = lambda x, y: float(ground(np.array([x]), np.array([y])).z[0])
    pos, var, scl, _ = baeume()
    k = K.Kulisse(MOND, [(*p, s[2], BAUM_KRONE[v] * s[0]) for p, v, s in zip(pos, var, scl) if math.hypot(*p[:2]) < 62 and v != 4], hoehe)
    bloecke = []
    for i, (gx, gy, teile) in enumerate(GRUPPEN + hangfelsen()):
        rng = np.random.default_rng(300 + i)
        for j, (dx, dy, b, h, w, nr) in enumerate(teile):
            ruhig = RUHIG.get(i) or RUHIG.get((i, j))
            B = k.felsblock(gx + dx, gy + dy, hoehe(gx + dx, gy + dy), b, h, w, nr, 100 * i + j, fasen=i < len(GRUPPEN) and not ruhig and h > 0.7)
            B['moos'] = j == 0 or (h > 0.7 and rng.random() < 0.35)
            B['hoechstens'] = ruhig
            bloecke.append(B)
    rng = np.random.default_rng(77)
    for j, i in enumerate(range(0, len(PFAD), 9)):   # Steine am Pfadrand
        q = PFAD[i] + rng.normal(0, 0.15, 2); e = PFAD[min(i + 1, len(PFAD) - 1)] - PFAD[i]
        e = np.array([-e[1], e[0]]) / (np.linalg.norm(e) + 1e-9) * rng.choice((-1, 1))
        for n in range(1 + int(rng.random() < 0.5)):
            x, y = q + e * (rng.uniform(0.75, 1.1) + n * rng.uniform(0.35, 0.5)) + n * rng.uniform(-0.2, 0.2, 2)
            if 6.5 < math.hypot(x, y) < 20:
                b = rng.uniform(0.28, 0.55) * (1 - 0.3 * n)
                bloecke.append(k.felsblock(x, y, hoehe(x, y), b, 0.5 * b, rng.uniform(0, 360), None, 700 + 2 * j + n, fasen=False))
    vorlagen = unterwuchs(nah=True)
    setzen = []
    for p, v, s, r in zip(*unterwuchs_orte()[0]):
        setzen.append((vorlagen[v], np.array(Matrix.Translation(p) @ Euler(r.tolist(), 'XYZ').to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1.0))), v))
        if v in (STUMPF, STAMM):
            k.werfer(*setzen[-1][:2])
    k.schattenwerfer()
    wege(k)
    k.felsen(bloecke)
    mond, fuell = np.array(MOND_FARBE) * MOND_LICHT, np.array(FUELLUNG)
    def licht(n, s, m):
        return fuell * (0.6 + 0.4 * max(n[2], 0.0)) + np.array(GRUND) + mond * max(float(n @ np.array(MOND)), 0.0) * s
    def farbe(m, ton):
        x = [q for q, _ in RAMPEN[m]]
        return [np.interp(ton, x, [c[a] for _, c in RAMPEN[m]]) for a in range(3)]
    for md, M4, v in setzen:
        k.modell(md, M4, farbe, licht, AUF, 'gras' if v in GRAS + DUERRGRAS + (BLUMEN,) else 'holz' if v in (STUMPF, STAMM) else 'kraut', verschmelzen=v not in (STUMPF, STAMM))
    V, F, C, art = _KULISSE['d'] = k.arrays()
    zahl = {str(a): len(np.unique(np.concatenate([F[i] for i in np.flatnonzero(art == a)]))) for a in np.unique(art)}
    log('Kulisse', len(V), 'Ecken,', sum(len(f) - 2 for f in F), 'Dreiecke, Ecken je Art', zahl, 'Vorlagen', np.bincount([v for _, _, v in setzen]).tolist())
    return _KULISSE['d']


# ---------------------------------------------------------------- Materialien

def _schluss(t, out, col, rauh=0.9, glanz=0.15, auf=0.0, grund=GRUND):
    """Farbe -> matte Fläche mit Grundlicht und Luft; auf: Anteil, mit dem sie wie der Boden beleuchtet ist, auch wenn das
    Licht ihre Rückseite trifft (Halme und Wedel sonst schwarz gegen den hellen Grund)"""
    if auf:
        geo = t.node('ShaderNodeNewGeometry')
        n = t.vmath('NORMALIZE', t.vmath('ADD', t.vmath('MULTIPLY', geo.outputs['Normal'], (1 - auf,) * 3), (0, 0, auf)))
        vorn, hinten, em = t.node('ShaderNodeBsdfDiffuse'), t.node('ShaderNodeBsdfTranslucent'), t.node('ShaderNodeEmission')
        t.link(n, vorn.inputs['Normal']); t.link(t.vmath('MULTIPLY', n, (-1, -1, -1)), hinten.inputs['Normal'])
        t.link(col, vorn.inputs['Color']); t.link(col, hinten.inputs['Color']); t.link(t.vmath('MULTIPLY', col, grund), em.inputs['Color'])
        sh = vorn.outputs[0]
        for n in (hinten, em):
            ad = t.node('ShaderNodeAddShader'); t.link(sh, ad.inputs[0]); t.link(n.outputs[0], ad.inputs[1]); sh = ad.outputs[0]
    else:
        bsdf = t.node('ShaderNodeBsdfPrincipled', in_Roughness=rauh)
        bsdf.inputs['Specular IOR Level'].default_value = glanz
        t.link(col, bsdf.inputs['Base Color'])
        t.link(t.vmath('MULTIPLY', col, grund), bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value = 1.0
        sh = bsdf.outputs[0]
    t.link(S.air(t, sh), out.inputs['Surface'])


def _material(name):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    t = NT(m.node_tree)
    return m, t, t.node('ShaderNodeOutputMaterial')


def _attr(t, name):
    a = t.node('ShaderNodeAttribute'); a.attribute_name = name
    return a.outputs['Fac']


def mat_ton(name, *stufen, auf=0.0, grund=GRUND):
    """Farbe nach dem Ton je Ecke (Attribut tone): Stufen (Lage, Farbe); auf, grund: siehe _schluss"""
    m, t, out = _material(name)
    ramp = t.node('ShaderNodeValToRGB')
    cr = ramp.color_ramp
    cr.elements[0].position, cr.elements[0].color = stufen[0][0], (*stufen[0][1], 1)
    cr.elements[1].position, cr.elements[1].color = stufen[-1][0], (*stufen[-1][1], 1)
    for p, c in stufen[1:-1]:
        e = cr.elements.new(p); e.color = (*c, 1)
    t.link(_attr(t, 'tone'), ramp.inputs['Fac'])
    _schluss(t, out, ramp.outputs['Color'], auf=auf, grund=grund)
    return m


# Nadeln je Modell (innen, Mitte, Spitze): w00 blaugrün und w02 grüner für den Saum, w01 blauer und dunkler für den Ring
# dahinter. Die Lichtseite bleibt unter der Lichtung (L 55 und 45)
NADELN = [((0.022, 0.056, 0.056), (0.036, 0.094, 0.082), (0.056, 0.148, 0.113)),
          ((0.021, 0.049, 0.059), (0.027, 0.066, 0.070), (0.033, 0.093, 0.090)),
          ((0.023, 0.058, 0.053), (0.038, 0.097, 0.077), (0.059, 0.152, 0.106))]


KERNTOENE = ((0.0, (0.034, 0.068, 0.060)), (1.0, (0.034, 0.068, 0.060)))


def holz_mats():
    return mat_ton('Holz', *HOLZTOENE)


def baum_mats(k):
    d, m, h = NADELN[k % 3]
    return [holz_mats() if 'Holz' not in bpy.data.materials else bpy.data.materials['Holz'],
            mat_ton('Nadeln %d' % (k % 3), (0.05, d), (0.50, m), (0.95, h), grund=GRUND_NADEL),
            mat_ton('Kern', *KERNTOENE, grund=GRUND_NADEL)]


def unterwuchs_mats():
    return baum_mats(0) + [mat_ton(name, *RAMPEN[m], auf=AUF[m]) for name, m in (('Kraut', M.KRAUT), ('Duerr', M.DUERR), ('Moos', M.MOOS), ('Pilz', M.PILZ))]


def mat_gemalt():
    """Kulisse: Farbe je Ecke (Attribut farbe) ist schon der Szenenwert, nur die Luft kommt dazu"""
    m, t, out = _material('Gemalt')
    a = t.node('ShaderNodeAttribute'); a.attribute_name = 'farbe'
    em = t.node('ShaderNodeEmission', in_Strength=1.0); t.link(a.outputs['Color'], em.inputs['Color'])
    t.link(S.air(t, em.outputs[0]), out.inputs['Surface'])
    m.cycles.emission_sampling = 'NONE'
    return m


def mondschein(t, pos):
    """Grundton des Bodens: Verlauf um den hellsten Punkt, der 1,6 m zur Mondseite versetzt liegt; bis zum Rand der
    Lichtung fast gleich hell"""
    weg = t.vmath('DISTANCE', t.vmath('MULTIPLY', pos, (1.0, 1.0, 0.0)), (1.6 * math.sin(MOND_AZ), 1.6 * math.cos(MOND_AZ), 0.0))
    ramp = t.node('ShaderNodeValToRGB'); ramp.name = 'Mondschein'
    cr = ramp.color_ramp
    for e, p, c in ((cr.elements[0], 0.02, 'mond'), (cr.elements[1], 0.75, 'wald')):
        e.position, e.color = p, (*FARBE[c], 1)
    for p, c in ((18.0 / 30, 'wiese'), (19.8 / 30, 'rand')):
        cr.elements.new(p).color = (*FARBE[c], 1)
    t.link(t.math('DIVIDE', weg, 30.0), ramp.inputs['Fac'])
    return ramp.outputs['Color']


def mat_boden():
    """Boden: nur grosse Formen mit weichem Rand, auch von nah (am Handy 2 cm je Bildpunkt); was scharf sein muss, zeichnet
    das Spiel (kulisse). In der Lichtung (bis 17 m) ein Grundton mit langsamem Verlauf vom Mondschein in der Mitte zum
    Waldrand und zwei dunklere Felder; ab 18 m (Attribut stark) Tonfelder, Moos, Nadelstreu unter den Bäumen; ab 22 m
    dunkel. Pfad, Ufer; in den Senken des Walds ein Schleier Bodennebel, erst ab 32 m hell"""
    F_ = {k: (*v, 1) for k, v in FARBE.items()}
    m, t, out = _material('Boden')
    geo = t.node('ShaderNodeNewGeometry'); pos = geo.outputs['Position']
    def rausch(scale, detail=1.0, versatz=0.0):
        n = t.node('ShaderNodeTexNoise', in_Scale=scale, in_Detail=detail, in_Roughness=0.4)
        t.link(t.vmath('ADD', pos, (versatz, versatz * 0.7, 0.0)), n.inputs['Vector'])
        return n.outputs['Fac']
    def feld(wert, grenze, weich, wackeln=0.0, scale=0.35):
        """Maske mit weichem Rand; wackeln: wie weit die Grenze langsam hin und her läuft"""
        if wackeln:
            wert = t.math('ADD', wert, t.math('MULTIPLY', t.math('SUBTRACT', rausch(scale, 1.0, 13.0), 0.5), wackeln))
        return t.maprange(wert, grenze - weich, grenze + weich)
    def mal(col, maske, faktor):
        return t.vmath('MULTIPLY', col, t.mix(maske, (1, 1, 1, 1), (*((faktor,) * 3 if isinstance(faktor, float) else faktor), 1)))
    hell, stark = _attr(t, 'hell'), _attr(t, 'stark')
    col = mondschein(t, pos)
    col = mal(col, feld(_attr(t, 'form'), 0.10, 0.14, 0.9, 0.30), 0.91)
    ton = rausch(0.12)
    col = mal(col, t.math('MULTIPLY', t.maprange(ton, 0.50, 0.44), stark), 0.80)
    col = mal(col, t.math('MULTIPLY', t.maprange(ton, 0.56, 0.62), stark), 1.14)
    col = t.mix(t.math('MULTIPLY', t.math('MULTIPLY', t.maprange(rausch(0.22, 1.0, 31.0), 0.57, 0.63), stark), 0.5), col, F_['moos'])
    col = mal(col, t.math('MULTIPLY', t.maprange(rausch(0.06, 1.0, 57.0), 0.45, 0.60), stark), (0.99, 0.95, 1.08))
    col = mal(col, t.maprange(rausch(0.9, 1.0, 23.0), 0.35, 0.65), 0.955)   # breite, kaum sichtbare Pinselzüge
    col = t.mix(feld(_attr(t, 'streu'), 0.60, 0.10, 0.30), col, t.mix(_attr(t, 'dunkel'), F_['streu'], F_['gras_dunkel']))
    # Pfad: festgetretene Erde, in der Mitte heller, der Rand weich überwachsen
    pfad = _attr(t, 'pfad')
    col = t.mix(feld(pfad, 0.05, 0.22, 0.9), col, t.mix(t.maprange(hell, 0.60, 1.0), (0.046, 0.082, 0.070, 1), F_['pfad']))   # im Wald kühler: Warmes wird im Schatten weinrot
    col = t.mix(t.math('MULTIPLY', feld(pfad, 0.55, 0.35, 0.9), t.math('MULTIPLY', t.maprange(hell, 0.70, 1.0), 0.45)), col, (0.205, 0.172, 0.100, 1))
    u = t.math('MULTIPLY', _attr(t, 'ufer'), -1.0)
    col = t.mix(feld(u, -0.60, 0.35, 0.5), col, F_['moos'])
    col = t.mix(feld(u, -0.14, 0.13), col, F_['erde'])
    grund = t.vmath('MULTIPLY', col, t.mix(hell, (*[c * 1.7 for c in GRUND], 1), (*GRUND_MOND, 1)))
    grund = t.vmath('ADD', grund, t.vmath('MULTIPLY', t.mix(_attr(t, 'fern'), (0, 0, 0, 1), (1, 1, 1, 1)), (0.0035, 0.0062, 0.0115)))   # hinten nie schwarz
    # unter der Kopfzeile (ihr Schleier nimmt mehr als die Hälfte): dunkel, nicht schwarz
    grund = t.vmath('ADD', grund, t.vmath('MULTIPLY', _attr(t, 'kopf'), (0.0084, 0.0163, 0.0228)))
    col = mal(col, _attr(t, 'dunkel'), 0.55)
    # Bodennebel: weicher Schleier in den Senken zwischen den Bäumen
    nebel = t.math('MULTIPLY', t.maprange(rausch(0.085, 2.0, 51.0), 0.44, 0.66), _attr(t, 'nebel'))
    bsdf = t.node('ShaderNodeBsdfPrincipled', in_Roughness=0.9); bsdf.inputs['Specular IOR Level'].default_value = 0.1
    t.link(col, bsdf.inputs['Base Color'])
    t.link(grund, bsdf.inputs['Emission Color']); bsdf.inputs['Emission Strength'].default_value = 1.0
    em = t.node('ShaderNodeEmission', in_Strength=1.0)
    t.link(t.mix(_attr(t, 'fern'), (0.0095, 0.0164, 0.0297, 1), (0.0221, 0.0375, 0.0705, 1)), em.inputs['Color'])
    mx = t.node('ShaderNodeMixShader')
    t.link(t.math('MULTIPLY', nebel, 0.55), mx.inputs[0]); t.link(bsdf.outputs[0], mx.inputs[1]); t.link(em.outputs[0], mx.inputs[2])
    t.link(S.air(t, mx.outputs[0]), out.inputs['Surface'])
    return m


def mat_wasser():
    """Bach jenseits des Netzes (wege), gemalt: tiefes Blau, zum Ufer hin heller"""
    m, t, out = _material('Wasser')
    u = _attr(t, 'ufer')
    n = t.node('ShaderNodeTexNoise', in_Scale=0.7, in_Detail=1.0); t.link(t.node('ShaderNodeNewGeometry').outputs['Position'], n.inputs['Vector'])
    w = t.math('ADD', u, t.math('MULTIPLY', t.math('SUBTRACT', n.outputs['Fac'], 0.5), 0.9))
    col = t.mix(t.maprange(w, -0.25, -0.75), (*FLACH['flach'], 1), (*FLACH['mitte'], 1))
    col = t.mix(t.maprange(w, -0.9, -1.9), col, (*FLACH['tief'], 1))
    col = t.vmath('MULTIPLY', col, t.mix(_attr(t, 'dunkel'), (1, 1, 1, 1), (0.55, 0.55, 0.57, 1)))   # im Kopfring dunkel wie der Boden
    em = t.node('ShaderNodeEmission', in_Strength=1.0); t.link(col, em.inputs['Color'])
    m.cycles.emission_sampling = 'NONE'
    t.link(S.air(t, em.outputs[0]), out.inputs['Surface'])
    return m


# ---------------------------------------------------------------- Boden, Wasser

# zwei grosse, dunklere Tonformen in der Lichtung: Mitte x, y, Halbachsen, Drehung (Grad)
TONFORMEN = [(5.6, -4.6, 4.6, 2.8, 35), (-5.4, 5.4, 4.4, 2.7, 30)]


def build_ground():
    X, Y, F = S.ring_mesh('Gelaende', 1024, 0.6, EXTENT)
    X, Y = (np.r_[np.zeros(1024), a] for a in (X, Y))   # bis in die Mitte zu (das Panorama schaut auch senkrecht hinab)
    F = np.r_[np.c_[F[:1024, 0], F[:1024, 1], F[:1024, 1] + 1024, F[:1024, 0] + 1024], F + 1024]
    g = ground(X, Y)
    # Nadelstreu: Ring unter jeder Fichte; hell: Mitte der Lichtung
    pos, var, scl, _ = baeume()
    streu = np.zeros(len(X))
    for p, v, s in zip(pos, var, scl):
        R = BAUM_KRONE[v] * s[0] * 0.95
        nah = np.flatnonzero((np.abs(X - p[0]) < 2 * R) & (np.abs(Y - p[1]) < 2 * R))
        streu[nah] = np.maximum(streu[nah], 1 - 0.5 * np.hypot(X[nah] - p[0], Y[nah] - p[1]) / R)
    e = rand(np.arctan2(X, Y))
    streu = np.maximum(streu, 0.62 * smoothstep(2.0, 7.0, g.r - e))
    form = np.full(len(X), -1.0)
    for x, y, a, b, w in TONFORMEN:
        c, s = math.cos(math.radians(w)), math.sin(math.radians(w))
        form = np.maximum(form, 1 - np.hypot(((X - x) * c + (Y - y) * s) / a, (-(X - x) * s + (Y - y) * c) / b))
    # Blick bei 45° (Nordwest): Dort stehen die Fichten dicht und mit der dunklen Seite im Bild, der Boden dazwischen ist heller
    nw = np.interp(np.abs(np.degrees(np.arctan2(X, Y)) + 45), (17, 27), (0.48, 0))
    me = make_mesh('Gelaende', np.stack([X, Y, g.z], -1), F)
    netz = 1 - smoothstep(NETZ_BIS - 2.0, NETZ_BIS, g.r)   # darüber liegen Pfad und Ufer aus dem Netz (wege): der Pfad hier schmaler, kein Ufer
    S.attrs(me, pfad=g.pfad - 1.5 * smoothstep(18.5, 23.0, g.r) - 0.75 * netz, ufer=g.ufer + 1.5 * g.netz,   # der Pfad endet im Dunkel des Walds
            streu=streu, hell=1 - smoothstep(LICHTUNG + 0.5, 22.0, g.r), stark=smoothstep(LICHTUNG - 1.0, 19.5, g.r),
            form=form, dunkel=smoothstep(17.8, 21.0, g.r), fern=smoothstep(30.0, 36.0, g.r),
            kopf=smoothstep(21.5, 24.5, g.r) * (np.interp(mondseite(X, Y), (109, 130), (1.0, 0.75)) + nw),
            nebel=smoothstep(-1.0, 4.0, g.r - e) * (1 - 0.6 * g.hang) * (1 - 0.75 * smoothstep(31.5, 36.5, g.r)))   # am Fuss der Waldmasse weniger
    me.materials.append(mat_boden())
    link('Boden', me)
    # Wasser: nur die Flächen an Bach und Tümpel
    X, Y, F = S.ring_mesh('Wasser', 512, 3.0, 62.0)
    g = ground(X, Y)
    F = F[(g.ufer[F] < 0.5).any(1)]
    nutz, neu = np.unique(F, return_inverse=True)
    me = make_mesh('Wasser', np.stack([X, Y, g.wasser], -1)[nutz], neu.reshape(F.shape))
    S.attrs(me, ufer=g.ufer[nutz], dunkel=smoothstep(17.8, 21.0, g.r[nutz]))
    me.materials.append(mat_wasser())
    link('Wasser', me)
    log('Boden')


# ---------------------------------------------------------------- Vorlagen, Instanzen

def modelle():
    """Fichten w00 … w04: drei Fichten, Jungfichte, Dürrständer"""
    f, B_ = M.fichte, P.Builder
    return [f(B_, 11, etagen=7, breite=0.25, ansatz=0.07, aeste=8),
            f(B_, 23, etagen=7, breite=0.235, ansatz=0.18, aeste=7, schief=0.035, luecken=0.08, feine=2),   # Sparmodell: der dunkle Ring
            f(B_, 37, etagen=6, breite=0.27, ansatz=0.07, aeste=8, schief=0.03),
            f(B_, 41, etagen=5, breite=0.38, ansatz=0.05, aeste=6, schlank=1.0, luecken=0.0),
            M.duerrstaender(B_, 53)]


LIEGT = np.array([(-0.6, 18.0), (4.0, 19.3)])   # liegender Stamm von, bis (Blickpunkt 1)


def unterwuchs(nah=False):
    """Vorlagen u00 …: 3 Farne, 3 Grasbüschel (das letzte dürr), 2 Moospolster, Pilze, Stumpf, liegender Stamm, Blumen.
    nah: mit weniger Ecken (das Spiel zeichnet sie)"""
    B_ = P.Builder
    return [M.farn(B_, s, 4 if nah else 7) for s in (3, 5, 7)] + [
            M.grasbueschel(B_, 3, stufen=2 if nah else 3), M.grasbueschel(B_, 5, stufen=2 if nah else 3),
            M.grasbueschel(B_, 9, M.DUERR, (6, 9), 0.13, 2 if nah else 3),
            *(M.moospolster(B_, s, *(((3, 5), 5) if nah else ())) for s in (3, 5)), M.pilze(B_, 3, *(((1, 6), 3) if nah else ())),
            M.stumpf(B_, 3), M.liegestamm(B_, 5), M.blumen(B_, 3, *(((7, 10), 1) if nah else ()))]
FARN, GRAS, DUERRGRAS, MOOS, PILZ, STUMPF, STAMM, BLUMEN = (0, 1, 2), (3, 4), (5,), (6, 7), 8, 9, 10, 11


def _vorlagen(name, prefix, liste, mats):
    coll = S.collection(name, exclude=True)
    for ob in list(coll.objects):
        bpy.data.objects.remove(ob)
    for k, md in enumerate(liste):
        nm = '%s%02d' % (prefix, k)
        me = S.mesh(nm, md['V'], md['F'], md['M'], mats=mats(k), smooth=False)
        S.attrs(me, tone=md['T'])
        S.link(nm, me, coll)
    return coll


def _verteilen(name, coll, pos, var, scl, rot, ziel=None):
    ob = link(name, S.points(name, np.asarray(pos, float), np.asarray(var), np.asarray(scl, float), np.asarray(rot, float)), ziel)
    ng = bpy.data.node_groups.get('Verteilen ' + coll.name) or S.instancer('Verteilen ' + coll.name, coll)
    ob.modifiers.new('Verteilen', 'NODES').node_group = ng
    ob['vorlagen'] = coll.name
    return ob


def _fernvorlagen(name, prefix, liste):
    """Vorlagen in einem einzigen, gemalten Material (FERNE.mat_fernwald)"""
    mat = FERNE.mat_fernwald(_material, S, MOND)
    coll = _vorlagen(name, prefix, liste, lambda k: [mat])
    for ob in coll.objects:
        ob.data.polygons.foreach_set('material_index', np.zeros(len(ob.data.polygons), np.int32))
    return coll


def _ton(ob, ton):
    """Ton je Fichte (Attribut ton der Instanz)"""
    ob.data.attributes.new('ton', 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(ton, np.float32))


def build_trees():
    coll = _vorlagen('Waldvorlagen', 'w', modelle(), baum_mats)
    for ob in sorted(coll.objects, key=lambda o: o.name):
        log('Modell', ob.name, len(ob.data.vertices), 'Ecken,', sum(len(p.vertices) - 2 for p in ob.data.polygons), 'Dreiecke')
    pos, var, scl, rot = baeume()
    nah = np.hypot(pos[:, 0], pos[:, 1]) < R_NEAR
    weit = _fernvorlagen('Waldrandvorlagen', 'r', modelle())
    ob = _verteilen('Fichten fern', weit, pos[~nah], var[~nah], scl[~nah], rot[~nah])
    x, y = pos[~nah, 0], pos[~nah, 1]   # ganze Gruppen heller oder dunkler, der Hang als Ruhe dunkler
    _ton(ob, np.clip(0.50 + 0.85 * B2(x * 0.055, y * 0.055) - 0.22 * ground(x, y).hang, 0, 1))
    ob.visible_camera = False   # im Bild steht dort die Waldmasse (build_masse), von ihnen bleiben Schatten und Licht
    ob = _verteilen('Fichten nah', coll, pos[nah], var[nah], scl[nah], rot[nah], S.collection('Spiel'))
    ob.visible_camera = False   # das Spiel zeichnet sie; ihre Schatten bleiben im Panorama
    log('Fichten', int(nah.sum()), 'nah', np.bincount(var[nah], minlength=5).tolist(), int((~nah).sum()), 'fern')


def build_masse():
    """Gemalter Wald ab R_NEAR (waldmasse.py), nur für die Kamera"""
    boden, hang = (lambda x, y: ground(x, y).z), (lambda x, y: ground(x, y).hang)
    frei = [(x, y, 0.5 * teile[0][2] + 0.6) for x, y, teile in hangfelsen() if math.hypot(x, y) > R_NEAR - 3]   # die zeichnet das Spiel
    pos, breit, hoch, v, ton, tief = MASSE.kronen(boden, hang, top_max, frei)
    rng = np.random.default_rng(92); n = len(pos)
    mat = FERNE.mat_waldmasse(_material, MOND)
    coll = _vorlagen('Massevorlagen', 'm', modelle()[:4], lambda k: [mat])
    for ob in coll.objects:
        ob.data.polygons.foreach_set('material_index', np.zeros(len(ob.data.polygons), np.int32))
        S.attrs(ob.data, hoch=np.array([p.co.z for p in ob.data.vertices]), rand=np.ones(len(ob.data.vertices)))
    kr = _verteilen('Waldmasse Kronen', coll, pos, v, np.c_[breit, breit, hoch], np.c_[rng.normal(0, 0.03, (n, 2)), rng.uniform(0, 2 * np.pi, n)])
    _ton(kr, ton)
    kr.data.attributes.new('tief', 'FLOAT', 'POINT').data.foreach_set('value', tief.astype(np.float32))
    V, F, rand = MASSE.flaeche(boden, hang, frei)
    me = make_mesh('Waldmasse', V, F)
    S.attrs(me, tone=np.zeros(len(V)), hoch=np.zeros(len(V)), rand=rand)
    me.materials.append(mat)
    for ob in (kr, link('Waldmasse', me)):
        ob.visible_shadow = ob.visible_diffuse = ob.visible_glossy = ob.visible_transmission = False
    log('Waldmasse', n, 'Kronen,', len(F), 'Vierecke')


def build_ferne():
    """Waldrücken (Instanzen gemalter Fichten) und Berge (ein Netz)"""
    f = M.fichte
    liste = [f(P.Builder, 61, etagen=6, breite=0.23, ansatz=0.10, aeste=6, schief=0.02, feine=0), f(P.Builder, 67, etagen=5, breite=0.27, ansatz=0.08, aeste=6, schief=0.03, feine=0),
             f(P.Builder, 71, etagen=6, breite=0.19, ansatz=0.14, aeste=6, schief=0.04, feine=0)]
    coll = _fernvorlagen('Fernvorlagen', 'v', liste)
    rng = np.random.default_rng(91)
    pos, hoch, ton = FERNE.wald(rng, lambda x, y: ground(x, y).z, R_BAUM)
    n = len(pos)
    breit = hoch * rng.uniform(0.92, 1.25, n)
    ob = _verteilen('Waldruecken', coll, pos, rng.integers(0, 3, n), np.c_[breit, breit, hoch], np.c_[rng.normal(0, 0.03, (n, 2)), rng.uniform(0, 2 * np.pi, n)])
    _ton(ob, ton)
    V, F, hoehe, grat, blass = [], [], [], [], []
    for az, km, elev, halb, seed in FERNE.BERGE:
        W, f_, g = FERNE.berg(az, km, elev, halb, seed, spuren=16 if elev > 5 else 12, stufen=4 if elev > 2.4 else 3)
        o = len(V)
        V.extend(W.tolist()); F.extend([[i + o for i in q] for q in f_]); grat.extend(g)
        hoehe.extend(np.clip((W[:, 2] - 3) / max(km * 1000 * math.tan(math.radians(elev)), 330.0), -1, 1))
        blass.extend([float(smoothstep(3.6, 1.0, elev))] * len(W))
    me = S.mesh('Berge', V, F, mats=[FERNE.mat_berge(_material)], smooth=False)
    S.attrs(me, hoch=hoehe, grat=grat, blass=blass)
    me.attributes.new('zufall', 'FLOAT', 'FACE').data.foreach_set('value', np.random.default_rng(5).random(len(F)).astype(np.float32))
    link('Berge', me)
    log('Ferne', n, 'Fichten,', len(F), 'Dreiecke Berge')


def build_kulisse():
    """Nahe Kulisse (kulisse): Das Spiel zeichnet sie, das Panorama behält ihre Schatten; Gras, Blüten und die flachen Formen werfen keine
    (mit Schatten wirkten die Büschel schwarz)"""
    coll = S.collection('Spiel')
    V, F, C, art = kulisse()
    for name, wahl, wirft in (('Kulisse', ~np.isin(art, OHNE_SCHATTEN), True), ('Kulisse Gras', np.isin(art, OHNE_SCHATTEN), False)):
        me = S.mesh(name, V, [f for f, w in zip(F, wahl) if w], mats=[mat_gemalt()], smooth=False)
        at = me.attributes.new('farbe', 'FLOAT_COLOR', 'POINT')
        at.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
        ob = link(name, me, coll); ob.visible_camera = False; ob.visible_shadow = ob.visible_diffuse = wirft


OHNE_SCHATTEN = ('gras', 'weg', 'wasser')
R_KULISSE = 25.0   # Unterwuchs bis hier zeichnet das Spiel, dahinter steht er im Panorama
_ORTE = {}


def unterwuchs_orte(seed=9):
    """Unterwuchs in Gruppen: Farn an Felsen, Stümpfen und Waldrand, Gras in Büscheln, die je Gruppe in eine Richtung
    liegen, dazwischen frei; Moospolster, Pilze, Blüten. In der Lichtung (bis 10 m) nur wenige kleine Gruppen am Rand.
    Rückgabe (nah, fern), je Orte, Vorlagen, Grössen, Drehungen. Einmal gerechnet"""
    if _ORTE:
        return _ORTE['d']
    rng = np.random.default_rng(seed)
    pos, var, scl, rot = [], [], [], []
    bp, _, bs, _ = baeume()
    def frei(x, y):   # nicht im Wasser, nicht auf dem Pfad, nicht im liegenden Stamm
        g = ground(np.array([x]), np.array([y]))
        return g.ufer[0] > 0.12 and g.pfad[0] < -0.9 and _abstand(np.array([x]), np.array([y]), LIEGT)[0] > 0.95, float(g.z[0])
    def setze(x, y, arten, h, breit=1.0, dreh=None, immer=False):
        ok, z = frei(x, y)
        if (ok or immer) and (immer or math.hypot(x, y) > 12.0 or arten in (GRAS, DUERRGRAS)):
            art = int(rng.choice(arten))
            pos.append((x, y, z - 0.04 * h)); var.append(art)
            scl.append((h * breit, h * breit, h))
            rot.append((*(rng.normal(0, 0.05, 2) if art != STAMM else (0, 0)), rng.uniform(0, 2 * np.pi) if dreh is None else dreh))
    def schwade(x, y, n, arten=GRAS, lang=1.2, quer=0.7, richtung=None, eng=0.55, h=(0.22, 0.34)):
        """Gruppe von n Büscheln, alle in eine Richtung"""
        w = 0.7 + 2.2 * B3(x * 0.07 + 2, y * 0.07) + rng.normal(0, 0.2) if richtung is None else richtung
        orte = []
        for _ in range(14 * n):
            a, b = rng.normal(0, lang), rng.normal(0, quer)
            q = (x + a * math.cos(w) - b * math.sin(w), y + a * math.sin(w) + b * math.cos(w))
            if len(orte) < n and all(math.dist(q, o) > eng for o in orte):
                orte.append(q)
                setze(*q, arten, rng.uniform(*h), dreh=w + rng.normal(0, 0.12))
    def farne(x, y, n, r0=0.5, r1=1.1, h=(0.5, 0.8)):
        a0 = rng.uniform(0, 2 * np.pi)
        for k in range(n):
            a, d = a0 + k * 2.4, rng.uniform(r0, r1)
            setze(x + d * math.cos(a), y + d * math.sin(a), FARN, rng.uniform(*h))
    # an den Felsen: zwei Farne auf einer Seite, Moos und Gras am Fuss
    for gx, gy, teile in GRUPPEN:
        b = teile[0][2]; a = rng.uniform(0, 2 * np.pi)
        farne(gx + 0.75 * b * math.cos(a), gy + 0.75 * b * math.sin(a), 2)
        for k in range(3):
            c = a + 1.6 + 1.5 * k
            x, y = gx + 0.72 * b * math.cos(c), gy + 0.72 * b * math.sin(c)
            if k == 1:
                setze(x, y, MOOS, rng.uniform(0.12, 0.18))
            elif k == 0:
                schwade(x, y, 2, lang=0.4, quer=0.3, eng=0.4)
    # Blickpunkt 1: liegender Stamm mit Pilzen
    setze(*LIEGT[0], [STAMM], 0.62, 1.0, math.atan2(LIEGT[1][1] - LIEGT[0][1], LIEGT[1][0] - LIEGT[0][0]), immer=True)
    for t, d in ((0.10, 0.62), (0.18, 0.75), (0.42, 0.66), (0.50, 0.58), (0.74, 0.60)):
        x, y = LIEGT[0] + t * (LIEGT[1] - LIEGT[0])
        setze(x + 0.3 * d, y - d, [PILZ], rng.uniform(0.26, 0.38), immer=True)
    # Blickpunkt 4: Stumpf im Farn
    setze(17.0, -0.5, [STUMPF], 1.05, 1.05, 0.4, immer=True)
    farne(18.0, -1.4, 2, 0.5, 0.9)
    setze(16.2, -1.9, [PILZ], 0.28); setze(16.8, -2.1, [PILZ], 0.24)
    # Diagonalen: Farninsel mit Blüten, zweiter Stumpf mit Pilzen, Farninsel
    (ax, ay), (bx, by), (cx, cy) = MOTIVE
    for x, y in ((ax, ay), (cx, cy)):
        farne(x, y, 3, 0.3, 1.1, (0.75, 1.05))
        for k in range(4):
            a = k * 1.7 + x
            setze(x + 1.9 * math.cos(a), y + 1.9 * math.sin(a), [BLUMEN], rng.uniform(0.17, 0.22))
        setze(x - 1.3, y + 1.0, MOOS, 0.2)
    setze(bx, by, [STUMPF], 0.95, 1.2, 2.0, immer=True)
    farne(bx + 1.2, by - 0.6, 2)
    setze(bx - 1.0, by + 0.5, [PILZ], 0.3); setze(bx - 0.5, by + 1.2, [PILZ], 0.24); setze(bx - 1.5, by - 1.0, [BLUMEN], 0.18)
    # Ufer: kurze Schwaden und Moos
    for p in BACH[::24]:
        if 9 < math.hypot(*p) < 30:
            q = p + rng.normal(0, 1, 2) * 0.3 + np.array([1.1, 0.5]) * rng.choice([-1, 1])
            schwade(*q, 3, lang=0.7, quer=0.3) if rng.random() < 0.6 else setze(*q, MOOS, rng.uniform(0.12, 0.2))
    for k in range(6):
        a = k * 2 * np.pi / 6 + rng.normal(0, 0.2)
        x, y = TUEMPEL[0] + 3.8 * math.cos(a), TUEMPEL[1] + 3.2 * math.sin(a)
        setze(x, y, MOOS, rng.uniform(0.14, 0.2)) if k % 3 == 0 else schwade(x, y, 3, lang=0.6, quer=0.35)
    # Waldrand: unter jeder sechsten Fichte Farn, sonst Moos
    for k, (p, s) in enumerate(zip(bp, bs)):
        r = math.hypot(p[0], p[1])
        if R_KULISSE - 1.5 < r < 30 and k >= len(BAEUME):
            a = rng.uniform(0, 2 * np.pi); d = 0.27 * s[0]
            x, y = p[0] + d * math.cos(a), p[1] + d * math.sin(a)
            if k % 6 == 0:
                farne(x, y, 2, 0.3, 0.8, (0.5, 0.75))
            elif k % 4 == 2:
                setze(x, y, MOOS, rng.uniform(0.10, 0.18))
    # Gras auf der „Bühne“: Gruppen mit mindestens 4 m freiem Boden dazwischen
    mitten = [np.array(q) for q in ((5.9, 17.0), (-2.4, -8.6), (16.5, 1.0))]
    for q in _zufall(rng, 3000, 10.6, 24.0):
        if all(math.dist(q, m) > 12.0 for m in mitten) and (np.hypot(bp[:, 0] - q[0], bp[:, 1] - q[1]) > 0.27 * bs[:, 0] + 0.6).all() and math.hypot(*q) < rand(math.atan2(*q)) + 3:
            mitten.append(q)
            schwade(*q, int(rng.integers(2, 5)))
    # dürre Schwaden, die warmen Flecken im Bild: am Pfad, bei Blickpunkt 1 und 4, als Schilf am Tümpel
    schwade(0.1, -12.4, 7, DUERRGRAS, 1.0, 0.36, 1.35, 0.30, (0.28, 0.42))
    schwade(2.2, 16.6, 7, DUERRGRAS, 0.9, 0.32, 0.45, 0.30, (0.28, 0.42))
    schwade(16.1, 0.9, 12, DUERRGRAS, 0.80, 0.38, 1.9, 0.30, (0.45, 0.68))
    schwade(16.0, -3.3, 7, DUERRGRAS, 0.60, 0.30, 1.3, 0.30, (0.45, 0.68))
    schwade(-15.5, -1.5, 12, DUERRGRAS, 0.85, 0.34, 1.45, 0.30, (0.45, 0.70))
    schwade(-15.6, 2.2, 7, DUERRGRAS, 0.60, 0.28, 1.75, 0.30, (0.45, 0.70))
    # am Rand der Lichtung drei kleine Gruppen
    for x, y in ((-0.6, -8.6), (2.5, 6.9), (-7.4, 2.2)):
        schwade(x, y, 3, lang=0.6, quer=0.35)
    pos, var, scl, rot = (np.array(a) for a in (pos, var, scl, rot))
    # kein Gras unter den kleinen Steinen: Die Halme stachen durch
    steine = np.array([(gx + dx, gy + dy, 0.6 * b) for gx, gy, teile in GRUPPEN for dx, dy, b, h, *_ in teile if h < 0.6])
    stich = np.isin(var, GRAS) & (np.hypot(pos[:, None, 0] - steine[:, 0], pos[:, None, 1] - steine[:, 1]) < steine[:, 2]).any(1)
    pos, var, scl, rot = (a[~stich] for a in (pos, var, scl, rot))
    nah = np.hypot(pos[:, 0], pos[:, 1]) < R_KULISSE
    _ORTE['d'] = tuple((pos[w], var[w], scl[w], rot[w]) for w in (nah, ~nah))
    return _ORTE['d']


def build_undergrowth():
    """Unterwuchs im Panorama: hinter R_KULISSE, unter den Bäumen"""
    coll = _vorlagen('Unterwuchsvorlagen', 'u', unterwuchs(), lambda k: unterwuchs_mats())
    nah, fern = unterwuchs_orte()
    _verteilen('Unterwuchs', coll, *fern)
    log('Unterwuchs', len(nah[0]), 'nah,', len(fern[0]), 'im Panorama')


# ---------------------------------------------------------------- Himmel, Licht, Kameras

def sky_group():
    """Himmelsfarbe der Vorschau (das Panorama bekommt den gemalten Himmel, stile.py nacht): derselbe Verlauf"""
    ng, t, gi, go = S._group('Himmelsfarbe', [('Richtung', 'NodeSocketVector'), ('Gain', 'NodeSocketFloat')], [('Farbe', 'NodeSocketColor')])
    d = t.vmath('NORMALIZE', gi.outputs['Richtung'])
    sep = t.node('ShaderNodeSeparateXYZ'); t.link(d, sep.inputs[0])
    ramp = t.node('ShaderNodeValToRGB')
    cr = ramp.color_ramp; cr.interpolation = 'EASE'
    cr.elements[0].position = 0.0; cr.elements[0].color = (0.0115, 0.0222, 0.0407, 1)
    cr.elements[1].position = 1.0; cr.elements[1].color = (0.0025, 0.0033, 0.0060, 1)
    for p, c in ((0.05, (0.0099, 0.0187, 0.0347)), (0.10, (0.0079, 0.0143, 0.0281)), (0.20, (0.0059, 0.0096, 0.0196)), (0.50, (0.0045, 0.0064, 0.0135))):
        cr.elements.new(p).color = (*c, 1)
    t.link(t.math('MAXIMUM', sep.outputs['Z'], 0.0), ramp.inputs['Fac'])
    sh = Vector((MOND.x, MOND.y, 0)).normalized()
    seite = t.math('MULTIPLY', t.maprange(t.vmath('DOT_PRODUCT', d, (sh.x, sh.y, 0)), 0.2, 1.0), t.maprange(sep.outputs['Z'], 0.45, 0.0))
    col = t.mix(seite, ramp.outputs['Color'], (0.018, 0.037, 0.058, 1))
    scl = t.node('ShaderNodeVectorMath'); scl.operation = 'SCALE'
    t.link(col, scl.inputs[0]); t.link(gi.outputs['Gain'], scl.inputs['Scale'])
    t.link(scl.outputs['Vector'], go.inputs['Farbe'])
    return ng


AIR_DIST = FERNE.AIR_DIST


def world():
    w = bpy.data.worlds.new('Mondnacht'); sc().world = w; w.use_nodes = True
    sky_group()
    FERNE.luft_group(S)
    t = NT(w.node_tree)
    out = t.node('ShaderNodeOutputWorld')
    bg = t.node('ShaderNodeBackground', in_Strength=1.0)
    t.link(bg.outputs[0], out.inputs[0])
    tc = t.node('ShaderNodeTexCoord')
    lp = t.node('ShaderNodeLightPath')
    sehen = t.math('MAXIMUM', lp.outputs['Is Camera Ray'], lp.outputs['Is Glossy Ray'])
    g = t.node('ShaderNodeGroup'); g.node_tree = bpy.data.node_groups['Himmelsfarbe']
    t.link(t.vmath('NORMALIZE', tc.outputs['Generated']), g.inputs['Richtung']); g.inputs['Gain'].default_value = 1.0
    t.link(t.mix(sehen, (*FUELLUNG, 1), g.outputs['Farbe']), bg.inputs['Color'])
    return w


def lights():
    ld = bpy.data.lights.new('Mond', 'SUN')
    ld.energy = MOND_LICHT * math.pi; ld.color = MOND_FARBE
    ld.angle = math.radians(5.0)   # Schatten mit weichem Rand: 10 m hinter dem Baum rund 0,9 m breit
    ob = link('Mond', ld)
    ob.rotation_euler = MOND.to_track_quat('Z', 'Y').to_euler()
    ob['hauptlicht'] = True
    return ob


cameras = S.cameras


# ---------------------------------------------------------------- Aufbau

def build():
    """Ganze Szene in die (leere) aktuelle Datei bauen"""
    sc().render.engine = 'CYCLES'
    world()
    build_ground()
    build_trees()
    build_masse()
    build_kulisse()
    build_undergrowth()
    build_ferne()
    lights()
    cameras()
    log('gebaut')


# ---------------------------------------------------------------- Export fürs Spiel

MASS_KULISSE = 12.0   # Massstab der Kulisse im Spiel: Die Ecken eines Modells reichen nur bis ±4 Einheiten
RICHTUNGEN = 96   # so viele Richtungen sucht eine Astfläche den Himmel durch die eigene Krone ab
SONNE_RUNDUM = 16
KONTRAST = 1.7    # Mond durch die eigene Krone


def dreiecke(V, F):
    """Flächen -> Dreiecke fürs Spiel. S._fan zerlegt ab der ersten Ecke, das stimmt nur für konvexe Flächen: Hat eine
    Fläche eine Kerbe, liegt sonst ein Dreieck verkehrt herum in seinem Nachbarn, und die Stelle flackert im Spiel (Ticket
    07, tests/himmelsmodelle.test.mjs). Darum ab der ersten Ecke, von der aus alle Dreiecke auf der Seite der Fläche
    liegen; gibt es keine, zerlegt Blender die Fläche"""
    aus = []
    for f in F:
        f = list(map(int, f))
        nrm = K._normal(V[f])
        seiten = lambda T: [np.cross(V[b] - V[a], V[c] - V[a]) @ nrm for a, b, c in T]
        for k in range(len(f)):
            T = S._fan([f[k:] + f[:k]])
            if min(seiten(T)) > -1e-9:
                break
        else:
            T = [[f[i] for i in t] for t in tessellate_polygon([[Vector(p) for p in V[f]]])]
            if sum(seiten(T)) < 0:
                T = [t[::-1] for t in T]
            log('Fläche mit', len(f), 'Ecken von Blender zerlegt, verkehrt %.1f cm²' % (5e3 * sum(max(-s, 0) for s in seiten(T))))
        aus += T
    return np.array(aus, np.int64)


def eigenlicht(md):
    """Wie viel Himmel und Mond eine Ecke durch die eigene Krone sieht, wie S.self_light: [Himmel, a0, a1, b1]. Die
    Astflächen sind hier eben und dicht (kein Durchscheinen): Himmel gewichtet nach der Normalen der Fläche, je Ecke etwas zur
    Mitte der Fläche gerückt; getroffene Flächen geben ein wenig Licht zurück"""
    from mathutils.bvhtree import BVHTree
    V, F = md['V'], [list(map(int, f)) for f in md['F']]
    bvh = BVHTree.FromPolygons(V.tolist(), F)
    el = math.radians(MOND_HOCH)
    phi = (np.arange(SONNE_RUNDUM) + 0.5) * 2 * np.pi / SONNE_RUNDUM
    mond = np.c_[np.cos(phi) * np.cos(el), -np.sin(phi) * np.cos(el), np.full(SONNE_RUNDUM, np.sin(el))]
    kugel = S._sphere(RICHTUNGEN)
    rest = 0.12   # Licht von Ast zu Ast
    def frei(c, d):
        return rest if bvh.ray_cast(c, Vector(d), 2.0)[0] is not None else 1.0
    out, n_ = np.zeros((len(V), 4)), np.zeros(len(V))
    for f in F:
        P = V[f]
        nrm = K._normal(P)   # über alle Ecken: An der Kerbe einer Asthälfte zeigte sie sonst nach unten
        g = np.maximum(kugel @ nrm, 0)
        mitte = P.mean(0)
        for i, p in zip(f, P):
            c = Vector(p + 0.2 * (mitte - p) + nrm * 2e-3)
            h = sum(w * frei(c, d) for w, d in zip(g, kugel) if w > 0) / g.sum()
            s = np.array([frei(c, d) if d @ nrm > 0 else 1.0 for d in mond])   # abgewandt: dort zählt N·L ohnehin nicht
            out[i] += [h, s.mean(), 2 * (s * np.cos(phi)).mean(), 2 * (s * np.sin(phi)).mean()]; n_[i] += 1
    out /= np.maximum(n_, 1)[:, None]
    # Blender hat auf den Flächen harte Schattenkanten, das Spiel nur einen Wert je Ecke: mehr Kontrast, damit die
    # Lichtseite so hell wird (ohne lag sie 5 bis 10 L darunter)
    out[:, 1:] *= KONTRAST; out[:, 1] -= (KONTRAST - 1) / 2
    return out


def spielmodelle():
    """Fichten fürs Spiel (paintedInstances): Spielkoordinaten, Farbe je Ecke wie mat_ton, Licht durch die eigene Krone.
    Als allgemeines Netz (pack_model): Die Astflächen haben eigene Ecken (fichte.py), so bleiben ihre Kanten hart"""
    def rampe(stufen, ton):
        x = [p for p, _ in stufen]
        return np.stack([np.interp(ton, x, [c[a] for _, c in stufen]) for a in range(3)], -1)
    aus = []
    for k, md in enumerate(modelle()):
        d, m, h = NADELN[k % 3]
        farben = {M.HOLZ: HOLZTOENE, M.NADELN: ((0.05, d), (0.50, m), (0.95, h)), M.KERN: KERNTOENE}
        V, F, ton = md['V'], md['F'], md['T']
        mat = np.zeros(len(V), int)
        for f, mm in zip(F, md['M']):
            mat[f] = mm
        col = np.zeros((len(V), 3))
        for mm, stufen in farben.items():
            col[mat == mm] = rampe(stufen, ton[mat == mm])
            if mm == M.HOLZ:   # das Spiel kennt ein Grundlicht für alles: Holz entsprechend dunkler
                col[mat == mm] *= 0.92
        sl = eigenlicht(md)
        game = np.c_[V[:, 0], V[:, 2], -V[:, 1]]
        p = S.pack_model(game, col, dreiecke(V, F).ravel())
        p['self8'] = S._self8(sl)
        p['prims'] = []   # ohne dieses Feld überginge das Spiel self8 (unpackModel)
        aus.append(p)
        log('Spielmodell', k, len(V), 'Ecken, Himmel %.2f, Mond %.2f' % (sl[:, 0].mean(), sl[:, 1].mean()))
    return aus


def lichtsonde(orte, lift=2.5, r=0.5, res=64, spp=256):
    """Licht ohne den Mond, wie Blender es sieht, als Kugelfunktionen bis Grad 2 (Blender-Achsen), gemittelt über die Orte
    (x, y, Gewicht): eine weisse, matte Kugel je Ort aus sechs Richtungen (wie S.light_probe). Der Mond selbst steht
    fest (MOND_LICHT): Für die Sonde ist er aus, sonst fiele der Schatten der Nachbarn in die Kugelfunktionen"""
    import importlib
    os.environ['WALD_STIL'] = 'forest'
    import wald_export
    from wald_io import load_exr
    wx = importlib.reload(wald_export)
    scene = sc()
    me = bpy.data.meshes.new('Sonde')
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=r); bm.to_mesh(me); bm.free()
    me.shade_smooth()
    m, t, out = _material('Sonde')
    t.link(t.node('ShaderNodeBsdfDiffuse', in_Color=(1, 1, 1, 1)).outputs[0], out.inputs['Surface'])
    me.materials.append(m)
    ob = bpy.data.objects.new('Sonde', me); scene.collection.objects.link(ob)
    cd = bpy.data.cameras.new('Sonde'); cd.type = 'ORTHO'; cd.ortho_scale = 2.2 * r
    cd.clip_start, cd.clip_end = 5 - 1.3 * r, 5 + 1.3 * r
    cam = bpy.data.objects.new('Sonde', cd); scene.collection.objects.link(cam)
    mond = bpy.data.objects['Mond']
    summe, gewicht = 0.0, 0.0
    try:
        wx.setup_cycles().samples = spp
        wx.setv(mond.data, 'energy', 0.0)   # gestreutes Mondlicht vom Boden kommt unten dazu
        scene.camera = cam
        for x, y, g in orte:
            c = Vector((x, y, float(ground(np.array([x]), np.array([y])).z[0]) + lift))
            ob.location = c
            proben = []
            for k, dv in enumerate([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]):
                dv = Vector(dv)
                cam.location = c + dv * 5
                cam.rotation_euler = (-dv).to_track_quat('-Z', 'X' if abs(dv.z) > 0.5 else 'Z').to_euler()
                bpy.context.view_layer.update()
                rechts, hoch, vorn = (np.array(cam.matrix_world.col[i][:3]) for i in range(3))
                wx.render('sonde', res, res)
                img = load_exr(os.path.join(wx.OUT, 'sonde.exr'))[..., :3].astype(np.float64)
                yy, xx = np.mgrid[0:res, 0:res]
                u, v = ((xx + 0.5) / res - 0.5) * 2.2, (0.5 - (yy + 0.5) / res) * 2.2
                ok = u * u + v * v < 0.85 ** 2
                w = np.sqrt(np.clip(1 - u * u - v * v, 0, 1))
                proben.append(np.c_[u[ok, None] * rechts + v[ok, None] * hoch + w[ok, None] * vorn, img[ok]])
            s = np.concatenate(proben)
            nx, ny, nz = s[:, :3].T
            A = np.c_[np.ones(len(s)), nx, ny, nz, nx * ny, ny * nz, 3 * nz * nz - 1, nx * nz, nx * nx - ny * ny]
            coef = np.linalg.lstsq(A, s[:, 3:], rcond=None)[0]
            log('Lichtsonde', (x, y), 'Mittel', coef[0].round(4), 'Rest %.4f' % np.abs(s[:, 3:] - A @ coef).mean())
            summe, gewicht = summe + g * coef, gewicht + g
    finally:
        wx.restore()
        bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); bpy.data.materials.remove(m)
        bpy.data.objects.remove(cam); bpy.data.cameras.remove(cd)
    return summe / gewicht


# Standorte der Sonde (x, y, Gewicht): Lichtung, Saum, zwischen den Fichten
SONDEN = [(0.0, 11.5, 1.0), (12.5, -2.0, 1.0), (-4.0, 22.0, 1.0), (22.0, -12.0, 1.0)]


def waldlicht(sonde=None):
    """Licht und Malen der Fichten fürs Spiel (paintedInstances), dieselben Werte wie in der Szene"""
    from stile import stil
    st = stil('forest')
    sh = lichtsonde(SONDEN) if sonde is None else np.array(sonde)
    mond = [MOND_LICHT * c for c in MOND_FARBE]
    return {'sh': sh.round(5).tolist(), 'sun': [round(c, 4) for c in mond], 'emit': list(GRUND_NADEL), 'translucent': 0, 'airDist': AIR_DIST,
            # Glanz: im Spiel F0 = 0,04, hier 0,3 davon (Specular IOR Level 0,15)
            'gloss': {'sky': 0.1, 'sun': [round(0.3 * math.pi * c, 4) for c in mond]},
            'paint': {'exposure': st['belichtung'], 'saturation': st['saettigung'], 'shadow': list(st['schatten']),
                      'light': list(st.get('licht', (1, 1, 1)))}}


def nahe_fichten():
    """[x, y, z, Höhe, Breite, Drehung, Modell, Mond unten, oben, 1] in Spielkoordinaten (wie S.near_plants). Mond: Strahlen
    gegen das Gelände und die Kronen der anderen Fichten (je drei Kugeln)"""
    pos, var, scl, rot = baeume()
    r = np.hypot(pos[:, 0], pos[:, 1])
    alle = np.flatnonzero((r < R_NEAR + 14) & (var != 4))
    K = np.array(BAUM_KRONE)[var] * scl[:, 0]
    kronen = np.concatenate([np.c_[pos[alle, :2], pos[alle, 2] + f * scl[alle, 2]] for f in (0.25, 0.5, 0.75)])
    radien = np.concatenate([w * K[alle] for w in (0.85, 0.55, 0.28)])
    nah = np.flatnonzero(r < R_NEAR)
    seite = np.array(MOND[:2]) / math.hypot(*MOND[:2])
    licht = []
    for hoehen, w in (((0.15, 0.25, 0.35), 0.75), ((0.65, 0.75, 0.85), 0.25)):   # unten, oben; an der Mondseite der eigenen Krone
        p = np.concatenate([np.c_[pos[nah, :2] + w * K[nah, None] * seite, pos[nah, 2] + h * scl[nah, 2]] for h in hoehen])
        eigen = np.tile(nah, 3)
        frei = np.ones(len(p))
        for i in range(0, len(p), 128):   # die eigene Krone zählt nicht (eigenlicht)
            teil = slice(i, i + 128)
            d = np.hypot(*(kronen[None, :, :2] - pos[eigen[teil], None, :2]).transpose(2, 0, 1))
            andere = np.where(d < 0.05, 0.0, radien[None])
            q = kronen[None] - p[teil, None, :]
            lang = q @ np.array(MOND)
            quer = np.sqrt(np.maximum((q ** 2).sum(-1) - lang ** 2, 0))
            frei[teil] = np.where((lang > 0) & (andere > 0), smoothstep(0.65, 1.05, quer / np.maximum(andere, 1e-3)), 1.0).min(1)
        for t in np.geomspace(0.4, 60, 40):
            q = p + t * np.array(MOND)
            frei[ground(q[:, 0], q[:, 1]).z > q[:, 2] + 0.03] = 0.0
        licht.append(frei.reshape(3, -1).mean(0))
    return [[round(float(pos[i, 0]), 3), round(float(pos[i, 2]), 3), round(float(-pos[i, 1]), 3), round(float(scl[i, 2]), 3), round(float(scl[i, 0]), 3),
             [round(float(x), 3) for x in rot[i]], int(var[i]), round(float(a), 2), round(float(b), 2), 1]
            for i, a, b in zip(nah, *licht)]


def spielkulisse(licht):
    """Kulisse fürs Spiel: ein Modell mit einer Instanz. Ihre Farben sind schon gemalt, das Spiel beleuchtet sie aber
    wie die Fichten: ohne Mond, und die Farbe je Ecke durch das Licht geteilt, das die Sonde dort gibt"""
    V, F, C, _ = kulisse()
    tri = dreiecke(V, F)
    N = np.zeros_like(V)   # wie computeVertexNormals: nach Fläche gewichtet
    n = np.cross(V[tri[:, 1]] - V[tri[:, 0]], V[tri[:, 2]] - V[tri[:, 0]])
    for i in range(3):
        np.add.at(N, tri[:, i], n)
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    x, y, z = np.where((N[:, 2] < 0)[:, None] & _blatt(len(V), F)[:, None], -N, N).T   # offene Blätter: die Seite, die man von oben sieht
    A = np.c_[np.ones(len(V)), x, y, z, x * y, y * z, 3 * z * z - 1, x * z, x * x - y * y]
    hell = np.maximum(A @ np.array(licht['sh']), 0.0) + np.array(licht['emit'])
    col = C / hell
    log('Spielkulisse', len(V), 'Ecken, hellste Farbe %.2f' % col.max())
    p = S.pack_model(np.c_[V[:, 0], V[:, 2], -V[:, 1]] / MASS_KULISSE, col, tri.ravel())
    p['self8'] = S._self8(np.tile([1.0, 0.0, 0.0, 0.0], (len(V), 1)))
    p['prims'] = []
    return p


def _blatt(n, F):
    """Je Ecke: gehört sie zu einem offenen Blatt (Gras, Kraut)?"""
    aus = np.zeros(n, bool)
    for f, a in zip(F, kulisse()[3]):
        aus[f] = a in ('gras', 'kraut')
    return aus


# Schwärme der Glühwürmchen: x, y, Anteil. An den Blickpunkten und dazwischen, im Bild von oben vor dunklem Grund (Schatten,
# Fels, Waldrand): Ihr Licht kommt dazu, über dem hellen Boden der Lichtung (ab L 44) würde Gelb blass
SCHWAERME = [(2.0, 18.5, 5), (7.5, 17.0, 4), (-17.5, 5.5, 5), (-19.0, -5.5, 4), (1.5, -17.5, 5), (6.0, -17.5, 4), (18.5, -0.5, 5), (17.0, 7.0, 4),
             (-12.5, 12.5, 3), (13.5, 13.5, 3), (15.5, -10.0, 3), (-14.5, -9.5, 3)]


def schwaerme():
    return {'instances': [[x, round(float(ground(np.array([x]), np.array([y])).z[0]), 2), -y, 1, 1, 0, 0, 1, 1, 1] for x, y, n in SCHWAERME for _ in range(n)]}


def export(stil='forest'):
    """sky/forest/ebenen.json für pack.mjs: Fichten und Kulisse (paintedInstances, flora), Schwärme der Glühwürmchen"""
    import json
    sky = os.path.join(ROOT, 'sky', stil)
    os.makedirs(sky, exist_ok=True)
    pfad = os.path.join(sky, 'ebenen.json')
    licht = waldlicht()
    modelle_ = spielmodelle() + [spielkulisse(licht)]
    eine = [0, 0, 0, MASS_KULISSE, MASS_KULISSE, [0, 0, 0], len(modelle_) - 1, 1, 1, 1]
    data = {'flora': {'models': modelle_, 'instances': nahe_fichten() + [eine], 'light': licht}, 'schwarm': schwaerme()}
    with open(pfad, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, separators=(',', ':'))
    return {'kulisse_ecken': modelle_[-1]['n'], 'fichten': len(data['flora']['instances']) - 1, 'bytes': os.path.getsize(pfad)}


# ---------------------------------------------------------------- Modellblatt

def modellblatt(ordner, spp='32', name='modellblatt'):
    """Jedes Modell von der Seite und von oben wie am Handy, gemalt, im Mondlicht der Szene: Bilder <name>_seite.png und
    <name>_oben.png. In der leeren Datei (kopflos.py -- ruf forest modellblatt <ordner>)"""
    os.environ['WALD_STIL'] = 'forest'
    bpy.ops.wm.read_homefile(use_empty=True, use_factory_startup=True, load_ui=False)
    import vorschau as vs   # erst danach: merkt sich die offene Szene
    from wald_io import save_image
    world(); lights(); cameras()
    os.makedirs(ordner, exist_ok=True)
    vs.setup(int(spp)); vs.anime.OUT = ordner
    ebene = S.mesh('Grund', [(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [[0, 1, 2, 3]], mats=[mat_ton('Grund', (0, FARBE['wiese']), (1, FARBE['wiese']))])
    link('Grund', ebene)
    x = -16.0
    for k, (md, h) in enumerate(zip(modelle(), (9.5, 10.5, 7.5, 3.6, 8.0))):
        me = S.mesh('w%02d' % k, md['V'] * np.array([h, h, h]), md['F'], md['M'], mats=baum_mats(k), smooth=False)
        S.attrs(me, tone=md['T'])
        ob = link('w%02d' % k, me); ob.location = (x, 0, 0); ob.rotation_euler = (0, 0, k)
        x += (5.3, 5.0, 3.6, 2.8, 2.8)[k]
    V, F, C, art = kulisse()
    mitte = np.array([GRUPPEN[0][0], GRUPPEN[0][1]])
    teil = [i for i, f in enumerate(F) if np.hypot(*(V[f].mean(0)[:2] - mitte)) < 5.5 and art[i] in ('fels', 'moos', 'riss')]
    me = S.mesh('Felsen', V - np.array([mitte[0] - 5.6, mitte[1] + 1.0, BODEN]), [F[i] for i in teil], mats=[mat_gemalt()], smooth=False)
    me.attributes.new('farbe', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
    link('Felsen', me)
    um = unterwuchs_mats()
    for k, (md, h, ort) in enumerate(zip(unterwuchs(), (0.8, 0.7, 0.6, 0.5, 0.5, 0.5, 0.3, 0.3, 0.4, 1.0, 0.7),
                                         ((11.2, 0), (11.4, -2.4), (11, 2.5), (13.2, -2.4), (13.4, 0.2), (13.4, 2.4), (15.2, -2.4), (15.2, 1.6), (11.8, -4.2), (17.4, 0.2), (13.4, -5.2)))):
        me = S.mesh('u%02d' % k, md['V'] * h, md['F'], md['M'], mats=um, smooth=False); S.attrs(me, tone=md['T'])
        link('u%02d' % k, me).location = (*ort, 0)
    cam = bpy.data.objects['Spielkamera']
    sc().camera = cam
    for was, ort, ziel, fov, (w, h) in (('seite', (1, -46, 9), (1, 0, 4.0), 17.5, (1560, 560)),
                                        ('oben', (-0.8, -16.9, 34), (-0.8, 0.4, 0), 21.5, (1620, 600))):
        cam.location = ort; cam.data.angle_y = math.radians(fov)
        cam.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
        sc().render.resolution_x, sc().render.resolution_y = w, h
        img, t = vs.rendern(os.path.join(ordner, '_blatt.exr'))
        disp = vs.anime.in_game(vs.malen(img[..., :3], w, h, h / 32.0))   # Strichbreite wie am Handy
        save_image(disp, os.path.join(ordner, '%s_%s.png' % (name, was)))
        log('Modellblatt', was, '%.0f s' % t)
    for f in ('_kuw_in.exr', '_kuw_out.exr'):
        if os.path.exists(os.path.join(ordner, f)):
            os.remove(os.path.join(ordner, f))
