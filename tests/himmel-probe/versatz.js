// Fehlversatz im Standbild: um wie viele Pixel liegt ein Punkt des Panoramas (25 bis 88 m) neben dem Ort, an dem er mit
// seiner wahren Tiefe läge. Klassen und Form der Werte wie bewegung.js. Schreibt dazu je Ansicht ein Bild.
// Werte: varianten wie bewegung.js; ansichten und bilder: [Name, Grad, phi] (bilder: nur diese zeichnen); ausschnitt
// [x, y, Breite, Höhe] und mal (vergrössern) für die Bilder.
const s = groesse(), W = s.x, H = s.y;
const out = { himmel: EINTRAG.id, stand: STAND, tiefenbild: [TW, TH], puffer: [W, H], nachbau, varianten: {} };
const ansichten = ARG.ansichten ?? [['mittel000', 0, 0.3], ['flach000', 0, 0.55], ['flach120', 120, 0.55], ['flach240', 240, 0.55], ['tief000', 0, 0.8]];
// Klassen einmal
const rr = Math.round(TW / 360), Y0 = Math.round(TH * 92 / 180), Y1 = Math.round(TH * 125 / 180);
const kl = new Uint8Array(TW * TH); // 1 vorn, 2 hinten, 3 flaeche
for (let y = Y0; y < Y1; y++) for (let x = 0; x < TW; x++) { const i = y * TW + x, l = roh.src[i]; if (roh.himmel[i] || Math.exp(l) >= DMAX - 0.01 || Math.exp(l) < 25) continue;
  let fern = false, nah = false; for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) { const j = Math.min(TH - 1, Math.max(0, y + dy)) * TW + (x + dx + TW) % TW; const q = roh.src[j] - l; if (q > 0.14) fern = true; else if (q < -0.08) nah = true; }
  kl[i] = nah ? 2 : fern ? 1 : 3; }
const q = (a, p) => { if (!a.length) return null; a.sort((m, n) => m - n); return +a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(1); };
const versatz = (data, mesh = MESH) => {
  const [segU, segV] = mesh, r = {};
  const ecke = new Float32Array((segU + 1) * (segV + 1)); for (let i = 0; i <= segV; i++) for (let j = 0; j <= segU; j++) ecke[i * (segU + 1) + j] = Math.exp(probe(data, j / segU, i / segV));
  const aufNetz = (u, v) => { const x = u * segU, y = v * segV, j = Math.min(segU - 1, Math.floor(x)), i = Math.min(segV - 1, Math.floor(y)), fx = x - j, fy = y - i, o = i * (segU + 1) + j;
    return (ecke[o] * (1 - fx) + ecke[o + 1] * fx) * (1 - fy) + (ecke[o + segU + 1] * (1 - fx) + ecke[o + segU + 2] * fx) * fy; };
  const P = new THREE.Vector3(), Q = new THREE.Vector3();
  const alle = { 1: [], 2: [], 3: [] };
  for (const [name, grad, phi] of ansichten) {
    stelle(grad * Math.PI / 180, phi); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    const k = { 1: [], 2: [], 3: [] };
    for (let y = Y0; y < Y1; y++) for (let x = 0; x < TW; x++) { const i = y * TW + x; if (!kl[i]) continue;
      const dT = Math.exp(roh.src[i]), u = (x + 0.5) / TW, v = (y + 0.5) / TH, th = v * Math.PI, ph = (u - 0.5) * 2 * Math.PI;
      const bx = Math.sin(th) * Math.sin(ph), by = Math.sin(th) * Math.cos(ph), bz = Math.cos(th);
      P.set(MITTE.x + bx * dT, MITTE.y + bz * dT, MITTE.z - by * dT).project(cam);
      if (Math.abs(P.x) > 1 || Math.abs(P.y) > 1 || P.z > 1) continue;
      const dM = aufNetz(u, v);
      Q.set(MITTE.x + bx * dM, MITTE.y + bz * dM, MITTE.z - by * dM).project(cam);
      const e = Math.hypot((P.x - Q.x) * W / 2, (P.y - Q.y) * H / 2); k[kl[i]].push(e); alle[kl[i]].push(e); }
    r[name] = { vorn: [k[1].length, q(k[1], 0.5), q(k[1], 0.9)], hinten: [k[2].length, q(k[2], 0.5), q(k[2], 0.9)], flaeche: [k[3].length, q(k[3], 0.5), q(k[3], 0.9)] };
  }
  r.alleAnsichten = { vorn: [alle[1].length, q(alle[1], 0.5), q(alle[1], 0.9)], hinten: [alle[2].length, q(alle[2], 0.5), q(alle[2], 0.9)], flaeche: [alle[3].length, q(alle[3], 0.5), q(alle[3], 0.9)] };
  return r;
};
for (const [vn, v] of Object.entries(ARG.varianten ?? { spiel: {} })) {
  const data = tiefeVon(v);
  pano.geometry = netz(data, v.mesh);
  out.varianten[vn] = { werte: v, ecken: pano.geometry.attributes.position.count, versatz_n_median_p90: versatz(data, v.mesh) };
  for (const [name, grad, phi] of (ARG.bilder ?? ansichten)) { stelle(grad * Math.PI / 180, phi); zeichne(); merke(`${vn}_${name}`, lies(), W, H, ARG.ausschnitt, ARG.mal ?? 1); }
}
pano.geometry = geoAlt;
return JSON.stringify(out);
