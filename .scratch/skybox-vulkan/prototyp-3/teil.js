// Ist der geteilte See (deckender Kern + durchsichtiger Ring) dasselbe Bild wie die eine durchsichtige Scheibe?
draw = () => {};
const phiF = rig.phiMax - rig.basePhi;
const lagen = { oben: [0, 0], mitte: [0.6, phiF * 0.5], flach: [0, phiF - 0.02], flach90: [Math.PI / 2, phiF - 0.02] };
out.teil = {};
for (const [ln, [th, ph]] of Object.entries(lagen)) {
  stelle(th, ph, 1); uZeit.value = 100;
  setze({ see: 'p7zone', tropfen: false }); composer.render(1 / 30); const a = lies();
  for (const [n, z] of Object.entries({ 'nach dem Brett': { see: 'teilen', tropfen: false }, 'vor dem Panorama': { see: 'teilen', vor: true, tropfen: false } })) {
    setze(z); composer.render(1 / 30); const b = lies();
    let c = 0, max = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d > 2) c++; if (d > max) max = d; }
    out.teil[`${ln}, ${n}`] = { verschiedenUeber2: c, groessteAbweichung: max };
  }
}
const g = R.info.memory; out.speicher = { geometries: g.geometries, textures: g.textures };
setze({});
return JSON.stringify(out);
