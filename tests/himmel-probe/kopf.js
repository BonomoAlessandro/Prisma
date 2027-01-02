// Kopf der Himmelsproben (lauf.mjs): wartet auf das Level, hält die Hauptschleife an, stellt die Kamera wie
// updateCamera (src/seite/kamera.js) mit dem Schwanken zur Zeit t, zeichnet ein Bild und liest es aus.
// ARG: Werte der Probe, EINTRAG: die Skybox im Register.
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const d = window.__prismaDebug;
// Stand der Daten, die die Seite wirklich geladen hat (mit PRISMA_SPIEL auch ein anderer als der im Repo)
const STAND = performance.getEntriesByType('resource').map((e) => e.name.match(/\/([a-z0-9-]+)\/base\.([0-9a-f]+)\.js/))
  .find((m) => m?.[1] === EINTRAG.id)?.[2] ?? null;
if (!window.__prisma.playing() && d.flow.state === 'story') d.zeige(0);
while (!window.__prisma.playing()) await warte(50);
await warte(ARG.warte ?? 4000);
const R = d.renderer, gl = R.getContext(), rig = d.cameraRig, cam = d.camera;
const spielDraw = draw; draw = () => {}; // das Spiel zeichnet nicht dazwischen
const alle = [];
(function walk(o) { alle.push(o); o.children.forEach(walk); })(composer.passes.find((p) => p.scene).scene);
const inst = alle.filter((o) => o.isInstancedMesh && o.userData.instances);
const fichten = inst.filter((x) => x.userData.instances.length / 16 > 1), kulisse = inst.filter((x) => x.userData.instances.length / 16 === 1);
const ebenen = alle.filter((o) => typeof o.userData.update === 'function' && o.children.some((c) => c.isInstancedMesh));
const ziel = new THREE.Vector3();
// Kamera wie updateCamera: gedreht um theta, geneigt um phi (gegen die Ausgangsansicht), Zeit t fürs Schwanken (null: ohne)
const stelle = (theta = 0, phi = 0, t = null, zoom = 1) => {
  const sw = t === null ? [0, 0, 0] : [Math.sin(t * 0.13) * 0.035, Math.sin(t * 0.21 + 1.3) * 0.018, Math.sin(t * 0.17 + 0.4) * 0.006];
  const th = rig.baseTheta + rig.turn + theta + sw[0], ph = rig.basePhi + rig.tilt + phi + sw[1];
  const r = rig.radius * rig.zoom * zoom * (1 + sw[2]);
  ziel.set(rig.lead * Math.sin(th), rig.lift, rig.lead * Math.cos(th));
  cam.position.set(ziel.x + r * Math.sin(ph) * Math.sin(th), ziel.y + r * Math.cos(ph), ziel.z + r * Math.sin(ph) * Math.cos(th));
  cam.lookAt(ziel); cam.updateMatrixWorld();
  stars.position.copy(cam.position);
};
let auswahlFest = false; // true: cullInstances nicht nachführen
const zeichne = () => { if (!auswahlFest) for (const e of ebenen) e.userData.update(0, 0); composer.render(1 / 30); };
const groesse = () => R.getDrawingBufferSize(new THREE.Vector2());
// Bild lesen: RGBA, Zeile 0 unten
const lies = (buf) => { const s = groesse(); R.setRenderTarget(null); buf ??= new Uint8Array(s.x * s.y * 4); gl.readPixels(0, 0, s.x, s.y, gl.RGBA, gl.UNSIGNED_BYTE, buf); return buf; };
const setzePR = (pr) => { R.setPixelRatio(pr); composer._pixelRatio = pr; onResize(); };
// Helligkeit (0 … 255, Rec. 709 auf den kodierten Werten)
const hell = (buf, out) => { const n = buf.length / 4; out ??= new Float32Array(n); for (let i = 0; i < n; i++) out[i] = 0.2126 * buf[i * 4] + 0.7152 * buf[i * 4 + 1] + 0.0722 * buf[i * 4 + 2]; return out; };
// als PNG merken (gekippt: Zeile 0 oben); ausschnitt [x, y, w, h] in Bildkoordinaten von oben, mal: ganzzahlig vergrössert
const merke = (name, buf, w, h, ausschnitt = null, mal = 1) => {
  const [ax, ay, aw, ah] = ausschnitt ?? [0, 0, w, h];
  const c = document.createElement('canvas'); c.width = aw; c.height = ah;
  const img = new ImageData(aw, ah);
  for (let y = 0; y < ah; y++) { const q = ((h - 1 - (ay + y)) * w + ax) * 4; img.data.set(buf.subarray(q, q + aw * 4), y * aw * 4); }
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
  c.getContext('2d').putImageData(img, 0, 0);
  if (mal === 1) { window.__bilder[name] = c.toDataURL('image/png'); return; }
  const g = document.createElement('canvas'); g.width = aw * mal; g.height = ah * mal;
  const x = g.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, g.width, g.height);
  window.__bilder[name] = g.toDataURL('image/png');
};
