# Vorschau aus Sicht der Spielkamera, auch Handy hochkant (wald_render.py kennt nur das Querformat 16:10), Ausgabe in
# einen eigenen Ordner. Aufruf:
#   blender -b <szene>.blend --python vorschau.py -- <stil> <format> <theta°> <phi-versatz> <spp> <name> <ausgabeordner> [GPU|CPU] [malen]
# format: handy (393×873, fov 44°, phi 0,46, Abstand 28) | quer (1440×900 halbiert, fov 32°, phi 0,86, Abstand 14,36)
import bpy, math, sys, os, time
import numpy as np
from mathutils import Vector
TOOLS = r'C:\workspace\custom\prisma\tools\blender'
sys.path.insert(0, TOOLS)
argv = sys.argv[sys.argv.index('--') + 1:]
stil, fmt, theta, dphi, spp, name, outdir = argv[0], argv[1], math.radians(float(argv[2])), float(argv[3]), int(argv[4]), argv[5], argv[6]
device = argv[7] if len(argv) > 7 else 'GPU'
paint = len(argv) > 8 and argv[8] == 'malen'
os.environ['WALD_STIL'] = stil
from wald_lib import aces_game, srgb_encode
from wald_io import save_image, load_exr
from stile import stil as style
S = style(stil)
os.makedirs(outdir, exist_ok=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
used = None
for t in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'):
    try:
        prefs.compute_device_type = t
    except TypeError:
        continue
    prefs.get_devices()
    devs = [d for d in prefs.devices if d.type == t]
    if devs:
        for d in prefs.devices:
            d.use = d.type == t
        used = (t, [d.name for d in devs])
        break
print('GERAET', used, 'gewählt', device, flush=True)
c = sc.cycles
c.device = device if used else 'CPU'
c.use_adaptive_sampling = True; c.adaptive_threshold = 0.015
c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = device == 'GPU' and bool(used)
c.max_bounces = 8; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2
c.volume_bounces = S.get('volumen', 2); c.transparent_max_bounces = 4; c.sample_clamp_indirect = 4.0
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'
sc.render.resolution_percentage = 100
if fmt == 'handy':
    w, h, fov, phi, r = 393, 873, 44.0, 0.46 + dphi, 28.0
else:
    w, h, fov, phi, r = 720, 450, 32.0, 0.86 + dphi, 14.36
lead = 0.35
tx, tz = lead * math.sin(theta), lead * math.cos(theta)
cx, cy, cz = tx + r * math.sin(phi) * math.sin(theta), r * math.cos(phi), tz + r * math.sin(phi) * math.cos(theta)
cam = bpy.data.objects['Spielkamera']
cam.data.sensor_fit = 'VERTICAL'; cam.data.angle_y = math.radians(fov)
cam.location = (cx, -cz, cy)
cam.rotation_euler = (Vector((tx, -tz, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.camera = cam
# was das Spiel selbst zeichnet, zeigt die Vorschau mit (im Panorama ist es für die Kamera ausgeblendet)
coll = bpy.data.collections.get('Spiel')
for ob in (list(coll.all_objects) if coll else [o for o in bpy.data.objects if o.name == 'Baeume nah']):
    ob.visible_camera = True
sc.render.resolution_x, sc.render.resolution_y = w, h
c.samples = spp
path = os.path.join(outdir, name + '.exr')
sc.render.filepath = path
t0 = time.time()
bpy.ops.render.render(write_still=True)
print('RENDERZEIT %s %s %d×%d %d spp: %.1f s' % (name, c.device, w, h, spp, time.time() - t0), flush=True)
lin = load_exr(path)[..., :3].astype(np.float64) * S['belichtung']
save_image(srgb_encode(aces_game(lin)), os.path.join(outdir, name + '.png'))
if paint:
    import anime
    anime.OUT = outdir   # Zwischenbilder des Kuwahara-Filters nicht nach tools/blender/out
    t0 = time.time()
    field = anime.paint_field()
    yy, xx = np.mgrid[0:h, 0:w]
    disp = anime.stylize(lin, h / fov, anime.sample(field, xx / (8 * w), yy / (4 * h)))
    save_image(anime.in_game(disp), os.path.join(outdir, name + '_gemalt.png'))
    print('GEMALT %.1f s' % (time.time() - t0), flush=True)
os.remove(path)
print('FERTIG', name, flush=True)
