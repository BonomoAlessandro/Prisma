// Zeit je Bild: Zerlegung des alten Sees (reihe 'zerlegung'), Wege (reihe 'wege'), Feuer (reihe 'feuer').
// Lagen: oben (Ausgangsansicht), flach. Allein laufen lassen.
const [ebBrocken, ebSee, ebFeuer] = ebenen;
const mat = (fs, o) => mk(fs, o);
const B = ohneBlasen(fs0);
const K = ers(B, 'karte', /vec4 rk = texture2D\(uShore,[^;]*;/, 'vec4 rk = vec4(1.0, 0.5, 1.0, 1.0);');
const F = ers(K, 'fein', /float small = cells\([^;]*;/, 'float small = 1.0;');
const G = ers(F, 'gross', /float big = cells\([^;]*;/, 'float big = 0.5;');
const W = ers(G, 'fbm', /vec2 w = q \+ \(vec2\(fbm3[^;]*;/, 'vec2 w = q;');
const N = ers(W, 'noise', /float noise\(vec3 x\) \{[\s\S]*?\n\s*\}/, 'float noise(vec3 x) { return 0.5; }');
const trivial = `uniform float uFade, uReady; varying vec3 vPos;
  void main() { float a = 1.0 - smoothstep(26.5, 29.0, length(vPos.xz)); if (a <= 0.0) discard;
    gl_FragColor = vec4(vec3(0.03, 0.025, 0.027), a * uFade * uReady); }`;
const M = { B: mat(B), K: mat(K), F: mat(F), G: mat(G), W: mat(W), N: mat(N), T: mat(trivial),
  Td: mat(trivial, { transparent: false, depthWrite: true }), alt_deckend: mat(deckend(fs0), { transparent: false, depthWrite: true }) };
Object.assign(MAT, M);
const mit = (name, key, extra = {}) => variante(name, { see: key, ...extra });
const seeOrder = (name, key, order) => ({ name, an: () => { setze({ see: key }); see.renderOrder = order; }, aus: () => { see.renderOrder = -900; setze({}); } });
const panoSpaet = (name, zst, list = []) => ({ name, an: () => { setze(zst); pano.renderOrder = 2; for (const e of list) e.visible = false; }, aus: () => { pano.renderOrder = -1000; for (const e of list) e.visible = true; setze({}); } });
const reihen = {
  zerlegung: () => [
    variante('voll (alt)', {}),
    ohne('Welt ohne Ebenen', ebenen),
    ohne('ohne lavaPool ganz', [ebSee]),
    ohne('ohne fireNests ganz', [ebFeuer]),
    ohne('ohne bakedMesh', [ebBrocken]),
    variante('ohne Lava am Fels (2. Netz)', { fels: false }),
    variante('ohne Spritzer und Funken (468)', { tropfen: false }),
    ohne('ohne Flammen (966)', [zungen]),
    ohne('ohne Schein der Nester (130)', [schein]),
    ohne('ohne Funken der Nester (650)', [glutfunken]),
    mit('Shader ohne Blasen', 'B'),
    mit('… ohne Uferkarte und Uferzweig', 'K'),
    mit('… ohne feine Zellen', 'F'),
    mit('… ohne alle Zellen', 'G'),
    mit('… ohne Verzerrung (2 fbm3)', 'W'),
    mit('… ohne Rauschen (Rest: Farben, Mischen)', 'N'),
    mit('einfarbig durchsichtig', 'T'),
    seeOrder('einfarbig deckend nach dem Brett', 'Td', 1),
    seeOrder('einfarbig deckend vor dem Panorama', 'Td', -1001),
    seeOrder('alter Shader deckend nach dem Brett', 'alt_deckend', 1),
    seeOrder('alter Shader deckend vor dem Panorama', 'alt_deckend', -1001),
    variante('voll (alt), Wiederholung', {}),
  ],
  wege: () => [
    variante('voll (alt)', {}),
    ohne('Welt ohne Ebenen', ebenen),
    ohne('ohne lavaPool ganz', [ebSee]),
    mit('a0: Zellen billiger gerechnet', 'a0'),
    mit('p1: Zellen aus Textur', 'p1'),
    mit('p2: p1 + Rauschen aus Textur', 'p2'),
    mit('p3: schlank (7 Zugriffe)', 'p3'),
    mit('p6: p3 + Verformen (8 Zugriffe)', 'p6'),
    mit('p7: p6 + Glättung in der Ferne', 'p7'),
    mit('p6 ohne Blasen', 'p6ohneBlasen'),
    mit('p7, Blasen nur in Zonen', 'p7zone'),
    variante('p7 Zonen, deckend nach dem Brett + Ring', { see: 'teilen' }),
    variante('p7 Zonen, deckend vor dem Panorama + Ring', { see: 'teilen', vor: true }),
    panoSpaet('p7 Zonen, deckend nach dem Brett + Ring, Panorama zuletzt', { see: 'teilen' }),
    panoSpaet('Welt ohne Ebenen, Panorama zuletzt', {}, ebenen),
    variante('p7 Zonen + Fels neu + Flammen neu', { see: 'p7zone', fels: 'neu', zungen: 'neu' }),
    variante('p7 Zonen, deckend vor Panorama + Ring + Fels neu + Flammen neu', { see: 'teilen', vor: true, fels: 'neu', zungen: 'neu' }),
    variante('voll (alt), Wiederholung', {}),
  ],
  feuer: () => [
    variante('voll (alt)', {}),
    ohne('Welt ohne Ebenen', ebenen),
    ohne('ohne fireNests ganz', [ebFeuer]),
    ohne('ohne Flammen (966)', [zungen]),
    ohne('ohne Schein der Nester (130)', [schein]),
    ohne('ohne Funken der Nester (650)', [glutfunken]),
    variante('Flammen neu (Rauschen aus Textur)', { zungen: 'neu' }),
    ohne('ohne lavaPool ganz', [ebSee]),
    { name: 'ohne lavaPool, Flammen neu', an: () => { ebSee.visible = false; setze({ zungen: 'neu' }); }, aus: () => { ebSee.visible = true; setze({}); } },
    { name: 'ohne lavaPool, ohne fireNests', an: () => { ebSee.visible = false; ebFeuer.visible = false; }, aus: () => { ebSee.visible = true; ebFeuer.visible = true; } },
    variante('voll (alt), Wiederholung', {}),
  ],
};
const reihe = reihen[ARG.reihe ?? 'zerlegung'];
out.netze = ebenen.map((e) => { const r = { netze: 0, ecken: 0, dreiecke: 0, punkte: 0 }; e.traverse((o) => { if (!o.geometry || o === innen || o === ring) return; const n = o.geometry.attributes.position.count; r.netze++; if (o.isPoints) r.punkte += n; else { r.ecken += n; r.dreiecke += (o.geometry.index ? o.geometry.index.count : n) / 3; } }); return r; });
out.speicher = { ...R.info.memory };
try {
  out.oben = miss(reihe());
  if (ARG.theta) { cameraRig.goalTheta = ARG.theta; }
  cameraRig.goalPhi = cameraRig.phiMax - cameraRig.basePhi;
  await warte(3500);
  out.flach = miss(reihe());
  if (ARG.pr) {                                   // ganze Seite mit kleinerem Pixelverhältnis: so viel brächte eine tiefere Auflösung
    cameraRig.goalPhi = 0; cameraRig.goalTheta = 0;
    await warte(3500);
    const pr0 = R.getPixelRatio();
    R.setPixelRatio(ARG.pr); composer._pixelRatio = ARG.pr; onResize();
    await warte(500);
    out.obenKlein = { puffer: groesse().toArray(), ...miss([variante('voll (alt)', {}), ohne('Welt ohne Ebenen', ebenen), mit('p7 Zonen', 'p7zone')]) };
    R.setPixelRatio(pr0); composer._pixelRatio = pr0; onResize();
  }
} catch (e) { out.fehler.push(String(e && e.stack || e).slice(0, 600)); }
cameraRig.goalPhi = 0; cameraRig.goalTheta = 0;
setze({});
return JSON.stringify(out);
