// Aufruf: node tests/screenshot.mjs interaction 1440 900 500 "$(cat tests/interaction-probe.js)"
// Simuliert Klick, Rechtsklick, Ziehen und Hover auf das erste drehbare Element. Prüft den Druckzustand (nach dem
// Drücken, vor dem Loslassen; ein Ziehen nimmt ihn zurück), den Winkel nach der Ruhe und nach drei schnellen Klicks
// (genau das Ziel) und den gelösten Moment. Läuft ohne Schalter (wie bisher: kein Druckzustand, kein Schutz) und mit
// denen von «Drehen mit Gewicht» (src/drehwerte.js), etwa QUERY='drehen=5&schutz=frei'. Wirft bei einem Fehler
// (screenshot.mjs meldet FEHLGESCHLAGEN).
(async () => {
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const check = (ok, text) => { if (!ok) throw new Error('Bedienung: ' + text); };
  /**
   * bis bedingung gilt, höchstens s Sekunden. Grosszügig: In SwiftShader dauert ein Bild auf einem vollen Rechner Sekunden
   * und bringt höchstens 50 ms Spielzeit; ein Hänger ist es erst, wenn auch viele Bilder nichts ändern (Bilder in der Meldung)
   */
  let bilder = 0;
  (function zaehle() { bilder++; requestAnimationFrame(zaehle); })();
  const bis = async (bedingung, was, s = 120) => {
    const seit = performance.now(), b = bilder;
    while (performance.now() - seit < s * 1000) { if (bedingung()) return; await wait(20); }
    check(false, `${was} nach ${s} s und ${bilder - b} Bildern nicht`);
  };
  // ohne Level (nach dem Start das Menü): das erste Tutorial-Level ausserhalb der Geschichte zeigen
  if (!window.__prisma.playing() && window.__prismaDebug.flow.state === 'story') window.__prismaDebug.zeige(0);
  while (!window.__prisma.playing()) await wait(50); // Level-Übergang abwarten
  const canvas = renderer.domElement; // nicht das erste <canvas> der Seite: davor liegen andere
  const el = game.board.elements.find(isRotatable);
  const obj = game.objects.get(el.id);
  const p = obj.position.clone(); p.y = BEAM_Y;
  camera.updateMatrixWorld();
  p.project(camera);
  const rect = canvas.getBoundingClientRect();
  const x = rect.left + (p.x + 1) / 2 * rect.width, y = rect.top + (1 - p.y) / 2 * rect.height;
  const ev = (type, opts) => canvas.dispatchEvent(new PointerEvent(type, Object.assign({
    clientX: x, clientY: y, pointerId: 7, pointerType: 'mouse', button: 0, buttons: 1, bubbles: true, isPrimary: true,
  }, opts)));
  const rotOf = () => (el.type === 'combiner' ? el.dir : el.rot);
  const u = obj.userData, druck = SCHALTER.teile.has('druck');
  const ruht = () => bis(() => !u.rotation && !u.einrasten && !u.blitze.length && !u.akzente.wartet && u.druck === 0, 'das Element ruht');
  const out = { type: el.type, start: rotOf(), schalter: `${SCHALTER.an ? SCHALTER.ueber : '-'} ${SCHALTER.schutz ?? '-'}` };
  /**
   * Die Programme, sobald ihre Zahl 20 Bilder lang gleich bleibt (nach dem Laden, dem ersten Schweben und dem ersten Klick
   * kommen auch ohne die Schalter welche dazu, in SwiftShader spät)
   */
  const programme = async () => {
    let n = -1, gleich = 0;
    for (let i = 0; i < 600 && gleich < 20; i++) {
      await new Promise(requestAnimationFrame);
      gleich = renderer.info.programs.length === n ? gleich + 1 : 0;
      n = renderer.info.programs.length;
    }
    check(gleich >= 20, 'die Zahl der Programme kommt nicht zur Ruhe');
    return new Set(renderer.info.programs);
  };
  /** Programme der Ringe am Boden (Einrasten, Weigerung), soweit schon gezeichnet */
  const ringProgramme = () => window.__prismaDebug.scene.children.filter((o) => o.userData.auslauf)
    .map((o) => renderer.properties.get(o.material).currentProgram).filter(Boolean);
  const stoesse = []; // Haptik: ein Gerät, das nur mitschreibt (im Browser fehlt es)
  check(haptik.geraet === null, 'Haptik mit Gerät im Browser');
  haptik.geraet = { impact: (o) => stoesse.push(o.style), notification: (o) => stoesse.push(o.type) };

  ev('pointermove', { buttons: 0 });
  out.hover = input.hovered === el;
  const vorKlick = await programme();
  const vorher = u.pivot.rotation.y;
  ev('pointerdown');
  if (druck) await bis(() => u.druck === 1, 'gedrückt');
  else { await wait(100); check(u.druck === 0, 'Druckzustand ohne Schalter'); }
  check(rotOf() === out.start && !u.rotation, 'dreht schon beim Drücken');
  ev('pointerup', { buttons: 0 });
  out.nachKlick = rotOf();
  await wait(700);
  await ruht();
  out.pivotNachAnimation = +obj.userData.pivot.rotation.y.toFixed(4);
  check(u.pivot.rotation.y === vorher - Math.PI / 4, `nach der Ruhe ${u.pivot.rotation.y} statt ${vorher - Math.PI / 4}`);

  // Der erste Ring braucht kein eigenes Programm; was der Klick sonst bringt (neue Strahlen), zählt nicht
  if (SCHALTER.teile.has('einrasten')) check(ringProgramme().length > 0, 'kein Ring am Boden gezeichnet');
  check(ringProgramme().every((q) => vorKlick.has(q)), 'eigenes Programm für den Ring am Boden');
  const nachKlick = await programme();
  out.programme = `${vorKlick.size} ${nachKlick.size}`;

  ev('pointerdown', { button: 2, buttons: 2 }); ev('pointerup', { button: 2, buttons: 0 });
  out.nachRechtsklick = rotOf();

  await ruht();
  ev('pointerdown');
  if (druck) await bis(() => u.druck === 1, 'gedrückt vor dem Ziehen');
  ev('pointermove', { clientX: x + 40, clientY: y + 10 });
  await bis(() => u.druck === 0, 'das Ziehen nimmt den Druck zurück');
  check(input.pointer?.moved && !u.rotation && !u.einrasten, 'das Ziehen dreht oder rastet ein');
  ev('pointerup', { clientX: x + 40, clientY: y + 10, buttons: 0 });
  out.nachZiehen = rotOf();
  out.kameraGezogen = Math.abs(cameraRig.goalTheta) > 0.01;

  // drei schnelle Klicks: Ziel muss 3 × −π/4 weiter liegen
  await wait(500);
  const before = obj.userData.rotation ? obj.userData.rotation.to : obj.userData.pivot.rotation.y;
  for (let i = 0; i < 3; i++) { ev('pointerdown'); ev('pointerup', { buttons: 0 }); }
  out.zielNachDreifachklick = +((obj.userData.rotation.to - before) / (-Math.PI / 4)).toFixed(3);
  out.solvedJetzt = game.result.solved;
  await ruht();
  haptik.geraet = null;
  out.stoesse = stoesse.join(' ');
  check(stoesse.filter((s) => s === 'LIGHT').length === (SCHALTER.teile.has('haptik') ? 5 : 0),
    `Haptik (fünf Drehungen): ${out.stoesse}`);
  check(Math.abs(u.pivot.rotation.y - (before - 3 * Math.PI / 4)) < 1e-9, `nach drei Klicks ${u.pivot.rotation.y}`);
  const neu = renderer.info.programs.filter((q) => !nachKlick.has(q));
  check(!neu.length, `neue Programme nach dem ersten Klick: ${neu.map((q) => q.name).join(', ')}`);

  // der gelöste Moment: gleich danach und nach der Tafel auf das Element tippen
  cameraRig.goalTheta = 0; cameraRig.goalPhi = 0; // das Ziehen eben zurück: Die Lage auf dem Bildschirm gilt wieder
  await wait(1500);
  const klick = () => { ev('pointerdown'); ev('pointerup', { buttons: 0 }); };
  if (!game.result.solved) window.__prismaDebug.loese();
  check(game.result.solved, 'loese löst nicht');
  const geloest = rotOf();
  klick();
  out.gleichNachDemLoesen = rotOf() === geloest ? 'geschützt' : 'dreht';
  check((rotOf() === geloest) === !!SCHALTER.schutz, `gleich nach dem Lösen: ${out.gleichNachDemLoesen}`);
  if (SCHALTER.schutz) {
    await bis(() => window.__prisma.solvedPanel(), 'die Tafel');
    klick();
    out.nachDerTafel = rotOf() === geloest ? 'geschützt' : 'dreht';
    check((rotOf() === geloest) === (SCHALTER.schutz === 'zu'), `nach der Tafel: ${out.nachDerTafel}`);
    await wait(700);
    check(window.__prisma.solvedPanel() && flow.solved, 'Tafel oder «Weiter» nach dem Weiterdrehen weg');
  }
  out.bilder = bilder;
  return JSON.stringify(out);
})()
