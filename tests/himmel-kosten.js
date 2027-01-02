// Kosten einer Skybox im Level: zählt Zeichenaufrufe, Dreiecke und Instanzen und misst die Zeit je Bild (mit readPixels
// abgeschlossen), voll, ohne Pinsel, ohne nahe Instanzen und ohne die übrigen durchsichtigen Ebenen. Wird über
// tests/screenshot.mjs in die Seite gegeben. Für Zeiten als alleiniger Lauf (ohne LEISE_ART) und zweimal:
//   GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=forest' sh tools/leise.sh timeout -k 30 420 \
//     node tests/screenshot.mjs kosten-forest 393 873 500 "$(cat tests/himmel-kosten.js)"
// Nur zum Zählen leicht (LEISE_ART=leicht vor sh): Dann laufen andere Läufe daneben, und die Zeiten gelten nicht.
// Gezählt wird die Ausgangsansicht, über alle Winkel tests/himmel-winkel.js.
// others erfasst alle durchsichtigen Netze mit eigener Reihenfolge (auch Sternpunkte und Überlagerungen des Bretts, in
// jeder Welt gleich): Die letzte Stufe stimmt als Unterschied zweier Welten, nicht als Absolutwert. Felsen
// (bakedMesh) und Fische bleiben darin sichtbar.
(async () => {
  const d = window.__prismaDebug;
  if (!window.__prisma.playing() && d.flow.state === 'story') d.zeige(0);
  while (!window.__prisma.playing()) await new Promise((r) => setTimeout(r, 50));
  await new Promise((r) => setTimeout(r, 4000));
  const R = d.renderer, gl = R.getContext(), px = new Uint8Array(4);
  const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const frame = () => composer.render(0.016);
  const N = 40;
  const measure = () => {
    for (let i = 0; i < 4; i++) frame();
    sync();
    const t0 = performance.now();
    for (let i = 0; i < N; i++) frame();
    sync();
    return +((performance.now() - t0) / N).toFixed(2);
  };
  const info = () => {
    R.info.autoReset = false; R.info.reset(); frame();
    const r = { calls: R.info.render.calls, tris: R.info.render.triangles, points: R.info.render.points };
    R.info.autoReset = true;
    return r;
  };
  const all = [], inst = [], others = [];
  const walk = (o) => { all.push(o); o.children.forEach(walk); };
  walk(composer.passes.find((p) => p.scene).scene);
  for (const o of all) {
    if (o.isInstancedMesh && o.userData.instances) inst.push(o);
    else if ((o.isMesh || o.isPoints) && o.visible && o.renderOrder !== 0 && o.renderOrder > -1000 && o.layers.mask !== 1) others.push(o);
  }
  const out = { himmel: d.skyTheme.current, puffer: R.getDrawingBufferSize(new THREE.Vector2()).toArray() };
  const m = inst.map((x) => ({ alle: x.userData.instances.length / 16, imBild: x.count,
    dreiecke: x.geometry.index.count / 3, ecken: x.geometry.attributes.position.count }));
  out.instanzen = { modelle: m.length, alle: m.reduce((s, x) => s + x.alle, 0), imBild: m.reduce((s, x) => s + x.imBild, 0),
    dreieckeImBild: m.reduce((s, x) => s + x.imBild * x.dreiecke, 0), eckenImBild: m.reduce((s, x) => s + x.imBild * x.ecken, 0) };
  out.speicher = { ...R.info.memory };
  measure();                                   // erster Durchgang wärmt auf (lag 0,9 ms höher)
  out.voll = { ...info(), ms: measure() };
  brushPass.setLevel(null);
  out.ohnePinsel = { ...info(), ms: measure() };
  for (const x of inst) x.visible = false;
  out.ohneInstanzen = { ...info(), ms: measure() };
  for (const o of others) o.visible = false;
  out.ohneUebrige = { ...info(), ms: measure() };
  for (const o of others) o.visible = true;
  for (const x of inst) x.visible = x.count > 0;
  brushPass.setLevel(undefined);
  return JSON.stringify(out);
})()
