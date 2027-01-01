# Baut die Blender-Szene „Mondlichtung im Bergwald“ (Skybox forest, Neubau des Walds im Zeichenstil des Strands,
# .scratch/skybox-wald). Ohne MCP: kopflos.py -- bau forest baut sie und speichert tools/blender/forest.blend.
# Das Brett schwebt 13 m über einer hellen, ruhigen Lichtung: Gras und Moos in klaren Tonfeldern, ein Wildpfad in
# S-Form, ein Bach mit Tümpel, vier Blickpunkte im Abstand von 90° (Felsgruppe mit liegendem Stamm, Tümpel, alte Fichte,
# Baumstumpf im Farn). Ringsum dunkler Waldrand aus Baumgruppen mit Lücken, rechts vorn ein Hang in Stufen. Mondlicht
# mintkühl von links, 45° hoch, die Schatten indigo bis violett, nie schwarz. Stand: Nahbereich bis 60 m, dahinter nur
# Platzhalter (Ferne, Berge und Himmel folgen).
# Koordinaten: Blender (x, y, z) = Spiel (x, −z, y). Brett im Ursprung, Panorama-Mittelpunkt (0, 0, 3).
# Was das Spiel selbst zeichnet (Fichten näher als R_NEAR, Felsgruppen), liegt in der Sammlung „Spiel“: Die
# Panoramakamera sieht es nicht, nur seine Schatten.
import bpy, bmesh, math, os, sys, time, importlib.util
import numpy as np
from mathutils import Vector, Euler, Matrix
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
T0 = time.time()
def log(*a):
    print('[%6.1fs]' % (time.time() - T0), *a, flush=True)


PANO_CENTER = (0.0, 0.0, 3.0)
BODEN = -13.0         # Lichtung unter dem Brett
WASSER = BODEN - 0.30
R_NEAR = 48.0         # näher zeichnet das Spiel die Fichten selbst (Parallaxe)
R_BAUM = 92.0         # so weit stehen Fichten (ab R_NEAR gemalt; Platzhalter bis zur Ferne)
EXTENT = 400.0
MOND_HOCH = 45.0      # Grad über dem Horizont: Schatten höchstens so lang wie die Bäume
MOND_AZ = math.atan2(-0.8, -0.25)   # von links, leicht von vorn (wie der Wald bisher)
MOND = Vector((math.sin(MOND_AZ) * math.cos(math.radians(MOND_HOCH)), math.cos(MOND_AZ) * math.cos(math.radians(MOND_HOCH)),
               math.sin(math.radians(MOND_HOCH)))).normalized()
# Licht, so dass Grundfarbe × Licht durch Belichtung und Malstil (stile.py) die Palette ergibt: Mond (Bestrahlung / π),
# Füllung vom Himmel (rundum), Grundlicht (Anteil der eigenen Farbe). Schatten = Grundfarbe × (Füllung + Grundlicht)
MOND_FARBE, MOND_LICHT = (0.78, 0.95, 1.0), 0.25
FUELLUNG = (0.051, 0.037, 0.084)
GRUND = (0.025, 0.020, 0.042)
B1, B2, B3, B4, B5 = (Perlin(s) for s in (701, 709, 719, 727, 733))

# Grundfarben (Szenenwerte), aus der Palette der Art Direction zurückgerechnet
FARBE = {
    'gras_hell': (0.066, 0.158, 0.142), 'gras': (0.045, 0.103, 0.099), 'gras_dunkel': (0.030, 0.062, 0.070),
    'duerr': (0.215, 0.168, 0.060), 'moos': (0.060, 0.165, 0.092), 'streu': (0.054, 0.065, 0.066),
    'pfad': (0.132, 0.124, 0.084), 'erde': (0.050, 0.045, 0.050),
    'fels': (0.215, 0.290, 0.310), 'fels_mittel': (0.085, 0.108, 0.140), 'flechte': (0.201, 0.168, 0.063),
    'fuge': (0.030, 0.030, 0.045), 'kante': (0.19, 0.40, 0.33),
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


PFAD = _spline([(13, -62), (11, -44), (10.5, -31), (6.5, -21), (1.0, -12.5), (2.6, -5.5), (-0.5, 2.0), (0.5, 9.0), (5.5, 15.5), (5.0, 23),
                (1.5, 31), (5, 42), (4, 62)])
BACH = _spline([(-1, -62), (-4, -42), (-7, -28), (-9.5, -19), (-7.6, -12), (-10.5, -6), (-15.0, -1.5), (-18.5, 4.5), (-24, 10), (-33, 13),
                (-44, 21), (-60, 26)])
TUEMPEL = (-16.2, 0.8, 3.4, 2.5, 35.0)   # Mitte, Halbachsen, Drehung (Grad)


def _abstand(x, y, L):
    """Abstand zur Linie L (Punkte)"""
    d2 = np.full(x.shape, np.inf)
    for a, b in zip(L[:-1], L[1:]):
        e = b - a
        t = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (e @ e), 0, 1)
        d2 = np.minimum(d2, (x - a[0] - t * e[0]) ** 2 + (y - a[1] - t * e[1]) ** 2)
    return np.sqrt(d2)


def ufer(x, y):
    """Abstand zur Wasserlinie von Bach und Tümpel (m, negativ im Wasser)"""
    wob = 0.22 * B2(x * 0.55, y * 0.55) + 0.10 * B3(x * 1.6, y * 1.6)
    bach = _abstand(x, y, BACH) - 0.62 * (1 + 0.3 * B3(x * 0.25 + 5, y * 0.25))
    cx, cy, a, b, w = TUEMPEL
    c, s = math.cos(math.radians(w)), math.sin(math.radians(w))
    u, v = (x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c
    q = np.sqrt((u / a) ** 2 + (v / b) ** 2)
    return np.minimum(bach, (q - 1) * b) + wob


def rand(a):
    """Halbmesser der Lichtung in Richtung a (rad von +y über +x): in den vier Blickrichtungen weiter, dazwischen
    drängen Baumgruppen herein; unregelmässig"""
    return 18.6 + 1.9 * np.cos(4 * a) + 1.5 * np.sin(1.0 * a + 0.6) * np.sin(2 * a) + 0.8 * np.sin(7 * a + 1.3)


class Boden: pass


def ground(x, y):
    """Höhe z und Masken des Bodens: pfad (1 in der Mitte, 0 am Rand, darunter aussen), ufer (m)"""
    x = np.asarray(x, float); y = np.asarray(y, float)
    r = np.hypot(x, y)
    g = Boden()
    hang = smoothstep(-0.1, 0.9, (x * 0.8 - y * 0.6) / np.maximum(r, 1.0))
    g.ufer = ufer(x, y)
    tal = smoothstep(1.5, 9.0, g.ufer)
    h = (5.2 * smoothstep(17.0, 48.0, r) + 0.28 * np.maximum(r - 48.0, 0)) * hang * tal
    h = h + 0.5 * B4(x * 0.08, y * 0.08) * smoothstep(10.0, 22.0, r) * smoothstep(0.3, 2.0, h)
    # Absätze: flache Stellen, dazwischen kurze Böschungen (die Felsen darin sind eigene Blöcke, GRUPPEN und hangfelsen)
    st = 1.6
    k = np.floor(h / st); f = h / st - k
    h = h + (st * (k + 0.45 * f + 0.55 * smoothstep(0.45, 0.95, f)) - h) * smoothstep(0.5, 1.2, h) * (1 - smoothstep(44.0, 60.0, r))
    fern = -0.055 * np.maximum(r - 30.0, 0) * (1 - hang)
    z = BODEN + h + fern + 0.16 * B1(x * 0.16, y * 0.16) * smoothstep(3.0, 10.0, r) + 0.17 * B5(x * 0.38, y * 0.38)
    g.pfad = 1 - _abstand(x, y, PFAD) / (0.50 * (1 + 0.5 * B5(x * 0.45, y * 0.45 + 9)))
    z = z - 0.09 * smoothstep(-0.25, 0.35, g.pfad)
    wasser = WASSER + fern
    bett = wasser + np.clip(g.ufer, -2.0, 0.8) * 0.45
    z = np.where(g.ufer < 0.9, np.minimum(z, bett + 0.55 * smoothstep(0.35, 0.9, g.ufer)), z)
    g.z, g.wasser, g.r, g.hang = z, wasser, r, hang
    return g


def duerr(x, y):
    """Schwaden von dürrem Gras: um −0,5 … 0,5, ab 0,24 dürr"""
    return B2(x * 0.17 + 40, y * 0.17)


def _zufall(rng, n, r0, r1):
    a, r = rng.uniform(0, 2 * np.pi, n), np.sqrt(rng.uniform(r0 ** 2, r1 ** 2, n))
    return np.c_[np.sin(a) * r, np.cos(a) * r]


# ---------------------------------------------------------------- Fichten: wo

BAUM_KRONE = [0.25, 0.235, 0.27, 0.33, 0.05]   # Halbmesser der Krone je Höhe (Modelle w00 …)
# von Hand gesetzt: x, y, Höhe, Modell. Alte Fichte frei in der Lichtung (Blickpunkt 3); lockere Gruppen am Saum: Ihre
# Kronen rahmen das Bild von oben am unteren Rand und werfen auf der Mondseite Schatten in die Lichtung. Am Saum (bis
# 13 m) höchstens rund 8 m hoch: Auf der Gegenseite deckt das Brett sie dann zu
BAEUME = [(3.6, -17.6, 11.0, 1),
          (5.9, -8.9, 7.2, 0), (8.3, -10.6, 5.4, 2), (4.1, -10.3, 2.7, 3),
          (-6.4, -9.2, 6.6, 2), (-10.0, -7.6, 8.0, 0), (-3.9, -10.4, 3.4, 3),
          (-9.4, 5.9, 7.4, 2), (-11.6, 8.6, 9.0, 0), (-10.0, 3.3, 3.0, 3),
          (-5.0, 9.3, 5.6, 0), (6.3, 9.0, 6.8, 0), (9.2, 6.0, 5.2, 2), (9.9, 9.9, 8.2, 2), (3.9, 10.2, 2.8, 3),
          (9.3, -5.6, 6.2, 2), (10.3, -3.5, 2.8, 3)]


def streuung(seed=5):
    """Fichten: Ort, Modell, Höhe, Breite, Drehung; dicht gedrängte Gruppen am Waldrand, dahinter geschlossener Wald"""
    rng = np.random.default_rng(seed)
    X, H, W, V = np.zeros((6000, 2)), [], [], []
    def setze(p, z, h, v, breit=None, eng=0.70):
        h = min(h, float(top_max(math.hypot(*p))) - 0.25 - z)
        if h < 1.4:
            return
        n = len(H); w = h * (breit or rng.uniform(0.90, 1.12))
        if n and (np.hypot(*(X[:n] - p).T) < eng * (np.array(KR) + BAUM_KRONE[v] * w)).any():
            return
        X[n] = p; H.append(h); W.append(w); V.append(v); KR.append(BAUM_KRONE[v] * w)
    KR = []
    von_hand = np.array([b[:2] for b in BAEUME])
    for (x, y, h, v), z in zip(BAEUME, ground(*von_hand.T).z):
        setze(np.array([x, y]), z, h, v, 1.08, 0.0)
    # erst die grossen, dann die mittleren, dann Jungwuchs in den Lücken
    for n, (h0, h1), luft, mod in ((3600, (8.5, 11.5), 0.3, (0, 1, 2)), (4200, (5.2, 7.6), -0.4, (0, 1, 2)), (1500, (2.4, 4.2), -2.0, (3, 3, 2))):
        Q = _zufall(rng, n, 15.0, R_BAUM)
        g = ground(*Q.T)
        e = rand(np.arctan2(*Q.T))
        gut = (g.r > e + luft) & (g.ufer > 1.3) & (_abstand(*Q.T, PFAD) > np.where(g.r < 34, 1.8, 1.2))
        gut &= (B4(Q[:, 0] * 0.07 + 3, Q[:, 1] * 0.07) < 0.34) | (g.r < e + 3)   # Lichtungen im Wald: Lücken mit Boden und Nebel
        gut &= np.hypot(Q[:, 0] - BAEUME[0][0], Q[:, 1] - BAEUME[0][1]) > 5.0   # die alte Fichte steht frei
        if h1 < 5:
            gut &= (g.r < e + 9) | (rng.random(n) < 0.3)
        for p, z in zip(Q[gut], g.z[gut]):
            setze(p, z, rng.uniform(h0, h1), 4 if rng.random() < 0.02 and h0 > 5 else 1 if h0 > 5 and p[0] > 14 and rng.random() < 0.85 else int(rng.choice(mod)))   # auf der Seite gegenüber dem Mond mehr vom dunkleren Modell: Dort sieht man nur Lichtseiten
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

def block(seed, platte=False):
    """Felsblock, Höhe 1, Breite um 1,2: wenige grosse ebene Flächen mit harten Kanten (Quader, schräg abgeschnitten:
    fünf bis sechs Seiten, geneigte Oberseite, drei Brüche). platte: für flache Felsplatten, ein Bruch"""
    rng = np.random.default_rng(seed)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=4.0)
    def schnitt(nrm, off):
        nrm = Vector(nrm).normalized()
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        res = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=nrm * off, plane_no=nrm, clear_outer=True)
        edges = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
        if edges:
            bmesh.ops.holes_fill(bm, edges=edges, sides=0)
    n = int(rng.integers(5, 7))
    a0 = rng.uniform(0, 2 * np.pi)
    lang = rng.uniform(1.0, 1.35)
    for k in range(n):
        a = a0 + (k + rng.uniform(-0.22, 0.22)) * 2 * np.pi / n
        schnitt((math.cos(a), math.sin(a), rng.uniform(0.02, 0.42)), rng.uniform(0.46, 0.62) * (lang if abs(math.cos(a - a0)) > 0.7 else 1.0))
    b = rng.uniform(0, 2 * np.pi)
    schnitt((0.30 * math.cos(b), 0.30 * math.sin(b), 1.0), 0.46)
    for k in range(3 if not platte else 1):   # Brüche an der Oberkante
        c = b + rng.uniform(1.5, 4.5)
        schnitt((math.cos(c), math.sin(c), rng.uniform(0.9, 1.5)), rng.uniform(0.50, 0.62))
    schnitt((0, 0, -1), 0.40)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(2), verts=bm.verts[:], edges=bm.edges[:])
    V = np.array([v.co[:] for v in bm.verts]); F = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    V[:, 2] -= V[:, 2].min(); V /= V[:, 2].max()
    return V, F


# Felsgruppen: Mitte x, y; je Block dx, dy, Breite, Höhe, Drehung (Grad), Nummer der Form
GRUPPEN = [
    # Blickpunkt 1: gross, mittel, klein, die sich berühren; daneben der liegende Stamm
    (-4.6, 16.8, [(0, 0, 3.6, 3.1, 20, 0), (2.3, -0.7, 2.3, 1.9, 75, 1), (-2.3, -0.9, 2.2, 1.7, 130, 2), (0.7, -2.2, 1.7, 1.0, 10, 3),
                  (3.5, -1.9, 1.1, 0.7, 50, 4), (-1.3, -2.5, 0.9, 0.55, 90, 5)]),
    # am Tümpel (Blickpunkt 2)
    (-16.2, 4.9, [(0, 0, 2.5, 1.7, 60, 2), (1.9, 0.2, 1.5, 0.95, 0, 4), (-1.4, -0.9, 1.2, 0.7, 20, 5)]),
    (-12.3, -2.0, [(0, 0, 1.3, 0.75, 30, 3), (0.9, -0.5, 0.8, 0.5, 80, 1)]),
    (-19.8, -2.6, [(0, 0, 1.9, 1.3, 10, 0), (0.6, 1.3, 1.0, 0.6, 70, 4)]),
    # bei der alten Fichte (Blickpunkt 3)
    (6.0, -16.4, [(0, 0, 1.8, 1.2, 40, 1), (-0.9, 1.0, 0.9, 0.55, 5, 3)]),
    (-2.2, -18.6, [(0, 0, 2.2, 1.5, 100, 0), (1.5, 0.5, 1.2, 0.8, 30, 2)]),
    # beim Baumstumpf (Blickpunkt 4) und am Hang
    (18.2, 2.6, [(0, 0, 2.6, 2.0, 15, 3), (-1.5, -1.0, 1.5, 1.0, 60, 0), (0.4, -2.0, 1.1, 0.7, 140, 5)]),
    (20.5, -6.5, [(0, 0, 3.0, 2.3, 80, 1), (-1.8, 0.9, 1.6, 1.0, 20, 2)]),
    # am Saum, je eine Ecke des Bilds von oben
    (8.9, 0.6, [(0, 0, 1.9, 1.15, 25, 4), (0.4, 1.4, 1.1, 0.65, 70, 0)]),
    (-2.4, 9.3, [(0, 0, 1.6, 1.0, 110, 2), (1.2, 0.5, 0.9, 0.55, 0, 1)]),
    (-8.9, -3.6, [(0, 0, 1.5, 0.9, 60, 3), (0.4, 1.2, 0.8, 0.5, 20, 5)]),
]


_HANG = []
def hangfelsen(seed=15, n=13):
    """Felsgruppen in den Lücken des Hangs (rechts vorn): zwei bis vier Blöcke; einmal gerechnet"""
    if _HANG:
        return _HANG
    rng = np.random.default_rng(seed)
    bp, bv, bs, _ = baeume()
    kr = np.array(BAUM_KRONE)[bv] * bs[:, 0]
    out = []
    for p in _zufall(rng, 4000, 23.0, 46.0):
        g = ground(np.array([p[0]]), np.array([p[1]]))
        if g.hang[0] < 0.35 or _abstand(np.array([p[0]]), np.array([p[1]]), PFAD)[0] < 3.0 or (np.hypot(bp[:, 0] - p[0], bp[:, 1] - p[1]) < 0.8 * kr + 1.2).any():
            continue
        if any(math.hypot(o[0] - p[0], o[1] - p[1]) < 6.0 for o in out):
            continue
        if min(abs(p[0]), abs(p[1])) < 12.0 and max(abs(p[0]), abs(p[1])) < 33.0:   # liegt von oben im Band der Kopfzeile
            continue
        b = rng.uniform(2.2, 3.6); a = rng.uniform(0, 360)
        teile = [(0, 0, b, b * rng.uniform(0.6, 0.85), a, int(rng.integers(6)))]
        for k in range(int(rng.integers(1, 4))):
            c = b * rng.uniform(0.35, 0.6); w = rng.uniform(0, 2 * np.pi)
            teile.append((0.62 * b * math.cos(w), 0.62 * b * math.sin(w), c, c * rng.uniform(0.5, 0.8), rng.uniform(0, 360), int(rng.integers(6))))
        out.append((p[0], p[1], teile))
        if len(out) == n:
            break
    _HANG.extend(out)
    return _HANG
# Felsplatten: flache, geborstene Granitflächen im Gras (bleiben im Panorama): x, y, Breite, Drehung
PLATTEN = [(-4.9, -4.9, 1.9, 20), (-3.5, -5.6, 1.2, 80), (-4.4, -6.3, 1.0, 150),
           (5.6, 3.6, 2.0, 100), (5.0, 5.0, 1.3, 30), (6.5, 4.9, 1.0, 60),
           (-5.4, 5.0, 1.5, 45), (-4.2, 5.7, 1.0, 110), (6.4, -3.9, 1.3, 10), (7.3, 15.0, 1.5, 70), (8.3, 16.0, 1.0, 20)]


def felsen_netz():
    """Alle nahen Blöcke als ein Netz mit eigenen Ecken je Fläche (harte Kanten) und einem Ton je Fläche"""
    V, F, ton = [], [], []
    formen = [block(40 + k) for k in range(6)]
    def dazu(v, f, mat, seed):
        rng = np.random.default_rng(seed)
        v = (np.c_[v, np.ones(len(v))] @ np.array(mat).T)[:, :3]
        block_ton = rng.uniform(0.35, 0.65)
        for face in f:
            o = len(V)
            V.extend(v[face]); F.append(list(range(o, o + len(face))))
            ton.extend([np.clip(block_ton + rng.uniform(-0.35, 0.35), 0, 1)] * len(face))
    for i, (gx, gy, teile) in enumerate(GRUPPEN + hangfelsen()):
        for k, (dx, dy, b, h, w, nr) in enumerate(teile):
            x, y = gx + dx, gy + dy
            z = float(ground(np.array([x]), np.array([y])).z[0])
            M4 = Matrix.Translation((x, y, z - 0.10 * h)) @ Euler((0, 0, math.radians(w))).to_matrix().to_4x4() @ Matrix.Diagonal((b * 0.85, b * 0.85, h * 1.1, 1))
            dazu(*formen[nr], M4, 100 * i + k)
    return np.array(V), F, np.array(ton)


def platten_netz():
    """Felsplatten, flach im Gras, kaum Moos (Ton unter null: dort lässt mat_fels die Mooskappe aus)"""
    V, F, ton = [], [], []
    for k, (x, y, b, w) in enumerate(PLATTEN):
        v, f = block(80 + k, platte=True)
        z = float(ground(np.array([x]), np.array([y])).z[0])
        c, s = math.cos(math.radians(w)), math.sin(math.radians(w))
        kipp = np.random.default_rng(k).normal(0, 0.09, 2)   # leicht gekippt: jede Platte fängt das Licht anders
        px, py = (v[:, 0] * c - v[:, 1] * s) * b * 0.8, (v[:, 0] * s + v[:, 1] * c) * b * 0.8
        v = np.c_[px + x, py + y, v[:, 2] * 0.26 + z - 0.10 + px * kipp[0] + py * kipp[1]]
        for face in f:
            o = len(V)
            V.extend(v[face]); F.append(list(range(o, o + len(face))))
            ton.extend([-0.25 - 0.15 * (k % 3)] * len(face))
    return np.array(V), F, np.array(ton)


# ---------------------------------------------------------------- Materialien

def _schluss(t, out, col, rauh=0.9, glanz=0.15, auf=0.0):
    """Farbe -> matte Fläche mit Grundlicht und Luft; auf: Anteil, mit dem sie wie der Boden beleuchtet ist, auch wenn das
    Licht ihre Rückseite trifft (Halme und Wedel sonst schwarz gegen den hellen Grund)"""
    if auf:
        geo = t.node('ShaderNodeNewGeometry')
        n = t.vmath('NORMALIZE', t.vmath('ADD', t.vmath('MULTIPLY', geo.outputs['Normal'], (1 - auf,) * 3), (0, 0, auf)))
        vorn, hinten, em = t.node('ShaderNodeBsdfDiffuse'), t.node('ShaderNodeBsdfTranslucent'), t.node('ShaderNodeEmission')
        t.link(n, vorn.inputs['Normal']); t.link(t.vmath('MULTIPLY', n, (-1, -1, -1)), hinten.inputs['Normal'])
        t.link(col, vorn.inputs['Color']); t.link(col, hinten.inputs['Color']); t.link(t.vmath('MULTIPLY', col, GRUND), em.inputs['Color'])
        sh = vorn.outputs[0]
        for n in (hinten, em):
            ad = t.node('ShaderNodeAddShader'); t.link(sh, ad.inputs[0]); t.link(n.outputs[0], ad.inputs[1]); sh = ad.outputs[0]
    else:
        bsdf = t.node('ShaderNodeBsdfPrincipled', in_Roughness=rauh)
        bsdf.inputs['Specular IOR Level'].default_value = glanz
        t.link(col, bsdf.inputs['Base Color'])
        t.link(t.vmath('MULTIPLY', col, GRUND), bsdf.inputs['Emission Color'])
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


def mat_ton(name, *stufen, auf=0.0):
    """Farbe nach dem Ton je Ecke (Attribut tone): Stufen (Lage, Farbe); auf: siehe _schluss"""
    m, t, out = _material(name)
    ramp = t.node('ShaderNodeValToRGB')
    cr = ramp.color_ramp
    cr.elements[0].position, cr.elements[0].color = stufen[0][0], (*stufen[0][1], 1)
    cr.elements[1].position, cr.elements[1].color = stufen[-1][0], (*stufen[-1][1], 1)
    for p, c in stufen[1:-1]:
        e = cr.elements.new(p); e.color = (*c, 1)
    t.link(_attr(t, 'tone'), ramp.inputs['Fac'])
    _schluss(t, out, ramp.outputs['Color'], auf=auf)
    return m


# Nadeln je Modell leicht verschieden: blaugrün, blauer, grüner
NADELN = [((0.019, 0.048, 0.055), (0.050, 0.138, 0.114), (0.104, 0.270, 0.204)),
          ((0.015, 0.037, 0.052), (0.033, 0.092, 0.098), (0.070, 0.186, 0.172)),
          ((0.020, 0.051, 0.051), (0.054, 0.148, 0.108), (0.110, 0.285, 0.190))]


def holz_mats():
    return mat_ton('Holz', (0.2, (0.050, 0.040, 0.045)), (0.6, (0.125, 0.098, 0.095)), (1.0, (0.24, 0.20, 0.165)))


def baum_mats(k):
    d, m, h = NADELN[k % 3]
    return [holz_mats() if 'Holz' not in bpy.data.materials else bpy.data.materials['Holz'],
            mat_ton('Nadeln %d' % (k % 3), (0.05, d), (0.50, m), (0.95, h)), mat_ton('Kern', (0.0, (0.022, 0.042, 0.054)), (1.0, (0.030, 0.055, 0.068)))]


def unterwuchs_mats():
    F_ = FARBE
    mats = baum_mats(0)
    return mats + [mat_ton('Kraut', (0.0, (0.040, 0.094, 0.092)), (0.45, (0.048, 0.116, 0.107)), (1.0, (0.056, 0.133, 0.117)), auf=0.8),
                   mat_ton('Duerr', (0.0, (0.098, 0.098, 0.060)), (0.45, (0.118, 0.100, 0.054)), (1.0, (0.162, 0.124, 0.050)), auf=0.8),
                   mat_ton('Moos', (0.0, (0.028, 0.072, 0.054)), (0.5, (0.042, 0.112, 0.070)), (1.0, (0.058, 0.150, 0.088)), auf=0.3),
                   mat_ton('Pilz', (0.0, (0.11, 0.115, 0.105)), (1.0, (0.23, 0.25, 0.225)), auf=0.6)]


def mat_fels():
    """Granit: je Fläche ein Ton, die Oberseiten unter einer Mooskappe mit klarem, gezacktem Rand; helle Kante, wo zwei
    Flächen aufeinander stossen (Knoten Bevel), dunkle Fuge am Boden, einzelne Flechten"""
    F_ = {k: (*v, 1) for k, v in FARBE.items()}
    m, t, out = _material('Fels')
    geo = t.node('ShaderNodeNewGeometry')
    nrm = t.node('ShaderNodeSeparateXYZ'); t.link(geo.outputs['True Normal'], nrm.inputs[0])
    ton = _attr(t, 'tone')
    n1 = t.node('ShaderNodeTexNoise', in_Scale=1.1, in_Detail=3.0); t.link(geo.outputs['Position'], n1.inputs['Vector'])
    n2 = t.node('ShaderNodeTexNoise', in_Scale=3.2, in_Detail=2.0); t.link(geo.outputs['Position'], n2.inputs['Vector'])
    platte = t.math('LESS_THAN', ton, -0.01)
    col = t.mix(t.math('ABSOLUTE', ton), F_['fels_mittel'], F_['fels'])
    # zwei ruhige Tonlagen je Fläche mit klarer Grenze
    col = t.mix(t.math('MULTIPLY', t.maprange(n1.outputs['Fac'], 0.53, 0.56), 0.35), col, F_['fels_mittel'])
    flechte = t.math('MULTIPLY', t.maprange(n2.outputs['Fac'], 0.60, 0.62), t.maprange(n1.outputs['Fac'], 0.48, 0.54))
    col = t.mix(t.math('MULTIPLY', flechte, 0.85), col, F_['flechte'])
    bev = t.node('ShaderNodeBevel', in_Radius=0.07); bev.samples = 6
    kante = t.maprange(t.vmath('DOT_PRODUCT', bev.outputs[0], geo.outputs['True Normal']), 0.985, 0.90)
    hoch = t.maprange(nrm.outputs['Z'], -0.05, 0.25)
    col = t.mix(t.math('MULTIPLY', t.math('MULTIPLY', kante, hoch), 0.55), col, F_['kante'])
    zack = t.math('ADD', nrm.outputs['Z'], t.math('MULTIPLY', t.math('SUBTRACT', n2.outputs['Fac'], 0.5), 0.18))
    moos = t.maprange(zack, 0.74, 0.76)
    moosfarbe = t.mix(t.maprange(n1.outputs['Fac'], 0.40, 0.42), (*[c * 1.25 for c in FARBE['moos']], 1), F_['moos'])
    moosfarbe = t.vmath('MULTIPLY', moosfarbe, t.mix(t.math('ABSOLUTE', ton), (0.72, 0.76, 0.84, 1), (1.14, 1.14, 1.08, 1)))
    flecken = t.maprange(t.math('ADD', n1.outputs['Fac'], t.math('MULTIPLY', t.math('SUBTRACT', n2.outputs['Fac'], 0.5), 0.35)), 0.515, 0.53)
    col = t.mix(t.math('MULTIPLY', moos, t.math('SUBTRACT', 1.0, t.math('MULTIPLY', platte, t.math('SUBTRACT', 1.0, flecken)))), col, moosfarbe)
    # Fuge: dunkel, wo Blöcke sich berühren und am Boden stehen
    ao = t.node('ShaderNodeAmbientOcclusion', in_Distance=0.45); ao.samples = 6
    col = t.mix(t.math('MULTIPLY', t.maprange(ao.outputs['AO'], 0.62, 0.30), 0.75), col, F_['fuge'])
    _schluss(t, out, col)
    return m


def mat_boden():
    """Boden aus Tupfern: unregelmässige Zellen mit je einem Ton, in drei Tonlagen mit klaren Rändern (Gras dunkel,
    mittel, hell), dazu Inseln von Moos und dürrem Gras, Nadelstreu unter den Bäumen, Pfad, Ufer; in den Senken ein
    Schleier Bodennebel mit weichem Rand"""
    F_ = {k: (*v, 1) for k, v in FARBE.items()}
    m, t, out = _material('Boden')
    geo = t.node('ShaderNodeNewGeometry'); pos = geo.outputs['Position']
    def rausch(scale, detail=2.0, rau=0.5, versatz=0.0, ort=pos):
        n = t.node('ShaderNodeTexNoise', in_Scale=scale, in_Detail=detail, in_Roughness=rau)
        t.link(t.vmath('ADD', ort, (versatz, versatz * 0.7, 0.0)), n.inputs['Vector'])
        return n.outputs['Fac']
    # Tupfer: Zellen um 0,6 m mit verzogenem Rand; alle Masken lesen den Ort der Zelle, so endet jede Farbe an einem Tupfer
    wn = t.node('ShaderNodeTexNoise', in_Scale=1.7, in_Detail=2.0); t.link(pos, wn.inputs['Vector'])
    flach = t.vmath('MULTIPLY', t.vmath('ADD', pos, t.vmath('MULTIPLY', t.vmath('SUBTRACT', wn.outputs['Color'], (0.5, 0.5, 0.5)), (1.1, 1.1, 0.0))), (1.0, 1.0, 0.0))
    vor = t.node('ShaderNodeTexVoronoi', in_Scale=1.7); t.link(flach, vor.inputs['Vector'])
    zelle = vor.outputs['Position']
    vs = t.node('ShaderNodeSeparateXYZ'); t.link(vor.outputs['Color'], vs.inputs[0])
    zufall = t.math('SUBTRACT', vs.outputs['X'], 0.5)
    zack = t.math('SUBTRACT', rausch(2.6, 3.0, 0.65), 0.5)
    def feld(wert, grenze, gezackt, weich=0.012):
        return t.maprange(t.math('ADD', wert, t.math('MULTIPLY', zack, gezackt)), grenze - weich, grenze + weich)
    hell = _attr(t, 'hell')
    ton = t.math('ADD', rausch(0.13, 1.5, 0.5, 0.0, zelle), t.math('MULTIPLY', hell, 0.16))
    ton = t.math('ADD', ton, t.math('MULTIPLY', zufall, 0.04))
    mittel = t.mix(t.maprange(hell, 0.0, 0.5), F_['gras'], (0.056, 0.132, 0.121, 1))   # in der Lichtung sanftere Stufen: Ruhefläche
    col = t.mix(t.maprange(ton, 0.455, 0.465), t.mix(t.maprange(hell, 0.0, 0.5), F_['gras_dunkel'], F_['gras']), mittel)
    col = t.mix(t.maprange(ton, 0.580, 0.590), col, F_['gras_hell'])
    col = t.mix(t.maprange(ton, 0.715, 0.735), col, (*[c * 1.10 for c in FARBE['gras_hell']], 1))
    insel = t.math('ADD', rausch(0.36, 1.5, 0.5, 31.0, zelle), t.math('MULTIPLY', zufall, 0.06))
    col = t.mix(t.math('MULTIPLY', t.maprange(insel, 0.63, 0.64), 0.55), col, F_['moos'])
    d = t.math('ADD', _attr(t, 'duerr'), t.math('MULTIPLY', zufall, 0.30))
    col = t.mix(t.math('MULTIPLY', t.maprange(d, 0.50, 0.52), 0.45), col, F_['duerr'])
    # jeder Tupfer eine Spur heller oder dunkler, grosse Tupfer eine Spur grüner oder blauer: gemalt statt glatt
    vg = t.node('ShaderNodeTexVoronoi', in_Scale=0.55); t.link(flach, vg.inputs['Vector'])
    gs = t.node('ShaderNodeSeparateXYZ'); t.link(vg.outputs['Color'], gs.inputs[0])
    col = t.vmath('MULTIPLY', col, t.mix(vs.outputs['Y'], (0.93, 0.93, 0.93, 1), (1.07, 1.07, 1.07, 1)))
    weich = t.math('ADD', t.math('MULTIPLY', rausch(0.11, 1.0, 0.5, 90.0), 0.7), t.math('MULTIPLY', hell, 0.3))   # weicher Verlauf: Mondschein in der Mitte
    col = t.vmath('MULTIPLY', col, t.mix(t.maprange(weich, 0.25, 0.75, 0.0, 1.0, 'LINEAR'), (0.80, 0.82, 0.86, 1), (1.20, 1.18, 1.14, 1)))
    col = t.vmath('MULTIPLY', col, t.mix(gs.outputs['X'], (0.95, 1.03, 0.94, 1), (0.98, 0.95, 1.10, 1)))
    col = t.mix(feld(t.math('ADD', _attr(t, 'streu'), t.math('MULTIPLY', zufall, 0.25)), 0.5, 0.5, 0.04), col,
                t.mix(t.maprange(insel, 0.44, 0.46), F_['streu'], F_['gras_dunkel']))
    # Pfad: festgetretene Erde, der Rand unterschiedlich weit überwachsen
    pfad = t.math('ADD', _attr(t, 'pfad'), t.math('MULTIPLY', t.math('SUBTRACT', rausch(0.9, 2.0, 0.5, 13.0), 0.5), 1.6))
    col = t.mix(feld(pfad, 0.02, 1.0, 0.10), col, t.mix(t.maprange(hell, 0.02, 0.45), (0.088, 0.104, 0.090, 1), F_['pfad']))   # im Wald kühler: Warmes wird im Schatten weinrot
    col = t.mix(t.math('MULTIPLY', feld(t.math('ADD', pfad, t.math('MULTIPLY', zufall, 0.8)), 0.55, 1.0, 0.08), t.math('MULTIPLY', t.maprange(hell, 0.1, 0.5), 0.6)), col, (0.205, 0.172, 0.100, 1))
    u = t.math('MULTIPLY', _attr(t, 'ufer'), -1.0)
    col = t.mix(feld(u, -0.45, 0.5, 0.03), col, F_['moos'])
    col = t.mix(feld(u, -0.10, 0.15, 0.03), col, F_['erde'])
    # Bodennebel: weicher Schleier in den Senken zwischen den Bäumen und am Saum, hauchdünn auch auf der Lichtung
    nebel = t.math('MULTIPLY', t.maprange(rausch(0.085, 2.0, 0.5, 51.0), 0.44, 0.66), _attr(t, 'nebel'))
    bsdf = t.node('ShaderNodeBsdfPrincipled', in_Roughness=0.9); bsdf.inputs['Specular IOR Level'].default_value = 0.1
    t.link(col, bsdf.inputs['Base Color'])
    t.link(t.vmath('MULTIPLY', col, GRUND), bsdf.inputs['Emission Color']); bsdf.inputs['Emission Strength'].default_value = 1.0
    em = t.node('ShaderNodeEmission', in_Strength=1.0); em.inputs['Color'].default_value = (0.0221, 0.0375, 0.0705, 1)
    mx = t.node('ShaderNodeMixShader')
    t.link(t.math('MULTIPLY', nebel, 0.55), mx.inputs[0]); t.link(bsdf.outputs[0], mx.inputs[1]); t.link(em.outputs[0], mx.inputs[2])
    t.link(S.air(t, mx.outputs[0]), out.inputs['Surface'])
    return m


def mat_wasser():
    """Tümpel und Bach, gemalt: dunkles Blau, am Ufer heller, mit wenigen Glanzstrichen des Monds"""
    m, t, out = _material('Wasser')
    geo = t.node('ShaderNodeNewGeometry'); pos = geo.outputs['Position']
    u = _attr(t, 'ufer')
    n = t.node('ShaderNodeTexNoise', in_Scale=1.0, in_Detail=2.0)
    t.link(t.vmath('MULTIPLY', pos, (2.6, 0.75, 1.0)), n.inputs['Vector'])
    mitte = t.vmath('DISTANCE', pos, (TUEMPEL[0] + 0.5, TUEMPEL[1] + 0.3, WASSER))
    grenze = t.maprange(mitte, 0.6, 2.6, 0.60, 0.74, 'LINEAR')
    tief, flach, glanz = (0.0060, 0.0125, 0.0240), (0.0100, 0.0215, 0.0340), (0.090, 0.145, 0.170)
    col = t.mix(t.maprange(t.math('ADD', u, t.math('MULTIPLY', n.outputs['Fac'], 0.5)), -0.42, -0.30), (*tief, 1), (*flach, 1))
    strich = t.math('MULTIPLY', t.maprange(t.math('SUBTRACT', n.outputs['Fac'], grenze), 0.0, 0.015), t.maprange(u, -0.15, -0.4))
    col = t.mix(strich, col, (*glanz, 1))
    em = t.node('ShaderNodeEmission', in_Strength=1.0); t.link(col, em.inputs['Color'])
    gl = t.node('ShaderNodeBsdfDiffuse'); t.link(t.vmath('MULTIPLY', col, (1.5, 1.5, 1.5)), gl.inputs['Color'])
    ad = t.node('ShaderNodeAddShader'); t.link(em.outputs[0], ad.inputs[0]); t.link(gl.outputs[0], ad.inputs[1])
    t.link(S.air(t, ad.outputs[0]), out.inputs['Surface'])
    return m


# ---------------------------------------------------------------- Boden, Wasser

def build_ground():
    X, Y, F = S.ring_mesh('Gelaende', 1024, 0.6, EXTENT)
    g = ground(X, Y)
    # Nadelstreu: Ring unter jeder Fichte; hell: Mitte der Lichtung
    pos, var, scl, _ = baeume()
    streu = np.zeros(len(X))
    for p, v, s in zip(pos, var, scl):
        R = BAUM_KRONE[v] * s[0] * 1.25
        nah = np.flatnonzero((np.abs(X - p[0]) < 2 * R) & (np.abs(Y - p[1]) < 2 * R))
        streu[nah] = np.maximum(streu[nah], 1 - 0.5 * np.hypot(X[nah] - p[0], Y[nah] - p[1]) / R)
    streu = np.maximum(streu, 0.62 * smoothstep(2.0, 7.0, g.r - rand(np.arctan2(X, Y))))
    me = make_mesh('Gelaende', np.stack([X, Y, g.z], -1), F)
    e = rand(np.arctan2(X, Y))
    S.attrs(me, pfad=g.pfad, ufer=g.ufer, streu=streu, hell=1 - smoothstep(7.0, 19.0, g.r),
            duerr=duerr(X, Y), nebel=(0.30 + 0.70 * smoothstep(-5.0, 1.0, g.r - e)) * (1 - 0.6 * g.hang))
    me.materials.append(mat_boden())
    link('Boden', me)
    # Wasser: nur die Flächen an Bach und Tümpel
    X, Y, F = S.ring_mesh('Wasser', 512, 3.0, 62.0)
    g = ground(X, Y)
    F = F[(g.ufer[F] < 0.5).any(1)]
    nutz, neu = np.unique(F, return_inverse=True)
    me = make_mesh('Wasser', np.stack([X, Y, g.wasser], -1)[nutz], neu.reshape(F.shape))
    S.attrs(me, ufer=g.ufer[nutz])
    me.materials.append(mat_wasser())
    link('Wasser', me)
    log('Boden')


# ---------------------------------------------------------------- Vorlagen, Instanzen

def modelle():
    """Fichten w00 … w04: drei Fichten, Jungfichte, Dürrständer"""
    f, B_ = M.fichte, P.Builder
    return [f(B_, 11, etagen=7, breite=0.25, ansatz=0.07, aeste=8),
            f(B_, 23, etagen=7, breite=0.235, ansatz=0.20, aeste=7, schief=0.035, luecken=0.12),
            f(B_, 37, etagen=6, breite=0.27, ansatz=0.07, aeste=8, schief=0.03),
            f(B_, 41, etagen=5, breite=0.33, ansatz=0.05, aeste=6, schlank=1.0, luecken=0.0),
            M.duerrstaender(B_, 53)]


LIEGT = np.array([(-1.5, 15.5), (3.6, 17.2)])   # liegender Stamm von, bis (Blickpunkt 1)


def unterwuchs():
    """Vorlagen u00 …: 3 Farne, 3 Grasbüschel (das letzte dürr), 2 Moospolster, Pilze, Stumpf, liegender Stamm, Blumen"""
    B_ = P.Builder
    return [M.farn(B_, 3), M.farn(B_, 5), M.farn(B_, 7), M.grasbueschel(B_, 3), M.grasbueschel(B_, 5), M.grasbueschel(B_, 9, 1.0),
            M.moospolster(B_, 3), M.moospolster(B_, 5), M.pilze(B_, 3), M.stumpf(B_, 3), M.liegestamm(B_, 5), M.blumen(B_, 3)]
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


def build_trees():
    coll = _vorlagen('Waldvorlagen', 'w', modelle(), baum_mats)
    for ob in sorted(coll.objects, key=lambda o: o.name):
        log('Modell', ob.name, len(ob.data.vertices), 'Ecken,', sum(len(p.vertices) - 2 for p in ob.data.polygons), 'Dreiecke')
    pos, var, scl, rot = baeume()
    nah = np.hypot(pos[:, 0], pos[:, 1]) < R_NEAR
    _verteilen('Fichten fern', coll, pos[~nah], var[~nah], scl[~nah], rot[~nah])
    ob = _verteilen('Fichten nah', coll, pos[nah], var[nah], scl[nah], rot[nah], S.collection('Spiel'))
    ob.visible_camera = False   # das Spiel zeichnet sie; ihre Schatten bleiben im Panorama
    log('Fichten', int(nah.sum()), 'nah', np.bincount(var[nah], minlength=5).tolist(), int((~nah).sum()), 'fern')


def build_rocks():
    coll = S.collection('Spiel')
    bloecke = sum(len(g[2]) for g in GRUPPEN + hangfelsen())
    fels = mat_fels()
    V, F, ton = felsen_netz()
    me = S.mesh('Felsen nah', V, F, mats=[fels], smooth=False); S.attrs(me, tone=ton)
    ob = link('Felsen nah', me, coll); ob.visible_camera = False
    V2, F2, ton = platten_netz()
    me = S.mesh('Platten', V2, F2, mats=[fels], smooth=False); S.attrs(me, tone=ton)
    link('Platten', me)
    log('Felsen nah', len(V), 'Ecken,', sum(len(f) - 2 for f in F), 'Dreiecke,', bloecke, 'Blöcke')


def build_undergrowth(seed=9):
    """Unterwuchs in Gruppen (bleibt im Panorama): Farn an Felsen, Stumpf und Waldrand, Gras in Büscheln, Moospolster,
    Pilze; die Mitte der Lichtung bleibt ruhig"""
    rng = np.random.default_rng(seed)
    coll = _vorlagen('Unterwuchsvorlagen', 'u', unterwuchs(), lambda k: unterwuchs_mats())
    pos, var, scl, rot = [], [], [], []
    bp, _, bs, _ = baeume()
    def frei(x, y, h):   # nicht im Wasser, nicht auf dem Pfad, nicht im liegenden Stamm
        g = ground(np.array([x]), np.array([y]))
        return g.ufer[0] > 0.12 and g.pfad[0] < -1.1 and _abstand(np.array([x]), np.array([y]), LIEGT)[0] > 0.95, float(g.z[0])
    def setze(x, y, arten, h, breit=1.0, dreh=None, immer=False):
        ok, z = frei(x, y, h)
        if ok or immer:
            art = int(rng.choice(arten))
            if dreh is None:   # Gras liegt in Strichrichtung (Wind), alles andere beliebig
                dreh = 0.7 + 2.2 * B3(x * 0.07 + 2, y * 0.07) + rng.normal(0, 0.30) if art in GRAS + DUERRGRAS else rng.uniform(0, 2 * np.pi)
            pos.append((x, y, z - 0.04 * h)); var.append(art)
            scl.append((h * breit, h * breit, h)); rot.append((*rng.normal(0, 0.05, 2), dreh) if art != STAMM else (0, 0, dreh))
    # an den Felsen: Farn, Moos und Gras am Fuss
    for gx, gy, teile in GRUPPEN:
        for dx, dy, b, h, _, _ in teile:
            for k in range(int(2 + 1.4 * b)):
                a = rng.uniform(0, 2 * np.pi); d = b * rng.uniform(0.52, 0.85)
                x, y = gx + dx + d * math.cos(a), gy + dy + d * math.sin(a)
                wahl = rng.random()
                setze(x, y, FARN if wahl < 0.3 else MOOS if wahl < 0.6 else GRAS, rng.uniform(0.45, 0.8) if wahl < 0.3 else rng.uniform(0.10, 0.20) if wahl < 0.6 else rng.uniform(0.35, 0.6))
    # Blickpunkt 1: liegender Stamm mit Pilzen
    setze(*LIEGT[0], [STAMM], 0.62, 1.0, math.atan2(LIEGT[1][1] - LIEGT[0][1], LIEGT[1][0] - LIEGT[0][0]), immer=True)
    for t, d in ((0.10, 0.62), (0.18, 0.75), (0.42, 0.66), (0.50, 0.58), (0.74, 0.60)):
        x, y = LIEGT[0] + t * (LIEGT[1] - LIEGT[0])
        setze(x + 0.3 * d, y - d, [PILZ], rng.uniform(0.26, 0.38), immer=True)
    # Blickpunkt 4: Stumpf im Farn
    setze(15.6, -1.6, [STUMPF], 1.05, 1.05, 0.4, immer=True)
    for k in range(15):
        a = k * 2.4; d = rng.uniform(1.2, 2.6)
        setze(15.6 + d * math.cos(a), -1.6 + d * math.sin(a), FARN, rng.uniform(0.5, 0.85))
    for k in range(3):
        setze(14.5 + 0.5 * k, -2.9, [PILZ], 0.28)
    # Ufer: Gras und Moos
    for p in BACH[::3]:
        if math.hypot(*p) < 30:
            for k in range(2):
                q = p + rng.normal(0, 1.0, 2)
                moos = rng.random() < 0.3
                setze(*q, MOOS if moos else GRAS, rng.uniform(0.3, 0.6) * (0.4 if moos else 1))
    for k in range(26):
        a = rng.uniform(0, 2 * np.pi)
        moos = rng.random() < 0.25
        setze(TUEMPEL[0] + 3.7 * math.cos(a), TUEMPEL[1] + 3.0 * math.sin(a), MOOS if moos else GRAS, rng.uniform(0.35, 0.7) * (0.35 if moos else 1))
    # unter den Fichten: Farn und Moos am Rand der Krone
    for p, s in zip(bp, bs):
        r = math.hypot(p[0], p[1])
        if r < 30:
            for k in range(3):
                a = rng.uniform(0, 2 * np.pi); d = 0.25 * s[0] * rng.uniform(0.8, 1.3)
                wahl = rng.random()
                setze(p[0] + d * math.cos(a), p[1] + d * math.sin(a), FARN if wahl < 0.45 else GRAS if wahl < 0.8 else MOOS,
                      rng.uniform(0.45, 0.8) if wahl < 0.45 else rng.uniform(0.25, 0.45) if wahl < 0.8 else rng.uniform(0.10, 0.18))
    # Gras: breite, kurze Striche in Schwaden; die Mitte der Lichtung bleibt ruhig
    Q = _zufall(rng, 5200, 1.5, 24.0)
    dicht = fbm(B3, Q[:, 0] * 0.20 + 7, Q[:, 1] * 0.20, 2) + 0.36 * smoothstep(3.0, 18.0, np.hypot(*Q.T)) - 0.14
    for q, dq, du in zip(Q, dicht, duerr(*Q.T)):
        trocken = du > 0.28 and rng.random() < 0.8
        if rng.random() < 0.02 + 1.6 * max(dq - 0.12, 0) + 0.25 * trocken:
            setze(*q, DUERRGRAS if trocken else GRAS, rng.uniform(0.34, 0.58))
    # am Pfad hängt das Gras über den Rand
    for p, q in zip(PFAD[:-1], PFAD[1:]):
        if math.hypot(*p) < 28:
            quer = np.array([q[1] - p[1], p[0] - q[0]]) / max(math.hypot(*(q - p)), 1e-6)
            for seite in (1, -1):
                if rng.random() < 0.5:
                    x, y = p + quer * seite * rng.uniform(0.62, 0.90)
                    setze(x, y, DUERRGRAS if rng.random() < 0.15 else GRAS, rng.uniform(0.16, 0.28), immer=True)
    # an den Felsplatten: Gras über den Kanten, ein Moospolster
    for x, y, b, _ in PLATTEN:
        for k in range(int(4 * b)):
            a = rng.uniform(0, 2 * np.pi); d = b * rng.uniform(0.50, 0.62)
            setze(x + d * math.cos(a), y + d * math.sin(a), GRAS, rng.uniform(0.18, 0.30), immer=True)
        setze(x + 0.5 * b, y - 0.3 * b, MOOS, 0.11)
    for x, y in ((-6.1, -3.7), (6.9, 2.1), (-6.3, 6.5), (8.8, 14.2), (-7.5, 14.2), (1.3, -15.6), (14.4, 4.2)):
        for k in range(2):
            setze(x + rng.normal(0, 0.5), y + rng.normal(0, 0.5), [BLUMEN], rng.uniform(0.15, 0.20))
    gras = np.isin(var, GRAS + DUERRGRAS + (BLUMEN,))
    pos, var, scl, rot = (np.array(a) for a in (pos, var, scl, rot))
    _verteilen('Unterwuchs', coll, pos[~gras], var[~gras], scl[~gras], rot[~gras])
    ob = _verteilen('Gras', coll, pos[gras], var[gras], scl[gras], rot[gras])
    ob.visible_shadow = False   # gemalte Striche: mit Schatten wirkten die Büschel schwarz
    log('Unterwuchs', int((~gras).sum()), 'Gras', int(gras.sum()))


# ---------------------------------------------------------------- Himmel, Licht, Kameras

def sky_group():
    """Himmelsfarbe (Platzhalter bis Ticket 03): Nachtblau, am Horizont heller, zur Mondseite hin kühl"""
    ng, t, gi, go = S._group('Himmelsfarbe', [('Richtung', 'NodeSocketVector'), ('Gain', 'NodeSocketFloat')], [('Farbe', 'NodeSocketColor')])
    d = t.vmath('NORMALIZE', gi.outputs['Richtung'])
    sep = t.node('ShaderNodeSeparateXYZ'); t.link(d, sep.inputs[0])
    ramp = t.node('ShaderNodeValToRGB')
    cr = ramp.color_ramp; cr.interpolation = 'EASE'
    cr.elements[0].position = 0.0; cr.elements[0].color = (0.011, 0.021, 0.038, 1)
    cr.elements[1].position = 1.0; cr.elements[1].color = (0.0025, 0.0033, 0.0060, 1)
    e = cr.elements.new(0.5); e.color = (0.005, 0.0075, 0.0165, 1)
    t.link(t.math('MAXIMUM', sep.outputs['Z'], 0.0), ramp.inputs['Fac'])
    sh = Vector((MOND.x, MOND.y, 0)).normalized()
    seite = t.math('MULTIPLY', t.maprange(t.vmath('DOT_PRODUCT', d, (sh.x, sh.y, 0)), 0.2, 1.0), t.maprange(sep.outputs['Z'], 0.45, 0.0))
    col = t.mix(seite, ramp.outputs['Color'], (0.018, 0.037, 0.058, 1))
    scl = t.node('ShaderNodeVectorMath'); scl.operation = 'SCALE'
    t.link(col, scl.inputs[0]); t.link(gi.outputs['Gain'], scl.inputs['Scale'])
    t.link(scl.outputs['Vector'], go.inputs['Farbe'])
    return ng


AIR_DIST, AIR_HEIGHT = 420.0, 60.0


def world():
    w = bpy.data.worlds.new('Mondnacht'); sc().world = w; w.use_nodes = True
    sky_group()
    S.WATER, S.AIR_DIST, S.AIR_HEIGHT, S.SKY_GAIN = BODEN, AIR_DIST, AIR_HEIGHT, 1.0
    S.air_group()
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
    ld.angle = math.radians(2.0)   # weicher Schattenrand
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
    build_rocks()
    build_undergrowth()
    lights()
    cameras()
    log('gebaut')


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
    ebene = S.mesh('Grund', [(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [[0, 1, 2, 3]], mats=[mat_ton('Grund', (0, FARBE['gras']), (1, FARBE['gras']))])
    link('Grund', ebene)
    x = -16.0
    for k, (md, h) in enumerate(zip(modelle(), (9.5, 10.5, 7.5, 3.6, 8.0))):
        me = S.mesh('w%02d' % k, md['V'] * np.array([h, h, h]), md['F'], md['M'], mats=baum_mats(k), smooth=False)
        S.attrs(me, tone=md['T'])
        ob = link('w%02d' % k, me); ob.location = (x, 0, 0); ob.rotation_euler = (0, 0, k)
        x += (5.3, 5.0, 3.6, 2.8, 2.8)[k]
    fels = mat_fels()
    V, F, ton = felsen_netz()
    mitte = np.array([GRUPPEN[0][0], GRUPPEN[0][1]])
    teil = [i for i, f in enumerate(F) if np.hypot(*(V[f].mean(0)[:2] - mitte)) < 5.5]
    V = V - np.array([mitte[0] - 5.6, mitte[1] + 1.0, BODEN])
    me = S.mesh('Felsen', V, [F[i] for i in teil], mats=[fels], smooth=False); S.attrs(me, tone=ton)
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
