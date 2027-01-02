// Feuer am Hang: was die 966 Flammen, 130 Scheine und 650 Funken kosten, wie viele im Bild sind und wie viel Fläche sie
// decken; dazu die Flammen vierfach (3864), um die Kosten je Flamme zu sehen. Flach, vier Richtungen. Allein laufen lassen.
const [ebBrocken, ebSee, ebFeuer] = ebenen;
const kopien = [1, 2, 3].map((k) => { const m = new THREE.Mesh(zungen.geometry, zungen.material); m.position.set(0.9 * k, 0, 0.6 * k); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; zungen.parent.add(m); return m; });
const mal4 = (neu) => ({ name: `Flammen × 4 (3864)${neu ? ', Rauschen aus Textur' : ''}`,
  an: () => { setze({ zungen: neu ? 'neu' : undefined }); for (const m of kopien) { m.material = neu ? zungenNeu : zungenAlt; m.visible = true; } },
  aus: () => { for (const m of kopien) m.visible = false; setze({}); } });
const reihe = () => [
  variante('voll (alt)', {}),
  ohne('Welt ohne Ebenen', ebenen),
  ohne('ohne fireNests ganz', [ebFeuer]),
  ohne('ohne Flammen (966)', [zungen]),
  ohne('ohne Schein der Nester (130)', [schein]),
  ohne('ohne Funken der Nester (650)', [glutfunken]),
  variante('Flammen neu (Rauschen aus Textur)', { zungen: 'neu' }),
  mal4(false), mal4(true),
  variante('voll (alt), Wiederholung', {}),
];
// Flammen im Bild und ihre Fläche (Rechteck der Flamme, ohne Verdeckung), in Anteilen des Bilds
const zaehleFlammen = () => {
  const P = zungen.geometry.attributes.position.array, F = zungen.geometry.attributes.aFlame.array, n = P.length / 12;
  const sh = /float h = aFlame\.x \* flick \* 1\.15 \* ([0-9.]+), w = aFlame\.y \* 2\.0 \* ([0-9.]+)/.exec(zungenAlt.vertexShader);
  const kh = 0.8 * 1.15 * +sh[1], kw = 2.0 * +sh[2];
  cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  const v = new THREE.Vector3(), o = new THREE.Vector3();
  let imBild = 0, flaeche = 0, hoehen = [];
  for (let i = 0; i < n; i++) {
    v.set(P[i * 12], P[i * 12 + 1], P[i * 12 + 2]); const tief = v.clone().applyMatrix4(cam.matrixWorldInverse).z;
    v.project(cam);
    if (tief > -0.5 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue;
    o.set(P[i * 12], P[i * 12 + 1] + F[i * 12] * kh, P[i * 12 + 2]).project(cam);
    const hPx = Math.abs(o.y - v.y) * 0.5 * 873, wPx = hPx * (F[i * 12 + 1] * kw) / (F[i * 12] * kh);
    imBild++; flaeche += hPx * wPx; hoehen.push(hPx * 0.55);   // sichtbare Flamme: gut die halbe Fläche hoch
  }
  hoehen.sort((a, b) => a - b);
  return { flammen: n, imBild, flaecheAnteil: +(flaeche / (393 * 873)).toFixed(4), hoeheCss: [hoehen[Math.floor(hoehen.length * 0.1)], hoehen[hoehen.length >> 1], hoehen[Math.floor(hoehen.length * 0.9)]].map((x) => +(x ?? 0).toFixed(1)) };
};
out.lagen = {};
try {
  for (const w of ARG.winkel ?? [0, 90, 180, 270]) {
    cameraRig.goalTheta = w * Math.PI / 180; cameraRig.goalPhi = cameraRig.phiMax - cameraRig.basePhi;
    await warte(3500);
    out.lagen[`flach ${w}`] = { ...zaehleFlammen(), zeiten: miss(reihe()) };
  }
} catch (e) { out.fehler.push(String(e && e.stack || e).slice(0, 600)); }
cameraRig.goalPhi = 0; cameraRig.goalTheta = 0;
setze({});
return JSON.stringify(out);
