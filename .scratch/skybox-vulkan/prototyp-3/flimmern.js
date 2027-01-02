// Flimmern des Sees in der flachen Sicht unter dem Schwanken der Kamera (Lehre aus dem Wald): Zeit der Ebenen angehalten,
// 60 Bilder Schwanken (2 s), je Pixel des Sees die zweite Differenz der Helligkeit über die Zeit (Ruck: gleichmässige
// Bewegung gibt wenig, Flimmern viel) und der Anteil der Pixel mit mindestens vier Sprüngen über 12 (von 255), getrennt
// nach fernem, mittlerem und nahem Drittel des Sees. Leichter Lauf.
draw = () => {};
const [ebBrocken, ebSee, ebFeuer] = ebenen;
const s = groesse(), Wp = s.x, Hp = s.y, T0 = ARG.t0 ?? 100, NBI = 60;
const phi = rig.phiMax - rig.basePhi;
const schwank = (k) => { const t = 40 + k / 30; return [Math.sin(t * 0.13) * 0.035, Math.sin(t * 0.21 + 1.3) * 0.018, 1 + Math.sin(t * 0.17 + 0.4) * 0.006]; };
const bild = (z, k) => { const [a, b, c] = schwank(k); stelle((ARG.theta ?? 0) + a, phi + b - 0.02, c); setze(z); uZeit.value = T0; composer.render(1 / 30); return lies(); };
const hell = (b) => { const o = new Float32Array(Wp * Hp); for (let i = 0; i < Wp * Hp; i++) o[i] = 0.2126 * b[i * 4] + 0.7152 * b[i * 4 + 1] + 0.0722 * b[i * 4 + 2]; return o; };
// Maske des Sees (mittleres Bild), Drittel nach Bildzeile
const a0 = bild({ tropfen: false, fels: false }, 30); see.visible = false; composer.render(1 / 30); const b0 = lies(); see.visible = true;
const maske = new Uint8Array(Wp * Hp); let yMin = Hp, yMax = 0;
for (let y = 0; y < Hp; y++) for (let x = 0; x < Wp; x++) { const i = y * Wp + x; if (Math.abs(a0[i * 4] - b0[i * 4]) + Math.abs(a0[i * 4 + 1] - b0[i * 4 + 1]) > 6) { maske[i] = 1; if (y < yMin) yMin = y; if (y > yMax) yMax = y; } }
// Zeile 0 ist unten (readPixels): oben im Bild (fern) sind die grossen y
const drittel = (y) => { const f = (y - yMin) / Math.max(1, yMax - yMin); return f > 0.75 ? 0 : f > 0.45 ? 1 : 2; };
out.flimmern = {};
const zust = { alt: { tropfen: false }, neu: { see: ARG.see ?? 'p7zone', fels: 'neu', zungen: 'neu', tropfen: false } };
for (const [name, z] of Object.entries(zust)) {
  const F = []; for (let k = 0; k < NBI; k++) F.push(hell(bild(z, k)));
  const ruck = [0, 0, 0], spr = [0, 0, 0], n = [0, 0, 0];
  for (let y = yMin; y <= yMax; y++) for (let x = 0; x < Wp; x++) { const i = y * Wp + x; if (!maske[i]) continue; const dr = drittel(y); n[dr]++;
    let r = 0, sp = 0; for (let k = 1; k < NBI - 1; k++) { r += Math.abs(F[k - 1][i] - 2 * F[k][i] + F[k + 1][i]); } for (let k = 1; k < NBI; k++) if (Math.abs(F[k][i] - F[k - 1][i]) > 12) sp++;
    ruck[dr] += r / (NBI - 2); if (sp >= 4) spr[dr]++; }
  out.flimmern[name] = { ruck_fern_mitte_nah: ruck.map((v, k) => +(v / n[k]).toFixed(2)), flimmerndeJe1000_fern_mitte_nah: spr.map((v, k) => +(1000 * v / n[k]).toFixed(1)) };
}
setze({});
return JSON.stringify(out);
