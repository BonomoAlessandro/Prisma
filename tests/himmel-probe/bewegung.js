// Fehlbewegung: um wie viele Pixel bewegt sich ein Punkt des Panoramas (auf dem Netz) anders als der wahre Punkt (mit der
// wahren Tiefe), wenn die Kamera schwankt (Ruhe: theta ±0,035, phi ±0,018, Abstand ±0,6 %; hier von einem Ende zum
// andern), der Spieler um 10° dreht, um 0,1 rad neigt. Über zwölf Ansichten (phi: 0,3, 0,55 und 0,8 rad flacher als die
// Ausgangsansicht, je vier Drehungen), nach Bändern der wahren Tiefe ab 36 m und Klassen im Umkreis von 1°: vorn
// (dahinter etwas um über 15 % Ferneres, nichts um über 8 % Näheres), hinten (neben etwas um über 8 % Näherem), flaeche
// (der Rest). Werte je Klasse: [Punkte, Median, P90] in Pixeln des Puffers. alle: alle drei Klassen zusammen, mit dem
// Anteil der Punkte über 2 Pixel (in Prozent) als viertem Wert. Was der Spieler sieht, sagt «alle»: Am Rand vorn liegen
// nur Punkte an einem Sprung, auch wenn es fast keine mehr gibt. anteilSprung: Anteil der Punkte, die an einem
// Tiefensprung liegen (vorn und hinten), in Prozent. Werte: varianten { name: { blur, mesh, halt, tau } } (ohne
// wie im Spiel, siehe tiefe.js), phi, paar: [Grad, phi, Ausschnitt] für ein Bildpaar an den Enden des Schwankens.
const s = groesse(), W = s.x, H = s.y;
const out = { himmel: EINTRAG.id, stand: STAND, puffer: [W, H], nachbau, varianten: {} };
const rr = Math.round(TW / 360), Y0 = Math.round(TH * 92 / 180), Y1 = Math.round(TH * 125 / 180);
const kl = new Uint8Array(TW * TH);
for (let y = Y0; y < Y1; y++) for (let x = 0; x < TW; x++) { const i = y * TW + x, l = roh.src[i]; if (roh.himmel[i] || Math.exp(l) >= DMAX - 0.01 || Math.exp(l) < 36) continue;
  let fern = false, nah = false; for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) { const j = Math.min(TH - 1, Math.max(0, y + dy)) * TW + (x + dx + TW) % TW; const q = roh.src[j] - l; if (q > 0.14) fern = true; else if (q < -0.08) nah = true; }
  kl[i] = nah ? 2 : fern ? 1 : 3; }
const posen = { schwanken: [[-0.035, -0.018, 0.994], [0.035, 0.018, 1.006]], drehen10: [[-0.0873, 0, 1], [0.0873, 0, 1]], neigen01: [[0, -0.05, 1], [0, 0.05, 1]] };
const baender = [['36-45', 36, 45], ['45-60', 45, 60], ['60-88', 60, 88]];
const qq = (a, p) => { if (!a.length) return null; a.sort((m, n) => m - n); return +a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(1); };
const P = new THREE.Vector3(), Q = new THREE.Vector3();
for (const [vn, v] of Object.entries(ARG.varianten ?? { spiel: {} })) {
  const data = tiefeVon(v), [segU, segV] = v.mesh ?? MESH;
  const ecke = new Float32Array((segU + 1) * (segV + 1)); for (let i = 0; i <= segV; i++) for (let j = 0; j <= segU; j++) ecke[i * (segU + 1) + j] = Math.exp(probe(data, j / segU, i / segV));
  const aufNetz = (u, w) => { const x = u * segU, y = w * segV, j = Math.min(segU - 1, Math.floor(x)), i = Math.min(segV - 1, Math.floor(y)), fx = x - j, fy = y - i, o = i * (segU + 1) + j;
    return (ecke[o] * (1 - fx) + ecke[o + 1] * fx) * (1 - fy) + (ecke[o + segU + 1] * (1 - fx) + ecke[o + segU + 2] * fx) * fy; };
  const res = {};
  for (const [pn, [pa, pb]] of Object.entries(posen)) {
    const samm = {}; for (const k of ['vorn', 'hinten', 'flaeche', 'alle']) for (const [bn] of baender) samm[`${k} ${bn}`] = [];
    for (const phi of ARG.phi ?? [0.3, 0.55, 0.8]) for (const grad of [0, 90, 180, 270]) {
      const th = grad * Math.PI / 180, mats = [];
      for (const [dt, dp, zr] of [pa, pb]) { stelle(th + dt, phi + dp, null, zr); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); mats.push(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }
      for (let y = Y0; y < Y1; y++) for (let x = 0; x < TW; x++) { const i = y * TW + x; if (!kl[i]) continue;
        const dT = Math.exp(roh.src[i]), u = (x + 0.5) / TW, w = (y + 0.5) / TH, t = w * Math.PI, ph = (u - 0.5) * 2 * Math.PI;
        const bx = Math.sin(t) * Math.sin(ph), by = Math.sin(t) * Math.cos(ph), bz = Math.cos(t), dM = aufNetz(u, w);
        let ex = 0, ey = 0, ok = true;
        for (let k = 0; k < 2; k++) { P.set(MITTE.x + bx * dT, MITTE.y + bz * dT, MITTE.z - by * dT).applyMatrix4(mats[k]); if (Math.abs(P.x) > 1 || Math.abs(P.y) > 1 || P.z > 1) { ok = false; break; }
          Q.set(MITTE.x + bx * dM, MITTE.y + bz * dM, MITTE.z - by * dM).applyMatrix4(mats[k]); const sg = k ? 1 : -1; ex += sg * (Q.x - P.x) * W / 2; ey += sg * (Q.y - P.y) * H / 2; }
        if (!ok) continue;
        const band = baender.find((b) => dT >= b[1] && dT < b[2]); if (!band) continue;
        for (const k of [['', 'vorn', 'hinten', 'flaeche'][kl[i]], 'alle']) samm[`${k} ${band[0]}`].push(Math.hypot(ex, ey)); }
    }
    if (pn === 'schwanken') res.anteilSprung = Object.fromEntries(baender.map(([b]) => { const [v, h, f] = ['vorn', 'hinten', 'flaeche'].map((k) => samm[`${k} ${b}`].length); return [b, +((v + h) / (v + h + f) * 100).toFixed(1)]; }));
    res[pn] = Object.fromEntries(Object.entries(samm).map(([k, a]) => [k, [a.length, qq(a, 0.5), qq(a, 0.9),
      ...(k.startsWith('alle') && a.length ? [+(a.filter((q) => q > 2).length / a.length * 100).toFixed(1)] : [])]]));
  }
  out.varianten[vn] = res;
}
// Bildpaar: die beiden Enden des Schwankens, Ausschnitt oben
if (ARG.paar) { const [grad, phi, aus] = ARG.paar; let k = 0; for (const [dt, dp, zr] of posen.schwanken) { stelle(grad * Math.PI / 180 + dt, phi + dp, null, zr); zeichne(); merke(`schwanken${k++}`, lies(), W, H, aus); } }
return JSON.stringify(out);
