// Aufruf: node tests/screenshot.mjs interaction 1440 900 500 "$(cat tests/interaction-probe.js)"
// Simuliert Klick, Rechtsklick, Ziehen und Hover auf das erste drehbare Element. Prüft den Druckzustand (nach dem
// Drücken, vor dem Loslassen; ein Ziehen nimmt ihn zurück), den Winkel nach der Ruhe und nach drei schnellen Klicks
// (genau das Ziel) und den gelösten Moment. Läuft ohne Schalter (wie bisher: kein Druckzustand, kein Schutz) und mit
// denen von «Drehen mit Gewicht» (src/drehwerte.js), etwa QUERY='drehen=5&schutz=frei'. Wirft bei einem Fehler
// (screenshot.mjs meldet FEHLGESCHLAGEN).
(async () => {
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const check = (ok, text) => { if (!ok) throw new Error('Bedienung: ' + text); };
  /** bis bedingung gilt, höchstens s Sekunden (Headless zeichnet SwiftShader langsam) */
  const bis = async (bedingung, was, s = 15) => {
    for (let i = 0; i < s * 50; i++) { if (bedingung()) return; await wait(20); }
    check(false, `${was} nach ${s} s nicht`);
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
  const programme = renderer.info.programs.length;
  const stoesse = []; // Haptik: ein Gerät, das nur mitschreibt (im Browser fehlt es)
  check(haptik.geraet === null, 'Haptik mit Gerät im Browser');
  haptik.geraet = { impact: (o) => stoesse.push(o.style), notification: (o) => stoesse.push(o.type) };

  ev('pointermove', { buttons: 0 });
  out.hover = input.hovered === el;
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
  check(renderer.info.programs.length === programme, `neue Programme: ${programme} → ${renderer.info.programs.length}`);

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
  return JSON.stringify(out);
})()
