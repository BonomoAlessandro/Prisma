// Prototypen des Sees: Texturen (auf der CPU gerechnet, kachelbar) und Materialien, die in der Seite das Material der
// Scheibe ersetzen. Nichts davon ändert das Repo.
const m0 = see.material, fs0 = m0.fragmentShader;
const ers = (fs, name, re, neu) => { const r = fs.replace(re, neu); if (r === fs) out.fehler.push('ersetzen: ' + name); return r; };
const fr = (x) => x - Math.floor(x);

// ---- Zelltextur: derselbe Abstand zur Zellgrenze wie cells() (Zeit angehalten), Gitter von Z × Z Zellen, kachelbar ----
const DMAX = 0.4;
const zellTextur = (T, Z, mip) => {
  const t0 = performance.now();
  const ox = new Float32Array(Z * Z), oy = new Float32Array(Z * Z), id = new Float32Array(Z * Z);
  for (let j = 0; j < Z; j++) for (let i = 0; i < Z; i++) {
    const hx = fr(Math.sin(i * 127.1 + j * 311.7) * 43758.5453), hy = fr(Math.sin(i * 269.5 + j * 183.3) * 43758.5453);
    ox[j * Z + i] = 0.5 + 0.4 * Math.sin(6.2831 * hx); oy[j * Z + i] = 0.5 + 0.4 * Math.sin(6.2831 * hy);
    id[j * Z + i] = fr(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453);
  }
  const wrap = (a) => ((a % Z) + Z) % Z;
  const dist = new Float32Array(T * T), ton = new Uint8Array(T * T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const u = (x + 0.5) / T * Z, v = (y + 0.5) / T * Z, nx = Math.floor(u), ny = Math.floor(v), fx = u - nx, fy = v - ny;
    let md = 8, mrx = 0, mry = 0, mgx = 0, mgy = 0, mc = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const c = wrap(ny + j) * Z + wrap(nx + i), rx = i + ox[c] - fx, ry = j + oy[c] - fy, dd = rx * rx + ry * ry;
      if (dd < md) { md = dd; mrx = rx; mry = ry; mgx = i; mgy = j; mc = c; }
    }
    md = 8;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const gx = mgx + i, gy = mgy + j, c = wrap(ny + gy) * Z + wrap(nx + gx), rx = gx + ox[c] - fx, ry = gy + oy[c] - fy;
      const ex = rx - mrx, ey = ry - mry, l2 = ex * ex + ey * ey;
      if (l2 > 1e-5) { const l = Math.sqrt(l2), v2 = (0.5 * (mrx + rx) * ex + 0.5 * (mry + ry) * ey) / l; if (v2 < md) md = v2; }
    }
    dist[y * T + x] = md; ton[y * T + x] = id[mc] * 255;
  }
  const stufe = (D, G, n) => { const a = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { a[i * 4] = Math.round(Math.min(1, Math.max(0, D[i] / DMAX)) * 255); a[i * 4 + 1] = G[i]; a[i * 4 + 3] = 255; } return a; };
  const tex = new THREE.DataTexture(stufe(dist, ton, T), T, T, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter;
  if (mip === 'keine') { tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; }
  else if (mip === 'mittel') { tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; }
  else {
    // eigene Stufen: Abstand als Mischung aus kleinstem und mittlerem Wert der vier Texel (mip = Anteil des kleinsten):
    // Die Fugen bleiben in der Ferne als Netz stehen, statt zu verschwinden (mittel) oder zu flimmern (keine)
    const k = +mip, mm = [{ data: tex.image.data, width: T, height: T }];
    let D = dist, G = ton, n = T;
    while (n > 1) {
      const h = n >> 1, D2 = new Float32Array(h * h), G2 = new Uint8Array(h * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) {
        const a = D[(2 * y) * n + 2 * x], b = D[(2 * y) * n + 2 * x + 1], c = D[(2 * y + 1) * n + 2 * x], e = D[(2 * y + 1) * n + 2 * x + 1];
        D2[y * h + x] = k * Math.min(a, b, c, e) + (1 - k) * (a + b + c + e) / 4;
        G2[y * h + x] = G[(2 * y) * n + 2 * x];
      }
      D = D2; G = G2; n = h;
      mm.push({ data: stufe(D, G, n), width: n, height: n });
    }
    tex.mipmaps = mm; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = false;
  }
  if (ARG.aniso) tex.anisotropy = ARG.aniso;
  tex.needsUpdate = true;
  return { tex, ms: +(performance.now() - t0).toFixed(1) };
};

// ---- Rauschtextur 256²: R Zufall je Gitterpunkt, G dasselbe um (37, 17) versetzt: ein Zugriff gibt das Rauschen in 3D ----
const rauTextur = () => {
  const n = 256, a = new Uint8Array(n * n * 4);
  let s = 1234567;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const r = new Uint8Array(n * n), b = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) { r[i] = rnd() * 256; b[i] = rnd() * 256; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = (y * n + x) * 4, v = ((y + 17) % n) * n + (x + 37) % n;
    a[o] = r[y * n + x]; a[o + 1] = r[v]; a[o + 2] = b[y * n + x]; a[o + 3] = b[v];
  }
  const tex = new THREE.DataTexture(a, n, n, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

// ---- Verzerrung 256²: RG zwei Felder wie fbm3 (drei Oktaven, 16 / 32 / 64 Gitterzellen je Kachel), kachelbar ----
const warpTextur = () => {
  const n = 256, a = new Uint8Array(n * n * 4);
  const gitter = (L, seed) => { let s = seed; const g = new Float32Array(L * L); for (let i = 0; i < L * L; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; g[i] = s / 4294967296; } return g; };
  const wert = (g, L, x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = ((ix % L) + L) % L, y0 = ((iy % L) + L) % L, x1 = (x0 + 1) % L, y1 = (y0 + 1) % L;
    return (g[y0 * L + x0] * (1 - fx) + g[y0 * L + x1] * fx) * (1 - fy) + (g[y1 * L + x0] * (1 - fx) + g[y1 * L + x1] * fx) * fy;
  };
  for (let c = 0; c < 2; c++) {
    const g1 = gitter(16, 11 + c * 100), g2 = gitter(32, 22 + c * 100), g3 = gitter(64, 33 + c * 100);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n, v = (y + 0.5) / n;
      a[(y * n + x) * 4 + c] = Math.round(255 * (0.5 * wert(g1, 16, u * 16, v * 16) + 0.25 * wert(g2, 32, u * 32, v * 32) + 0.125 * wert(g3, 64, u * 64, v * 64)) / 0.875);
    }
  }
  // BA: zwei weiche Felder mit einer Oktave (16 Gitterzellen je Kachel): das langsame Verformen der Platten
  for (let c = 2; c < 4; c++) {
    const g1 = gitter(16, 44 + c * 100);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) a[(y * n + x) * 4 + c] = Math.round(255 * wert(g1, 16, (x + 0.5) / n * 16, (y + 0.5) / n * 16));
  }
  const tex = new THREE.DataTexture(a, n, n, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

const TEXG = ARG.tex ?? 512, ZELLEN = ARG.zellen ?? 8, MIP = ARG.mip ?? 'mittel';
const zt = zellTextur(TEXG, ZELLEN, MIP);
out.zelltextur = { kante: TEXG, zellen: ZELLEN, mip: MIP, msRechnen: zt.ms };
const U = { uPat: { value: zt.tex }, uRau: { value: rauTextur() }, uWarp: { value: warpTextur() } };

// Rauschen aus der Textur statt aus Hash-Rechnung: derselbe Aufbau (Werte am Gitter, weich gemischt), ein Zugriff
const RAU_GLSL = `uniform sampler2D uRau;
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    vec2 uv = mod(i.xy, 256.0) + mod(vec2(37.0, 17.0) * mod(i.z, 256.0), 256.0) + f.xy;
    vec2 rg = texture2D(uRau, (uv + 0.5) / 256.0).rg;
    return mix(rg.x, rg.y, f.z);
  }
  vec2 noise2(vec2 x) {                       // zwei unabhängige Felder in 2D, ein Zugriff
    vec2 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return texture2D(uRau, (mod(i, 256.0) + f + 0.5) / 256.0).rb;
  }
  float fbm3(vec3 p) { return 0.5 * noise(p) + 0.25 * noise(p * 2.03 + 1.7) + 0.125 * noise(p * 4.12 + 5.1); }`;
const mitTexRauschen = (fs) => ers(fs, 'rauschen', /float hash\(vec3 p\)[\s\S]*?float fbm3\(vec3 p\) \{[\s\S]*?\}/, RAU_GLSL);
const BIAS = ARG.bias ?? (0.5 * ZELLEN / TEXG);       // halbes Texel: gleicht die stumpfe Talsohle der Textur aus
const ZELL_GLSL = `uniform sampler2D uPat;
  float cells(vec2 x, float k) { return max(texture2D(uPat, x * ${(1 / ZELLEN).toFixed(6)}).r * ${DMAX.toFixed(2)} - ${BIAS.toFixed(5)}, 0.0) * k; }`;
// der zweite Wert von cells() ist neu der Ausgleich der Sohle: Nennbreite / (Nennbreite − BIAS), je Netz
const mitTexZellen = (fs) => {
  let r = ers(fs, 'zellen', /float cells\(vec2 x, float t\) \{[\s\S]*?return md;\s*\}/, ZELL_GLSL);
  r = ers(r, 'gross k', /(float big = cells\([^,]*), [^;]*\);/, `$1, ${(0.06 / (0.06 - BIAS)).toFixed(4)});`);
  r = ers(r, 'fein k', /(float small = cells\([^,]*), [^;]*\);/, `$1, ${(0.048 / (0.048 - BIAS)).toFixed(4)});`);
  return r;
};
// billigere Rechnung statt Textur: 3 × 3 statt 5 × 5 im zweiten Gang, Hash ohne Sinus
const ZELL_BILLIG = `float cells(vec2 x, float t) {
    vec2 n = floor(x), f = fract(x), mg = vec2(0.0), mr = vec2(0.0);
    float md = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j)), o = 0.5 + 0.4 * sin(t + 6.2831 * hash2(n + g));
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) { md = d; mr = r; mg = g; }
    }
    md = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j)), o = 0.5 + 0.4 * sin(t + 6.2831 * hash2(n + g));
      vec2 r = g + o - f;
      if (dot(mr - r, mr - r) > 1e-5) md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
    }
    return md;
  }`;
const HASH_BILLIG = `vec2 hash2(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }`;
const mitBilligZellen = (fs) => ers(ers(fs, 'zellen billig', /float cells\(vec2 x, float t\) \{[\s\S]*?return md;\s*\}/, ZELL_BILLIG),
  'hash billig', /vec2 hash2\(vec2 p\) \{[\s\S]*?\}/, HASH_BILLIG);

// P3 «schlank»: die Verzerrung aus einer Textur (ein Zugriff statt sechs), Ton und Rissstärke aus einem Zugriff
const schlank = (fs, o = {}) => {
  let r = mitTexZellen(mitTexRauschen(fs));
  // Ersatz für das Verformen der Platten: das feine Netz treibt leicht anders als das grosse (kostet nichts) …
  if (o.feinDrift) r = ers(r, 'feinDrift', /float small = cells\(w \/ /, `float small = cells((w + t * vec2(${o.feinDrift[0].toFixed(4)}, ${o.feinDrift[1].toFixed(4)})) / `);
  r = ers(r, 'warp', /vec2 w = q \+ \(vec2\(fbm3[^;]*;/,
    `vec2 w = q + (texture2D(uWarp, q * ${(0.12 / 16).toFixed(6)} + t * vec2(${(0.02 / 16 * 0.8).toFixed(7)}, ${(0.02 / 16 * 0.6).toFixed(7)})).rg * 0.875 - 0.44) * 8.0;
          ${o.churn ? `w += (texture2D(uWarp, w * ${o.churn[0].toFixed(5)} + t * vec2(${(-0.7 * (o.churn[2] ?? 0.003)).toFixed(5)}, ${(0.77 * (o.churn[2] ?? 0.003)).toFixed(5)})).rg * 0.875 - 0.44) * ${o.churn[1].toFixed(3)};` : ''}
          ${o.churn2 ? `w += (texture2D(uWarp, w * ${(o.churn2[0] / 16).toFixed(5)} + t * vec2(${(-0.7 * o.churn2[2] / 16).toFixed(6)}, ${(0.77 * o.churn2[2] / 16).toFixed(6)})).ba - 0.5) * ${o.churn2[1].toFixed(3)};` : ''}
          vec2 nm = noise2(w * 0.45);`);
  r = r.replace('uniform sampler2D uPat;', 'uniform sampler2D uPat, uWarp;');
  r = ers(r, 'k1', /smoothstep\(0\.3, 0\.65, noise\(vec3\(w \* 0\.4, 2\.0\)\)\)/, 'smoothstep(0.3, 0.65, nm.x)');
  r = ers(r, 'kruste', /mix\(CRUST0, CRUST1, noise\(vec3\(w \* 0\.5, 1\.0\)\)\)/, 'mix(CRUST0, CRUST1, nm.y)');
  r = ers(r, 'fein', /noise\(vec3\(p \* 0\.3, 5\.0\)\)/, 'noise2(p * 0.3 + 40.0).x');
  // Kantenglättung in der Ferne: ist ein Bildpunkt breiter als die halbe Fuge, wird die Fuge breiter und im selben Mass
  // dunkler gezeichnet (gleiche Lichtmenge), statt zu flimmern
  if (o.aa) {
    r = ers(r, 'aa k1', /float k1 = \(1\.0 - smoothstep\(0\.0, cw, big\)\)/, `float fw = length(fwidth(p));
          float eB = 2.0 * max(fw / 4.2 - 0.5 * cw, 0.0), eS = 2.0 * max(fw / 1.344 - 0.4 * cw, 0.0);
          float k1 = (1.0 - smoothstep(0.0, cw + eB, big)) * (cw / (cw + eB))`);
    r = ers(r, 'aa k2', /float k2 = \(1\.0 - smoothstep\(0\.0, cw \* 0\.8, small\)\)/, 'float k2 = (1.0 - smoothstep(0.0, cw * 0.8 + eS, small)) * (cw * 0.8 / (cw * 0.8 + eS))');
  }
  return r;
};
const deckend = (fs) => ers(fs, 'deckend', /gl_FragColor = vec4\(col, a \* uFade \* uReady\);/, 'gl_FragColor = vec4(col, 1.0);');
const ohneBlasen = (fs) => ers(fs, 'blasen', /for \(int i = 0; i < \d+; i\+\+\) \{/, 'for (int i = 0; i < 0; i++) {');
const mk = (fs, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...m0.uniforms, ...U }, vertexShader: m0.vertexShader,
  fragmentShader: fs, transparent: o.transparent ?? true, depthWrite: o.depthWrite ?? false });

const FS = {
  p1: mitTexZellen(fs0),                       // Zellen aus der Textur, Rauschen gerechnet wie heute
  p2: mitTexZellen(mitTexRauschen(fs0)),       // dazu Rauschen aus der Textur (Shadertext sonst gleich)
  p3: schlank(fs0),                            // dazu Verzerrung gebacken, Zugriffe zusammengelegt
  p5: schlank(fs0, { churn: [0.03, 2.0, 0.006] }),   // p3 + zweite, kleine Verzerrung, die wandert: Ersatz für das Verformen
  p6: schlank(fs0, { churn2: [0.3, 1.6, 0.12] }),
  p7: schlank(fs0, { churn2: [0.3, 1.6, 0.12], aa: true }),   // p6 + Kantenglättung in der Ferne    // wie p5, aber weich (eine Oktave aus der Rauschtextur): Fugen bleiben gerader
  p4a: schlank(fs0, { feinDrift: [-0.03, 0.045] }),
  p4b: schlank(fs0, { churn: [0.03, 1.2] }),         // … oder eine zweite, kleine Verzerrung, die wandert (ein Zugriff mehr)
  p4c: schlank(fs0, { feinDrift: [-0.03, 0.045], churn: [0.03, 1.2] }),
  a0: mitBilligZellen(fs0),                    // gerechnet, aber billiger
  a1: mitBilligZellen(mitTexRauschen(fs0)),    // billiger gerechnet, Rauschen aus der Textur
};
for (const [k, o] of Object.entries(ARG.px ?? {})) FS[k] = schlank(fs0, o);
const MAT = Object.fromEntries(Object.entries(FS).map(([k, fs]) => [k, mk(fs)]));
MAT.p3ohneBlasen = mk(ohneBlasen(FS.p3));
MAT.p6ohneBlasen = mk(ohneBlasen(FS.p6));
// Blasen nur in ihren Zonen: der freie Kanal A der Uferkarte sagt, ob eine Blase in der Nähe ist (sonst keine Schleife)
{
  const karte = m0.uniforms.uShore.value, n = karte.image.width, dat = karte.image.data;
  const half = 0.5 / +/texture2D\(uShore, p \* ([0-9.]+)/.exec(fs0)[1], bu = m0.uniforms.uBursts.value, br = m0.uniforms.uBurstR.value;
  let zone = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -half + (i + 0.5) * 2 * half / n, z = -half + (j + 0.5) * 2 * half / n;
    let a = 0;
    for (let k = 0; k < bu.length; k++) if (Math.hypot(x - bu[k].x, z - bu[k].y) < 3.0 * br[k] + 2.5 * half / n) a = 255;
    dat[(j * n + i) * 4 + 3] = a; if (a) zone++;
  }
  karte.needsUpdate = true;
  out.blasenzone = { karte: n, half: +half.toFixed(2), anteilKarte: +(zone / (n * n)).toFixed(3) };
}
const zonen = (fs) => ers(fs, 'zonen', /for \(int i = 0; i < (\d+); i\+\+\) \{/, 'if (rk.a > 0.0) for (int i = 0; i < $1; i++) {');
MAT.p6zone = mk(zonen(FS.p6));
MAT.p5zone = mk(zonen(FS.p5));
MAT.p7zone = mk(zonen(FS.p7));
MAT.p7deckend = mk(deckend(zonen(FS.p7)), { transparent: false, depthWrite: true });
MAT.p3deckend = mk(deckend(FS.p3), { transparent: false, depthWrite: true });
// deckende Scheibe bis zum Beginn des Rands, der Rand als durchsichtiger Ring mit demselben Shader
const R_INNEN = 26.5;
const innen = new THREE.Mesh(new THREE.CircleGeometry(R_INNEN, 160).rotateX(-Math.PI / 2), MAT.p7deckend);
innen.position.copy(see.position); innen.frustumCulled = false; innen.visible = false;
const ring = new THREE.Mesh(new THREE.RingGeometry(R_INNEN, see.geometry.parameters.radius, 160, 1).rotateX(-Math.PI / 2), MAT.p7zone);
ring.position.copy(see.position); ring.frustumCulled = false; ring.renderOrder = -900; ring.visible = false;
see.parent.add(innen, ring);
// Lava am Fels und Flammen mit Rauschen aus der Textur
const felsAlt = fels.material, zungenAlt = zungen.material;
const felsNeu = new THREE.ShaderMaterial({ uniforms: { ...felsAlt.uniforms, ...U }, vertexShader: felsAlt.vertexShader, fragmentShader: mitTexRauschen(felsAlt.fragmentShader) });
for (const k of ['transparent', 'depthWrite', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'blending', 'blendSrc', 'blendDst', 'blendSrcAlpha', 'blendDstAlpha']) felsNeu[k] = felsAlt[k];
const zungenNeu = new THREE.ShaderMaterial({ uniforms: { ...zungenAlt.uniforms, ...U }, vertexShader: zungenAlt.vertexShader, fragmentShader: mitTexRauschen(zungenAlt.fragmentShader) });
for (const k of ['transparent', 'depthWrite', 'blending', 'blendSrc', 'blendDst', 'blendSrcAlpha', 'blendDstAlpha']) zungenNeu[k] = zungenAlt[k];

// Zustände setzen: see (Material der Scheibe oder 'teilen': deckende Scheibe plus Ring), vor (deckende Scheibe vor dem
// Panorama, sonst nach dem Brett), fels / zungen ('neu': Rauschen aus der Textur)
const setze = (z = {}) => {
  const teilen = z.see === 'teilen';
  see.material = teilen || !z.see ? m0 : MAT[z.see];
  see.visible = !teilen && z.seeAn !== false;
  innen.visible = ring.visible = teilen;
  innen.renderOrder = z.vor ? -1001 : 1;
  fels.material = z.fels === 'neu' ? felsNeu : felsAlt;
  fels.visible = z.fels !== false;
  zungen.material = z.zungen === 'neu' ? zungenNeu : zungenAlt;
  zungen.visible = z.zungen !== false;
  tropfen.visible = z.tropfen !== false;
};
const variante = (name, z) => ({ name, an: () => setze(z), aus: () => setze({}) });
