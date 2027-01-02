// Bildpaare und Bildfolgen alt gegen Prototyp, gleiche Sicht, gleiche Zeit (uTime gesetzt), dazu Kennzahlen zu Look und
// Bewegung auf den Pixeln des Sees. Leichter Lauf (keine Zeiten).
draw = () => {};                                   // das Spiel zeichnet nicht dazwischen
const [ebBrocken, ebSee, ebFeuer] = ebenen;
// Weg c (gemalt, bestenfalls): das alte Muster angehalten, nur die Glut pulsiert; keine Blasen
const fsC = ers(ers(ohneBlasen(fs0), 'c zeit', /float t = uTime;/, 'float t = 100.0; float tp = uTime;'),
  'c puls', /float calm = mix\(/, 'heat *= 0.85 + 0.15 * sin(tp * 0.8 - (p.x + p.y) * 0.3);\n float calm = mix(');
MAT.c = mk(fsC);
const T0 = ARG.t0 ?? 100;
const lagen = { oben: [0, 0], mitte: [0, (rig.phiMax - rig.basePhi) * 0.55], flach: [0, rig.phiMax - rig.basePhi], flach90: [Math.PI / 2, rig.phiMax - rig.basePhi] };
const zustaende = { alt: {}, neu: { see: ARG.see ?? 'p7zone', fels: 'neu', zungen: 'neu' }, c: { see: 'c', tropfen: false }, rau: { see: 'p5zone', fels: 'neu', zungen: 'neu' } };
if (ARG.vor) zustaende.neu = { see: 'teilen', vor: true, fels: 'neu', zungen: 'neu' };
const bild = (lage, zustand, t) => {
  stelle(...lagen[lage]); setze(zustaende[zustand]); uZeit.value = t;
  composer.render(1 / 30);
  return lies();
};
const s = groesse(), Wp = s.x, Hp = s.y;
const hell = (b, i) => 0.2126 * b[i * 4] + 0.7152 * b[i * 4 + 1] + 0.0722 * b[i * 4 + 2];
const kennzahlen = (lage) => {
  // Pixel des Sees: wo das Bild mit und ohne lavaPool verschieden ist
  const mitSee = bild(lage, 'alt', T0);
  ebSee.visible = false; const ohneSee = bild(lage, 'alt', T0); ebSee.visible = true;
  const maske = new Uint8Array(Wp * Hp); let n = 0;
  for (let i = 0; i < Wp * Hp; i++) { const dd = Math.abs(mitSee[i * 4] - ohneSee[i * 4]) + Math.abs(mitSee[i * 4 + 1] - ohneSee[i * 4 + 1]) + Math.abs(mitSee[i * 4 + 2] - ohneSee[i * 4 + 2]); if (dd > 4) { maske[i] = 1; n++; } }
  const r = { anteilSee: +(n / (Wp * Hp)).toFixed(3) };
  for (const z of ARG.zust ?? ['alt', 'neu', 'c']) {
    const a = bild(lage, z, T0);
    let sr = 0, sg = 0, sb = 0, glut = 0, hellG = 0, kern = 0;
    for (let i = 0; i < Wp * Hp; i++) if (maske[i]) {
      sr += a[i * 4]; sg += a[i * 4 + 1]; sb += a[i * 4 + 2];
      if (a[i * 4] - a[i * 4 + 2] > 80) glut++;
      if (a[i * 4] > 200) hellG++;
      if (a[i * 4 + 1] > 110) kern++;
    }
    const e = { rgb: [sr / n, sg / n, sb / n].map((v) => +v.toFixed(1)), glutflaeche: +(100 * glut / n).toFixed(1), hell: +(100 * hellG / n).toFixed(1), kern: +(100 * kern / n).toFixed(2) };
    // Bewegung: mittlere Änderung der Helligkeit (von 255) und Anteil der Pixel mit Änderung über 24, nach dt Sekunden
    for (const dt of [1 / 30, 1, 4]) {
      const b = bild(lage, z, T0 + dt);
      let sum = 0, viel = 0;
      for (let i = 0; i < Wp * Hp; i++) if (maske[i]) { const dl = Math.abs(hell(a, i) - hell(b, i)); sum += dl; if (dl > 24) viel++; }
      e[`dL_${dt === 1 / 30 ? 'bild' : dt + 's'}`] = +(sum / n).toFixed(2);
      e[`viel_${dt === 1 / 30 ? 'bild' : dt + 's'}`] = +(100 * viel / n).toFixed(2);
    }
    r[z] = e;
  }
  return r;
};
try {
  out.kennzahlen = {};
  for (const lage of ARG.lagen ?? ['oben', 'flach']) {
    out.kennzahlen[lage] = kennzahlen(lage);
    const zs = ARG.zust ?? ['alt', 'neu', 'c'];
    // Bildpaar, ganzes Bild
    const voll = zs.slice(0, 2).map((z) => leinwand(bild(lage, z, T0), Wp, Hp));
    merke(`paar_${lage}`, blatt([voll], [`${lage}: links alt, rechts Prototyp (${ARG.see ?? 'p7zone'}${ARG.vor ? ', deckend' : ''}), t = ${T0} s`]));
    // Ausschnitt 1:1
    const aus = ARG.ausschnitt?.[lage] ?? [Math.round(Wp * 0.02), Math.round(Hp * 0.70), Math.min(560, Math.round(Wp * 0.7)), Math.min(440, Math.round(Hp * 0.28))];
    merke(`detail_${lage}`, blatt([zs.map((z) => leinwand(bild(lage, z, T0), Wp, Hp, aus))], [`${lage}, Ausschnitt 1:1: ${zs.join(' | ')}`]));
    // Bildfolge: sechs Bilder im Abstand von 2 s
    const folge = zs.map((z) => [0, 1, 2, 3, 4, 5].map((k) => leinwand(bild(lage, z, T0 + 2 * k), Wp, Hp, [aus[0], aus[1], Math.min(aus[2], 380), Math.min(aus[3], 380)])));
    merke(`folge_${lage}`, blatt(folge, zs.map((z) => `${lage}, ${z}: t = ${T0} … ${T0 + 10} s, alle 2 s`)));
  }
} catch (e) { out.fehler.push(String(e && e.stack || e).slice(0, 600)); }
setze({});
return JSON.stringify(out);
