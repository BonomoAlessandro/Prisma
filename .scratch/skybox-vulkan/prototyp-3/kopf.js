// Kopf: wartet auf das Level, sucht die Netze des Vulkans, Helfer zum Messen, Stellen der Kamera und Lesen des Bilds.
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const d = window.__prismaDebug;
if (!window.__prisma.playing() && d.flow.state === 'story') d.zeige(0);
while (!window.__prisma.playing()) await warte(50);
await warte(ARG.warte ?? 4000);
const R = d.renderer, gl = R.getContext(), rig = d.cameraRig, cam = d.camera;
const alle = [];
(function walk(o) { alle.push(o); o.children.forEach(walk); })(composer.passes.find((p) => p.scene).scene);
const att = (o, n) => !!o.geometry?.attributes?.[n];
const see = alle.find((o) => o.isMesh && o.renderOrder === -900);
const fels = alle.find((o) => o.isMesh && o.renderOrder === -899);          // Lava am Fels (lavaShore)
const tropfen = alle.find((o) => o.isPoints && att(o, 'aVel'));              // Spritzer und Funken des Sees
const pano = alle.find((o) => o.isMesh && o.renderOrder === -1000 && o.parent?.visible);
const zungen = alle.find((o) => o.isMesh && att(o, 'aFlame'));
const schein = alle.find((o) => o.isMesh && att(o, 'aGlow'));
const glutfunken = alle.find((o) => o.isPoints && att(o, 'aEmber'));
const ebenen = pano.parent.children.filter((o) => o !== pano);
const brocken = ebenen.find((e) => !e.children.includes(see) && e !== zungen?.parent && e !== see.parent);
const uZeit = see.material.uniforms.uTime;
const px1 = new Uint8Array(4);
const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px1);
const frame = () => composer.render(0.016);
const NB = ARG.bilder ?? 40, RUNDEN = ARG.runden ?? 7;
const zeit = () => {
  for (let i = 0; i < 4; i++) frame();
  sync();
  const t0 = performance.now();
  for (let i = 0; i < NB; i++) frame();
  sync();
  return (performance.now() - t0) / NB;
};
const zaehle = () => {
  R.info.autoReset = false; R.info.reset(); frame();
  const r = { aufrufe: R.info.render.calls, dreiecke: R.info.render.triangles, punkte: R.info.render.points };
  R.info.autoReset = true;
  return r;
};
// Varianten reihum (RUNDEN Mal), je Variante der Median: Takt und Last treffen alle gleich
const miss = (varianten) => {
  for (const v of varianten) { v.an(); v.r = zaehle(); v.aus(); v.ms = []; }
  zeit();
  for (let k = 0; k < RUNDEN; k++) for (const v of varianten) { v.an(); v.ms.push(zeit()); v.aus(); }
  return Object.fromEntries(varianten.map((v) => {
    const s = v.ms.sort((a, b) => a - b);
    return [v.name, { ms: +s[RUNDEN >> 1].toFixed(3), von: +s[0].toFixed(3), bis: +s[RUNDEN - 1].toFixed(3), aufrufe: v.r.aufrufe }];
  }));
};
const ohne = (name, list) => ({ name, an: () => { for (const e of list) e.visible = false; }, aus: () => { for (const e of list) e.visible = true; } });
// Kamera wie updateCamera, ohne Schwanken: gedreht um theta, geneigt um phi (gegen die Ausgangsansicht)
const ziel = new THREE.Vector3();
const stelle = (theta = 0, phi = 0, zoom = 1) => {
  const th = rig.baseTheta + rig.turn + theta, ph = rig.basePhi + rig.tilt + phi;
  const r = rig.radius * rig.zoom * zoom;
  ziel.set(rig.lead * Math.sin(th), rig.lift, rig.lead * Math.cos(th));
  cam.position.set(ziel.x + r * Math.sin(ph) * Math.sin(th), ziel.y + r * Math.cos(ph), ziel.z + r * Math.sin(ph) * Math.cos(th));
  cam.lookAt(ziel); cam.updateMatrixWorld();
  stars.position.copy(cam.position);
};
const groesse = () => R.getDrawingBufferSize(new THREE.Vector2());
const lies = () => { const s = groesse(); R.setRenderTarget(null); const buf = new Uint8Array(s.x * s.y * 4); gl.readPixels(0, 0, s.x, s.y, gl.RGBA, gl.UNSIGNED_BYTE, buf); return buf; };
// Bild in eine Leinwand (gekippt: Zeile 0 oben), Ausschnitt [x, y, w, h] von oben
const leinwand = (buf, w, h, ausschnitt = null) => {
  const [ax, ay, aw, ah] = ausschnitt ?? [0, 0, w, h];
  const c = document.createElement('canvas'); c.width = aw; c.height = ah;
  const img = new ImageData(aw, ah);
  for (let y = 0; y < ah; y++) { const q = ((h - 1 - (ay + y)) * w + ax) * 4; img.data.set(buf.subarray(q, q + aw * 4), y * aw * 4); }
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
  c.getContext('2d').putImageData(img, 0, 0);
  return c;
};
// mehrere Leinwände nebeneinander (Zeilen von Listen), mit Beschriftung
const blatt = (zeilen, titel = []) => {
  const zw = 8, kopf = 26;
  const W = Math.max(...zeilen.map((z) => z.reduce((s, c) => s + c.width + zw, zw)));
  const H = zeilen.reduce((s, z) => s + Math.max(...z.map((c) => c.height)) + zw + kopf, zw);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.fillStyle = '#202024'; x.fillRect(0, 0, W, H);
  x.font = '18px sans-serif'; x.fillStyle = '#ffffff';
  let y = zw;
  zeilen.forEach((z, i) => {
    x.fillText(titel[i] ?? '', zw, y + 18);
    y += kopf;
    let xx = zw;
    for (const b of z) { x.drawImage(b, xx, y); xx += b.width + zw; }
    y += Math.max(...z.map((b) => b.height)) + zw;
  });
  return c;
};
const merke = (name, c) => { window.__bilder[name] = c.toDataURL('image/png'); };
const out = { himmel: d.skyTheme.current, puffer: groesse().toArray(), fehler: [] };
