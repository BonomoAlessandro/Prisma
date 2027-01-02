// Masse des Lavasees von oben (spec.md, «Prüfwerte See»): auf der ganzen Seefläche, vier Drehungen, zwei Startzeiten,
// Zeiten in Spielzeit (uTime). L = CIE L*; Glut: Farbton bis 50° oder ab 345°, Sättigung über 0,5, L über 22; Kruste: der
// Rest. Je Mass [Mittel, kleinster, grösster Wert] über die Bilder. ARG: t0, winkel (Grad), phi (Neigung, 0 = von oben).
draw = () => {};                                   // das Spiel zeichnet nicht dazwischen
const T0 = ARG.t0 ?? 100;
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const LUT = Float32Array.from({ length: 256 }, (_, i) => lin(i));
const felder = (buf) => {
  const n = Wp * Hp, L = new Float32Array(n), G = new Uint8Array(n);
  for (let y = 0; y < Hp; y++) for (let x = 0; x < Wp; x++) {
    const i = y * Wp + x, q = i * 4, r = buf[q], g = buf[q + 1], b = buf[q + 2];
    const Y = 0.2126 * LUT[r] + 0.7152 * LUT[g] + 0.0722 * LUT[b], l = Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
    const mx = Math.max(r, g, b), dd = mx - Math.min(r, g, b), sat = mx ? dd / mx : 0;
    let hu = 0;
    if (dd) { hu = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; hu *= 60; if (hu < 0) hu += 360; }
    L[i] = l; G[i] = ((hu <= 50 || hu >= 345) && sat > 0.5 && l > 22) ? 1 : 0;
  }
  return { L, G };
};
const pz = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : NaN);
const netz = (f, maske) => {
  const GL = [], KL = [], breiten = [];
  let n = 0, g = 0, strecke = 0, fugen = 0;
  for (let i = 0; i < Wp * Hp; i++) if (maske[i]) { n++; if (f.G[i]) { g++; GL.push(f.L[i]); } else KL.push(f.L[i]); }
  GL.sort((a, b) => a - b); KL.sort((a, b) => a - b);
  const lauf = (idx, len) => {
    let run = 0;
    for (let k = 0; k < len; k++) {
      const i = idx(k);
      if (!maske[i]) { run = 0; continue; }
      strecke++;
      if (f.G[i]) { if (run === 0) fugen++; run++; } else { if (run > 0) breiten.push(run); run = 0; }
    }
  };
  const schritt = Math.round(24 * CSS / 2.75);
  for (let y = 8; y < Hp; y += schritt) lauf((x) => y * Wp + x, Wp);
  for (let x = 8; x < Wp; x += schritt) lauf((y) => y * Wp + x, Hp);
  breiten.sort((a, b) => a - b);
  return { glut: 100 * g / n, glutL5: pz(GL, 0.05), glutL25: pz(GL, 0.25), glutL50: pz(GL, 0.5), glutL75: pz(GL, 0.75), glutL95: pz(GL, 0.95),
    kruste5: pz(KL, 0.05), kruste50: pz(KL, 0.5), kruste95: pz(KL, 0.95), fugenJe100: fugen / (strecke / (100 * CSS)),
    breite10: pz(breiten, 0.1) / CSS, breite50: pz(breiten, 0.5) / CSS, breite90: pz(breiten, 0.9) / CSS };
};
const sum = {}, add = (k, v) => { (sum[k] ??= []).push(v); };
for (const w of ARG.winkel ?? [0, 90, 180, 270]) {
  const lage = [w * Math.PI / 180, ARG.phi ?? 0], maske = seeMaske(T0, lage);
  add('seeAnteil', 100 * maske.reduce((a, b) => a + b, 0) / maske.length);
  for (const t of [T0, T0 + 37]) {
    const a = felder(bild(t, lage));
    for (const [k, v] of Object.entries(netz(a, maske))) add(k, v);
    for (const dt of [0.65, 1.3, 2.6, 5.2, 10.4]) {
      const b = felder(bild(t + dt, lage));
      let both = 0, any = 0, d10 = 0, n = 0;
      for (let i = 0; i < Wp * Hp; i++) if (maske[i]) {
        n++;
        if (a.G[i] && b.G[i]) both++;
        if (a.G[i] || b.G[i]) any++;
        if (Math.abs(a.L[i] - b.L[i]) > 10) d10++;
      }
      add(`deckung_${dt}`, 100 * both / Math.max(1, any));
      if (dt === 0.65) add('ueber10L_065', 100 * d10 / n);
    }
  }
}
out.masse = Object.fromEntries(Object.entries(sum).map(([k, a]) => [k,
  [a.reduce((x, y) => x + y, 0) / a.length, Math.min(...a), Math.max(...a)].map((v) => +v.toFixed(1))]));
return JSON.stringify(out);
