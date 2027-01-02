// Masszahlen des Gutachtens (pruefung-01.md, «Wie gemessen wurde») am alten See und an den Prototypen, gleiche Sicht,
// Kamera ohne Schwanken, Zeit gesetzt: Glutfläche, Helligkeit von Glut und Kruste, Fugen je 100 CSS-Pixel, Fingerabdruck
// der Bewegung (Deckung der Glutmaske mit dem Ausgangsbild, Pixel mit Änderung über 10 L in 0,65 s). Leichter Lauf.
draw = () => {};
const T0 = ARG.t0 ?? 100;
const s = groesse(), Wp = s.x, Hp = s.y, CSS = Wp / 393;
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const LUT = Float32Array.from({ length: 256 }, (_, i) => lin(i));
const felder = (buf) => {
  const n = Wp * Hp, L = new Float32Array(n), G = new Uint8Array(n);
  for (let y = 0; y < Hp; y++) for (let x = 0; x < Wp; x++) {
    const q = ((Hp - 1 - y) * Wp + x) * 4, r = buf[q], g = buf[q + 1], b = buf[q + 2];
    const Y = 0.2126 * LUT[r] + 0.7152 * LUT[g] + 0.0722 * LUT[b];
    const l = Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = mx - mn, sat = mx ? dd / mx : 0;
    let hu = 0;
    if (dd) { hu = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; hu *= 60; if (hu < 0) hu += 360; }
    const i = y * Wp + x;
    L[i] = l; G[i] = ((hu <= 50 || hu >= 345) && sat > 0.5 && l > 22) ? 1 : 0;
  }
  return { L, G };
};
const pz = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : NaN;
const f1 = (v) => +(+v).toFixed(1);
// Masse auf den Pixeln des Sees (maske), Zeilen und Spalten im Raster
const netz = (f, maske) => {
  const GL = [], KL = [], breiten = [];
  let n = 0, g = 0, strecke = 0, fugen = 0;
  for (let i = 0; i < Wp * Hp; i++) if (maske[i]) { n++; if (f.G[i]) { g++; GL.push(f.L[i]); } else KL.push(f.L[i]); }
  GL.sort((a, b) => a - b); KL.sort((a, b) => a - b);
  const lauf = (idx, len) => { let run = 0; for (let k = 0; k < len; k++) { const i = idx(k); if (!maske[i]) { run = 0; continue; } strecke++; if (f.G[i]) { if (run === 0) fugen++; run++; } else { if (run > 0) breiten.push(run); run = 0; } } };
  const schritt = Math.round(24 * CSS / 2.75);
  for (let y = 8; y < Hp; y += schritt) lauf((x) => y * Wp + x, Wp);
  for (let x = 8; x < Wp; x += schritt) lauf((y) => y * Wp + x, Hp);
  breiten.sort((a, b) => a - b);
  return { glut: 100 * g / n, glutL50: pz(GL, 0.5), glutL95: pz(GL, 0.95), kruste5: pz(KL, 0.05), kruste50: pz(KL, 0.5), kruste95: pz(KL, 0.95),
    fugenJe100: fugen / (strecke / (100 * CSS)), breite10: pz(breiten, 0.1) / CSS, breite50: pz(breiten, 0.5) / CSS, breite90: pz(breiten, 0.9) / CSS };
};
const zustaende = { alt: {}, c: { see: 'c', tropfen: false } };
for (const k of Object.keys(MAT)) zustaende[k] = { see: k, fels: 'neu', zungen: 'neu' };
const fsC = ers(ers(ohneBlasen(fs0), 'c zeit', /float t = uTime;/, 'float t = 100.0; float tp = uTime;'),
  'c puls', /float calm = mix\(/, 'heat *= 0.85 + 0.15 * sin(tp * 0.8 - (p.x + p.y) * 0.3);\n float calm = mix(');
MAT.c = mk(fsC);
const [ebBrocken, ebSee, ebFeuer] = ebenen;
const bild = (zustand, t, lage = [0, 0]) => { stelle(...lage); setze(zustaende[zustand]); uZeit.value = t; composer.render(1 / 30); return lies(); };
out.masse = {};
const dts = [0.65, 1.3, 2.6, 5.2, 10.4], winkel = ARG.winkel ?? [0, 90, 180, 270], phi = ARG.phi ?? 0;
try {
  const masken = winkel.map((w) => {
    const lage = [w * Math.PI / 180, phi], a = bild('alt', T0, lage);
    ebSee.visible = false; const b = bild('alt', T0, lage); ebSee.visible = true;
    const m = new Uint8Array(Wp * Hp);
    for (let y = 0; y < Hp; y++) for (let x = 0; x < Wp; x++) { const q = ((Hp - 1 - y) * Wp + x) * 4; if (Math.abs(a[q] - b[q]) + Math.abs(a[q + 1] - b[q + 1]) + Math.abs(a[q + 2] - b[q + 2]) > 4) m[y * Wp + x] = 1; }
    return m;
  });
  for (const z of ARG.zust ?? ['alt', 'p3']) {
    const sum = {}, add = (k, v) => { (sum[k] ??= []).push(v); };
    winkel.forEach((w, wi) => {
      const lage = [w * Math.PI / 180, phi], maske = masken[wi];
      for (const t of [T0, T0 + 37]) {
        const a = felder(bild(z, t, lage));
        for (const [k, v] of Object.entries(netz(a, maske))) add(k, v);
        dts.forEach((dt, di) => {
          const b = felder(bild(z, t + dt, lage));
          let both = 0, any = 0, d10 = 0, fl = 0, n = 0;
          for (let i = 0; i < Wp * Hp; i++) if (maske[i]) { n++; if (a.G[i] && b.G[i]) both++; if (a.G[i] || b.G[i]) any++; if (Math.abs(a.L[i] - b.L[i]) > 10) d10++; if (a.G[i] !== b.G[i]) fl++; }
          add('deckung_' + dt, 100 * both / Math.max(1, any));
          if (di === 0) { add('ueber10L_065', 100 * d10 / n); add('wechsel_065', 100 * fl / n); }
        });
      }
    });
    out.masse[z] = Object.fromEntries(Object.entries(sum).map(([k, a]) => [k, [f1(a.reduce((x, y) => x + y, 0) / a.length), f1(Math.min(...a)), f1(Math.max(...a))]]));
  }
} catch (e) { out.fehler.push(String(e && e.stack || e).slice(0, 600)); }
setze({});
return JSON.stringify(out);
