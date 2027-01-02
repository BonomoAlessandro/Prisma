// Flimmern des Lavasees in der flachen Sicht unter dem Schwanken der Kamera: Spielzeit angehalten, 60 Bilder Schwanken
// (2 s), je Pixel des Sees der Anteil mit mindestens vier Sprüngen der Helligkeit über 12 (von 255), je 1000, und die
// mittlere zweite Differenz (Ruck), getrennt nach fernem, mittlerem und nahem Teil des Sees im Bild. Ohne Spritzer und
// Funken. ARG: t0, theta (Drehung in rad).
draw = () => {};
const T0 = ARG.t0 ?? 100, NBI = 60;
tropfen.visible = false;
const schwank = (k) => {
  const t = 40 + k / 30;
  return [(ARG.theta ?? 0) + Math.sin(t * 0.13) * 0.035, flach + Math.sin(t * 0.21 + 1.3) * 0.018 - 0.02, 1 + Math.sin(t * 0.17 + 0.4) * 0.006];
};
const hell = (b) => { const o = new Float32Array(Wp * Hp); for (let i = 0; i < Wp * Hp; i++) o[i] = 0.2126 * b[i * 4] + 0.7152 * b[i * 4 + 1] + 0.0722 * b[i * 4 + 2]; return o; };
const maske = seeMaske(T0, schwank(30), 6);
tropfen.visible = false;
let yMin = Hp, yMax = 0;
for (let i = 0; i < Wp * Hp; i++) if (maske[i]) { const y = Math.floor(i / Wp); if (y < yMin) yMin = y; if (y > yMax) yMax = y; }
// Zeile 0 ist unten (readPixels): oben im Bild (fern) sind die grossen y
const teil = (y) => { const f = (y - yMin) / Math.max(1, yMax - yMin); return f > 0.75 ? 0 : f > 0.45 ? 1 : 2; };
const F = [];
for (let k = 0; k < NBI; k++) F.push(hell(bild(T0, schwank(k))));
const ruck = [0, 0, 0], spr = [0, 0, 0], n = [0, 0, 0];
for (let y = yMin; y <= yMax; y++) for (let x = 0; x < Wp; x++) {
  const i = y * Wp + x;
  if (!maske[i]) continue;
  const t = teil(y);
  let r = 0, sp = 0;
  for (let k = 1; k < NBI - 1; k++) r += Math.abs(F[k - 1][i] - 2 * F[k][i] + F[k + 1][i]);
  for (let k = 1; k < NBI; k++) if (Math.abs(F[k][i] - F[k - 1][i]) > 12) sp++;
  n[t]++; ruck[t] += r / (NBI - 2); if (sp >= 4) spr[t]++;
}
out.flimmern = { punkte_fern_mitte_nah: n, flimmerndeJe1000: spr.map((v, k) => +(1000 * v / n[k]).toFixed(1)),
  ruck: ruck.map((v, k) => +(v / n[k]).toFixed(2)) };
return JSON.stringify(out);
