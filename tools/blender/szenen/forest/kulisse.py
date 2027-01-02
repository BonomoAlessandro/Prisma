# Was nah am Brett steht und scharf sein muss (Felsen, Stümpfe, liegender Stamm, Farne, Gras, Pilze, Blüten): ein
# einziges Netz, das das Spiel selbst zeichnet (paintedInstances, ein Modell mit einer Instanz). Das Panorama trägt dort
# nur grosse, weiche Formen und die Schatten.
# Gemalt statt beleuchtet: Jede Fläche bekommt ihren Ton aus wenigen Palettenfarben, gewählt nach ihrer Lage zum Mond und
# danach, ob sie im Schatten steht (Strahlen gegen Blöcke und Kronen). So bleiben die Felsen ebene Flächen in drei Tönen
# wie die Fichten, ohne Textur. Die Farben sind Szenenwerte (so sieht sie die Kamera, vor Belichtung und Malstil).
import bmesh, math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

FELS = {'kante': (0.0349, 0.0548, 0.0696),         # L 64
        'hell': (0.0272, 0.0429, 0.0565),          # 57: dem Mond zugewandt
        'licht': (0.0230, 0.0360, 0.0484),         # 52
        'mittehell': (0.0177, 0.0273, 0.0414),     # 45
        'mitte': (0.0140, 0.0214, 0.0340),         # 38: streifendes Licht
        'schattenhell': (0.0099, 0.0144, 0.0276),  # 30
        'schatten': (0.0075, 0.0101, 0.0189),      # 24
        'fuge': (0.0036, 0.0044, 0.0079)}          # 12
STUFEN = list(FELS)
KIESEL = np.array([1.12, 1.06, 0.80])   # Steine am Pfad weniger blau
MOOS = {'hell': (0.0139, 0.0373, 0.0319), 'licht': (0.0107, 0.0275, 0.0247), 'schattenhell': (0.0080, 0.0171, 0.0205),
        'schatten': (0.0061, 0.0127, 0.0158)}      # L 50, 42, 32, 26


def _schnitt(bm, nrm, off):
    nrm = Vector(nrm).normalized()
    res = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=nrm * off, plane_no=nrm, clear_outer=True)
    edges = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    if edges:
        bmesh.ops.holes_fill(bm, edges=edges, sides=0)


def _rohling(seed):
    """Ein Felsblock aus dem Würfel geschnitten: fünf bis sechs ungleiche Seiten um einen gestreckten Grundriss, zwei davon
    schräge Schultern, eine geneigte Deckfläche, dazu abgeschlagene Ecken"""
    rng = np.random.default_rng(seed)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=4.0)
    n = int(rng.integers(5, 7))
    a0 = rng.uniform(0, 2 * np.pi)
    lang, quer = 0.66, 0.66 / rng.uniform(1.25, 1.6)
    schulter = rng.permutation(n)[:2]
    for k in range(n):
        a = a0 + (k + rng.uniform(-0.38, 0.38)) * 2 * np.pi / n
        weit = math.hypot(lang * math.cos(a), quer * math.sin(a))   # Stützweite der Ellipse in dieser Richtung
        nz = rng.uniform(0.45, 0.70) if k in schulter else rng.uniform(0.04, 0.26)
        h = math.sqrt(1 - nz * nz)
        _schnitt(bm, (h * math.cos(a), h * math.sin(a), nz), weit * h + (0.30 * nz if k in schulter else 0.05 * nz))
    b, w = rng.uniform(0, 2 * np.pi), math.radians(rng.uniform(9, 19))
    _schnitt(bm, (math.sin(w) * math.cos(b), math.sin(w) * math.sin(b), math.cos(w)), 0.50)
    def ecke(a, nz, tief):
        h = math.sqrt(1 - nz * nz)
        d = np.array([h * math.cos(a), h * math.sin(a), nz])
        _schnitt(bm, d, max(np.array(v.co[:]) @ d for v in bm.verts) - tief)
    for k in range(3):   # Abschläge an der Oberkante
        ecke(b + 2.1 * k + rng.uniform(0.3, 1.6), rng.uniform(0.55, 0.82), rng.uniform(0.07, 0.15))
    for k in range(2):   # Ecken im Grundriss
        ecke(rng.uniform(0, 2 * np.pi), rng.uniform(0.10, 0.35), rng.uniform(0.05, 0.11))
    _schnitt(bm, (0, 0, -1), 0.40)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(4), verts=bm.verts[:], edges=bm.edges[:])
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
def block(nr):
    """Felsblock der Form nr, Höhe 1, rund 1,3 × 0,9 breit. Gewählt für die Sicht von oben: fünf bis neun Flächen, keine
    über 40 % des Umrisses (kein Vieleck mit Deckel)"""
    if nr not in _BLOCK:
        for seed in range(1000 * nr + 40, 1000 * nr + 2040):
            V, F = _rohling(seed)
            a = von_oben(V, F)
            hoch = V[V[:, 2] > 0.66]   # wuchtig: oben noch gut halb so lang wie am Fuss, keine Pyramide
            if a[0] < 0.40 and a[2] > 0.10 and 5 <= (a > 0.04).sum() <= 9 and len(hoch) and np.ptp(hoch, 0)[:2].max() > 0.58 * np.ptp(V, 0)[:2].max():
                break
        _BLOCK[nr] = V, F
    return _BLOCK[nr]


def kiesel(seed):
    """Kleiner Stein: fünf geneigte Seiten und eine schräge Deckfläche (Höhe 1, rund 1,2 breit)"""
    rng = np.random.default_rng(seed)
    a = (np.arange(5) + rng.uniform(-0.3, 0.3, 5)) * 2 * np.pi / 5
    unten = np.c_[0.66 * np.cos(a), 0.50 * np.sin(a), np.zeros(5)]
    oben = np.c_[unten[:, :2] * rng.uniform(0.55, 0.85, (5, 1)) + rng.normal(0, 0.06, 2), np.zeros(5)]
    oben[:, 2] = 0.85 + oben[:, :2] @ rng.uniform(-0.45, 0.45, 2)
    return np.r_[unten, oben], [[k, (k + 1) % 5, 5 + (k + 1) % 5, 5 + k] for k in range(5)] + [[5, 6, 7, 8, 9]]


def _fasen(V, F, breit, mond):
    """Kantenlicht als schmale Fläche: höchstens ein Drittel der Kanten, die man von oben sieht, und nur die zum Mond.
    Rückgabe Flächen [(Ecken, ist Fase)]"""
    bm = bmesh.new()
    vs = [bm.verts.new(v) for v in V]
    for f in F:
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    unten, hoch = V[:, 2].min(), np.ptp(V[:, 2])
    def sichtbar(e):
        if len(e.link_faces) != 2 or min(f.normal.z for f in e.link_faces) < -0.1:
            return False
        return e.calc_face_angle(0) > math.radians(22) and sum(v.co.z for v in e.verts) / 2 > unten + 0.25 * hoch
    def zum_mond(e):
        n = sum((f.normal for f in e.link_faces), Vector((0, 0, 0))).normalized()
        return n.dot(Vector(mond))
    kanten = [e for e in bm.edges if sichtbar(e)]
    licht = sorted((e for e in kanten if zum_mond(e) > 0.62), key=lambda e: -zum_mond(e) * e.calc_length())[:max(len(kanten) // 3, 1)]
    res = bmesh.ops.bevel(bm, geom=licht, offset=breit, segments=1, profile=0.5, affect='EDGES', clamp_overlap=True)
    fasen = set(res['faces'])
    out = [(np.array([v.co[:] for v in f.verts]), f in fasen) for f in bm.faces if f.normal.z > -0.5 and f.calc_area() > 1e-4]
    bm.free()
    return out


def _normal(P):
    n = sum((np.cross(P[i] - P[0], P[i + 1] - P[0]) for i in range(1, len(P) - 1)), np.zeros(3))
    return n / (np.linalg.norm(n) + 1e-12)


def _flaeche2(P):
    q = np.roll(P, -1, 0)
    return (P[:, 0] * q[:, 1] - q[:, 0] * P[:, 1]).sum()


def _klammer(P, K):
    """Vieleck P (eben, im Grundriss) auf das konvexe Vieleck K beschneiden (beide gegen den Uhrzeigersinn)"""
    for i in range(len(K)):
        a, b = K[i], K[(i + 1) % len(K)]
        e = b - a
        innen = lambda p: e[0] * (p[1] - a[1]) - e[1] * (p[0] - a[0])
        out = []
        for j in range(len(P)):
            p, q = P[j], P[(j + 1) % len(P)]
            dp, dq = innen(p), innen(q)
            if dp >= 0:
                out.append(p)
            if (dp >= 0) != (dq >= 0):
                out.append(p + (q - p) * dp / (dp - dq))
        P = out
        if len(P) < 3:
            return []
    return P


class Kulisse:
    """Sammelt Flächen mit gemalten Farben. mond: Richtung zum Mond; kronen: [(x, y, z Fuss, Höhe, Halbmesser)] der
    Fichten, die Schatten werfen; boden(x, y): Höhe"""

    def __init__(self, mond, kronen, boden):
        self.mond, self.boden = np.array(mond), boden
        self.V, self.F, self.C, self.art = [], [], [], []
        self.hart = []    # Flächen, die Schatten werfen: [Ecken]
        self.kronen = kronen
        self.bvh = None

    # -- Licht
    def schattenwerfer(self):
        """Nach dem Sammeln der Blöcke: Strahlen gegen sie und gegen Kegel statt der Kronen"""
        V, F = [], []
        for P in self.hart:
            F.append(list(range(len(V), len(V) + len(P)))); V.extend(P.tolist())
        for x, y, z, h, r in self.kronen:
            o = len(V); a = np.arange(7) * 2 * np.pi / 7
            V.extend(np.c_[x + np.cos(a) * r, y + np.sin(a) * r, np.full(7, z + 0.12 * h)].tolist() + [[x, y, z + h]])
            F.extend([[o + k, o + (k + 1) % 7, o + 7] for k in range(7)])
        self.bvh = BVHTree.FromPolygons(V, F)
        s = np.cross(self.mond, (0, 0, 1.0)); s /= np.linalg.norm(s); t = np.cross(self.mond, s)
        self.strahlen = [Vector(self.mond + 0.05 * (math.cos(a) * s + math.sin(a) * t)) for a in (0.3, 2.4, 4.5)]
        rng = np.random.default_rng(1); d = rng.normal(size=(40, 3)); self.kugel = d / np.linalg.norm(d, axis=1)[:, None]

    def sicht(self, p, n):
        """Anteil des Monds, den der Punkt p sieht"""
        o = Vector(p + 0.04 * n)
        return np.mean([self.bvh.ray_cast(o, d)[0] is None for d in self.strahlen])

    def offen(self, p, n, weit=1.4):
        """Anteil des Halbraums über der Fläche, der frei ist (Fugen und Füsse dunkler)"""
        o = p + 0.03 * n
        g = self.boden(p[0], p[1])
        w = s = 0.0
        for d in self.kugel:
            c = d @ n
            if c > 0.05:
                w += c
                if (o + weit * d)[2] > g - 0.02 and self.bvh.ray_cast(Vector(o), Vector(d), weit)[0] is None:
                    s += c
        return s / max(w, 1e-6)

    def flaeche(self, P, farbe, art='fels', tief=0.50):
        """Fläche (Ecken P) in einer Farbe; an Fugen und am Boden dunkler (tief: höchstens um diesen Anteil)"""
        n = _normal(P); m = P.mean(0)
        dunkel = [1 - tief * (1 - min(self.offen(p + 0.12 * (m - p), n) / 0.72, 1.0)) for p in P]
        self.netz(P, [list(range(len(P)))], np.outer(dunkel, farbe), art)

    def netz(self, V, F, C, art):
        o = len(self.V)
        self.V.extend(np.asarray(V, float).tolist()); self.C.extend(np.asarray(C, float).tolist())
        self.F.extend([[int(i) + o for i in f] for f in F]); self.art.extend([art] * len(F))

    # -- flache Formen
    def band(self, A, B, farbe, art):
        """Streifen zwischen den Rändern A (links) und B (rechts); farbe: eine oder je Schritt"""
        n = len(A)
        C = np.broadcast_to(farbe, (n, 3))
        self.netz(np.r_[A, B], [[n + i, n + i + 1, i + 1, i] for i in range(n - 1)], np.r_[C, C], art)

    def form(self, R, farbe, art):
        """Fläche im geschlossenen Rand R (gegen den Uhrzeigersinn, von der Mitte aus einsehbar)"""
        n = len(R)
        self.netz(np.r_[R, [R.mean(0)]], [[i, (i + 1) % n, n] for i in range(n)], np.tile(farbe, (n + 1, 1)), art)

    def strich(self, ort, lang, dick, dreh, farbe, art):
        """Pinselstrich auf dem Wasser: in der Mitte am dicksten, an den Enden spitz"""
        d, q = np.array([math.cos(dreh), math.sin(dreh), 0]), np.array([-math.sin(dreh), math.cos(dreh), 0])
        R = [ort + a * lang * d + b * dick * q for a, b in ((-1, 0.1), (-0.55, -0.8), (0.35, -1), (1, -0.1), (0.5, 0.75), (-0.4, 1))]
        self.netz(R, [list(range(6))], np.tile(farbe, (6, 1)), art)

    # -- Felsen
    def felsblock(self, x, y, z, b, h, w, nr, seed, fasen=True):
        """Block vormerken: Ort, Breite, Höhe, Drehung (Grad), Form (None: Kiesel),
        gebrochene Kanten; gemalt wird er in felsen()"""
        M = np.array(Matrix.Translation((x, y, z - 0.10 * h)) @ Matrix.Rotation(math.radians(w), 4, 'Z') @ Matrix.Diagonal((b * 0.85, b * 0.85, h * 1.1, 1)))
        V, F = block(nr) if nr is not None else kiesel(seed)
        V = (np.c_[V, np.ones(len(V))] @ M.T)[:, :3]
        teile = _fasen(V, F, 0.055 + 0.020 * b, self.mond) if fasen else [(V[f], False) for f in F]
        teile = [(P if _normal(P)[2] > -0.5 else P[::-1], fase) for P, fase in teile]
        self.hart.extend(P for P, _ in teile)
        return dict(teile=teile, mitte=np.array([x, y]), b=b, h=h, seed=seed, kiesel=nr is None)

    def ton(self, n, s, fase):
        nl = float(n @ self.mond)
        if s >= 0.5 and nl > 0.30:
            return 'kante' if fase else ('hell' if nl > 0.90 else 'licht' if nl > 0.62 else 'mitte')
        return 'schattenhell' if n[2] > 0.60 else 'schatten'

    def felsen(self, bloecke):
        """Alle vorgemerkten Blöcke malen: je Fläche ein Ton, Risse, Mooskappe"""
        for B in bloecke:
            rng = np.random.default_rng(B['seed'])
            flach = []
            for P, fase in B['teile']:
                n, m = _normal(P), P.mean(0)
                s = np.mean([self.sicht(p, n) for p in [m] + [q + 0.35 * (m - q) for q in P]])
                t = self.ton(n, s, fase)
                h = B.get('hoechstens')   # RUHIG in szene.py
                if h and STUFEN.index(t) < STUFEN.index(h):
                    t = h
                farbe = np.array(FELS[t]) * (1 if fase else rng.uniform(0.90, 0.95) if h else rng.uniform(0.95, 1.05))
                self.flaeche(P, farbe * KIESEL if B['kiesel'] else farbe)
                flach.append((P, n, s, t, fase))
            if B['b'] > 2.0:
                self.riss(rng, flach)
            if B.get('moos'):
                self.mooskappe(rng, B, flach)

    def riss(self, rng, flach):
        """Ein Riss auf der grössten hellen Fläche: geknickter Keil von ihrer Kante nach innen"""
        flach = [f for f in flach if not f[4] and f[1][2] > 0.35]
        if not flach:
            return
        P, n, s, t, _ = max(flach, key=lambda f: np.linalg.norm(np.cross(f[0][1] - f[0][0], f[0][2] - f[0][0])))
        i = int(rng.integers(len(P))); m = P.mean(0)
        p = P[i] + rng.uniform(0.35, 0.65) * (P[(i + 1) % len(P)] - P[i])
        d = m - p; L = 1.25 * np.linalg.norm(d); d = d / np.linalg.norm(d); q = np.cross(n, d)
        weg = [p + 0.02 * n, p + 0.30 * L * d + 0.10 * L * q * rng.choice((-1, 1)), p + 0.62 * L * d - 0.03 * L * q, p + L * d + 0.12 * L * q * rng.choice((-1, 1))]
        br = (0.055, 0.045, 0.028, 0.0)
        V = [w + 0.015 * n + s_ * b_ * q for w, b_ in zip(weg, br) for s_ in (1, -1)]
        farbe = np.array(FELS['mitte' if t in ('hell', 'licht') else 'fuge']) * 0.8
        self.netz(V, [[0, 1, 3, 2], [2, 3, 5, 4], [4, 5, 7, 6]], np.tile(farbe, (8, 1)), 'riss')

    def mooskappe(self, rng, B, flach):
        """Moos als eigene Flächen mit scharfem Rand: Es wächst von der Schattenseite her über den Block; die Grenze ist
        eine gelappte Linie quer über die oberen Flächen. Am Rand ein dunkler Saum, dahinter heller"""
        a = math.atan2(-self.mond[1], -self.mond[0]) + rng.choice((-1, 1)) * rng.uniform(0.3, 0.9)
        b = B['b']
        vor, quer = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)])
        m = 8
        q = np.linspace(-0.75, 0.75, m) * b + rng.uniform(-0.03, 0.03, m) * b
        s0 = rng.uniform(0.02, 0.12) * b
        linie = s0 + b * (rng.uniform(0.03, 0.08, m) * np.where(np.arange(m) % 2, 1, -1) + 0.07 * np.sin(q / b * 3 + rng.uniform(0, 6)))
        for stufe, ein, hoch in (('unten', 0.0, 0.035), ('oben', 0.085 * b + 0.03, 0.060)):
            rand = np.outer(linie + ein + rng.uniform(-0.015, 0.015, m) * b, vor) + np.outer(q, quer)
            U = B['mitte'] + np.r_[rand, [1.3 * b * vor + 0.9 * b * quer], [1.3 * b * vor - 0.9 * b * quer]]
            if _flaeche2(U) < 0:
                U = U[::-1]
            for P, nrm, s, _, fase in flach:
                if nrm[2] < 0.38:
                    continue
                Q = _klammer([u for u in U], P[:, :2])
                if len(Q) < 3:
                    continue
                Q = np.array(Q)
                z = P[0][2] - ((Q - P[0][:2]) @ nrm[:2]) / nrm[2] + hoch
                hell = s >= 0.5 and nrm @ self.mond > 0.35
                farbe = np.array(MOOS[('hell' if hell else 'schattenhell') if stufe == 'oben' else ('licht' if hell else 'schatten')])
                V = np.c_[Q, z]
                F = tessellate_polygon([[Vector((*q, 0)) for q in Q]])
                if sum(abs(_flaeche2(Q[list(f)])) for f in F) > _flaeche2(Q) + 1e-4:
                    # Der gelappte Rand berührt die Felskante: An der Einschnürung legt Blender Dreiecke übereinander, und
                    # sie flackern. Dann Stück für Stück beschneiden (jedes Dreieck des Mooses bleibt konvex)
                    T = [_klammer([u for u in (t if _flaeche2(t) > 0 else t[::-1])], P[:, :2]) for t in (U[list(f)] for f in tessellate_polygon([[Vector((*u, 0)) for u in U]]))]
                    T = [np.array(t) for t in T if len(t) > 2]
                    o = np.r_[0, np.cumsum([len(t) for t in T])]; Q = np.concatenate(T)
                    V = np.c_[Q, P[0][2] - ((Q - P[0][:2]) @ nrm[:2]) / nrm[2] + hoch]
                    F = [[a, a + i, a + i + 1] for a, t in zip(o, T) for i in range(1, len(t) - 1) if _flaeche2(t[[0, i, i + 1]]) > 1e-5]
                F = [f if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]])[2] > 0 else f[::-1] for f in F]
                self.netz(V, F, np.tile(farbe, (len(V), 1)), 'moos')

    # -- Pflanzen, Holz
    def werfer(self, md, M4):
        """Vorlage als Schattenwerfer vormerken (vor schattenwerfer)"""
        V = (np.c_[md['V'], np.ones(len(md['V']))] @ np.asarray(M4).T)[:, :3]
        self.hart.extend(V[list(f)] for f in md['F'])

    def modell(self, md, M4, farbe, licht, auf, art, verschmelzen=False):
        """Vorlage md (V, F, M, T) mit der Matrix M4 setzen. farbe(material, ton) -> Grundfarbe, licht(n, s, material) ->
        Licht auf eine Fläche mit Normale n und Mondanteil s; auf: je Material der Anteil, mit dem es wie der Boden
        beleuchtet ist (Halme, Wedel). verschmelzen: gleiche Ecken zusammen (ein Drittel, dafür weiche Normalen)"""
        V0, F, T = np.asarray(md['V'], float), [list(map(int, f)) for f in md['F']], np.asarray(md['T'], float)
        mat = np.zeros(len(V0), int)
        for f, m in zip(F, md['M']):
            mat[f] = m
        if verschmelzen:
            _, erst, zu = np.unique(np.c_[np.round(V0, 4), mat], axis=0, return_index=True, return_inverse=True)
            zu = zu.ravel()
            T = np.bincount(zu, T) / np.bincount(zu)
            V0, mat, F = V0[erst], mat[erst], [[int(zu[i]) for i in f] for f in F]
        V = (np.c_[V0, np.ones(len(V0))] @ np.asarray(M4).T)[:, :3]
        N = np.zeros_like(V)
        for f in F:
            n = _normal(V[f])
            N[f] += -n if auf[mat[f[0]]] and n[2] < 0 else n   # offene Flächen: die Seite, die man von oben sieht
        N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
        ganz = self.sicht(V.mean(0) + [0, 0, 0.1], np.array([0, 0, 1.0]))
        C = []
        for v, n, t, k in zip(V, N, T, mat):
            g = (1 - auf[k]) * n + np.array([0, 0, auf[k]]); g /= np.linalg.norm(g) + 1e-12
            C.append(np.array(farbe(k, t)) * licht(g, ganz if auf[k] else self.sicht(v, n), k))
        self.netz(V, F, C, art)

    def arrays(self):
        return np.array(self.V), self.F, np.array(self.C), np.array(self.art)
