// Aufruf: node tests/screenshot.mjs interaction 1440 900 500 "$(cat tests/interaction-probe.js)"
// Simuliert Klick, Rechtsklick, Ziehen und Hover auf das erste drehbare Element. Prüft den Druckzustand (nach dem
// Drücken, vor dem Loslassen; ein Ziehen nimmt ihn zurück), den Winkel nach der Ruhe und nach drei schnellen Klicks
// (genau das Ziel) und den gelösten Moment (geschützt bis «Weiter»). Nach dem Ziehen bleibt die Sicht schräg, genau wo der
// Finger sie liess; alles Weitere tippt in dieser Sicht, und die Tipps drehen sie nicht. Handy: MOBILE=1 DPR=3 … 393 852
// (Finger statt Maus, ohne Schweben und Rechtsklick; das lange Drücken dreht zurück). Wirft bei einem Fehler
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
  let x, y;
  /** x, y: wo das Element gerade auf dem Bildschirm steht */
  const suche = () => {
    const p = obj.position.clone(); p.y = BEAM_Y;
    camera.updateMatrixWorld();
    p.project(camera);
    const rect = canvas.getBoundingClientRect();
    x = rect.left + (p.x + 1) / 2 * rect.width; y = rect.top + (1 - p.y) / 2 * rect.height;
  };
  suche();
  const touch = IS_MOBILE;
  const ev = (type, opts) => canvas.dispatchEvent(new PointerEvent(type, Object.assign({
    clientX: x, clientY: y, pointerId: 7, pointerType: touch ? 'touch' : 'mouse', button: 0, buttons: 1, bubbles: true, isPrimary: true,
  }, opts)));
  const rotOf = () => (el.type === 'combiner' ? el.dir : el.rot);
  const u = obj.userData;
  const ruht = () => bis(() => !u.rotation && !u.einrasten && !u.blitze.length && !u.akzente.wartet && u.druck === 0, 'das Element ruht');
  const out = { touch, type: el.type, start: rotOf() };
  /**
   * Die Programme, sobald ihre Zahl 20 Bilder lang gleich bleibt (nach dem Laden, dem ersten Schweben und dem ersten Klick
   * kommen noch welche dazu, in SwiftShader spät)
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

  if (!touch) { ev('pointermove', { buttons: 0 }); out.hover = input.hovered === el; }
  const vorKlick = await programme();
  const vorher = u.pivot.rotation.y;
  ev('pointerdown');
  await bis(() => u.druck === 1, 'gedrückt');
  check(rotOf() === out.start && !u.rotation, 'dreht schon beim Drücken');
  ev('pointerup', { buttons: 0 });
  out.nachKlick = rotOf();
  await wait(700);
  await ruht();
  out.pivotNachAnimation = +obj.userData.pivot.rotation.y.toFixed(4);
  check(u.pivot.rotation.y === vorher - Math.PI / 4, `nach der Ruhe ${u.pivot.rotation.y} statt ${vorher - Math.PI / 4}`);

  // Der erste Ring braucht kein eigenes Programm; was der Klick sonst bringt (neue Strahlen), zählt nicht
  check(ringProgramme().length > 0, 'kein Ring am Boden gezeichnet');
  check(ringProgramme().every((q) => vorKlick.has(q)), 'eigenes Programm für den Ring am Boden');
  const nachKlick = await programme();
  out.programme = `${vorKlick.size} ${nachKlick.size}`;

  if (touch) {
    ev('pointerdown');
    await bis(() => rotOf() !== out.nachKlick, 'das lange Drücken dreht zurück');
    ev('pointerup', { buttons: 0 });
  } else { ev('pointerdown', { button: 2, buttons: 2 }); ev('pointerup', { button: 2, buttons: 0 }); }
  out.zurueck = rotOf();
  check(out.zurueck === out.start, `Rechtsklick oder langes Drücken: ${out.zurueck} statt ${out.start}`);

  await ruht();
  ev('pointerdown');
  await bis(() => u.druck === 1, 'gedrückt vor dem Ziehen');
  ev('pointermove', { clientX: x + 40, clientY: y + 10 });
  await bis(() => u.druck === 0, 'das Ziehen nimmt den Druck zurück');
  check(input.pointer?.moved && !u.rotation && !u.einrasten, 'das Ziehen dreht oder rastet ein');
  ev('pointerup', { clientX: x + 40, clientY: y + 10, buttons: 0 });
  out.nachZiehen = rotOf();
  // Der Finger hielt still, bis der Druck abgeklungen war: kein Schwung, die Sicht bleibt genau da, wo er sie liess
  const sicht = () => JSON.stringify([cameraRig.goalTheta, cameraRig.goalPhi]), schraeg = sicht();
  out.sicht = schraeg;
  check(Math.abs(cameraRig.goalTheta) > 0.01, `das Ziehen dreht die Kamera nicht: ${schraeg}`);
  await wait(500);
  await bis(() => cameraRig.settling < 1e-3, 'die Kamera steht');
  check(sicht() === schraeg, `die Sicht rückt nach dem Loslassen nach: ${sicht()} statt ${schraeg}`);
  suche();

  // drei schnelle Klicks: Ziel muss 3 × −π/4 weiter liegen
  const before = obj.userData.rotation ? obj.userData.rotation.to : obj.userData.pivot.rotation.y;
  for (let i = 0; i < 3; i++) { ev('pointerdown'); ev('pointerup', { buttons: 0 }); }
  out.zielNachDreifachklick = +((obj.userData.rotation.to - before) / (-Math.PI / 4)).toFixed(3);
  out.solvedJetzt = game.result.solved;
  await ruht();
  haptik.geraet = null;
  out.stoesse = stoesse.join(' ');
  check(stoesse.filter((s) => s === 'LIGHT').length === 5, `Haptik (fünf Drehungen): ${out.stoesse}`);
  check(Math.abs(u.pivot.rotation.y - (before - 3 * Math.PI / 4)) < 1e-9, `nach drei Klicks ${u.pivot.rotation.y}`);
  check(sicht() === schraeg, `die Klicks drehen die Sicht: ${sicht()} statt ${schraeg}`);
  const neu = renderer.info.programs.filter((q) => !nachKlick.has(q));
  check(!neu.length, `neue Programme nach dem ersten Klick: ${neu.map((q) => q.name).join(', ')}`);

  // der gelöste Moment: gleich danach und nach der Tafel auf das Element tippen
  await wait(1500);
  const klick = () => { ev('pointerdown'); ev('pointerup', { buttons: 0 }); };
  if (!game.result.solved) window.__prismaDebug.loese();
  check(game.result.solved, 'loese löst nicht');
  const geloest = rotOf();
  klick();
  out.gleichNachDemLoesen = rotOf() === geloest ? 'geschützt' : 'dreht';
  check(rotOf() === geloest, 'dreht gleich nach dem Lösen');
  await bis(() => window.__prisma.solvedPanel(), 'die Tafel');
  klick();
  out.nachDerTafel = rotOf() === geloest ? 'geschützt' : 'dreht';
  check(rotOf() === geloest, 'dreht nach der Tafel');
  await wait(700);
  check(window.__prisma.solvedPanel() && flow.solved, 'Tafel oder «Weiter» nach dem Antippen weg');
  out.bilder = bilder;
  return JSON.stringify(out);
})()
