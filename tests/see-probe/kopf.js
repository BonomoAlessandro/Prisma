// Kopf der Proben zum Lavasee (lauf.mjs fügt ihn vor das Skript der Probe): wartet auf das Level, sucht die Netze des Sees,
// stellt die Kamera wie updateCamera ohne Schwanken, zeichnet zu einer festen Spielzeit und liest das Bild. Läuft mit dem
// See als einer Scheibe (alte Fassung) wie mit Kern und Ring.
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const d = window.__prismaDebug;
if (!window.__prisma.playing() && d.flow.state === 'story') d.zeige(0);
while (!window.__prisma.playing()) await warte(50);
await warte(ARG.warte ?? 3000);
const R = d.renderer, gl = R.getContext(), rig = d.cameraRig, cam = d.camera;
const alle = [];
(function walk(o) { alle.push(o); o.children.forEach(walk); })(composer.passes.find((p) => p.scene).scene);
const see = alle.filter((o) => o.isMesh && o.material?.uniforms?.uBursts);          // Scheibe bzw. Kern und Ring
const fels = alle.find((o) => o.isMesh && o.renderOrder === -899);                   // Lava am Fels (lavaShore)
const tropfen = alle.find((o) => o.isPoints && o.geometry.attributes.aVel);           // Spritzer und Funken des Sees
if (!see.length && !ARG.ohneSee) throw new Error('kein Lavasee im Bild (lavaPool)');
// ohneSee (nur bilder): andere Himmel, etwa um zwei Stände zu vergleichen; die Spielzeit hält dann ?t= fest
const uZeit = see[0]?.material.uniforms.uTime ?? { value: 0 };
const pano = alle.find((o) => o.isMesh && o.renderOrder === -1000 && o.parent?.visible);

const ziel = new THREE.Vector3();
/** Kamera wie updateCamera, ohne Schwanken: um theta gedreht, um phi geneigt (gegen die Ausgangsansicht) */
const stelle = (theta = 0, phi = 0, zoom = 1) => {
  const th = rig.baseTheta + rig.turn + theta, ph = rig.basePhi + rig.tilt + phi;
  const r = rig.radius * rig.zoom * zoom;
  ziel.set(rig.lead * Math.sin(th), rig.lift, rig.lead * Math.cos(th));
  cam.position.set(ziel.x + r * Math.sin(ph) * Math.sin(th), ziel.y + r * Math.cos(ph), ziel.z + r * Math.sin(ph) * Math.cos(th));
  cam.lookAt(ziel); cam.updateMatrixWorld();
  stars.position.copy(cam.position);
};
const flach = rig.phiMax - rig.basePhi;
const groesse = R.getDrawingBufferSize(new THREE.Vector2()), Wp = groesse.x, Hp = groesse.y, CSS = Wp / window.innerWidth;
const lies = () => { R.setRenderTarget(null); const buf = new Uint8Array(Wp * Hp * 4); gl.readPixels(0, 0, Wp, Hp, gl.RGBA, gl.UNSIGNED_BYTE, buf); return buf; };
/** Bild zur Spielzeit t in der Lage [theta, phi, zoom] (RGBA, Zeile 0 unten) */
const bild = (t, lage) => { stelle(...lage); uZeit.value = t; composer.render(1 / 30); return lies(); };
const zeige = (list, an) => { for (const o of list) if (o) o.visible = an; };
/**
 * Seefläche als Maske: Pixel, die der See ändert (mit und ohne ihn, Summe der Kanäle über ab). Gleich wie die Maske, mit
 * der die Sollwerte entstanden sind; Kruste, die so dunkel ist wie der Grund darunter, fällt heraus.
 */
const seeMaske = (t, lage, ab = 4) => {
  const mit = bild(t, lage);
  zeige([...see, fels, tropfen], false);
  const ohne = bild(t, lage);
  zeige([...see, fels, tropfen], true);
  const m = new Uint8Array(Wp * Hp);
  for (let i = 0; i < Wp * Hp; i++) {
    const q = i * 4;
    if (Math.abs(mit[q] - ohne[q]) + Math.abs(mit[q + 1] - ohne[q + 1]) + Math.abs(mit[q + 2] - ohne[q + 2]) > ab) m[i] = 1;
  }
  return m;
};
/** Bild in eine Leinwand (gekippt: Zeile 0 oben), ausschnitt [x, y, b, h] von oben */
const leinwand = (buf, ausschnitt = null) => {
  const [ax, ay, aw, ah] = ausschnitt ?? [0, 0, Wp, Hp];
  const c = document.createElement('canvas'); c.width = aw; c.height = ah;
  const img = new ImageData(aw, ah);
  for (let y = 0; y < ah; y++) { const q = ((Hp - 1 - (ay + y)) * Wp + ax) * 4; img.data.set(buf.subarray(q, q + aw * 4), y * aw * 4); }
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
  c.getContext('2d').putImageData(img, 0, 0);
  return c;
};
const merke = (name, c) => { window.__bilder[name] = c.toDataURL('image/png'); };
const out = { himmel: d.skyTheme.current, puffer: [Wp, Hp], netzeDesSees: see.length };
