# Vorschau einer Szene aus Sicht der Spielkamera, auch Handy hochkant (wald_render.py kennt nur das Querformat), gemalt
# wie das Panorama, in einen eigenen Ordner. Zeigt auch, was das Spiel zeichnet (Sammlung „Spiel“).
#   blender -b <stil>.blend --python-exit-code 1 --python vorschau.py -- <stil> bild <ansicht> <grad> <spp> <name> <ordner> [Schalter …]
#   blender -b <stil>.blend --python-exit-code 1 --python vorschau.py -- <stil> satz <spp> <ordner> [Schalter …]
# ansicht: handy (393 × 873, Ausgangsansicht), handyflach, handyquer (844 × 390), handyquerflach, quer (720 × 450),
#   querflach; grad: Drehung der Kamera
# satz: der Standardsatz, Handy von oben aus acht Richtungen, die übrigen aus vier (0°, 90°, 180°, 270°), dazu quer
#   flach geradeaus
# zaehlen: nur die Kosten der nahen Pflanzen, am Handy (hochkant, quer) je Neigung der höchste Wert über 24 Drehungen
# Schalter:
#   brett      das Brett als Platzhalter darübergelegt (Farben des Bretts zum Stil), zum Beurteilen der Komposition
#   scharf     wie am Handy im Spiel: Pinselstriche nur über dem Panorama, was das Spiel zeichnet bleibt ungemalt (der
#              Pinsel ist dort aus); drei Renderings statt einem
#   roh        zusätzlich ungemalt
#   licht=<h>  Hauptlicht auf die Höhe h (Grad) gestellt, Richtung gleich: zum Vergleichen
#   x2         doppelte Auflösung (Gerätepixel bei Pixelverhältnis 2)
# Je Bild Messwerte nach den Abnahmekriterien (Helligkeit L*, dunkle und warme Anteile, ohne das Brett) und die Kosten
# der nahen Pflanzen im Bild (Hüllquader im Sichtfeld wie cullInstances).
import bpy, math, sys, os, time
import numpy as np
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
argv = sys.argv[sys.argv.index('--') + 1:] if __name__ == '__main__' else []   # eingebunden (Modellblatt) ohne Argumente
STIL = argv[0] if argv else os.environ['WALD_STIL']
os.environ['WALD_STIL'] = STIL
from wald_lib import aces_game, srgb_encode
from wald_io import save_image, load_exr
from stile import stil as style
import anime

S = style(STIL)
sc = bpy.context.scene
LEAD = 0.35   # Blickpunkt vor der Brettmitte (src/seite/kamera.js)
#            Breite, Höhe, Sichtfeld, Neigung von der Senkrechten (rad), Abstand
ANSICHTEN = {'handy': (393, 873, 44.0, 0.46, 28.0), 'handyflach': (393, 873, 44.0, 1.40, 28.0),
             'handyquer': (844, 390, 32.0, 0.86, 14.36), 'handyquerflach': (844, 390, 32.0, 1.40, 14.36),
             'quer': (720, 450, 32.0, 0.86, 14.36), 'querflach': (720, 450, 32.0, 1.40, 14.36)}
PLATTE, FELD, DICKE = 4.9, 4.2, 0.38   # halbe Kante des Bretts und des Spielfelds, Dicke (m)
BRETT = {'rand': '#2B6B5C', 'feld': '#1E5850', 'seite': '#1A1730', 'linie': '#9DB8B4'}   # Moosbrett
if STIL == 'krater':   # Basaltbrett
    BRETT = {'rand': '#443F3C', 'feld': '#3D3632', 'seite': '#1A120E', 'linie': '#8E8880'}


def setup(spp):
    sc.render.engine = 'CYCLES'
    c = sc.cycles
    c.device = 'CPU'
    c.samples = spp
    c.use_adaptive_sampling = True; c.adaptive_threshold = 0.015
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = False
    c.max_bounces = 8; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2
    c.volume_bounces = S.get('volumen', 2); c.transparent_max_bounces = 4; c.sample_clamp_indirect = 4.0
    sc.render.use_persistent_data = True   # mehrere Bilder in einem Lauf: die Szene nur einmal aufbauen
    sc.view_settings.view_transform = 'Standard'
    im = sc.render.image_settings
    im.file_format = 'OPEN_EXR'; im.color_mode = 'RGBA'; im.color_depth = '16'
    sc.render.resolution_percentage = 100


def spielkamera(ansicht, grad, k=1):
    """Spielkamera wie fitCameraDistance() und updateCamera(); zurück: Breite, Höhe, Sichtfeld"""
    w, h, fov, phi, r = ANSICHTEN[ansicht]
    th = math.radians(grad)
    tx, tz = LEAD * math.sin(th), LEAD * math.cos(th)
    x, y, z = tx + r * math.sin(phi) * math.sin(th), r * math.cos(phi), tz + r * math.sin(phi) * math.cos(th)
    cam = bpy.data.objects['Spielkamera']
    cam.data.sensor_fit = 'VERTICAL'; cam.data.angle_y = math.radians(fov)
    cam.location = (x, -z, y)
    cam.rotation_euler = (Vector((tx, -tz, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = w * k, h * k
    bpy.context.view_layer.update()
    return w * k, h * k, fov


def spiel_objekte():
    coll = bpy.data.collections.get('Spiel')
    return list(coll.all_objects) if coll else []


def rendern(path):
    sc.render.filepath = path
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    img = load_exr(path).astype(np.float64)
    os.remove(path)
    return img, time.time() - t0


def projekt(P, w, h, fov):
    """Weltpunkte -> Pixel (x, y von oben) und Tiefe"""
    M = np.array(sc.camera.matrix_world.inverted())
    q = np.c_[np.asarray(P, float), np.ones(len(P))] @ M.T
    f = 0.5 * h / math.tan(math.radians(fov) / 2)
    d = np.maximum(-q[:, 2], 1e-6)
    return np.c_[w / 2 + f * q[:, 0] / d, h / 2 - f * q[:, 1] / d], -q[:, 2]


def vieleck(w, h, P):
    """Deckung 0 … 1 eines konvexen Vielecks (Pixel), weicher Rand von einem Pixel"""
    yy, xx = np.mgrid[0:h, 0:w] + 0.5
    c = P.mean(0); out = np.full((h, w), 1e9)
    for a, b in zip(P, np.roll(P, -1, 0)):
        n = np.array([b[1] - a[1], a[0] - b[0]]); n = n / (np.linalg.norm(n) + 1e-9)
        if (c - a) @ n < 0:
            n = -n
        out = np.minimum(out, (xx - a[0]) * n[0] + (yy - a[1]) * n[1])
    return np.clip(out + 0.5, 0, 1)


def farbe(hx):
    return np.array([int(hx[i:i + 2], 16) for i in (1, 3, 5)]) / 255.0


def brett(w, h, fov):
    """Brett als Platzhalter: Liste (Deckung, Farbe) und die Deckung insgesamt"""
    e = lambda a, z: np.array([(-a, -a, z), (a, -a, z), (a, a, z), (-a, a, z)], float)
    pr = lambda P: projekt(P, w, h, fov)[0]
    lagen = []
    cam = np.array(sc.camera.location)
    o, u = e(PLATTE, 0.0), e(PLATTE, -DICKE)
    for k in range(4):
        m = (o[k] + o[(k + 1) % 4]) / 2
        if m @ (cam - m) > 0:   # Seite zur Kamera
            lagen.append((vieleck(w, h, pr(np.array([o[k], o[(k + 1) % 4], u[(k + 1) % 4], u[k]]))), farbe(BRETT['seite'])))
    lagen.append((vieleck(w, h, pr(o)), farbe(BRETT['rand'])))
    lagen.append((vieleck(w, h, pr(e(FELD, 0.0))), farbe(BRETT['feld'])))
    for k in range(8):
        t = -FELD + k * 1.2
        for P in (((t - .012, -FELD, 0), (t + .012, -FELD, 0), (t + .012, FELD, 0), (t - .012, FELD, 0)),
                  ((-FELD, t - .012, 0), (FELD, t - .012, 0), (FELD, t + .012, 0), (-FELD, t + .012, 0))):
            lagen.append((0.8 * vieleck(w, h, pr(np.array(P, float))), farbe(BRETT['linie'])))
    return lagen


def lab_hue(disp):
    lin = anime.srgb_decode(disp)
    y = lin @ np.array([0.2126, 0.7152, 0.0722])
    L = np.where(y > 0.008856, 116 * np.cbrt(y) - 16, 903.3 * y)
    mx, mn = disp.max(-1), disp.min(-1); d = np.maximum(mx - mn, 1e-6)
    r, g, b = disp[..., 0], disp[..., 1], disp[..., 2]
    H = 60 * np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4))
    return L, H, d / np.maximum(mx, 1e-6)


def messen(name, disp, frei, ganz):
    """Messwerte nach AD 5 und der Zwischenprüfung über 8 × 8 Pixel gemittelt, ohne das Brett (frei): Helligkeit, drei
    Helligkeitsgruppen, Farbfamilien, Ruhe (Fenster von 40 Pixeln: auf hellem offenem Boden, im unteren Band), Band der
    Kopfzeile (oberste 15 %); Warmes je Pixel"""
    h, w = disp.shape[0] // 8 * 8, disp.shape[1] // 8 * 8
    b = disp[:h, :w].reshape(h // 8, 8, w // 8, 8, 3).mean((1, 3))
    f = frei[:h, :w].reshape(h // 8, 8, w // 8, 8).mean((1, 3)) > 0.99
    L, H, sat = lab_hue(b)
    v = L[f]; n = max(len(v), 1)
    # ruhig: Fenster von 40 Pixeln, in denen L (je 8 × 8 Pixel) um weniger als 8 (5) schwankt; heller Boden: kein Block
    # unter L 38, unteres Band: 69 bis 92 % der Höhe, ohne Kronen und Schatten (kein Block unter L 36)
    fenster = lambda q: np.stack([q[i:q.shape[0] - 4 + i, j:q.shape[1] - 4 + j] for i in range(5) for j in range(5)])
    ganz_frei, W = fenster(f).all(0), fenster(L)
    ruhig = 100.0 * ((W.max(0) - W.min(0) < 8) & ganz_frei).sum() / max(ganz_frei.sum(), 1)
    spanne, tief = W.max(0) - W.min(0), W.min(0)
    anteil = lambda m, d: 100.0 * (m & (spanne < d)).sum() / max(m.sum(), 1)
    boden = ganz_frei & (tief >= 38)
    zeile = (np.arange(spanne.shape[0]) * 8 / h)[:, None]
    band = ganz_frei & (tief >= 36) & (zeile >= 0.69) & (zeile + 40 / h <= 0.92)
    kopf = L[:int(0.15 * len(L))]
    _, Hp, sp = lab_hue(disp[:h, :w])
    warm = 100.0 * ((Hp >= 30) & (Hp < 75) & (sp > 0.15) & (frei[:h, :w] > 0.99)).sum() / max((frei[:h, :w] > 0.99).sum(), 1)
    teil = lambda m: 100.0 * (m & f).sum() / n
    print('MESSUNG %s: L Median %.1f, mit Brett %.1f (10 %% %.1f, 90 %% %.1f, min %.1f) | unter L 12 %.1f %% | H 160–215 %.0f %%, 215–260 %.0f %%, '
          'warm je Pixel %.1f %% | ruhig %.0f %% | Kopfzeile L %.1f ± %.1f' % (name, np.median(v), ganz, *np.percentile(v, (10, 90)), v.min(), teil(L < 12),
          teil((H >= 160) & (H < 215)), teil((H >= 215) & (H < 260)), warm, ruhig, kopf.mean(), kopf.std()), flush=True)
    print('RINGE %s: unter 24 / 24–40 / 40–60 / darüber %.0f / %.0f / %.0f / %.0f %% | heller Boden (%.0f %% der Welt) unter 8 L %.0f %%, unter 5 L %.0f %% | unteres Band '
          'unter 5 L %.0f %% | Kopfzeile 95 %% unter L %.1f, Spanne 5–95 %% %.1f' % (name, teil(L < 24), teil((L >= 24) & (L < 40)), teil((L >= 40) & (L < 60)), teil(L >= 60),
          100.0 * boden.sum() / max(ganz_frei.sum(), 1), anteil(boden, 8), anteil(boden, 5), anteil(band, 5), np.percentile(kopf, 95), np.percentile(kopf, 95) - np.percentile(kopf, 5)), flush=True)


def kosten(name, w, h, fov, still=False):
    """Nahe Pflanzen im Bild: Instanzen, Dreiecke, Ecken (Hüllquader im Sichtfeld, wie cullInstances im Spiel)"""
    ob = bpy.data.objects.get('Fichten nah')
    vor = ob and bpy.data.collections.get(ob.get('vorlagen', ''))
    if not vor:
        return
    from mathutils import Euler
    me = ob.data
    n = len(me.vertices)
    get = lambda nm, k, dt: np.array([getattr(d, k)[:] if k == 'vector' else getattr(d, k) for d in me.attributes[nm].data], dt)
    pos = np.array([v.co[:] for v in me.vertices]); var, scl, rot = get('variant', 'value', int), get('scl', 'vector', float), get('rot', 'vector', float)
    tpl = sorted(vor.objects, key=lambda o: o.name)
    box = [np.array(o.bound_box) for o in tpl]
    tris = [sum(len(p.vertices) - 2 for p in o.data.polygons) for o in tpl]; ecken = [len(o.data.vertices) for o in tpl]
    i = t = e = 0
    tv = math.tan(math.radians(fov) / 2); th = tv * w / h
    M = np.array(sc.camera.matrix_world.inverted())
    for k in range(n):
        R = np.array(Euler(rot[k], 'XYZ').to_matrix())
        q = np.c_[(box[var[k]] * scl[k]) @ R.T + pos[k], np.ones(8)] @ M.T
        z = -q[:, 2]
        if (q[:, 0] > th * z).all() or (q[:, 0] < -th * z).all() or (q[:, 1] > tv * z).all() or (q[:, 1] < -tv * z).all() or (z < 0).all():
            continue
        i += 1; t += tris[var[k]]; e += ecken[var[k]]
    if not still:
        print('KOSTEN %s: %d von %d Instanzen im Bild, %d Dreiecke, %d Ecken' % (name, i, n, t, e), flush=True)
    return i, t, e


def malen(lin, w, h, fov):
    yy, xx = np.mgrid[0:h, 0:w]
    return anime.stylize(lin * S['belichtung'], h / fov, anime.sample(anime.paint_field(), xx / (8 * w), yy / (4 * h)))


def bild(ansicht, grad, name, ordner, schalter):
    w, h, fov = spielkamera(ansicht, grad, 2 if 'x2' in schalter else 1)
    nah = spiel_objekte()
    path = os.path.join(ordner, name + '.exr')
    for ob in nah:
        ob.visible_camera = True
    img, t = rendern(path)
    lin = img[..., :3]
    if 'scharf' in schalter and nah:
        for ob in nah:
            ob.visible_camera = False
        pano, t1 = rendern(path)
        # Deckung der nahen Dinge: alles andere als Aussparung (Holdout), Himmel durchsichtig
        for ob in nah:
            ob.visible_camera = True
        rest = [o for o in sc.objects if o not in nah and not o.is_holdout]
        for o in rest:
            o.is_holdout = True
        c = sc.cycles
        alt = (c.samples, c.max_bounces, c.use_denoising)
        sc.render.film_transparent = True; c.samples, c.max_bounces, c.use_denoising = 12, 0, False
        maske, t2 = rendern(path)
        sc.render.film_transparent = False; c.samples, c.max_bounces, c.use_denoising = alt
        for o in rest:
            o.is_holdout = False
        t += t1 + t2
        a = np.clip(maske[..., 3:4], 0, 1)
        scharf = anime.gamut(anime.shoulder(np.clip(anime.grade(srgb_encode(aces_game(lin * S['belichtung']))), 0, 1)))
        disp = malen(pano[..., :3], w, h, fov) * (1 - a) + scharf * a
    else:
        disp = malen(lin, w, h, fov)
    disp = anime.in_game(disp)
    if 'roh' in schalter:
        save_image(srgb_encode(aces_game(lin * S['belichtung'])), os.path.join(ordner, name + '_roh.png'))
    print('RENDERZEIT %s %d × %d: %.1f s' % (name, w, h, t), flush=True)
    lagen = brett(w, h, fov)
    kosten(name, w, h, fov)
    mit = disp
    for c, f in lagen:
        mit = mit * (1 - c[..., None]) + f * c[..., None]
    messen(name, disp, 1 - np.clip(sum(c for c, _ in lagen), 0, 1), np.median(lab_hue(mit)[0]))
    if 'brett' in schalter:
        disp = mit
    save_image(disp, os.path.join(ordner, name + '.png'))


if __name__ == '__main__':
    was, rest = argv[1], argv[2:]
    if was == 'bild':
        ansicht, grad, spp, name, ordner, *schalter = rest
        aufnahmen = [(ansicht, float(grad), name)]
    elif was == 'satz':
        spp, ordner, *schalter = rest
        aufnahmen = [(a, g, '%s_%03d' % (a, g)) for a, n in (('handy', 8), ('handyflach', 4), ('quer', 4)) for g in range(0, 360, 360 // n)]
        aufnahmen.append(('querflach', 0, 'querflach_000'))
    elif was == 'zaehlen':
        if 'Fichten nah' not in bpy.data.objects:
            raise SystemExit('zaehlen: diese Szene hat keine nahen Pflanzen (Instanzen)')
        for a in ('handy', 'handyquer'):
            w, h, fov, phi, r = ANSICHTEN[a]
            for p in np.linspace(phi, 1.50, 5):
                ANSICHTEN['_'] = (w, h, fov, p, r)
                z = [kosten('', *spielkamera('_', g), still=True) for g in range(0, 360, 15)]
                print('ZAEHLUNG %s Neigung %.2f: höchstens %d Instanzen, %d Dreiecke, %d Ecken' % (a, p, *np.max(z, 0)), flush=True)
        raise SystemExit(0)
    else:
        raise SystemExit('unbekannt: ' + was)
    os.makedirs(ordner, exist_ok=True)
    anime.OUT = ordner   # Zwischenbilder des Filters nicht nach out/<stil>
    setup(int(spp))
    for h in [float(a[6:]) for a in schalter if a.startswith('licht=')]:
        ob = next(o for o in sc.objects if o.type == 'LIGHT' and o.get('hauptlicht'))
        d = ob.matrix_world.to_3x3() @ Vector((0, 0, 1))
        f = math.cos(math.radians(h)) / math.hypot(d.x, d.y)
        ob.rotation_euler = Vector((d.x * f, d.y * f, math.sin(math.radians(h)))).to_track_quat('Z', 'Y').to_euler()
    for ansicht, grad, name in aufnahmen:
        bild(ansicht, grad, name, ordner, schalter)
    for f in ('_kuw_in.exr', '_kuw_out.exr'):
        if os.path.exists(os.path.join(ordner, f)):
            os.remove(os.path.join(ordner, f))
    print('FERTIG', len(aufnahmen), 'Bilder', flush=True)
