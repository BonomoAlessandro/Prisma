// Kosten der Ebenen einer Skybox im Level (eingeschleust über tests/screenshot.mjs): Zeichenaufrufe, Dreiecke,
// Zeit je Bild (mit readPixels abgeschlossen) mit und ohne nahe Instanzen, Pinsel, übrige Ebenen.
(async () => {
  const d = window.__prismaDebug;
  if (!window.__prisma.playing() && d.flow.state === 'story') d.zeige(0);
  while (!window.__prisma.playing()) await new Promise((r) => setTimeout(r, 50));
  await new Promise((r) => setTimeout(r, 4000));
  const R = d.renderer, gl = R.getContext(), px = new Uint8Array(4);
  const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const N = 40;
  const frame = () => composer.render(0.016);
  const measure = () => {
    for (let i = 0; i < 4; i++) frame(); sync();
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
  const sky = d.skyTheme;
  const inst = [], others = [];
  let scene = null;
  for (let o = d.camera; o; o = o.parent) scene = o;
  // die Szene über ein Objekt des Himmels finden: Wurzel eines InstancedMesh
  const roots = new Set();
  const all = [];
  const walk = (o) => { all.push(o); o.children.forEach(walk); };
  // composer: RenderPass hält die Szene
  const rp = composer.passes.find((p) => p.scene);
  walk(rp.scene);
  for (const o of all) {
    if (o.isInstancedMesh && o.userData.instances) inst.push(o);
    else if ((o.isMesh || o.isPoints) && o.renderOrder !== 0 && o.visible && o.renderOrder > -1000 && o.layers.mask !== 1) others.push(o);
  }
  const out = { himmel: sky.current, puffer: R.getDrawingBufferSize(new THREE.Vector2()).toArray(), pixelRatio: R.getPixelRatio(),
    mobil: typeof IS_MOBILE !== 'undefined' ? IS_MOBILE : null };
  out.instanzen = inst.map((m) => ({ alle: m.userData.instances.length / 16, imBild: m.count, dreieckeJeModell: m.geometry.index.count / 3,
    ecken: m.geometry.attributes.position.count }));
  out.instanzenSumme = { modelle: inst.length, alle: out.instanzen.reduce((s, m) => s + m.alle, 0),
    imBild: out.instanzen.reduce((s, m) => s + m.imBild, 0),
    dreieckeImBild: out.instanzen.reduce((s, m) => s + m.imBild * m.dreieckeJeModell, 0),
    eckenImBild: out.instanzen.reduce((s, m) => s + m.imBild * m.ecken, 0) };
  out.andere = others.map((o) => ({ art: o.isPoints ? 'Punkte' : 'Netz', ordnung: o.renderOrder, transparent: !!o.material.transparent,
    dreiecke: o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / (o.isPoints ? 1 : 3) }));
  out.speicher = { ...R.info.memory };
  out.voll = { ...info(), ms: measure() };
  brushPass.setLevel(null);
  out.ohnePinsel = { ...info(), ms: measure() };
  for (const m of inst) m.visible = false;
  out.ohnePinselOhneInstanzen = { ...info(), ms: measure() };
  for (const o of others) o.visible = false;
  out.nurPanoramaUndBrett = { ...info(), ms: measure() };
  for (const o of others) o.visible = true;
  for (const m of inst) m.visible = m.count > 0;
  brushPass.setLevel(undefined);
  out.wiederVoll = { ms: measure() };
  return JSON.stringify(out);
})()
