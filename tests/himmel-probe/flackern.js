// Flackern: Bildfolge bei ruhender Sicht (nur das Schwanken der Kamera, n Bilder im Abstand dt ab t0). Je Pixel die
// Änderung der Helligkeit von Bild zu Bild, je Klasse gemittelt (fichten: die nahen Instanzen, kulisse: das Modell mit
// einer Instanz, panorama, rest: das Brett):
//   energie Mittel des Quadrats der Änderung; ruck Mittel des Quadrats der zweiten Differenz (Hin und Her)
//   spruengeJeSekUnd1000px Änderungen über 12 Stufen; dauerflackernJe1000 Pixel je 1000 mit mindestens vier davon
//   punkteJeBild (nur fichten) Pixel, die von allen vier Nachbarn gleichsinnig um über 10 abweichen: das Muster eines
//   Tiefenstreits
// Werte: phi (rad flacher als die Ausgangsansicht), theta (Grad), n, dt, t0, pr (Pixelverhältnis), varianten (nativ,
// msaa2, msaa4: mit Kantenglättung an den Zielen des Composers), ausschnitt [x, y, Breite, Höhe] und mal für die Bilder
// (ein Bildpaar und die Karte der Sprünge je Variante; bild: welches der Folge).
const N = ARG.n ?? 90, dt = ARG.dt ?? 1 / 30, t0 = ARG.t0 ?? 40, theta = (ARG.theta ?? 0) * Math.PI / 180, phi = ARG.phi ?? 0;
const SPRUNG = 12;
const gruppe = ebenen[0].parent, pano = gruppe.children.find((c) => c.isMesh && c.renderOrder === -1000);
if (ARG.pr) setzePR(ARG.pr);
const s = groesse(), W = s.x, H = s.y, n = W * H, PR = R.getPixelRatio();
const zeige = (liste, an) => { for (const x of liste) x.visible = an && x.count > 0; };
const klasse = new Uint8Array(n);
{
  stelle(theta, phi, t0 + N * dt / 2); zeichne(); auswahlFest = true;
  const voll = hell(lies());
  zeige(kulisse, false); composer.render(1 / 30); const ohneK = hell(lies()); zeige(kulisse, true);
  pano.visible = false; composer.render(1 / 30); const ohneP = hell(lies()); pano.visible = true;
  for (let i = 0; i < n; i++) klasse[i] = Math.abs(voll[i] - ohneK[i]) > 1 ? 2 : Math.abs(voll[i] - ohneP[i]) > 1 ? 3 : 0;
  auswahlFest = false;
}
const out = { himmel: EINTRAG.id, stand: STAND, puffer: [W, H], pr: PR, n: N, dt, t0, theta: ARG.theta ?? 0, phi, varianten: {} };
const msaa = (k) => { for (const t of [composer.renderTarget1, composer.renderTarget2]) { t.samples = k; t.dispose(); } };
function folge(name, { maske = false, bild = false, glatt = 0 } = {}) {
  if (glatt) msaa(glatt);
  const sum = new Float32Array(n), sq = new Float32Array(n), spr = new Uint16Array(n), d2 = new Float32Array(n);
  let a = new Float32Array(n), b = new Float32Array(n), c = new Float32Array(n), buf = null, mbuf = null, mh = null, punkte = 0;
  for (let i = 0; i <= N; i++) {
    stelle(theta, phi, t0 + i * dt); zeichne();
    buf = lies(buf);
    hell(buf, c);
    if (bild !== false && (i === bild || i === bild + 1)) merke(`${name}_bild${i - bild}`, buf, W, H, ARG.ausschnitt, ARG.mal ?? (ARG.ausschnitt ? 3 : 1));
    if (maske) {
      auswahlFest = true; zeige(fichten, false); composer.render(1 / 30); mbuf = lies(mbuf); mh = hell(mbuf, mh); zeige(fichten, true); auswahlFest = false;
      for (let k = 0; k < n; k++) if (Math.abs(c[k] - mh[k]) > 1) klasse[k] = 1;
    }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (klasse[k] !== 1) continue; const v = c[k], e = v - c[k - 1], f = v - c[k + 1], g = v - c[k - W], h = v - c[k + W]; if ((e > 10 && f > 10 && g > 10 && h > 10) || (e < -10 && f < -10 && g < -10 && h < -10)) punkte++; }
    if (i > 0) for (let k = 0; k < n; k++) { const dl = Math.abs(c[k] - b[k]); sum[k] += dl; sq[k] += dl * dl; if (dl > SPRUNG) spr[k]++; }
    if (i > 1) for (let k = 0; k < n; k++) { const z = c[k] - 2 * b[k] + a[k]; d2[k] += z * z; }
    [a, b, c] = [b, c, a];
  }
  if (glatt) msaa(0);
  const r = {};
  for (const [kn, id] of [['fichten', 1], ['kulisse', 2], ['panorama', 3], ['rest', 0]]) {
    let cnt = 0, m = 0, e = 0, sp = 0, z = 0, oft = 0;
    for (let k = 0; k < n; k++) if (klasse[k] === id) { cnt++; m += sum[k]; e += sq[k]; sp += spr[k]; z += d2[k]; if (spr[k] >= 4) oft++; }
    r[kn] = { pixel: cnt, energie: +(e / cnt / N).toFixed(2), ruck: +(z / cnt / (N - 1)).toFixed(2), spruengeJeSekUnd1000px: +(sp / cnt / (N * dt) * 1000).toFixed(1),
      dauerflackernJe1000: +(oft / cnt * 1000).toFixed(2) };
  }
  r.fichten.punkteJeBild = +(punkte / (N + 1)).toFixed(1);
  out.varianten[name] = r;
  if (bild !== false) {
    const w = new Uint8Array(n * 4);
    for (let k = 0; k < n; k++) { const v = Math.min(255, spr[k] * 42); w[k * 4] = v; w[k * 4 + 1] = v; w[k * 4 + 2] = klasse[k] === 1 ? Math.max(v, 60) : v; }
    merke(`${name}_spruenge`, w, W, H, ARG.ausschnitt, ARG.mal ?? (ARG.ausschnitt ? 3 : 1));
  }
  return r;
}
const B = ARG.bild ?? Math.floor(N / 2);
folge('maske', { maske: true }); delete out.varianten.maske; // erster Durchgang: wo im Lauf der Folge Fichten stehen
for (const v of ARG.varianten ?? ['nativ']) folge(v, { bild: B, glatt: { nativ: 0, msaa2: 2, msaa4: 4 }[v] });
return JSON.stringify(out);
