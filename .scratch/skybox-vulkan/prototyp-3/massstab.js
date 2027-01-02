// Massstab am See (CSS-Pixel je Meter) und Lauf der Zeit (uTime gegen die Uhr)
const pr = (x, z) => { const v = new THREE.Vector3(x, see.position.y, z).project(cam); return [(v.x * 0.5 + 0.5) * 393, (1 - (v.y * 0.5 + 0.5)) * 873]; };
stelle(0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
const m = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
out.massstab = { hinten_x: m(pr(0, -12), pr(1, -12)), hinten_z: m(pr(0, -12), pr(0, -13)), vorn_x: m(pr(0, 9), pr(1, 9)), vorn_z: m(pr(0, 9), pr(0, 10)), mitte_x: m(pr(0, 0), pr(1, 0)),
  ortHinten: pr(0, -12), ortVorn: pr(0, 9), fov: cam.fov, zoom: rig.zoom, radius: rig.radius, basePhi: rig.basePhi };
const u0 = uZeit.value, t0 = performance.now();
await warte(3000);
out.zeit = { uTime: uZeit.value - u0, uhr: (performance.now() - t0) / 1000, bilder: window.__prisma.ticks };
return JSON.stringify(out);
