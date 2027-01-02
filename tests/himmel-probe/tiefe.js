// Tiefe und Netz des Panoramas in der Seite neu rechnen (wie skyLogDepth und skyProxyGeometry in
// src/seite/himmel/skybox.js), auch mit anderen Werten: blur (Sigma in Grad), mesh [Felder waagrecht, senkrecht], halt
// (Vordergrund hält die Tiefe: Minimum im Umkreis halt Grad, nur wo es um mehr als tau im Log-Raum näher ist; das Spiel
// kennt das nicht). Ohne Werte wie im Spiel.
const gruppe = ebenen[0].parent, pano = gruppe.children.find((c) => c.isMesh && c.renderOrder === -1000);
const DMIN = 6, DMAX = 88; // PANO
const { center, depth: { log: LOG, blur: BLUR = 1, mesh: MESH = [512, 256] } } = EINTRAG.panorama;
const MITTE = new THREE.Vector3(...center);
const teil = performance.getEntriesByType('resource').map((e) => e.name).find((u) => u.includes(`${EINTRAG.id}/base.`));
const text = await (await fetch(teil)).text();
const url = text.match(/"depth":"(data:image\/png;base64,[^"]+)"/)[1];
const bildT = new Image(); bildT.src = url; await bildT.decode();
const TW = bildT.naturalWidth, TH = bildT.naturalHeight;
const roh = (() => { // Log-Abstand je Pixel, ungeglättet (wie skyLogDepth bis vor dem Gauss)
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bildT, 0, 0);
  const px = x.getImageData(0, 0, TW, TH).data;
  const la = Math.log(LOG[0]), lb = Math.log(LOG[1]), lmin = Math.log(DMIN), lmax = Math.log(DMAX);
  const src = new Float32Array(TW * TH), himmel = new Uint8Array(TW * TH);
  for (let xx = 0; xx < TW; xx++) { let last = lmax; for (let y = 0; y < TH; y++) { const i = y * TW + xx, code = px[i * 4] * 256 + px[i * 4 + 1];
    if (code === 65535) { src[i] = y < TH / 2 ? lmax : last; himmel[i] = 1; } else src[i] = last = Math.min(lmax, Math.max(lmin, la + code / 65535 * (lb - la))); } }
  return { src, himmel };
})();
const gauss = (from, sigmaGrad) => {
  if (!(sigmaGrad > 0)) return from;
  const w = TW, h = TH, sigma = sigmaGrad * w / 360, r = Math.ceil(sigma * 3), k = [];
  for (let i = -r; i <= r; i++) k.push(Math.exp(-i * i / (2 * sigma * sigma)));
  const ks = k.reduce((s, v) => s + v, 0);
  const pass = (f, hor) => { const to = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) { const xx = hor ? (x + i + w) % w : x, yy = hor ? y : Math.min(h - 1, Math.max(0, y + i)); s += f[yy * w + xx] * k[i + r]; } to[y * w + x] = s / ks; } return to; };
  return pass(pass(from, true), false);
};
// Minimum im Umkreis (Quadrat, getrennt), Halbmesser in Grad
const minimum = (from, grad) => {
  const w = TW, h = TH, r = Math.max(1, Math.round(grad * w / 360));
  const pass = (f, hor) => { const to = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = Infinity; for (let i = -r; i <= r; i++) { const xx = hor ? (x + i + w) % w : x, yy = hor ? y : Math.min(h - 1, Math.max(0, y + i)); const v = f[yy * w + xx]; if (v < m) m = v; } to[y * w + x] = m; } return to; };
  return pass(pass(from, true), false);
};
// Tiefe nach Variante: { blur, halt, tau }
const tiefeVon = ({ blur = BLUR, halt = 0, tau = 0.1 } = {}) => {
  let d = roh.src;
  if (halt > 0) { const m = minimum(d, halt), e = new Float32Array(d.length); for (let i = 0; i < d.length; i++) e[i] = d[i] - m[i] > tau ? m[i] : d[i]; d = e; }
  return gauss(d, blur);
};
const probe = (data, u, v) => { const w = TW, h = TH; const x = u * w - 0.5, y = Math.min(h - 1, Math.max(0, v * h - 0.5)); const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; const X0 = (x0 % w + w) % w, X1 = (X0 + 1) % w, Y1 = Math.min(h - 1, y0 + 1);
  return (data[y0 * w + X0] * (1 - fx) + data[y0 * w + X1] * fx) * (1 - fy) + (data[Y1 * w + X0] * (1 - fx) + data[Y1 * w + X1] * fx) * fy; };
const netz = (data, [segU, segV] = MESH) => {
  const pos = new Float32Array((segU + 1) * (segV + 1) * 3); let p = 0;
  for (let i = 0; i <= segV; i++) { const v = i / segV, th = v * Math.PI; for (let j = 0; j <= segU; j++) { const u = j / segU, ph = (u - 0.5) * 2 * Math.PI;
    const bx = Math.sin(th) * Math.sin(ph), by = Math.sin(th) * Math.cos(ph), bz = Math.cos(th), dd = Math.exp(probe(data, u, v));
    pos[p++] = MITTE.x + bx * dd; pos[p++] = MITTE.y + bz * dd; pos[p++] = MITTE.z - by * dd; } }
  const index = new Uint32Array(segU * segV * 6);
  for (let i = 0, n = 0; i < segV; i++) for (let j = 0; j < segU; j++) { const a = i * (segU + 1) + j, b = a + 1, c = a + segU + 1, e = c + 1; index[n++] = a; index[n++] = c; index[n++] = b; index[n++] = b; index[n++] = c; index[n++] = e; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(index, 1));
  geo.boundingSphere = new THREE.Sphere(MITTE.clone(), DMAX + 1);
  return geo;
};
const geoAlt = pano.geometry;
// Kontrolle: grösste Abweichung des Nachbaus vom Netz des Spiels (Soll 0; null, wenn es nur noch auf der Karte liegt)
const nachbau = (() => {
  const a = geoAlt.attributes.position.array; if (!a) return null;
  const b = netz(tiefeVon()).attributes.position.array; if (a.length !== b.length) return Infinity;
  let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m;
})();
