// Ein- und Ausblenden des Vulkans Bild für Bild (1/30 s), die Spielzeit steht: nur das Blenden ändert das Bild. Drei
// Abläufe: laden (freigegeben und neu geladen, das Panorama blendet über uReady ein), aus (zur Milchstrasse) und ein
// (zurück, über uFade). Je Bild: Deckkraft uFade · uReady, mittlere Helligkeit der Seefläche, Anteil der Pixel darin, die
// sich zum Bild davor um mehr als 12 Stufen ändern, und ob der Kern undurchsichtig zeichnet (lavaPool). sprung: grösste
// Abweichung eines Schritts der Helligkeit vom Mittel seiner zwei Nachbarn. umschalten: am Schluss derselbe Augenblick mit
// durchsichtigem und undurchsichtigem Kern, Pixel mit mehr als 2 Stufen Unterschied.
// ARG: neigung 0 (von oben) … 1 (flach), bilder: so viele Bilder je Ablauf, gleichmässig verteilt.
draw = () => {};
const weiter = skyTheme.update.bind(skyTheme);
skyTheme.update = () => {}; // die Hauptschleife blendet nicht mit, nur die Probe
const T = 100, lage = [0, (ARG.neigung ?? 0) * (flach - 0.02)];
const maske = seeMaske(T, lage);
const jetzt = () => { // die Netze sind nach jedem Laden neu
  const netze = [];
  composer.passes.find((p) => p.scene).scene.traverse((o) => { if (o.isMesh && o.material?.uniforms?.uBursts && o.parent.parent?.visible) netze.push(o); });
  return netze;
};
const messe = (buf, vor) => {
  let n = 0, hell = 0, anders = 0;
  for (let i = 0; i < maske.length; i++) {
    if (!maske[i]) continue;
    const q = i * 4;
    n++; hell += (buf[q] + buf[q + 1] + buf[q + 2]) / 3;
    if (vor && Math.max(Math.abs(buf[q] - vor[q]), Math.abs(buf[q + 1] - vor[q + 1]), Math.abs(buf[q + 2] - vor[q + 2])) > 12) anders++;
  }
  return [+(hell / n).toFixed(2), vor ? +(100 * anders / n).toFixed(1) : 0];
};
const ablauf = async (name, himmel, animate) => {
  skyTheme.set(himmel, animate);
  const reihe = [], bilder = [];
  let vor = null, ruhig = 0;
  const ende = performance.now() + 60e3;
  while (ruhig < 4) {
    if (performance.now() > ende) throw new Error(`${name}: nach 60 s nicht fertig`);
    const halten = skyTheme.holding;
    weiter(1 / 30, T);
    const netze = jetzt(), u = netze[0]?.material.uniforms, k = u ? u.uFade.value * u.uReady.value : 0;
    if (halten || himmel === 'volcano' && !netze.length) { await warte(20); continue; } // lädt noch
    const buf = bild(T, lage);
    reihe.push([+k.toFixed(3), ...messe(buf, vor), +netze.some((o) => !o.material.transparent)]);
    bilder.push(buf); vor = buf;
    if (!skyTheme.fading && (himmel !== 'volcano' || k >= 1)) ruhig++;
  }
  const hell = reihe.map((r) => r[1]), schritt = hell.slice(1).map((h, i) => h - hell[i]);
  let sprung = 0, bei = 0;
  for (let i = 1; i < schritt.length - 1; i++) {
    const s = Math.abs(schritt[i] - (schritt[i - 1] + schritt[i + 1]) / 2);
    if (s > sprung) { sprung = s; bei = i + 1; }
  }
  const anzahl = ARG.bilder ?? 0;
  for (let b = 0; b < anzahl; b++) merke(`${name}_${b}`, leinwand(bilder[Math.round(b * (bilder.length - 1) / (anzahl - 1))]));
  return { bilder: reihe.length, sprung: +sprung.toFixed(2), bei, groessterSchritt: +Math.max(...schritt.map(Math.abs)).toFixed(2), reihe };
};
out.einblenden = {};
skyTheme.set('milky', false);
weiter(1 / 30, T); // gibt den Vulkan frei (am Handy sofort)
out.einblenden.laden = await ablauf('laden', 'volcano', false);
out.einblenden.aus = await ablauf('aus', 'milky', true);
out.einblenden.ein = await ablauf('ein', 'volcano', true);
const teil = jetzt()[0]?.parent;
if (teil.userData.opaque) {
  const a = bild(T, lage);
  teil.userData.opaque(false);
  const b = bild(T, lage);
  teil.userData.opaque(true);
  let n = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 2) n++;
  out.einblenden.umschalten = n;
}
return JSON.stringify(out);
