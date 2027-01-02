// Anteile der Ebenen einer Skybox an der Bildzeit, in den Lagen «oben» (Ausgangsansicht) und «flach» (so flach, wie die
// Kamera geht): voll, ohne alle Ebenen der Skybox («Welt ohne Ebenen») und ohne je eine davon, in der Reihenfolge des
// Registers. Die Varianten laufen reihum (RUNDEN Mal), je Variante zählt der Median; so treffen Takt und Last alle
// gleich. Ergänzt tests/himmel-kosten.js (gleiche Messweise: 40 Bilder, mit readPixels abgeschlossen). Allein laufen lassen:
//   GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=volcano' sh tools/leise.sh timeout -k 30 600 \
//     node tests/screenshot.mjs anteile-volcano 393 873 500 "$(cat tests/himmel-anteile.js)"
// Ebenen mit userData.probe (Stufen, die eine Probe an der Ebene umschaltet) gibt es nur in Proben, sonst nirgends.
(async () => {
  // Das Spiel löscht das Register nach dem Start: hier frisch aus der Datei
  const register = async () => { const g = {}; new Function('globalThis', await (await fetch('backgrounds/skies.js')).text())(g); return g.PRISMA_SKIES; };
  const RUNDEN = 7, N = 40;
  const d = window.__prismaDebug, warte = (ms) => new Promise((r) => setTimeout(r, ms));
  if (!window.__prisma.playing() && d.flow.state === 'story') d.zeige(0);
  while (!window.__prisma.playing()) await warte(50);
  await warte(4000);
  const R = d.renderer, gl = R.getContext(), px = new Uint8Array(4);
  const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const frame = () => composer.render(0.016);
  const zeit = () => {
    for (let i = 0; i < 4; i++) frame();
    sync();
    const t0 = performance.now();
    for (let i = 0; i < N; i++) frame();
    sync();
    return (performance.now() - t0) / N;
  };
  const zaehle = () => {
    R.info.autoReset = false; R.info.reset(); frame();
    const r = { aufrufe: R.info.render.calls, dreiecke: R.info.render.triangles, punkte: R.info.render.points };
    R.info.autoReset = true;
    return r;
  };
  let pano = null;
  composer.passes.find((p) => p.scene).scene.traverse((o) => { if (o.isMesh && o.renderOrder === -1000 && o.parent?.visible) pano = o; });
  const ebenen = pano.parent.children.filter((o) => o !== pano);
  const eintrag = (await register()).find((s) => s.id === d.skyTheme.current);
  const name = (i) => `${i} ${eintrag.layers[i].type}${eintrag.layers[i].data ? ` ${eintrag.layers[i].data}` : ''}`;
  const out = { himmel: d.skyTheme.current, stand: eintrag.rev, puffer: R.getDrawingBufferSize(new THREE.Vector2()).toArray(),
    speicher: { ...R.info.memory }, ebenen: ebenen.length };
  out.netze = ebenen.map((e, i) => {
    const r = { ebene: name(i), netze: 0, ecken: 0, dreiecke: 0, punkte: 0 };
    e.traverse((o) => {
      if (!o.geometry) return;
      const n = o.geometry.attributes.position.count;
      r.netze++;
      if (o.isPoints) r.punkte += n;
      else { r.ecken += n; r.dreiecke += (o.geometry.index ? o.geometry.index.count : n) / 3; }
    });
    return r;
  });
  const miss = (varianten) => {
    for (const v of varianten) { v.an(); v.r = zaehle(); v.aus(); v.ms = []; }
    zeit();
    for (let k = 0; k < RUNDEN; k++) for (const v of varianten) { v.an(); v.ms.push(zeit()); v.aus(); }
    return Object.fromEntries(varianten.map((v) => {
      const s = v.ms.sort((a, b) => a - b);
      return [v.name, { ms: +s[RUNDEN >> 1].toFixed(3), von: +s[0].toFixed(3), bis: +s[RUNDEN - 1].toFixed(3), ...v.r }];
    }));
  };
  const ohne = (n, list) => ({ name: n, an: () => { for (const e of list) e.visible = false; }, aus: () => { for (const e of list) e.visible = true; } });
  const varianten = () => [{ name: 'voll', an() {}, aus() {} }, ohne('ohne Ebenen', ebenen),
    ...(ebenen.length > 1 ? ebenen.map((e, i) => ohne(`ohne ${name(i)}`, [e])) : [])];
  out.oben = miss(varianten());
  cameraRig.goalPhi = cameraRig.phiMax - cameraRig.basePhi;
  await warte(3500);
  out.flach = miss(varianten());
  cameraRig.goalPhi = 0;
  return JSON.stringify(out);
})()
