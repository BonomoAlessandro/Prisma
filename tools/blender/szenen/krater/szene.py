# Vulkan neu (Skybox volcano): Glutnacht im Krater. Das Brett schwebt über einem Lavasee aus grossen, ruhigen Krustenplatten;
# Glut nur in wenigen Fugen, offen erst im Ring bei 15 bis 18,5 m. Rundum steigt der Sandhang mit 44 Feuernestern, über
# seinem Sattel steht der Kegel mit Glutkrone. Konzept: .scratch/skybox-vulkan/.
#   blender -b --factory-startup --python-exit-code 1 --python kopflos.py -- bau krater
#   WALD_CPU=1 blender -b krater.blend --python-exit-code 1 --python kopflos.py -- skybox krater [<ganz> <streifen>]
#   node tools/blender/pack.mjs volcano        (szenen/volcano/skybox.json liest sky/krater)
# Gemalt statt beleuchtet: formen.py rechnet jede Farbe als Zielwert im Spielbild, die Netze hier tragen sie als Leuchten.
# Cycles glättet nur die Kanten (wenige Abtastwerte genügen, keine Lichter, kein Rauschen). Was auf dem See scharf sein
# muss, zeichnet das Spiel (kulisse.py, Sammlung «Spiel»: im Panorama nicht zu sehen).
import bpy, importlib.util, math, os, sys
import numpy as np
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
from wald_lib import smoothstep
from wald_scene import make_mesh


def _modul(name, *pfad):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'szenen', *pfad))
    mod = importlib.util.module_from_spec(spec); sys.modules[name] = mod; spec.loader.exec_module(mod)
    return mod


S = _modul('szene_beach', 'beach', 'szene.py')        # collection, link, pack_model, cameras
W = _modul('kulisse_forest', 'forest', 'kulisse.py')  # Felsblöcke, Fasen
F = _modul('formen_krater', 'krater', 'formen.py')
K = _modul('kulisse_krater', 'krater', 'kulisse.py')

PANO_CENTER = (0.0, 0.0, 3.0)
NAHT = 34.5      # bis hier die feine Scheibe des Sees, dahinter Ufer und Hang
AUSSEN = 135.0   # so weit reicht das Netz des Hangs (Rand bei 83 bis 106 m)


def log(*a):
    print(*a, flush=True)


def sc():
    return bpy.context.scene


def mat_gemalt():
    """Leuchtet in der gemalten Farbe der Ecken, von beiden Seiten"""
    m = bpy.data.materials.get('Gemalt')
    if m is None:
        m = bpy.data.materials.new('Gemalt'); m.use_nodes = True
        t = m.node_tree; t.nodes.clear()
        a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'farbe'
        e = t.nodes.new('ShaderNodeEmission'); t.links.new(a.outputs['Color'], e.inputs['Color'])
        t.links.new(e.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs['Surface'])
    return m


def gemalt(name, V, D, C, coll=None):
    """Netz mit Farben je Ecke (Zielwerte im Spielbild)"""
    me = make_mesh(name, np.asarray(V, float), np.asarray(D))
    at = me.attributes.new('farbe', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.c_[F.szenenwert(C), np.ones(len(C))].astype(np.float32).ravel())
    me.materials.append(mat_gemalt())
    return S.link(name, me, coll)


def gitter(nr, nseg):
    """Vierecke eines Gitters Ringe × Richtungen, rundum geschlossen"""
    i = np.arange(nr - 1)[:, None]; j = np.arange(nseg)[None]; j1 = (j + 1) % nseg
    return np.stack(np.broadcast_arrays(i * nseg + j, (i + 1) * nseg + j, (i + 1) * nseg + j1, i * nseg + j1), -1).reshape(-1, 4)


# ---------------------------------------------------------------- Kulisse

BLOECKE = [  # Azimut, Abstand, Breite, Höhe, Drehung, Form. Fugenstern: zwei Blöcke
    (299, 18.6, 2.1, 1.05, 20, 3), (285.5, 18.3, 1.5, 0.8, 75, 1), (302, 17.0, 0.8, 0.45, 130, 5),
    # Begleiter der Blickpunkte
    (36, 18.9, 1.7, 0.9, 50, 2), (39.5, 19.6, 1.0, 0.55, 110, 4), (12, 19.4, 1.3, 0.6, 10, 5), (103, 18.9, 1.4, 0.7, 35, 1), (120, 19.2, 1.0, 0.5, 80, 2), (194, 19.0, 1.3, 0.65, 15, 4), (211, 19.1, 0.9, 0.5, 95, 3),
    # einzelne auf den Platten vor dem Ring
    (62, 14.6, 1.1, 0.5, 40, 4), (246, 14.4, 1.2, 0.55, 100, 2), (165, 14.9, 1.0, 0.45, 60, 5), (322, 14.3, 0.9, 0.4, 20, 1)]
FERNE_BLOECKE = [(66, 26.5), (150, 27.5), (180, 28.0), (231, 27.0), (262, 28.3), (327, 27.5), (353, 28.3), (94, 28.3)]   # Gruppen zu dritt, gedämpft
_KULISSE = {}


def kulisse():
    """Alles, was das Spiel auf dem See zeichnet: Ecken, Dreiecke, Szenenfarben, Glut, Art (einmal gebaut)"""
    if 'k' in _KULISSE:
        return _KULISSE['k']
    k = K.Kulisse(F, W)
    k.glut(); k.schlieren(); k.risse()
    k.saeulen(*F.INSELN[0][:2], 10, 4)
    k.schlot(112, 18.0, 6); k.schwefel(117.5, 17.6, 3, 0.55, 4)
    k.gestuerzt(202, 17.4, 9); k.schwefel(207.5, 15.9, 3, 0.55, 8)
    rng = np.random.default_rng(14)
    for az, r, b, h, w, nr in BLOECKE:
        k.block(az, r, b, h, w, nr)
        for i in range(2 if b > 1.2 else 1):   # Geröll am Fuss
            k.block(az + rng.uniform(-1, 1) * 200 * b / r / 3, r + rng.uniform(-0.8, 0.8) * b, rng.uniform(0.25, 0.45), rng.uniform(0.15, 0.3), rng.uniform(0, 360), None, int(rng.integers(1e6)))
    for i, (az, r) in enumerate(FERNE_BLOECKE):
        for j, (b, h) in enumerate(((2.8, 1.3), (1.7, 0.85), (1.0, 0.5))):
            k.block(az + (0, 5.5, -4.5)[j] * (1 if i % 2 else -1), r + (0, 0.9, 1.3)[j], b, h, rng.uniform(0, 180), int(rng.integers(0, 6)), daempfen=0.45)
    r, z = np.array(k.hoechste).T
    grenze = np.where(r < 38, -1.5, -1.5 + 0.35 * (r - 38))
    if (z > grenze).any():
        raise ValueError('Kulisse ragt in den Kamerakegel')
    _KULISSE['k'] = V, D, C, G, art = k.arrays()
    log('Kulisse', len(V), 'Ecken', len(D), 'Dreiecke; höchste Kante', round(float(z.max()), 2), 'm')
    return _KULISSE['k']


def _schatten():
    """Dunkler Fuss unter allem, was auf dem See steht (gemalt im Panorama)"""
    F.SCHATTEN[:] = [(*F.pol(az, r), 0.62 * b, 0.55) for az, r, b, h, w, nr in BLOECKE] + [(*F.pol(az, r), 2.4, 0.5) for az, r in FERNE_BLOECKE]
    F.SCHATTEN += [(*F.pol(112, 18.0), 1.7, 0.6), (*F.pol(114, 20.4), 1.5, 0.35), (*F.pol(202, 17.4), 2.3, 0.6), (*F.pol(198, 18.4), 1.6, 0.4)]


def build_kulisse():
    V, D, C, G, art = kulisse()
    me = make_mesh('Kulisse', V, D)
    me.attributes.new('farbe', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
    me.materials.append(mat_gemalt())
    S.link('Kulisse', me, S.collection('Spiel')).visible_camera = False


# ---------------------------------------------------------------- See, Hang, Ferne

def see_mit_dunst(x, y):
    c = F.see_farbe(x, y)
    return F.misch(c, F.PALETTE['dunst'], F.ufer_farbe(x, y))


def build_see():
    nseg = 2048
    r = np.r_[np.arange(0.02, 20, 0.055), np.arange(20, NAHT, 0.10), NAHT]; a = np.arange(nseg) * 2 * np.pi / nseg
    X, Y = (np.outer(r, f(a)).ravel() for f in (np.sin, np.cos))
    gemalt('See', np.c_[X, Y, np.full(len(X), F.SEE)], gitter(len(r), nseg), see_mit_dunst(X, Y))
    log('See', len(X), 'Ecken')


def hangnetz(nseg, r):
    az = np.arange(nseg) * 360.0 / nseg
    AZ, R = np.broadcast_to(az, (len(r), nseg)), np.broadcast_to(r[:, None], (len(r), nseg))
    z, t, *rest = F.hang(AZ, R)
    dr = np.gradient(z, r, axis=0); da = (np.roll(z, -1, 1) - np.roll(z, 1, 1)) / (2 * np.radians(360.0 / nseg) * R)
    s, c = np.sin(np.radians(AZ)), np.cos(np.radians(AZ))
    N = np.stack([-dr * s - da * c, -dr * c + da * s, np.ones_like(z)], -1); N /= np.linalg.norm(N, axis=-1)[..., None]
    return AZ, R, z, t, *rest, N


def build_hang():
    nseg = 4096; r = np.r_[np.arange(NAHT, 50, 0.13), np.arange(50, 112, 0.17), np.arange(112, AUSSEN, 1.0)]
    AZ, R, z, t, *rest, N = (q.reshape(-1, *q.shape[2:]) for q in hangnetz(nseg, r))
    X, Y = R * np.sin(np.radians(AZ)), R * np.cos(np.radians(AZ))
    C = F.hang_farbe(AZ, R, z, t, *rest, N)
    nah = t < 0.03
    C[nah] = F.misch(see_mit_dunst(X[nah], Y[nah]), C[nah], smoothstep(-0.006, 0.006, t[nah]))
    gemalt('Hang', np.c_[X, Y, z], gitter(len(r), nseg), C)
    log('Hang', len(X), 'Ecken; höchster Punkt', round(float(z.max()), 1), 'm')


def build_felsen():
    """Blöcke am Ufer und unter den Abbruchkanten, im Panorama: unten warm vom See, oben kühl"""
    rng = np.random.default_rng(33); V, D, C = [], [], []; P = F.PALETTE
    orte = []
    for az in (48, 71, 88, 116, 137, 152, 176, 198, 214, 236, 258, 279, 296, 322, 348, 26):
        for j, b in enumerate((rng.uniform(2.2, 3.4), rng.uniform(1.2, 1.9), rng.uniform(0.7, 1.1), rng.uniform(0.5, 0.9))[:int(rng.integers(2, 5))]):
            orte.append((az + (0, 3.2, -2.6, 5.1)[j] + rng.uniform(-0.6, 0.6), rng.uniform(-0.05, 0.03) + 0.02 * j, b))
    for az, t in ((62, .40), (75, .36), (96, .58), (230, .50), (246, .48), (262, .52), (222, .70), (272, .66), (154, .44), (172, .42)):
        for j in range(3):
            orte.append((az + rng.uniform(-3, 3), t + rng.uniform(-0.05, 0.03), (1.7, 1.0, 0.7)[j] * rng.uniform(0.8, 1.2)))
    for k, (az, t, b) in enumerate(orte):
        p = F.ort(az, t); h = 0.55 * b; w = rng.uniform(0, 360)
        v, d = W.block(k % 6)
        M = np.array(__import__('mathutils').Matrix.Translation((p[0], p[1], p[2] - 0.18 * h)) @ __import__('mathutils').Matrix.Rotation(math.radians(w), 4, 'Z') @ __import__('mathutils').Matrix.Diagonal((b * 0.85, b * 0.85, h * 1.15, 1)))
        v = (np.c_[v, np.ones(len(v))] @ M.T)[:, :3]; innen = np.array([-math.sin(math.radians(az)), -math.cos(math.radians(az)), 0])
        nest = min(F.nester(), key=lambda n: np.linalg.norm(n['p'] - p)); weg = nest['p'] + [0, 0, 1] - p; nah = math.exp(-np.linalg.norm(weg) / 6.0)
        for q, kante in W._fasen(v, d, 0.05 + 0.02 * b, F.STERN):
            n = W._normal(q); stern = float(n @ F.STERN); wm = max((float(n @ innen) - 0.30) * (1.0 if t < 0.1 else 0.3), 1.6 * nah * float(n @ weg) / np.linalg.norm(weg))
            c = (P['glutkante'] if wm > 0.35 else P['sternkante'] if stern > 0.6 else P['oben']) if kante else P['warm'] if wm > 0.45 else P['streif'] if wm > 0.22 else (P['oben'] if stern > 0.75 else P['seite']) if n[2] > 0.55 else P['seite'] if stern > 0.35 else P['abgewandt']
            c = F.misch(c, P['dunst'] if t < 0.15 else P['sandmitte'], 0.16)
            hoch = np.clip((q[:, 2] - p[2]) / max(h, 0.3), 0, 1)   # nach oben kühler
            o = len(V); V += q.tolist(); C += list(F.misch(np.tile(c, (len(q), 1)), P['seite'], 0.45 * hoch * (n[2] < 0.55))); D += [[o, o + i, o + i + 1] for i in range(1, len(q) - 1)]
    gemalt('Felsen Hang', V, D, np.array(C))
    log('Felsen', len(orte))


def build_ferne():
    # Nachtdünen
    nseg = 1440; r = np.geomspace(AUSSEN, 1700, 150); az = np.arange(nseg) * 0.25
    AZ, R = np.broadcast_to(az, (len(r), nseg)), np.broadcast_to(r[:, None], (len(r), nseg))
    z = F.duene_hoehe(AZ, R); z[0] = -3.0
    dr = np.gradient(z, r, axis=0); da = (np.roll(z, -1, 1) - np.roll(z, 1, 1)) / (2 * np.radians(0.25) * R); s, c = np.sin(np.radians(AZ)), np.cos(np.radians(AZ))
    N = np.stack([-dr * s - da * c, -dr * c + da * s, np.ones_like(z)], -1); N /= np.linalg.norm(N, axis=-1)[..., None]
    hell = smoothstep(0.66, 0.78, N @ F.STERN)
    C = F.misch(F.PALETTE['duenetief'], F.PALETTE['duene'], hell)
    C = F.misch(C, F.hexfarbe('#3B2C5C'), 0.55 * smoothstep(300, 1100, R))
    gemalt('Duenen', np.stack([R * s, R * c, z], -1).reshape(-1, 3), gitter(len(r), nseg), C.reshape(-1, 3))
    # Kegel: schief, mit Graten; Sternenseite, Nachtseite, Lavaband, Krone
    G = F.KEGEL; weit = G['weit']; H = math.tan(math.radians(G['hoch'])) * weit; n, m = 360, 140
    ph = np.arange(n) * 2 * np.pi / n; u = np.linspace(0, 1, m)   # 0 Fuss … 1 Kraterrand
    U, PH = np.meshgrid(u, ph, indexing='ij')
    grat = 1 + (0.13 * np.sin(5 * PH + 1.1 + 1.2 * U) + 0.08 * np.sin(11 * PH + 3.0 - 2 * U) + 0.05 * np.sin(17 * PH)) * (1 - U) ** 0.5
    rad = (50 + 1150 * (1 - U) ** 2.1) * grat * (1 + 0.16 * np.cos(PH - 2.6))
    zz = H * U * (1 - 0.075 * np.maximum(0, np.cos(PH + 1.75)) ** 3 * U ** 8) + 7 * np.sin(7 * PH) * U ** 8
    a = math.radians(G['az']); mx, my = weit * math.sin(a), weit * math.cos(a)
    P3 = np.stack([mx + rad * np.cos(PH), my + rad * np.sin(PH), zz - 6.0], -1)
    t1, t2 = np.roll(P3, -1, 1) - np.roll(P3, 1, 1), np.gradient(P3, axis=0); N = np.cross(t1, t2); N /= np.linalg.norm(N, axis=-1)[..., None]
    L = np.array([-0.80, -0.35, 0.48]); L /= np.linalg.norm(L)
    C = F.misch(F.PALETTE['kegelnacht'], F.PALETTE['kegelstern'], smoothstep(0.30, 0.42, N @ L))
    quer = (P3[..., 0] - mx) * math.cos(a) - (P3[..., 1] - my) * math.sin(a); vorn = ((P3[..., 0] - mx) * math.sin(a) + (P3[..., 1] - my) * math.cos(a)) < 0
    for ziel, unten, b0 in ((-34, 0.20, 12), (58, 0.70, 7)):   # Lavabänder: geschwungen, nach unten schmaler; das zweite kurz
        weg = 2.0 * ziel * (1 - U) ** 1.3 + 30 * np.sin(7.5 * U + 0.4) * (1 - U) ** 0.7
        C = np.where((vorn & (np.abs(quer - weg) < b0 * (0.35 + 0.65 * U) * smoothstep(unten, unten + 0.12, U)))[..., None], F.misch(F.PALETTE['glutmitte'], F.PALETTE['lavaband'], smoothstep(0.35, 0.85, U)), C)
    C = np.where((U > 0.955 + 0.02 * np.sin(6 * PH))[..., None], F.PALETTE['krone'], C)
    C = F.misch(C, F.hexfarbe('#5A2E58'), 0.40 * smoothstep(0.35, 0.0, U))
    gemalt('Kegel', P3.reshape(-1, 3), gitter(m, n), C.reshape(-1, 3))
    # Himmel: Kuppel in der Sammlung «Volumen» (zählt in der Tiefe als Himmel)
    el = np.r_[np.arange(-4, 12, 0.1), np.linspace(12, 89.9, 90)]; nseg = 3600; az = np.arange(nseg) * 0.1
    AZ, EL = (q.ravel() for q in np.meshgrid(az, el)); e, b = np.radians(EL), np.radians(AZ); D = 20000.0
    gemalt('Himmel', np.c_[D * np.cos(e) * np.sin(b), D * np.cos(e) * np.cos(b), PANO_CENTER[2] + D * np.sin(e)], gitter(len(el), nseg), F.himmel_farbe(AZ, EL), S.collection('Volumen'))
    log('Ferne')


# ---------------------------------------------------------------- Aufbau

def world():
    w = bpy.data.worlds.new('Nacht'); w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (*F.szenenwert(F.hexfarbe('#0E0C26')), 1)
    sc().world = w


def lights():
    """Beleuchtet nichts (alles leuchtet selbst): nur die Richtung des Hauptlichts für das Spiel (light.dir)"""
    ld = bpy.data.lights.new('Sterne', 'SUN'); ld.energy = 0.0
    ob = S.link('Sterne', ld); ob.rotation_euler = Vector(F.STERN).to_track_quat('Z', 'Y').to_euler(); ob['hauptlicht'] = True


def build():
    sc().render.engine = 'CYCLES'
    _schatten()
    world(); build_kulisse(); build_see(); build_hang(); build_felsen(); build_ferne(); lights(); S.cameras()
    log('gebaut')


# ---------------------------------------------------------------- Export fürs Spiel

MASS = 8.0   # Massstab der Kulisse im Spiel: Ecken eines Modells reichen bis ±4 Einheiten
MASS_LICHT = {'exposure': 'belichtung', 'saturation': 'saettigung', 'shadow': 'schatten', 'light': 'licht'}


def spielkulisse():
    import base64
    V, D, C, G, art = kulisse()
    P = np.c_[V[:, 0], V[:, 2], -V[:, 1]] / MASS
    if np.abs(P).max() >= 4:
        raise ValueError('Kulisse grösser als das Format')
    md = S.pack_model(P, C, D)
    md['glut8'] = base64.b64encode(np.round(np.clip(G, 0, 1) * 255).astype('u1').tobytes()).decode(); md['prims'] = []
    return md


def feuer():
    """Zungen [x, y, z, Höhe, Breite, Zufall] und Nester [x, y, z, Zahl] in Spielkoordinaten"""
    rng = np.random.default_rng(17); zungen, nester = [], []
    for n in F.nester():
        x, y, z = n['p']; a = math.radians(n['az']); g, b = n['g'], n['b']
        nester.append([round(x, 2), round(z, 2), round(-y, 2), g])
        for i in range(g):
            quer = ((i + 0.5) / g - 0.5) * 0.78 * b + rng.uniform(-0.06, 0.06) * b; laengs = rng.uniform(-0.12, 0.12) * b
            mitte = 1 - 0.45 * abs((i + 0.5) / g - 0.5) * 2; h = min(0.80 * b * mitte * rng.uniform(0.85, 1.1), b)
            zungen.append([round(x + quer * math.cos(a) + laengs * math.sin(a), 2), round(z - 0.05 * b, 2), round(-(y - quer * math.sin(a) + laengs * math.cos(a)), 2),
                           round(h, 2), round(0.36 * h + 0.05 * b, 2), round(float(rng.uniform()), 3)])
    return {'flames': zungen, 'nests': nester}


def export(stil='krater'):
    """sky/krater/ebenen.json für pack.mjs: Kulisse (paintedInstances, pulse), Feuernester und Funken (fireNests)"""
    import json
    from stile import stil as style
    st = style(stil); sky = os.path.join(ROOT, 'sky', stil); os.makedirs(sky, exist_ok=True)
    licht = {'sh': [[1, 1, 1]] + [[0, 0, 0]] * 8, 'sun': [0, 0, 0], 'emit': [0, 0, 0], 'translucent': 0, 'airDist': 4000, 'gloss': {'sky': 0, 'sun': [0, 0, 0]},
             'paint': {k: (list(st[v]) if isinstance(st[v], tuple) else st[v]) for k, v in MASS_LICHT.items()}}
    hang_pruefen()
    fe = feuer(); auge, schlot = F.pol(*F.FENSTER[0][:2]), F.pol(112, 18.0)
    funken = {'flames': [], 'nests': [[round(auge[0], 2), F.SEE + 0.15, round(-auge[1], 2), 1], [round(schlot[0], 2), F.SEE + 1.4, round(-schlot[1], 2), 1]]}
    data = {'kulisse': {'models': [spielkulisse()], 'instances': [[0, 0, 0, MASS, MASS, [0, 0, 0], 0, 1, 1, 1]], 'light': licht}, 'fires': fe, 'funken': funken}
    pfad = os.path.join(sky, 'ebenen.json')
    with open(pfad, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, separators=(',', ':'))
    return {'kulisse_ecken': data['kulisse']['models'][0]['n'], 'dreiecke': len(kulisse()[1]), 'zungen': len(fe['flames']), 'nester': len(fe['nests']), 'bytes': os.path.getsize(pfad)}


def hang_pruefen():
    """Kamerakegel der Spec: Gelände bis 40 m höchstens −6 m, dann −6 + 0,30 · (r − 40) (bis 64 m); Rand höchstens 15 m, ab 70 m"""
    az, r = np.arange(0, 360, 0.25)[None], np.arange(30, 125, 0.25)[:, None]
    z = F.hang(az, r)[0]; R = np.broadcast_to(r, z.shape); g = np.where(R <= 40, -6.0, -6.0 + 0.30 * (R - 40))
    if (z > g)[R <= 64].any() or z.max() > 15 or F.randlinie(az)[0].min() < 70:
        raise ValueError('Hang ragt in den Kamerakegel')
