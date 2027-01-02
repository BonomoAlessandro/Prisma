# Was auf dem See scharf sein muss und das Spiel selbst zeichnet (paintedInstances, ein Modell mit einer Instanz): die
# Glutbänder mit ihren Ufern, der warme Saum, die Haarfugen, die vier Blickpunkte (Basaltbündel am Glutauge, Schlot,
# gestürzte Säulen, Blöcke am Fugenstern), Felsgruppen und Geröll.
# Die Bänder sind Höhenlinien der Felder aus formen.py, vereinfacht und mit Dreiecken gefüllt. Sie liegen in dünnen Lagen
# übereinander (Saum, Ufer, Rand der Glut, Kern): So hat jede Grenze nur einen Satz Ecken und springt hart von Ton zu Ton.
import math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.geometry import delaunay_2d_cdt

# m über dem See. Jede Lage hat ihre eigene Höhe: Zwei Flächen auf derselben streiten um die Tiefe und flackern mit der
# Kamera (Wald, Ticket 07). Formen, die sich innerhalb einer Lage überdecken können, legt form() je 6 mm höher.
LAGEN = {'haar': 0.036, 'saum': 0.048, 'riss': 0.060, 'ufer': 0.074, 'rand': 0.088, 'kern': 0.102, 'scholle': 0.116, 'schwefel': 0.120, 'strich': 0.120}


def faecher(P):
    """Dreiecke eines ebenen Vielecks (Nummern der Ecken), alle auf der Seite der Fläche. Ein Fächer ab der ersten Ecke
    stimmt nur bei konvexen Flächen; an einer einspringenden Ecke legt er ein verkehrtes Dreieck in ein anderes, und das
    Paar flackert. Darum die Startecke suchen, sonst Ohren abschneiden."""
    P = np.asarray(P, float); n = len(P); N = np.cross(P, np.roll(P, -1, 0)).sum(0); N /= np.linalg.norm(N) + 1e-12
    hoch = lambda a, b, c: float(np.cross(P[b] - P[a], P[c] - P[a]) @ N)
    for s in range(n):
        D = [[s, (s + i) % n, (s + i + 1) % n] for i in range(1, n - 1)]
        if min(hoch(*d) for d in D) > -1e-7:
            return D
    rest, D = list(range(n)), []
    while len(rest) > 3:
        for k in range(len(rest)):
            a, b, c = rest[k - 1], rest[k], rest[(k + 1) % len(rest)]
            if hoch(a, b, c) > 0 and not any(min(hoch(a, b, q), hoch(b, c, q), hoch(c, a, q)) > 0 for q in rest if q not in (a, b, c)):
                D.append([a, b, c]); rest.pop(k); break
        else:
            raise ValueError('Fläche lässt sich nicht zerlegen')
    return D + [rest]


def deckungsgleich(T, dicht=0.004, ab=2e-4):
    """Paare von Dreiecken (T: n × 3 × 3), die in derselben Ebene liegen (näher als dicht, m) und sich überdecken (mehr als
    ab, m²): Sie streiten um die Tiefe und flackern. Rückgabe [(i, j, Fläche)]"""
    T = np.asarray(T, float); N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); L = np.linalg.norm(N, axis=1); gut = np.flatnonzero(L > 4e-6)
    T, N = T[gut], N[gut] / L[gut][:, None]; lo, hi = T.min(1) - dicht, T.max(1) + dicht; out = []
    for i in range(len(T)):
        k = i + 1 + np.flatnonzero((np.abs(N[i + 1:] @ N[i]) > 0.999) & (lo[i + 1:] < hi[i]).all(1) & (hi[i + 1:] > lo[i]).all(1))
        if not len(k):
            continue
        for j in k[(np.abs((T[k] - T[i, 0]) @ N[i]) < dicht).all(1)]:
            weg = int(np.abs(N[i]).argmax()); q = [a for a in range(3) if a != weg]; A, B = T[i][:, q], T[j][:, q]
            A, B = (A if flaeche(A) > 0 else A[::-1]), (B if flaeche(B) > 0 else B[::-1]); S = list(A)
            for a, b in zip(B, np.roll(B, -1, 0)):   # A auf B beschneiden
                e = b - a; s = [e[0] * (p[1] - a[1]) - e[1] * (p[0] - a[0]) for p in S]; R = []
                for m in range(len(S)):
                    n = (m + 1) % len(S)
                    if s[m] >= 0:
                        R.append(S[m])
                    if s[m] * s[n] < 0:
                        R.append(S[m] + (S[n] - S[m]) * s[m] / (s[m] - s[n]))
                S = R
            f = flaeche(np.array(S)) / abs(N[i, weg]) if len(S) > 2 else 0
            if f > ab:
                out.append((int(gut[i]), int(gut[j]), f))
    return out


def hoehenlinien(W, x0, h):
    """Geschlossene Linien W = 0 auf dem Gitter (Zeile y, Spalte x), das Innere (W < 0) links"""
    n, m = W.shape
    innen = W < 0
    q = innen[:-1, :-1].astype(int) + innen[:-1, 1:] + innen[1:, 1:] + innen[1:, :-1]
    weiter = {}
    for i, j in zip(*np.nonzero((q > 0) & (q < 4))):
        i, j = int(i), int(j)
        E = ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))
        kante = (2 * (i * m + j), 2 * (i * m + j + 1) + 1, 2 * ((i + 1) * m + j), 2 * (i * m + j) + 1)
        S = [innen[e] for e in E]
        kreuz = [(k, S[k]) for k in range(4) if S[k] != S[(k + 1) % 4]]
        for a, (k, raus) in enumerate(kreuz):
            if raus:   # hier verlässt der Umlauf das Innere: Linie bis zum vorigen Eintritt
                weiter[kante[k]] = kante[kreuz[a - 1][0]]
    def punkt(e):
        i, j = divmod(e // 2, m); a, b = (W[i, j], W[i, j + 1]) if e % 2 == 0 else (W[i, j], W[i + 1, j])
        t = a / (a - b); return (x0 + (j + (t if e % 2 == 0 else 0)) * h, x0 + (i + (t if e % 2 else 0)) * h)
    out = []
    while weiter:
        start = e = next(iter(weiter)); L = []
        while e in weiter:
            L.append(punkt(e)); e = weiter.pop(e)
        if e == start and len(L) > 3:
            out.append(np.array(L))
    return out


def flaeche(P):
    Q = np.roll(P, -1, 0); return 0.5 * (P[:, 0] * Q[:, 1] - Q[:, 0] * P[:, 1]).sum()


def _dp(P, tol):
    """Douglas-Peucker: behaltene Nummern eines offenen Zugs"""
    nimm = {0, len(P) - 1}; stapel = [(0, len(P) - 1)]
    while stapel:
        a, b = stapel.pop()
        if b - a < 2:
            continue
        e = P[b] - P[a]; L = np.hypot(*e); q = P[a + 1:b] - P[a]
        d = np.abs(q[:, 0] * e[1] - q[:, 1] * e[0]) / L if L > 1e-9 else np.hypot(q[:, 0], q[:, 1])
        k = int(d.argmax())
        if d[k] > tol:
            k += a + 1; nimm.add(k); stapel += [(a, k), (k, b)]
    return sorted(nimm)


def vereinfachen(P, tol, laengstens):
    """Geschlossene Linie vereinfachen; lange Stücke teilen (Farbe und Phase hängen an den Ecken)"""
    k = int(np.hypot(*(P - P[0]).T).argmax())
    A, B = P[:k + 1], np.vstack([P[k:], P[:1]])
    Q = np.vstack([A[_dp(A, tol)][:-1], B[_dp(B, tol)][:-1]])
    out = []
    for a, b in zip(Q, np.roll(Q, -1, 0)):
        n = max(int(math.ceil(np.hypot(*(b - a)) / laengstens)), 1)
        out += [a + (b - a) * i / n for i in range(n)]
    return np.array(out)


def fuellen(ringe, innen=None):
    """Dreiecke in geschlossenen Ringen (Löcher gegenläufig), mit Punkten innen"""
    V, E = [], []
    for R in ringe:
        o = len(V); V += [Vector(p) for p in R]; E += [(o + i, o + (i + 1) % len(R)) for i in range(len(R))]
    V += [Vector(p) for p in (innen if innen is not None else [])]
    v, _, f, *_ = delaunay_2d_cdt(V, E, [], 2, 1e-5)
    v = np.array([p[:] for p in v])
    F = []
    for t in f:
        t = list(t)
        for i in range(1, len(t) - 1):
            d = [t[0], t[i], t[i + 1]]; a = flaeche(v[d])
            if abs(a) > 1e-7:
                F.append(d if a > 0 else d[::-1])
    return v, F


class Kulisse:
    def __init__(self, F, K):
        """F: formen, K: Kulisse des Walds (Felsblöcke, Fasen)"""
        self.F, self.K = F, K
        self.V, self.C, self.G, self.D, self.art = [], [], [], [], []
        self.hoechste = []   # (r, z) der stehenden Dinge
        self.formen = {}     # Zahl der kleinen Formen je Lage

    def dazu(self, V, D, C, art, G=None):
        o = len(self.V); V = np.asarray(V, float)
        C = np.broadcast_to(np.asarray(C, float), (len(V), 3))
        self.V += V.tolist(); self.C += C.tolist(); self.G += (np.zeros((len(V), 2)) if G is None else np.asarray(G, float)).tolist()
        self.D += [[int(i) + o for i in d] for d in D]; self.art += [art] * len(D)

    # -- flach auf dem See
    def glut(self, h=0.055, weite=21.0):
        F = self.F; P = F.PALETTE
        n = int(2 * weite / h) + 1; g = -weite + h * np.arange(n); X, Y = np.meshgrid(g, g)
        f = F.felder(X, Y); x, y = X.ravel(), Y.ravel()
        heiss, kalt = F.hitze(f.r, f.az)
        u = F.breite_ufer(x, y); s = F.breite_saum(x, y, heiss) * (1 - kalt)
        q = lambda a: a.reshape(n, n)
        self.laengster = max(float(l['weg'].max()) for l in F.netz().punkte('glut'))
        felder = [('scholle', np.maximum(f.scholle, f.d + 0.04), 0.030, 0.6), ('kern', np.maximum(F.kernfeld(f, x, y), f.d + 0.02), 0.030, 1.1), ('rand', f.d, 0.026, 1.1),
                  ('ufer', f.d - u, 0.030, 1.6), ('saum', np.maximum(f.d - u - np.maximum(s, 0), np.where(s > 0.012, -9.0, 9.0)), 0.030, 1.6), ('haar', np.maximum(f.haar, 0.05 - f.d), 0.022, 2.0)]
        for art, W, tol, lang in felder:
            W = np.where(np.abs(W) < 1e-9, 1e-9, W)
            ringe = [vereinfachen(L, tol, lang) for L in hoehenlinien(q(W), -weite, h) if abs(flaeche(L)) > (0.05 if art != 'haar' else 0.02)]
            ringe = [R for R in ringe if len(R) > 2]
            v, d = fuellen(ringe)
            e = F.felder(v[:, 0], v[:, 1]); hs, ks = F.hitze(e.r, e.az)
            G = None
            if art in ('kern', 'rand'):
                C = F.glutfarbe(e, art == 'kern')
                G = np.c_[(1.0 if art == 'kern' else 0.75) * (1 - ks), np.clip(e.weg / self.laengster, 0, 1)]
            else:
                C = {'scholle': P['insel'], 'ufer': P['ufer'], 'saum': P['saum'], 'haar': P['haar']}[art]
            self.dazu(np.c_[v, np.full(len(v), F.SEE + LAGEN[art])], d, C, art, G)
            print('   ', art, len(ringe), 'Ringe', len(v), 'Ecken', len(d), 'Dreiecke', flush=True)

    def form(self, R, farbe, art, G=None):
        """Kleine flache Form"""
        R = np.asarray(R, float); R = R if flaeche(R) > 0 else R[::-1]
        k = self.formen[art] = self.formen.get(art, -1) + 1
        P = np.c_[R, np.full(len(R), self.F.SEE + LAGEN[art] + 0.006 * k)]
        self.dazu(P, faecher(P), farbe, art, G)

    def schlieren(self):
        """Fliessen im Glutauge: lange, spitze Striche im Kern, längs der grossen Achse"""
        F = self.F; rng = np.random.default_rng(5); az, r, a, b, w = F.FENSTER[0]; c = F.pol(az, r)
        e = np.array([math.sin(math.radians(w)), math.cos(math.radians(w))]); q = np.array([-e[1], e[0]]); n = 0
        for _ in range(400):
            p = c + rng.uniform(-0.8, 0.8) * a * e + rng.uniform(-0.7, 0.7) * b * q; L, d = rng.uniform(0.5, 1.15), rng.uniform(0.045, 0.085)
            R = np.array([p + s * L * e + (t * d + 0.10 * L * (1 - s * s)) * q for s, t in ((-1, 0), (-0.3, -1), (0.5, -0.8), (1, 0), (0.35, 0.9), (-0.45, 1))])
            f = F.felder(R[:, 0], R[:, 1])
            if F.kernfeld(f, R[:, 0], R[:, 1]).max() > -0.06 or f.scholle.min() < 0.08:
                continue
            self.form(R, F.PALETTE['glutmitte'] if n % 3 else F.PALETTE['glutrand'], 'strich', np.tile((1.0, 0.0), (6, 1))); n += 1
            if n == 11:
                break

    def risse(self):
        """Wenige dünne Risse mitten auf den Platten: geknickt, an beiden Enden spitz; je ein langer und ein kurzer"""
        F = self.F; rng = np.random.default_rng(21)
        for az, r in ((66, 9.4), (121, 9.8), (192, 9.0), (256, 9.6), (308, 9.3), (118, 13.2), (196, 13.6), (318, 13.4), (178, 21.0), (40, 22.5), (286, 21.6)):
            p, w = F.pol(az, r), rng.uniform(0, np.pi)
            for L, ab, dick in ((1.15, 0.0, 0.040), (0.5, 0.42, 0.028)):
                a = w + rng.uniform(-0.2, 0.2); e, q = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)])
                c = p + ab * q + rng.uniform(-0.3, 0.3) * e; lage = np.array((-1, -0.45, 0.15, 0.6, 1)); k = np.array((0, 0.13, -0.07, 0.12, 0.02)) * rng.choice((-1, 1)) * L
                M = c + np.outer(lage * L, e) + np.outer(k, q); b = dick * np.array((0, 0.8, 1, 0.7, 0))[:, None] * q
                f = F.felder(*M.T)
                if min(f.d.min(), f.haar.min()) < 0.25:
                    continue
                V = np.r_[M[:1], (M - b)[1:4], M[4:], (M + b)[3:0:-1]]
                self.dazu(np.c_[V, np.full(8, F.SEE + LAGEN['riss'])], [[0, 1, 7], [1, 6, 7], [1, 2, 6], [2, 5, 6], [2, 3, 5], [3, 4, 5]], F.PALETTE['riss'] if r < 18 else F.PALETTE['erloschen'], 'riss')

    def schwefel(self, az, r, n, weit, seed):
        F = self.F; rng = np.random.default_rng(seed); c = F.pol(az, r)
        for i in range(n):
            a = rng.uniform(0, 2 * np.pi); p = c + weit * math.sqrt(rng.uniform(0.15, 1)) * np.array([math.cos(a), math.sin(a)]); g = rng.uniform(0.16, 0.42); w = rng.uniform(0, np.pi)
            t = (np.arange(6) + rng.uniform(-0.3, 0.3, 6)) * np.pi / 3; rr = g * rng.uniform(0.7, 1.15, 6)
            R = p + np.c_[1.6 * rr * np.cos(t) * math.cos(w) - rr * np.sin(t) * math.sin(w), 1.6 * rr * np.cos(t) * math.sin(w) + rr * np.sin(t) * math.cos(w)]
            if F.felder(*R.T).d.min() > 0.12:
                self.form(R, F.heller(F.PALETTE['schwefel'], rng.uniform(-9, 0)), 'schwefel')

    # -- stehende Formen
    def malen(self, teile, daempfen=0.0, art='fels', glut=None):
        """Ebene Flächen [(Ecken, ist Kante)]: oben kühl, zur Glut warm, abgewandt Aubergine; ein Ton je Fläche, am Fuss der
        warmen Seite heller. daempfen: so weit Richtung Altkruste (hinter der Kopfzeile); glut: Ort, von dem die Glut leuchtet
        (sonst die nächste Glut)"""
        F = self.F; P = F.PALETTE
        M = np.array([p.mean(0) for p, _ in teile]); e = 0.15
        f0, fx, fy = (F.felder(M[:, 0] + a, M[:, 1] + b) for a, b in ((0, 0), (e, 0), (0, e)))
        g = -np.c_[fx.d - f0.d, fy.d - f0.d] / e; g /= np.maximum(np.linalg.norm(g, axis=1), 1e-6)[:, None]
        if glut is not None:
            g = np.asarray(glut) - M[:, :2]; g /= np.linalg.norm(g, axis=1)[:, None]
        for k, (p, kante) in enumerate(teile):
            n = self.K._normal(p)
            if n[2] < -0.35:
                continue
            nah = math.exp(-max(f0.d[k], 0) / 1.5); w = nah * float(n[:2] @ g[k]) * (1 - 0.55 * max(n[2], 0))
            stern = float(n @ F.STERN)
            if kante:
                c = P['glutkante'] if w > 0.22 else P['sternkante'] if stern > 0.55 else P['oben']
            elif n[2] > 0.60:
                c = P['obenhell'] if stern > 0.90 else P['oben'] if stern > 0.68 else F.misch(P['oben'], P['seite'], 0.5)
            else:
                c = P['warm'] if w > 0.48 else P['streif'] if w > 0.10 else P['seite'] if stern > 0.40 else P['abgewandt']
            if daempfen:
                c = F.misch(c, P['altmitte'], daempfen)
            t = np.clip((p[:, 2] - F.SEE) / 1.1, 0, 1)   # am Fuss: warm heller, sonst dunkler
            C = F.misch(np.tile(c, (len(p), 1)), P['glutkante'] if w > 0.48 and not kante else P['warm'] if f0.d[k] < 0.3 and not kante else P['fuge'], (0.40 if w > 0.48 else 0.30) * (1 - t) * (n[2] < 0.6))
            self.dazu(p, faecher(p), C, art)
        r = np.hypot(M[:, 0], M[:, 1]); z = np.array([p[:, 2].max() for p, _ in teile]); self.hoechste += list(zip(r, z))

    def block(self, az, r, b, h, w, nr, seed=0, daempfen=0.0):
        K, F = self.K, self.F; x, y = F.pol(az, r)
        V, D = K.block(nr) if nr is not None else K.kiesel(seed)
        M = np.array(Matrix.Translation((x, y, F.SEE - 0.10 * h)) @ Matrix.Rotation(math.radians(w), 4, 'Z') @ Matrix.Diagonal((b * 0.85, b * 0.85, h * 1.1, 1)))
        V = (np.c_[V, np.ones(len(V))] @ M.T)[:, :3]
        richtung = F.STERN
        teile = [(V[d], False) for d in D]
        for schmal in (1, 0.7, 0.45, 0.25) if nr is not None and b >= 1.2 else ():   # eine zu breite Fase klappt an kurzen Kanten über die Nachbarfläche
            mit = K._fasen(V, D, schmal * (0.05 + 0.02 * b), richtung)
            try:
                if not deckungsgleich([p[d] for p, _ in mit for d in faecher(p)]):
                    teile = mit; break
            except ValueError:
                pass
        self.malen([(p if K._normal(p)[2] > -0.5 else p[::-1], k) for p, k in teile], daempfen)

    def saeulen(self, az, r, anzahl, seed):
        """Stehendes Basaltbündel: fünf- und sechseckige Säulen verschiedener Höhe, oben schräg gebrochen"""
        F = self.F; rng = np.random.default_rng(seed); c = F.pol(az, r); S = []
        for i, (u, v) in enumerate(((0, 0), (1, 0), (-1, 0), (0.5, 0.87), (-0.5, 0.87), (0.5, -0.87), (-0.5, -0.87), (2, 0), (1.5, 0.87), (-1.5, -0.87))[:anzahl]):
            p = c + 0.80 * (np.array([u, v]) @ np.array([[0.92, 0.38], [-0.38, 0.92]])) + rng.normal(0, 0.03, 2)
            S.append((p, [2.45, 1.95, 1.7, 2.1, 1.25, 1.5, 1.05, 1.15, 1.45, 0.75][i] + rng.uniform(-0.12, 0.12), rng.uniform(0.42, 0.48)))
        teile = []
        for p, h, rad in S:
            n = int(rng.integers(5, 7)); a = rng.uniform(0, 6) + np.arange(n) * 2 * np.pi / n + rng.uniform(-0.12, 0.12, n); neig = rng.uniform(-0.22, 0.22, 2)
            U = np.c_[p + rad * 1.06 * np.c_[np.cos(a), np.sin(a)], np.full(n, F.SEE)]; O = np.c_[p + rad * np.c_[np.cos(a), np.sin(a)], np.zeros(n)]
            O[:, 2] = F.SEE + h + (O[:, :2] - p) @ neig
            teile.append((O, False))
            for i in range(n):
                j = (i + 1) % n; m = (O[i] + O[j]) / 2; aussen = m[:2] + 0.3 * (m[:2] - p) / rad
                hoch = max([hh for q, hh, _ in S if q is not p and np.hypot(*(q - aussen)) < 0.5] + [0])
                if hoch < h - 0.1:   # sonst von der Nachbarsäule verdeckt
                    b = F.SEE + max(hoch - 0.15, 0.0)
                    A, B = U[i].copy(), U[j].copy(); A[2] = B[2] = b
                    teile.append((np.array([A, B, O[j], O[i]]), False))
        self.malen(teile, glut=F.pol(14, 15.6))   # von vorn links, aus dem Fenster

    def gestuerzt(self, az, r, seed):
        """Gestürzte Säulen: ein Stapel liegender Sechskante, zwei davon abgerutscht"""
        F = self.F; rng = np.random.default_rng(seed); c = F.pol(az, r); w0 = math.radians(90 - az - 68)
        for i, (quer, laengs, hoch, L, dreh) in enumerate(((-1.5, 0.1, 0, 3.3, 3), (-0.6, -0.3, 0, 3.9, -4), (0.32, 0.25, 0, 3.6, 2), (1.25, -0.1, 0, 2.9, -6), (-1.0, 0.2, 1, 3.0, 9), (-0.1, -0.1, 1, 3.4, -7), (-0.5, 0.3, 2, 2.3, 4), (2.5, 0.5, 0, 2.1, 38), (-2.7, -0.7, 0, 1.7, -31))):
            w = w0 + math.radians(dreh); e, q = np.array([math.cos(w), math.sin(w), 0]), np.array([-math.sin(w), math.cos(w), 0]); q0 = np.array([-math.sin(w0), math.cos(w0), 0]); e0 = np.array([math.cos(w0), math.sin(w0), 0])
            rad = rng.uniform(0.42, 0.50); m = np.array([*c, F.SEE + 0.34 + 0.72 * hoch]) + quer * q0 + laengs * e0; oben = np.array([0, 0, 1.0])
            a = rng.uniform(0, 1) + np.arange(6) * np.pi / 3; K = [rad * (math.cos(t) * q + math.sin(t) * oben) for t in a]
            A, B = [m - L / 2 * e + k for k in K], [m + L / 2 * e + k + rng.uniform(-0.10, 0.10) * e for k in K]
            teile = [(np.array([A[i], B[i], B[(i + 1) % 6], A[(i + 1) % 6]]), False) for i in range(6)] + [(np.array(B), False), (np.array(A[::-1]), False)]
            teile = [(p if self.K._normal(p) @ (p.mean(0) - m) > 0 else p[::-1], k) for p, k in teile]
            self.malen([t for t in teile if self.K._normal(t[0])[2] > -0.3])

    def schlot(self, az, r, seed):
        """Hornito aus aufgetürmten Fladen, zum Brett hin ein tropfenförmiger Glutspalt"""
        F = self.F; rng = np.random.default_rng(seed); c = F.pol(az, r); n = 9
        # Fladen: jede Lage steht über die darüber vor
        H, R = np.array((0, 0.34, 0.42, 0.78, 0.86, 1.18, 1.26, 1.55)), np.array((1.42, 1.28, 1.02, 0.94, 0.72, 0.66, 0.50, 0.38)); w0 = math.radians(90 - az) + np.pi   # Richtung zum Brett
        a = w0 + np.pi / n + np.arange(n) * 2 * np.pi / n
        bucht = 1 + rng.uniform(-0.10, 0.10, (4, n)).repeat(2, 0)[:, :, None]
        ring = [np.c_[c + rr * bucht[k] * np.c_[np.cos(a), np.sin(a)], F.SEE + h + 0.05 * np.sin(np.arange(n) * 1.9 + k // 2) * (k > 0)] for k, (h, rr) in enumerate(zip(H, R))]
        teile = [(np.array([U[i], U[(i + 1) % n], O[(i + 1) % n], O[i]]), False) for U, O in zip(ring, ring[1:]) for i in range(n)]
        self.malen(teile, glut=F.pol(108, 15.2))
        mund = ring[-1] * [1, 1, 1]; self.dazu(np.r_[mund, [[*c, F.SEE + 1.25]]], [[i, (i + 1) % n, n] for i in range(n)], F.PALETTE['russ'], 'fels')
        vor = np.array([math.cos(w0), math.sin(w0)]); seit = np.array([-vor[1], vor[0]])
        def an(h, s, ab):
            rr = np.interp(h, H, R) * 1.13 + ab; return np.r_[c + rr * vor + s * seit, F.SEE + h]
        for g, farbe, ab in ((1.35, 'ufer', 0.03), (1.0, 'glutrand', 0.05), (0.66, 'glut', 0.07)):
            T = np.array([an(0.62 + g * dh, g * s, ab) for dh, s in ((-0.44, 0.0), (-0.30, 0.19), (-0.06, 0.16), (0.22, 0.07), (0.50, 0.0), (0.20, -0.08), (-0.08, -0.14), (-0.31, -0.17))])
            self.dazu(T, faecher(T), F.PALETTE[farbe], 'spalt', np.tile((0.0 if farbe == 'ufer' else 1.0, 0.4), (8, 1)))

    def arrays(self):
        """Ecken, Dreiecke, Farben (Szenenwerte), Glut, Art; obere Lagen zuerst (verdeckte Pixel fallen früh weg)"""
        rang = {a: -k for k, a in enumerate(('fels', 'spalt', 'strich', 'schwefel', 'scholle', 'kern', 'rand', 'ufer', 'riss', 'saum', 'haar'))}
        D = [self.D[i] for i in sorted(range(len(self.D)), key=lambda i: -rang[self.art[i]])]
        V = np.array(self.V); D = [d for d in D if np.linalg.norm(np.cross(V[d[1]] - V[d[0]], V[d[2]] - V[d[0]])) > 4e-6]   # entartete weg
        doppelt = [p for p in deckungsgleich(V[np.array(D)]) if V[D[p[0]]][:, 2].max() > self.F.SEE]   # unter dem See sieht man nichts
        if doppelt:
            raise ValueError(f'Kulisse: {len(doppelt)} deckungsgleiche Paare, das erste bei {V[D[doppelt[0][0]][0]].round(2)}')
        return V, np.array(D), self.F.szenenwert(np.array(self.C)), np.array(self.G), np.array(self.art)
