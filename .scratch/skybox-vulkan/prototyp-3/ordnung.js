// Ändert «Panorama zuletzt» das Bild? Gleicher Zustand, gleiche Zeit, einmal Panorama zuerst, einmal zuletzt.
draw = () => {};
const phiF = rig.phiMax - rig.basePhi;
const lagen = { oben: [0, 0], mitte: [0.6, phiF * 0.5], flach: [0, phiF - 0.02], flach90: [Math.PI / 2, phiF - 0.02], flach200: [3.5, phiF - 0.02] };
const zust = { alt: {}, geteilt: { see: 'teilen', fels: 'neu', zungen: 'neu' } };
out.ordnung = {};
for (const [zn, z] of Object.entries(zust)) for (const [ln, [th, ph]] of Object.entries(lagen)) {
  stelle(th, ph, 1); setze(z); uZeit.value = 100;
  pano.renderOrder = -1000; composer.render(1 / 30); const a = lies();
  pano.renderOrder = 2; composer.render(1 / 30); const b = lies();
  pano.renderOrder = -1000;
  let n = 0, max = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d > 0) n++; if (d > max) max = d; }
  out.ordnung[`${zn} ${ln}`] = { verschieden: n, groessteAbweichung: max, bildpunkte: a.length / 4 };
}
setze({});
return JSON.stringify(out);
