// Ecken und Dreiecke der nahen Instanzen einer Skybox über alle Ansichten: 120 Drehungen × 10 Neigungen, je bei Zoom 1,
// ganz herausgezoomt und ganz herangezoomt, mit dem höchsten Wert je Zoom und der Zahl der Ansichten über der Grenze
// (tests/himmel-kosten.js zählt nur die Ausgangsansicht). Zählt wie cullInstances (Hüllquader im Sichtfeld) und stellt die
// Kamera wie updateCamera, ohne ihr leichtes Schwanken und ohne den Halt vor dem Land (camera.stops und camera.top: dort
// steht sie im Spiel näher). Zur Kontrolle muss ausgang zu spiel passen. Wird über tests/screenshot.mjs in die Seite
// gegeben, misst keine Zeiten (leichter Lauf); hochkant mit 393 873:
//   GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=forest' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 420 \
//     node tests/screenshot.mjs winkel-forest 844 390 500 "$(cat tests/himmel-winkel.js)"
(async () => {
  const GRENZE = 50000; // Ecken im Bild, bei Zoom 1 (Spec .scratch/skybox-wald/, Kostenrahmen)
  const d = window.__prismaDebug;
  if (!window.__prisma.playing() && d.flow.state === 'story') d.zeige(0);
  while (!window.__prisma.playing()) await new Promise((r) => setTimeout(r, 50));
  await new Promise((r) => setTimeout(r, 4000));
  const rig = d.cameraRig, cam = d.camera;
  const all = [];
  const walk = (o) => { all.push(o); o.children.forEach(walk); };
  walk(composer.passes.find((p) => p.scene).scene);
  const inst = all.filter((o) => o.isInstancedMesh && o.userData.instances);
  const m = new THREE.Matrix4();
  const sets = inst.map((x) => {
    x.updateMatrixWorld();
    const a = x.userData.instances, n = a.length / 16;
    return { ecken: x.geometry.attributes.position.count, dreiecke: x.geometry.index.count / 3, imSpiel: x.count, alle: n,
      boxes: Array.from({ length: n }, (_, i) => x.geometry.boundingBox.clone().applyMatrix4(m.fromArray(a, i * 16).premultiply(x.matrixWorld))) };
  });
  const frustum = new THREE.Frustum(), vp = new THREE.Matrix4();
  const zaehle = () => {
    cam.updateMatrixWorld();
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let e = 0, t = 0, n = 0;
    for (const s of sets) for (const b of s.boxes) if (frustum.intersectsBox(b)) { e += s.ecken; t += s.dreiecke; n++; }
    return { e, t, n };
  };
  const out = { himmel: d.skyTheme.current, fenster: [innerWidth, innerHeight], fov: cam.fov,
    rig: { basePhi: rig.basePhi, radius: rig.radius, zoom: rig.zoom, userZoom: rig.userZoom, lead: rig.lead, lift: rig.lift,
      up: rig.limitsPhiUp, phiMax: rig.phiMax, zoomMin: rig.zoomMin, zoomMax: rig.zoomMax, cube: rig.cube },
    modelle: sets.map((s) => ({ ecken: s.ecken, dreiecke: s.dreiecke, alle: s.alle, imSpiel: s.imSpiel })) };
  out.spiel = { ecken: sets.reduce((s, x) => s + x.imSpiel * x.ecken, 0), dreiecke: sets.reduce((s, x) => s + x.imSpiel * x.dreiecke, 0) };
  out.ausgang = zaehle(); // Kontrolle: muss zu spiel passen
  const pos0 = cam.position.clone(), quat0 = cam.quaternion.clone();
  const ziel = new THREE.Vector3();
  const stelle = (theta, phi, zoom) => {
    const r = rig.radius * rig.zoom * zoom;
    ziel.set(rig.lead * Math.sin(theta), rig.lift, rig.lead * Math.cos(theta));
    cam.position.set(ziel.x + r * Math.sin(phi) * Math.sin(theta), ziel.y + r * Math.cos(phi), ziel.z + r * Math.sin(phi) * Math.cos(theta));
    cam.lookAt(ziel);
  };
  const phis = [];
  const p0 = rig.basePhi - rig.limitsPhiUp, p1 = rig.phiMax;
  for (let i = 0; i <= 8; i++) phis.push(p0 + (p1 - p0) * i / 8);
  phis.push(rig.basePhi);
  out.zoom = {};
  for (const zoom of [1, rig.zoomMax, rig.zoomMin]) {
    let max = { e: 0 }, maxT = { t: 0 }, ueber = 0, n = 0;
    const jePhi = {};
    for (const phi of phis) {
      let mp = 0;
      for (let g = 0; g < 360; g += 3) {
        stelle(g * Math.PI / 180, phi, zoom);
        const z = zaehle();
        n++;
        if (z.e > GRENZE) ueber++;
        if (z.e > mp) mp = z.e;
        if (z.e > max.e) max = { ...z, grad: g, phi: +phi.toFixed(3) };
        if (z.t > maxT.t) maxT = { ...z, grad: g, phi: +phi.toFixed(3) };
      }
      jePhi[phi.toFixed(2)] = mp;
    }
    stelle(0, rig.basePhi, zoom);
    out.zoom[zoom] = { ausgang: zaehle(), hoechstEcken: max, hoechstDreiecke: maxT, ansichten: n, ueberGrenze: ueber, jePhi };
  }
  cam.position.copy(pos0); cam.quaternion.copy(quat0); cam.updateMatrixWorld();
  return JSON.stringify(out);
})()
