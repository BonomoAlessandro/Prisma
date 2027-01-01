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
R_NEAR = 43.0         # näher zeichnet das Spiel die Fichten selbst (Parallaxe); weiter kostete quer am Handy über 50 000 Ecken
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
GRUND_NADEL = (0.048, 0.042, 0.070)   # im Inneren der Kronen sonst schwarz
GRUND_MOND = (0.052, 0.034, 0.057)    # Lichtung: Schlagschatten eine Stufe heller als die Schattenseite der Kronen
B1, B2, B3, B4, B5 = (Perlin(s) for s in (701, 709, 719, 727, 733))

# Grundfarben (Szenenwerte), aus der Palette der Art Direction zurückgerechnet
FARBE = {
    'mond': (0.0675, 0.1700, 0.1430), 'wiese': (0.0600, 0.1455, 0.1255), 'rand': (0.0492, 0.1100, 0.0975),
    'wald': (0.026, 0.050, 0.060), 'gras_dunkel': (0.030, 0.062, 0.070),
    'moos': (0.0420, 0.1060, 0.0700), 'moos_dunkel': (0.030, 0.071, 0.057), 'streu': (0.060, 0.057, 0.060),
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


PFAD = _spline([(13, -62), (11, -44), (10.5, -31), (7.6, -22.5), (4.8, -17.0), (0.6, -13.0), (2.9, -9.0), (0.3, -4.6), (-1.2, 0.5), (1.4, 5.2),
                (0.1, 9.6), (3.4, 13.4), (5.9, 17.6), (4.6, 23), (1.5, 31), (5, 42), (4, 62)])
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
    z = z - 0.05 * smoothstep(-0.25, 0.35, g.pfad)
    wasser = WASSER + fern
    bett = wasser + np.clip(g.ufer, -2.0, 0.8) * 0.45
    z = np.where(g.ufer < 0.9, np.minimum(z, bett + 0.55 * smoothstep(0.35, 0.9, g.ufer)), z)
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
# von Hand gesetzt: x, y, Höhe, Modell. Alte Fichte frei in der Lichtung (Blickpunkt 3); gegenüber dem Mond lockere
# Gruppen am Saum: Ihre Kronen rahmen das Bild von oben am unteren Rand, ihre Schatten fallen in den Wald (bis 13 m
# höchstens rund 8 m hoch: Auf der Gegenseite deckt das Brett sie dann zu). Auf der Mondseite nur Jungwuchs
BAEUME = [(0.4, -18.0, 11.0, 0),
          (5.9, -8.9, 7.2, 0), (8.3, -10.6, 5.4, 2), (5.2, -11.4, 2.7, 3),
          (6.3, 9.0, 6.8, 0), (9.2, 6.0, 5.2, 2), (13.6, 8.2, 7.4, 2), (4.1, 10.0, 2.8, 3),
          (9.3, -5.6, 6.2, 2), (10.3, -3.5, 2.8, 3),
          (-12.6, -9.2, 3.0, 3), (-14.0, -7.6, 3.4, 2), (-4.8, -12.8, 2.8, 3), (-13.4, 7.2, 3.0, 3), (-14.7, 8.6, 3.4, 2), (-7.4, 13.2, 2.8, 3)]
# kleine Blickpunkte in den Diagonalen (Bild von oben bei 45°, 225°, 315°): Farninsel mit Blüten, zweiter Stumpf
MOTIVE = [(-13.5, 13.3), (13.4, -13.2), (13.7, 13.2)]   # 19 m: davor verdeckt sie die Ecke des Bretts


def streuung(seed=5):
    """Fichten: Ort, Modell, Höhe, Breite, Drehung; dicht gedrängte Gruppen am Waldrand, dahinter geschlossener Wald"""
    rng = np.random.default_rng(seed)
    X, H, W, V = np.zeros((6000, 2)), [], [], []
    def setze(p, z, h, v, breit=None, eng=0.70):
        h = min(h, float(top_max(math.hypot(*p))) - 0.25 - z)
        if eng and mondseite(*p) < 75:   # Waldmantel: am Saum niedrig, nach aussen höher
            h = min(h, 3.5 + 0.8 * (math.hypot(*p) - float(rand(math.atan2(*p)))))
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
        gut = (g.r > e + luft) & (g.ufer > 1.3) & (_abstand(*Q.T, PFAD) > np.where(g.r < 34, 1.8, 1.2))
        gut &= (B4(Q[:, 0] * 0.07 + 3, Q[:, 1] * 0.07) < 0.34) | (g.r < e + 3)   # Lichtungen im Wald: Lücken mit Boden und Nebel
        gut &= np.hypot(Q[:, 0] - BAEUME[0][0], Q[:, 1] - BAEUME[0][1]) > 8.0   # die alte Fichte steht frei
        for x, y, frei in [(*o, 3.4) for o in MOTIVE] + [(gx, gy, 0.5 * teile[0][2] + 1.9) for gx, gy, teile in GRUPPEN]:
            gut &= np.hypot(Q[:, 0] - x, Q[:, 1] - y) > frei
        if h1 < 5:
            gut &= (g.r < e + 9) | (rng.random(n) < 0.3)
        for p, z in zip(Q[gut], g.z[gut]):
            d = math.hypot(*p)
            v = 1 if d > 18 and h0 > 5 and rng.random() < 0.92 else int(rng.choice(mod))   # dahinter der dunkle Ring, die hellen Modelle am Saum
            if h0 > 5 and rng.random() < 0.025 and d > rand(math.atan2(*p)) + 6 and mondseite(*p) > 85:
                v = 4   # Dürrständer nie am Saum und nie vor dem Mond: Ihr Schatten ist ein Strich
            setze(p, z, rng.uniform(h0, h1), v)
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

def _rohling(seed, platte=False):
    """Ein Felsblock aus dem Würfel geschnitten: 4 bis 5 Seiten mit ungleichen Winkeln um einen gestreckten Grundriss,
    davon zwei als schräge Schultern, eine geneigte Deckfläche, zwei Brüche an ihrer Kante"""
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
    n = int(rng.integers(4, 6))
    a0 = rng.uniform(0, 2 * np.pi)
    lang, quer = 0.66, 0.66 / rng.uniform(1.4, 1.8)
    schulter = rng.permutation(n)[:2]
    for k in range(n):
        a = a0 + (k + rng.uniform(-0.45, 0.45)) * 2 * np.pi / n
        weit = math.hypot(lang * math.cos(a), quer * math.sin(a))   # Stützweite der Ellipse in dieser Richtung
        nz = rng.uniform(0.45, 0.75) if k in schulter and not platte else rng.uniform(0.02, 0.20)
        h = math.sqrt(1 - nz * nz)
        schnitt((h * math.cos(a), h * math.sin(a), nz), weit * h + (0.28 * nz if k in schulter else 0.05 * nz))
    b, w = rng.uniform(0, 2 * np.pi), math.radians(rng.uniform(15, 25) if not platte else rng.uniform(4, 9))
    schnitt((math.sin(w) * math.cos(b), math.sin(w) * math.sin(b), math.cos(w)), 0.52)
    for k in range(2 if not platte else 1):   # Brüche an der Oberkante
        c = b + rng.uniform(1.2, 2.6) * (1, -1)[k]
        nz = rng.uniform(0.70, 0.86); h = math.sqrt(1 - nz * nz)
        schnitt((h * math.cos(c), h * math.sin(c), nz), rng.uniform(0.44, 0.56))
    schnitt((0, 0, -1), 0.40)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(2), verts=bm.verts[:], edges=bm.edges[:])
    V = np.array([v.co[:] for v in bm.verts]); F = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    V[:, 2] -= V[:, 2].min(); V /= V[:, 2].max()
    return V, F


def von_oben(V, F):
    """Anteile der Flächen am Umriss von oben (gross nach klein)"""
    A = []
    for f in F:
        p = V[f]; q = np.roll(p, -1, 0)
        A.append(0.5 * (p[:, 0] * q[:, 1] - q[:, 0] * p[:, 1]).sum())
    A = np.maximum(np.array(A) * (1 if sum(a for a in A if a > 0) > 0 else -1), 0)
    return np.sort(A / A.sum())[::-1]


_BLOCK = {}
def block(nr, platte=False):
    """Felsblock der Form nr, Höhe 1, rund 1,3 × 0,9 breit: wenige grosse ebene Flächen mit harten Kanten. Gewählt für die
    Sicht von oben: drei bis fünf Flächen, keine über 42 % des Umrisses (kein Vieleck mit Deckel)"""
    if (nr, platte) in _BLOCK:
        return _BLOCK[nr, platte]
    for seed in range(1000 * nr + 40, 1000 * nr + 1040):
        V, F = _rohling(seed, platte)
        a = von_oben(V, F)
        hoch = V[V[:, 2] > 0.66]   # wuchtig: oben noch gut halb so lang wie am Fuss, keine Pyramide
        if platte or (a[0] < 0.42 and a[2] > 0.13 and 3 <= (a > 0.07).sum() <= 5 and len(F) <= 10 and np.ptp(hoch, 0)[:2].max() > 0.62 * np.ptp(V, 0)[:2].max()):
            break
    _BLOCK[nr, platte] = V, F
    return V, F


# Felsgruppen: Mitte x, y; je Block dx, dy, Breite, Höhe, Drehung (Grad), Nummer der Form. Gross, mittel, klein,
# ineinandergeschoben, alle auf der „Bühne“ (14 bis 22 m); Blöcke unter 1 m bleiben im Panorama
GRUPPEN = [
    # Blickpunkt 1: daneben der liegende Stamm
    (-4.6, 16.8, [(0, 0, 3.9, 3.1, 20, 0), (2.1, -0.5, 2.5, 1.7, 75, 1), (-1.9, -0.9, 2.2, 1.3, 130, 2), (0.6, -1.9, 1.5, 0.8, 10, 3),
                  (3.4, -1.3, 1.0, 0.55, 50, 4), (-2.9, -2.1, 0.9, 0.45, 90, 5)]),
    # am Tümpel (Blickpunkt 2)
    (-16.2, 4.9, [(0, 0, 2.8, 1.7, 60, 2), (1.5, 0.4, 1.7, 1.0, 0, 4), (-1.2, -0.9, 1.0, 0.5, 20, 5)]),
    (-19.8, -2.6, [(0, 0, 2.3, 1.4, 10, 0), (0.7, 1.2, 1.3, 0.65, 70, 4)]),
    # am Fuss der alten Fichte (Blickpunkt 3)
    (-2.8, -15.6, [(0, 0, 2.7, 1.7, 100, 1), (1.4, 0.5, 1.6, 1.0, 30, 3), (-1.1, 0.9, 0.9, 0.45, 5, 5)]),
    # beim Baumstumpf (Blickpunkt 4) und am Hang
    (18.2, 2.6, [(0, 0, 2.9, 2.0, 15, 3), (-2.2, -1.5, 1.7, 1.05, 60, 0), (0.1, -2.1, 1.0, 0.5, 140, 5)]),
    (19.2, -6.4, [(0, 0, 2.8, 1.9, 80, 1), (-1.9, 1.3, 1.6, 1.0, 20, 2), (-2.4, 0.2, 0.8, 0.4, 60, 4)]),
]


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


# Felsplatten: flache, geborstene Granitflächen im Gras (bleiben im Panorama): x, y, Breite, Drehung
PLATTEN = [(8.1, 15.0, 1.7, 70), (9.0, 16.1, 1.1, 20)]


def felsen_netz(klein=False):
    """Alle Blöcke ab 1 m (klein: die kleineren) als ein Netz mit eigenen Ecken je Fläche (harte Kanten); Attribute: ein Ton
    je Fläche, moos: wie weit eine Ecke im Polster ihres Blocks liegt (über null: Moos). Es wächst von der Seite her, die
    der Mond nicht trifft: eine Grenze je Block statt Flecken, die Lichtseite bleibt Stein. Kleinere Blöcke oft ohne"""
    V, F, ton, moos = [], [], [], []
    schatten = np.arctan2(-MOND[1], -MOND[0])
    for i, (gx, gy, teile) in enumerate(GRUPPEN + hangfelsen()):
        for k, (dx, dy, b, h, w, nr) in enumerate(teile):
            if (h < 1.0) != klein:
                continue
            x, y = gx + dx, gy + dy
            z = float(ground(np.array([x]), np.array([y])).z[0])
            M4 = np.array(Matrix.Translation((x, y, z - 0.10 * h)) @ Matrix.Rotation(math.radians(w), 4, 'Z') @ Matrix.Diagonal((b * 0.85, b * 0.85, h * 1.1, 1)))
            v, f = block(nr)
            v = (np.c_[v, np.ones(len(v))] @ M4.T)[:, :3]
            rng = np.random.default_rng(100 * i + k)
            block_ton = rng.uniform(0.40, 0.60)
            a = schatten + rng.choice((-1, 1)) * rng.uniform(0.5, 1.0)   # etwas seitlich: sonst wäre ein Block vom Schatten her ganz grün
            lage = v @ np.array([math.cos(a), math.sin(a), 0.3])
            lage = (lage - lage.min()) / np.ptp(lage) - (rng.uniform(0.49, 0.62) if k == 0 or rng.random() < 0.4 else 1.3)
            for face in f:
                if np.cross(v[face[1]] - v[face[0]], v[face[2]] - v[face[0]])[2] < 0 and v[face][:, 2].max() < z + 0.1:
                    continue   # Unterseite im Boden
                o = len(V)
                V.extend(v[face]); F.append(list(range(o, o + len(face))))
                ton.extend([np.clip(block_ton + rng.uniform(-0.35, 0.35), 0, 1)] * len(face)); moos.extend(lage[face])
    return np.array(V), F, {'tone': np.array(ton), 'moos': np.array(moos)}


def platten_netz():
    """Felsplatten, flach im Gras, ohne Moos"""
    V, F, ton = [], [], []
    for k, (x, y, b, w) in enumerate(PLATTEN):
        v, f = block(k, platte=True)
        z = float(ground(np.array([x]), np.array([y])).z[0])
        c, s = math.cos(math.radians(w)), math.sin(math.radians(w))
        kipp = np.random.default_rng(k).normal(0, 0.09, 2)   # leicht gekippt: jede Platte fängt das Licht anders
        px, py = (v[:, 0] * c - v[:, 1] * s) * b * 0.8, (v[:, 0] * s + v[:, 1] * c) * b * 0.8
        v = np.c_[px + x, py + y, v[:, 2] * 0.26 + z - 0.10 + px * kipp[0] + py * kipp[1]]
        for face in f:
            o = len(V)
            V.extend(v[face]); F.append(list(range(o, o + len(face))))
            ton.extend([0.25 + 0.15 * (k % 3)] * len(face))
    return np.array(V), F, {'tone': np.array(ton), 'moos': np.full(len(V), -1.0)}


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
          ((0.018, 0.042, 0.050), (0.024, 0.059, 0.062), (0.030, 0.086, 0.083)),
          ((0.023, 0.058, 0.053), (0.038, 0.097, 0.077), (0.059, 0.152, 0.106))]


HOLZTOENE = ((0.2, (0.050, 0.040, 0.045)), (0.6, (0.125, 0.098, 0.095)), (1.0, (0.24, 0.20, 0.165)))
KERNTOENE = ((0.0, (0.034, 0.068, 0.060)), (1.0, (0.034, 0.068, 0.060)))


def holz_mats():
    return mat_ton('Holz', *HOLZTOENE)


def baum_mats(k):
    d, m, h = NADELN[k % 3]
    return [holz_mats() if 'Holz' not in bpy.data.materials else bpy.data.materials['Holz'],
            mat_ton('Nadeln %d' % (k % 3), (0.05, d), (0.50, m), (0.95, h), grund=GRUND_NADEL),
            mat_ton('Kern', *KERNTOENE, grund=GRUND_NADEL)]


def unterwuchs_mats():
    F_ = FARBE
    mats = baum_mats(0)
    return mats + [mat_ton('Kraut', (0.0, (0.032, 0.082, 0.068)), (0.45, (0.037, 0.096, 0.077)), (1.0, (0.043, 0.112, 0.086)), auf=0.8),
                   mat_ton('Duerr', (0.0, (0.114, 0.088, 0.056)), (0.45, (0.141, 0.102, 0.055)), (1.0, (0.169, 0.119, 0.057)), auf=0.8),
                   mat_ton('Moos', (0.0, (0.026, 0.066, 0.052)), (0.5, (0.033, 0.084, 0.058)), (1.0, (0.042, 0.108, 0.068)), auf=0.3),
                   mat_ton('Pilz', (0.0, (0.11, 0.115, 0.105)), (1.0, (0.23, 0.25, 0.225)), auf=0.6), mat_halme()]


def mat_fels():
    """Granit: je Fläche ein Ton; auf den Oberseiten ein Polster Moos je Block (felsen_netz), in Zungen über die Kante; helle
    Kante, wo zwei Flächen aufeinander stossen (Knoten Bevel), dunkle Fuge am Boden, einzelne Flechten"""
    F_ = {k: (*v, 1) for k, v in FARBE.items()}
    m, t, out = _material('Fels')
    geo = t.node('ShaderNodeNewGeometry')
    nrm = t.node('ShaderNodeSeparateXYZ'); t.link(geo.outputs['True Normal'], nrm.inputs[0])
    ton = _attr(t, 'tone')
    def rausch(scale, detail=2.0, versatz=0.0):
        n = t.node('ShaderNodeTexNoise', in_Scale=scale, in_Detail=detail)
        t.link(t.vmath('ADD', geo.outputs['Position'], (versatz, versatz * 0.7, versatz * 0.3)), n.inputs['Vector'])
        return n.outputs['Fac']
    n1, n2 = rausch(1.1, 3.0), rausch(3.2)
    col = t.mix(ton, F_['fels_mittel'], F_['fels'])
    # zwei ruhige Tonlagen je Fläche mit klarer Grenze
    col = t.mix(t.math('MULTIPLY', t.maprange(n1, 0.53, 0.56), 0.35), col, F_['fels_mittel'])
    flechte = t.maprange(t.math('ADD', rausch(1.2, 2.0, 17.0), t.math('MULTIPLY', t.math('SUBTRACT', n2, 0.5), 0.12)), 0.655, 0.675)
    col = t.mix(t.math('MULTIPLY', flechte, 0.8), col, F_['flechte'])
    bev = t.node('ShaderNodeBevel', in_Radius=0.07); bev.samples = 6
    kante = t.maprange(t.vmath('DOT_PRODUCT', bev.outputs[0], geo.outputs['True Normal']), 0.985, 0.90)
    hoch = t.maprange(nrm.outputs['Z'], -0.05, 0.25)
    col = t.mix(t.math('MULTIPLY', t.math('MULTIPLY', kante, hoch), 0.55), col, F_['kante'])
    # Moos: oben (Normale über eine breite Kante gemittelt: Zungen hängen 0,2 bis 0,4 m darüber), der Rand ausgefranst
    weit = t.node('ShaderNodeBevel', in_Radius=0.30); weit.samples = 8
    wz = t.node('ShaderNodeSeparateXYZ'); t.link(weit.outputs[0], wz.inputs[0])
    zack = t.math('MULTIPLY', t.math('SUBTRACT', n2, 0.5), 0.16)
    oben = t.maprange(t.math('ADD', wz.outputs['Z'], zack), 0.60, 0.63)
    dicht = t.math('ADD', t.math('ADD', _attr(t, 'moos'), t.math('MULTIPLY', t.math('SUBTRACT', rausch(0.7, 1.0, 5.0), 0.5), 0.5)), zack)
    polster = t.maprange(dicht, 0.0, 0.02)
    moosfarbe = t.mix(t.maprange(dicht, 0.06, 0.08), F_['moos_dunkel'], F_['moos'])   # am Rand des Polsters dunkler
    col = t.mix(t.math('MULTIPLY', oben, polster), col, moosfarbe)
    # Fuge: dunkel, wo Blöcke sich berühren und am Boden stehen
    ao = t.node('ShaderNodeAmbientOcclusion', in_Distance=0.45); ao.samples = 6
    col = t.mix(t.math('MULTIPLY', t.maprange(ao.outputs['AO'], 0.62, 0.30), 0.75), col, F_['fuge'])
    _schluss(t, out, col)
    return m


def mondschein(t, pos):
    """Grundton des Bodens: Verlauf um den hellsten Punkt, der 2,4 m zur Mondseite versetzt liegt"""
    weg = t.vmath('DISTANCE', t.vmath('MULTIPLY', pos, (1.0, 1.0, 0.0)), (2.4 * math.sin(MOND_AZ), 2.4 * math.cos(MOND_AZ), 0.0))
    ramp = t.node('ShaderNodeValToRGB'); ramp.name = 'Mondschein'
    cr = ramp.color_ramp
    for e, p, c in ((cr.elements[0], 0.02, 'mond'), (cr.elements[1], 0.80, 'wald')):
        e.position, e.color = p, (*FARBE[c], 1)
    for p, c in ((10 / 30, 'wiese'), (17.5 / 30, 'rand')):
        cr.elements.new(p).color = (*FARBE[c], 1)
    t.link(t.math('DIVIDE', weg, 30.0), ramp.inputs['Fac'])
    return ramp.outputs['Color']


def mat_halme():
    """Gras Ton in Ton mit dem Boden darunter: zeigt die Wiese, ohne sie zu beunruhigen (2 bis 3 L)"""
    m, t, out = _material('Halme')
    col = mondschein(t, t.node('ShaderNodeNewGeometry').outputs['Position'])
    _schluss(t, out, t.vmath('MULTIPLY', col, t.mix(_attr(t, 'tone'), (0.47, 0.485, 0.46, 1), (0.60, 0.635, 0.575, 1))), auf=0.8)
    return m


def mat_boden():
    """Boden nach Ringen: in der Lichtung (bis 10 m) ein Grundton mit langsamem Verlauf vom Mondschein in der Mitte zum
    Waldrand, dazu zwei grosse Tonformen; ab 14 m (Attribut stark) Tupfer mit klaren Rändern, Inseln von Moos, Nadelstreu
    unter den Bäumen; ab 22 m dunkel. Pfad, Ufer; in den Senken des Walds ein Schleier Bodennebel, erst ab 32 m hell"""
    F_ = {k: (*v, 1) for k, v in FARBE.items()}
    m, t, out = _material('Boden')
    geo = t.node('ShaderNodeNewGeometry'); pos = geo.outputs['Position']
    def rausch(scale, detail=2.0, rau=0.5, versatz=0.0, ort=pos):
        n = t.node('ShaderNodeTexNoise', in_Scale=scale, in_Detail=detail, in_Roughness=rau)
        t.link(t.vmath('ADD', ort, (versatz, versatz * 0.7, 0.0)), n.inputs['Vector'])
        return n.outputs['Fac']
    def mal(col, maske, faktor):
        return t.vmath('MULTIPLY', col, t.mix(maske, (1, 1, 1, 1), (*((faktor,) * 3 if isinstance(faktor, float) else faktor), 1)))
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
    hell, stark = _attr(t, 'hell'), _attr(t, 'stark')
    col = mondschein(t, pos)
    form = t.math('ADD', _attr(t, 'form'), t.math('MULTIPLY', t.math('SUBTRACT', rausch(0.42, 1.0, 0.4, 7.0), 0.5), 1.3))
    col = mal(col, t.maprange(form, 0.0, 0.06), 0.87)
    # Tonfelder der „Bühne“
    ton = t.math('ADD', rausch(0.13, 1.5, 0.5, 0.0, zelle), t.math('MULTIPLY', zufall, 0.04))
    col = mal(col, t.math('MULTIPLY', t.maprange(ton, 0.475, 0.465), stark), 0.80)
    col = mal(col, t.math('MULTIPLY', t.maprange(ton, 0.600, 0.610), stark), 1.14)
    insel = t.math('ADD', rausch(0.36, 1.5, 0.5, 31.0, zelle), t.math('MULTIPLY', zufall, 0.06))
    col = t.mix(t.math('MULTIPLY', t.math('MULTIPLY', t.maprange(insel, 0.63, 0.64), stark), 0.55), col, F_['moos'])
    # jeder Tupfer eine Spur heller oder dunkler, grosse Tupfer eine Spur grüner oder blauer: gemalt statt glatt
    vg = t.node('ShaderNodeTexVoronoi', in_Scale=0.55); t.link(flach, vg.inputs['Vector'])
    gs = t.node('ShaderNodeSeparateXYZ'); t.link(vg.outputs['Color'], gs.inputs[0])
    col = t.vmath('MULTIPLY', col, t.mix(stark, t.mix(vs.outputs['Y'], (0.985, 0.985, 0.985, 1), (1.015, 1.015, 1.015, 1)), t.mix(vs.outputs['Y'], (0.95, 0.95, 0.95, 1), (1.05, 1.05, 1.05, 1))))
    col = mal(col, t.math('MULTIPLY', t.maprange(gs.outputs['X'], 0.45, 0.55), stark), (0.99, 0.95, 1.08))
    col = t.mix(feld(t.math('ADD', _attr(t, 'streu'), t.math('MULTIPLY', zufall, 0.18)), 0.5, 0.25, 0.04), col,
                t.mix(t.math('MULTIPLY', t.maprange(insel, 0.46, 0.44), _attr(t, 'dunkel')), F_['streu'], F_['gras_dunkel']))
    # Pfad: festgetretene Erde, der Rand unterschiedlich weit überwachsen
    pfad = t.math('ADD', _attr(t, 'pfad'), t.math('MULTIPLY', t.math('SUBTRACT', rausch(0.9, 2.0, 0.5, 13.0), 0.5), 1.6))
    col = t.mix(feld(pfad, 0.02, 1.0, 0.10), col, t.mix(t.maprange(hell, 0.02, 0.45), (0.088, 0.104, 0.090, 1), F_['pfad']))   # im Wald kühler: Warmes wird im Schatten weinrot
    col = t.mix(t.math('MULTIPLY', feld(t.math('ADD', pfad, t.math('MULTIPLY', zufall, 0.8)), 0.55, 1.0, 0.08), t.math('MULTIPLY', t.maprange(hell, 0.1, 0.5), 0.5)), col, (0.205, 0.172, 0.100, 1))
    u = t.math('MULTIPLY', _attr(t, 'ufer'), -1.0)
    col = t.mix(feld(u, -0.45, 0.5, 0.03), col, F_['moos'])
    col = t.mix(feld(u, -0.10, 0.15, 0.03), col, F_['erde'])
    grund = t.vmath('MULTIPLY', mal(col, _attr(t, 'dunkel'), 0.85), t.mix(hell, (*[c * 1.7 for c in GRUND], 1), (*GRUND_MOND, 1)))
    col = mal(col, _attr(t, 'dunkel'), 0.55)
    # Bodennebel: weicher Schleier in den Senken zwischen den Bäumen
    nebel = t.math('MULTIPLY', t.maprange(rausch(0.085, 2.0, 0.5, 51.0), 0.44, 0.66), _attr(t, 'nebel'))
    bsdf = t.node('ShaderNodeBsdfPrincipled', in_Roughness=0.9); bsdf.inputs['Specular IOR Level'].default_value = 0.1
    t.link(col, bsdf.inputs['Base Color'])
    t.link(grund, bsdf.inputs['Emission Color']); bsdf.inputs['Emission Strength'].default_value = 1.0
    em = t.node('ShaderNodeEmission', in_Strength=1.0)
    t.link(t.mix(_attr(t, 'fern'), (0.0095, 0.0164, 0.0297, 1), (0.0221, 0.0375, 0.0705, 1)), em.inputs['Color'])
    mx = t.node('ShaderNodeMixShader')
    t.link(t.math('MULTIPLY', nebel, 0.55), mx.inputs[0]); t.link(bsdf.outputs[0], mx.inputs[1]); t.link(em.outputs[0], mx.inputs[2])
    t.link(S.air(t, mx.outputs[0]), out.inputs['Surface'])
    return m


# Glanz des Monds im Tümpel: kurze Sicheln entlang dem Ufer: Winkel um die Mitte (Grad), Anteil der Halbachsen, halbe Länge (m)
SICHELN = [(200, 0.66, 0.38), (262, 0.60, 0.24), (118, 0.55, 0.30)]


def mat_wasser():
    """Tümpel und Bach, gemalt: dunkles Blau, am Ufer heller, mit wenigen Sicheln Mondglanz"""
    m, t, out = _material('Wasser')
    geo = t.node('ShaderNodeNewGeometry'); pos = geo.outputs['Position']
    u = _attr(t, 'ufer')
    n = t.node('ShaderNodeTexNoise', in_Scale=1.0, in_Detail=2.0)
    t.link(t.vmath('MULTIPLY', pos, (2.6, 0.75, 1.0)), n.inputs['Vector'])
    tief, flach, glanz = (0.0060, 0.0125, 0.0240), (0.0100, 0.0215, 0.0340), (0.027, 0.056, 0.060)
    col = t.mix(t.maprange(t.math('ADD', u, t.math('MULTIPLY', n.outputs['Fac'], 0.5)), -0.42, -0.30), (*tief, 1), (*flach, 1))
    grund = t.vmath('MULTIPLY', pos, (1.0, 1.0, 0.0))
    cx, cy, a, b, w = TUEMPEL
    for g, f, halb in SICHELN:
        q, w_ = math.radians(g), math.radians(w)
        ort = lambda f: (cx + f * (a * math.cos(q) * math.cos(w_) - b * math.sin(q) * math.sin(w_)), cy + f * (a * math.cos(q) * math.sin(w_) + b * math.sin(q) * math.cos(w_)), 0.0)
        p, c = ort(f), ort(f - 1.3 / math.hypot(a * math.cos(q), b * math.sin(q)))   # Punkt der Sichel, Mitte ihres Bogens
        radius = math.dist(p, c)
        quer = t.math('ABSOLUTE', t.math('SUBTRACT', t.vmath('DISTANCE', grund, c), radius))
        schmal = t.math('SUBTRACT', 1.0, t.math('POWER', t.math('DIVIDE', t.vmath('DISTANCE', grund, p), halb), 2.0))
        col = t.mix(t.maprange(t.math('SUBTRACT', t.math('MULTIPLY', schmal, 0.075), quer), 0.0, 0.02), col, (*glanz, 1))
    col = t.vmath('MULTIPLY', col, t.mix(_attr(t, 'dunkel'), (1, 1, 1, 1), (0.45, 0.45, 0.48, 1)))   # im Kopfring dunkel wie der Boden
    em = t.node('ShaderNodeEmission', in_Strength=1.0); t.link(col, em.inputs['Color'])
    gl = t.node('ShaderNodeBsdfDiffuse'); t.link(t.vmath('MULTIPLY', col, (1.5, 1.5, 1.5)), gl.inputs['Color'])
    ad = t.node('ShaderNodeAddShader'); t.link(em.outputs[0], ad.inputs[0]); t.link(gl.outputs[0], ad.inputs[1])
    t.link(S.air(t, ad.outputs[0]), out.inputs['Surface'])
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
        R = BAUM_KRONE[v] * s[0] * 1.08
        nah = np.flatnonzero((np.abs(X - p[0]) < 2 * R) & (np.abs(Y - p[1]) < 2 * R))
        streu[nah] = np.maximum(streu[nah], 1 - 0.5 * np.hypot(X[nah] - p[0], Y[nah] - p[1]) / R)
    e = rand(np.arctan2(X, Y))
    streu = np.maximum(streu, 0.62 * smoothstep(2.0, 7.0, g.r - e))
    form = np.full(len(X), -1.0)
    for x, y, a, b, w in TONFORMEN:
        c, s = math.cos(math.radians(w)), math.sin(math.radians(w))
        form = np.maximum(form, 1 - np.hypot(((X - x) * c + (Y - y) * s) / a, (-(X - x) * s + (Y - y) * c) / b))
    me = make_mesh('Gelaende', np.stack([X, Y, g.z], -1), F)
    S.attrs(me, pfad=g.pfad, ufer=g.ufer, streu=streu, hell=1 - smoothstep(13.0, 20.0, g.r), stark=smoothstep(10.0, 14.0, g.r),
            form=form, dunkel=smoothstep(18.5, 23.5, g.r), fern=smoothstep(30.0, 36.0, g.r),
            nebel=smoothstep(-1.0, 4.0, g.r - e) * (1 - 0.6 * g.hang))
    me.materials.append(mat_boden())
    link('Boden', me)
    # Wasser: nur die Flächen an Bach und Tümpel
    X, Y, F = S.ring_mesh('Wasser', 512, 3.0, 62.0)
    g = ground(X, Y)
    F = F[(g.ufer[F] < 0.5).any(1)]
    nutz, neu = np.unique(F, return_inverse=True)
    me = make_mesh('Wasser', np.stack([X, Y, g.wasser], -1)[nutz], neu.reshape(F.shape))
    S.attrs(me, ufer=g.ufer[nutz], dunkel=smoothstep(18.5, 23.5, g.r[nutz]))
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


LIEGT = np.array([(-1.5, 15.5), (3.6, 17.2)])   # liegender Stamm von, bis (Blickpunkt 1)


def unterwuchs():
    """Vorlagen u00 …: 3 Farne, 3 Grasbüschel (das letzte dürr), 2 Moospolster, Pilze, Stumpf, liegender Stamm, Blumen,
    2 Büschel Ton in Ton mit dem Boden"""
    B_ = P.Builder
    return [M.farn(B_, 3), M.farn(B_, 5), M.farn(B_, 7), M.grasbueschel(B_, 3), M.grasbueschel(B_, 5), M.grasbueschel(B_, 9, M.DUERR, (6, 9), 0.13),
            M.moospolster(B_, 3), M.moospolster(B_, 5), M.pilze(B_, 3), M.stumpf(B_, 3), M.liegestamm(B_, 5), M.blumen(B_, 3),
            M.grasbueschel(B_, 13, M.HALME, (4, 7), 0.17), M.grasbueschel(B_, 17, M.HALME, (4, 7), 0.17)]
FARN, GRAS, DUERRGRAS, MOOS, PILZ, STUMPF, STAMM, BLUMEN, HALME = (0, 1, 2), (3, 4), (5,), (6, 7), 8, 9, 10, 11, (12, 13)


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
    bloecke = sum(t[3] >= 1.0 for g in GRUPPEN + hangfelsen() for t in g[2])
    fels = mat_fels()
    V, F, ton = felsen_netz()
    me = S.mesh('Felsen nah', V, F, mats=[fels], smooth=False); S.attrs(me, **ton)
    ob = link('Felsen nah', me, coll); ob.visible_camera = False
    for name, (V2, F2, ton) in (('Felsen klein', felsen_netz(True)), ('Platten', platten_netz())):   # bleiben im Panorama
        me = S.mesh(name, V2, F2, mats=[fels], smooth=False); S.attrs(me, **ton)
        link(name, me)
    log('Felsen nah', len(V), 'Ecken,', sum(len(f) - 2 for f in F), 'Dreiecke,', bloecke, 'Blöcke')


def build_undergrowth(seed=9):
    """Unterwuchs in Gruppen (bleibt im Panorama): Farn an Felsen, Stümpfen und Waldrand, Gras in Büscheln, die je Gruppe
    in eine Richtung liegen, dazwischen frei; Moospolster, Pilze, Blüten. In der Lichtung (bis 10 m) nur drei kleine
    Gruppen am Rand und eine dürre Schwade am Pfad"""
    rng = np.random.default_rng(seed)
    coll = _vorlagen('Unterwuchsvorlagen', 'u', unterwuchs(), lambda k: unterwuchs_mats())
    pos, var, scl, rot = [], [], [], []
    bp, _, bs, _ = baeume()
    def frei(x, y):   # nicht im Wasser, nicht auf dem Pfad, nicht im liegenden Stamm
        g = ground(np.array([x]), np.array([y]))
        return g.ufer[0] > 0.12 and g.pfad[0] < -0.9 and _abstand(np.array([x]), np.array([y]), LIEGT)[0] > 0.95, float(g.z[0])
    def setze(x, y, arten, h, breit=1.0, dreh=None, immer=False):
        ok, z = frei(x, y)
        if (ok or immer) and (immer or math.hypot(x, y) > 12.0 or arten in (GRAS, DUERRGRAS, HALME)):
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
    # an den Felsen: drei bis vier Farne auf einer Seite, Moos und Gras am Fuss
    for gx, gy, teile in GRUPPEN:
        b = teile[0][2]; a = rng.uniform(0, 2 * np.pi)
        farne(gx + 0.75 * b * math.cos(a), gy + 0.75 * b * math.sin(a), int(rng.integers(3, 5)))
        for k in range(3):
            c = a + 1.6 + 1.5 * k
            x, y = gx + 0.72 * b * math.cos(c), gy + 0.72 * b * math.sin(c)
            if k == 1:
                setze(x, y, MOOS, rng.uniform(0.12, 0.18))
            else:
                schwade(x, y, 4, lang=0.6, quer=0.4, eng=0.4)
    # Blickpunkt 1: liegender Stamm mit Pilzen
    setze(*LIEGT[0], [STAMM], 0.62, 1.0, math.atan2(LIEGT[1][1] - LIEGT[0][1], LIEGT[1][0] - LIEGT[0][0]), immer=True)
    for t, d in ((0.10, 0.62), (0.18, 0.75), (0.42, 0.66), (0.50, 0.58), (0.74, 0.60)):
        x, y = LIEGT[0] + t * (LIEGT[1] - LIEGT[0])
        setze(x + 0.3 * d, y - d, [PILZ], rng.uniform(0.26, 0.38), immer=True)
    # Blickpunkt 4: Stumpf im Farn
    setze(15.6, -1.6, [STUMPF], 1.05, 1.05, 0.4, immer=True)
    farne(16.6, -2.4, 4, 0.5, 1.0)
    setze(14.7, -2.9, [PILZ], 0.28); setze(15.3, -3.1, [PILZ], 0.24)
    # Diagonalen: Farninsel mit Blüten, zweiter Stumpf mit Pilzen, Farninsel
    (ax, ay), (bx, by), (cx, cy) = MOTIVE
    for x, y in ((ax, ay), (cx, cy)):
        farne(x, y, 5, 0.3, 1.2, (0.65, 0.95))
        for k in range(4):
            a = k * 1.7 + x
            setze(x + 1.9 * math.cos(a), y + 1.9 * math.sin(a), [BLUMEN], rng.uniform(0.17, 0.22))
        setze(x - 1.3, y + 1.0, MOOS, 0.2)
    setze(bx, by, [STUMPF], 0.95, 1.2, 2.0, immer=True)
    farne(bx + 1.2, by - 0.6, 3)
    setze(bx - 1.0, by + 0.5, [PILZ], 0.3); setze(bx - 0.5, by + 1.2, [PILZ], 0.24); setze(bx - 1.5, by - 1.0, [BLUMEN], 0.18)
    # Ufer: kurze Schwaden und Moos
    for p in BACH[::9]:
        if 9 < math.hypot(*p) < 30:
            q = p + rng.normal(0, 1, 2) * 0.3 + np.array([1.1, 0.5]) * rng.choice([-1, 1])
            schwade(*q, 4, lang=0.9, quer=0.3) if rng.random() < 0.6 else setze(*q, MOOS, rng.uniform(0.12, 0.2))
    for k in range(7):
        a = k * 2 * np.pi / 7 + rng.normal(0, 0.2)
        x, y = TUEMPEL[0] + 3.9 * math.cos(a), TUEMPEL[1] + 3.2 * math.sin(a)
        setze(x, y, MOOS, rng.uniform(0.14, 0.2)) if k % 3 == 0 else schwade(x, y, 5, lang=0.7, quer=0.35)
    # Waldrand: unter jeder vierten Fichte Farn, sonst Moos
    for k, (p, s) in enumerate(zip(bp, bs)):
        r = math.hypot(p[0], p[1])
        if 12 < r < 30 and k >= len(BAEUME):
            a = rng.uniform(0, 2 * np.pi); d = 0.27 * s[0]
            x, y = p[0] + d * math.cos(a), p[1] + d * math.sin(a)
            if k % 4 == 0:
                farne(x, y, 3, 0.3, 0.8, (0.45, 0.7))
            elif k % 4 == 2:
                setze(x, y, MOOS, rng.uniform(0.10, 0.18))
    # Gras auf der „Bühne“: Gruppen mit mindestens 4 m freiem Boden dazwischen
    mitten = [np.array(q) for q in ((5.9, 15.9), (-2.4, -8.6), (15.0, 1.0))]
    for q in _zufall(rng, 3000, 10.6, 24.0):
        if all(math.dist(q, m) > 5.6 for m in mitten) and (np.hypot(bp[:, 0] - q[0], bp[:, 1] - q[1]) > 0.27 * bs[:, 0] + 0.6).all() and math.hypot(*q) < rand(math.atan2(*q)) + 3:
            mitten.append(q)
            schwade(*q, int(rng.integers(5, 10)))
    # dürre Schwaden: am Pfad, bei Blickpunkt 1 und 4
    schwade(3.9, -7.2, 22, DUERRGRAS, 1.15, 0.40, 1.35, 0.30, (0.28, 0.40))
    schwade(1.2, 13.6, 18, DUERRGRAS, 1.0, 0.36, 0.45, 0.30, (0.28, 0.40))
    schwade(13.6, 0.9, 18, DUERRGRAS, 1.0, 0.36, 1.9, 0.30, (0.28, 0.40))
    # am Rand der Lichtung drei kleine Gruppen
    for x, y in ((0.9, -8.6), (2.5, 6.9), (-8.6, 3.2)):
        schwade(x, y, 4, lang=0.7, quer=0.35)
    for x, y, b, _ in PLATTEN:
        schwade(x + 0.6 * b, y - 0.3 * b, 4, lang=0.5, quer=0.3, eng=0.35)
    # Wiese: Büschel Ton in Ton, in Schwaden, dazwischen glatte Flächen
    Q = _zufall(rng, 2600, 1.0, 17.0)
    for q, dq in zip(Q, fbm(B3, Q[:, 0] * 0.16 + 7, Q[:, 1] * 0.16, 2)):
        if rng.random() < 3.0 * (dq - 0.02):
            setze(*q, HALME, rng.uniform(0.26, 0.42), dreh=0.7 + 2.2 * B3(q[0] * 0.07 + 2, q[1] * 0.07) + rng.normal(0, 0.2))
    gras = np.isin(var, GRAS + DUERRGRAS + HALME + (BLUMEN,))
    pos, var, scl, rot = (np.array(a) for a in (pos, var, scl, rot))
    _verteilen('Unterwuchs', coll, pos[~gras], var[~gras], scl[~gras], rot[~gras])
    ob = _verteilen('Gras', coll, pos[gras], var[gras], scl[gras], rot[gras])
    ob.visible_shadow = False   # gemalte Striche: mit Schatten wirkten die Büschel schwarz
    log('Unterwuchs', int((~gras).sum()), 'Gras', int(gras.sum()), 'davon bis 10 m', int((np.hypot(*pos[gras][:, :2].T) < 10).sum()))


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


# ---------------------------------------------------------------- Export fürs Spiel

FELS_TEX = 1024   # Seitenlänge, in der das Licht der Felsen gebacken wird; das Spiel bekommt die halbe
RICHTUNGEN = 96   # so viele Richtungen sucht eine Astfläche den Himmel durch die eigene Krone ab
SONNE_RUNDUM = 16
KONTRAST = 1.7    # Mond durch die eigene Krone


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
        nrm = np.cross(P[1] - P[0], P[2] - P[0]); nrm = nrm / (np.linalg.norm(nrm) + 1e-12)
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
        p = S.pack_model(game, col, np.array(S._fan(F), np.int64).ravel())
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


def felsen_uv(ob):
    """UV-Karte fürs Backen: je Fläche eine Insel; Blöcke am Hang (nur flach und fern zu sehen) halb so gross"""
    with S.only(ob):
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.quads_convert_to_tris()
        bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.0, area_weight=0.0, scale_to_bounds=False)
        bm = bmesh.from_edit_mesh(ob.data)
        uv = bm.loops.layers.uv.active
        for f in bm.faces:
            if math.hypot(*f.calc_center_median()[:2]) > 30:
                for l in f.loops:
                    l[uv].uv = l[uv].uv * 0.5
        bmesh.update_edit_mesh(ob.data)
        bpy.ops.uv.select_all(action='SELECT')
        bpy.ops.uv.pack_islands(rotate=True, margin=0.006)
        bpy.ops.object.mode_set(mode='OBJECT')


def felsen_backen(spp=192):
    """Licht der nahen Felsen backen wie am Vulkan (bake_rim_rocks): Farbe, Mond mit Schatten, Füllung; entrauscht"""
    import importlib
    os.environ['WALD_STIL'] = 'forest'
    import wald_export, anime
    wx, anime = importlib.reload(wald_export), importlib.reload(anime)
    ob = bpy.data.objects['Felsen nah']
    felsen_uv(ob)
    bilder = {k: bpy.data.images.new('Felsen ' + k, FELS_TEX, FELS_TEX, float_buffer=True) for k in ('licht', 'farbe', 'normale')}
    mat = ob.data.materials[0]
    node = mat.node_tree.nodes.new('ShaderNodeTexImage'); mat.node_tree.nodes.active = node
    bk = sc().render.bake
    wx.setup_cycles()
    for attr, v in (('target', 'IMAGE_TEXTURES'), ('margin', 4), ('view_from', 'ACTIVE_CAMERA'), ('use_pass_direct', True), ('use_pass_indirect', True),
                    ('use_pass_color', True), ('normal_space', 'OBJECT')):
        wx.setv(bk, attr, v)
    try:
        for k, art, n in (('licht', 'COMBINED', spp), ('farbe', 'DIFFUSE', 24), ('normale', 'NORMAL', 4)):
            node.image = bilder[k]
            sc().cycles.samples = n
            if art == 'DIFFUSE':
                bk.use_pass_direct = bk.use_pass_indirect = False
            with S.only(ob):
                bpy.ops.object.bake(type=art)
    finally:
        wx.restore()
        mat.node_tree.nodes.remove(node)
    px = {k: np.array(im.pixels[:], np.float64).reshape(FELS_TEX, FELS_TEX, 4)[::-1, :, :3] for k, im in bilder.items()}
    for im in bilder.values():
        bpy.data.images.remove(im)
    log('Felsen gebacken')
    return anime.denoise(px['licht'], px['farbe'], px['normale'] * 2 - 1)


def felsmodell(sky, lin):
    """Nahe Felsen fürs Spiel (bakedMesh): Netz und gebackenes Licht, gemalt mit feinen Strichen, halb so gross wie gebacken
    (rocks.jpg, für jedes Gerät: Mit 1024² käme der Grafikspeicher des Desktops über den heutigen)"""
    import anime
    from wald_io import save_image
    bild = anime.paint_texture(lin, 2)
    n = FELS_TEX // 2
    save_image(bild.reshape(n, 2, n, 2, 3).mean((1, 3)), os.path.join(sky, 'rocks.jpg'), 'JPEG', 88)
    me = bpy.data.objects['Felsen nah'].data
    me.calc_loop_triangles()
    loops = np.empty(len(me.loop_triangles) * 3, np.int64); me.loop_triangles.foreach_get('loops', loops)
    vi = np.empty(len(me.loops), np.int64); me.loops.foreach_get('vertex_index', vi)
    uv = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', uv)
    co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    quv = np.clip(np.round(uv.reshape(-1, 2) * 65535), 0, 65535).astype(np.int64)
    _, erste, inv = np.unique((vi * 65536 + quv[:, 0]) * 65536 + quv[:, 1], return_index=True, return_inverse=True)
    pos = co[vi[erste]]
    return {**S.rock_arrays(np.c_[pos[:, 0], pos[:, 2], -pos[:, 1]], quv[erste], inv[loops], np.ones(len(erste))), 'texture': 'file:rocks.jpg'}


def export(stil='forest', felsen=True):
    """sky/forest/ebenen.json für pack.mjs: Fichten (paintedInstances, flora) und Felsen (bakedMesh, rocks).
    felsen=False: nur die Fichten neu"""
    import json
    sky = os.path.join(ROOT, 'sky', stil)
    os.makedirs(sky, exist_ok=True)
    pfad = os.path.join(sky, 'ebenen.json')
    if felsen:
        data = {'rocks': felsmodell(sky, felsen_backen())}
    else:
        with open(pfad, encoding='utf-8') as fh:
            data = json.load(fh)
    data['flora'] = {'models': spielmodelle(), 'instances': nahe_fichten(), 'light': waldlicht()}
    with open(pfad, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, separators=(',', ':'))
    return {'felsen_ecken': data['rocks']['n'], 'fichten': len(data['flora']['instances']), 'bytes': os.path.getsize(pfad)}


def export_fichten(stil='forest'):
    """Nur die Fichten in ebenen.json neu (Licht, Farben, Standorte), ohne die Felsen neu zu backen"""
    return export(stil, False)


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
    fels = mat_fels()
    V, F, ton = felsen_netz()
    mitte = np.array([GRUPPEN[0][0], GRUPPEN[0][1]])
    teil = [i for i, f in enumerate(F) if np.hypot(*(V[f].mean(0)[:2] - mitte)) < 5.5]
    V = V - np.array([mitte[0] - 5.6, mitte[1] + 1.0, BODEN])
    me = S.mesh('Felsen', V, [F[i] for i in teil], mats=[fels], smooth=False); S.attrs(me, **ton)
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
