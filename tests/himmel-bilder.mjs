// Spielbilder einer Skybox am Handy in einem Lauf: von oben (Ausgangsansicht) und flach in mehreren Drehungen, dazu quer.
// Ersetzt je Bild einen eigenen Lauf von tests/screenshot.mjs (gleiche Seite, gleiche Schalter); die Konsole muss leer
// bleiben. Leichter Lauf:
//   GPU=1 LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/himmel-bilder.mjs <himmel> <ordner> <vorsatz> \
//     [oben=0,45,90,…] [mitte=0,…] [flach=0,90,…] [quer=0] [querflach=0] [level=0] [t=12]
// Ohne Angabe: oben alle 45°, flach alle 90°, quer 0. Namen: <vorsatz>_<Grad>.png (oben), <vorsatz>flach_<Grad>.png usw.
// level: Platz in LEVELS (Vorgabe 0). t: feste Uhr (?t=), für Bildpaare. SCHALTER: weitere Parameter der Seite.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { startChrome, emulate, sleep } from '../tools/chrome.mjs';
import { spielServer } from '../tools/spielserver.mjs';

const [himmel, ordner, vorsatz, ...rest] = process.argv.slice(2);
if (!vorsatz) { console.error('Aufruf: node tests/himmel-bilder.mjs <himmel> <ordner> <vorsatz> [lage=grad,…]'); process.exit(2); }
const wahl = Object.fromEntries(rest.map((a) => a.split('=')));
const LAGEN = { oben: ['', 393, 873, 0], mitte: ['mitte', 393, 873, 0.55], flach: ['flach', 393, 873, 1], quer: ['quer', 844, 390, 0], querflach: ['querflach', 844, 390, 1] };
const lagen = Object.keys(LAGEN).some((l) => l in wahl) ? wahl : { oben: '0,45,90,135,180,225,270,315', flach: '0,90,180,270', quer: '0' };
mkdirSync(resolve(ordner), { recursive: true });

const spiel = await spielServer();
const { send, logs, close } = await startChrome({ width: 393, height: 873, gpu: !!process.env.GPU });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'Fehler in der Seite');
  return r.result?.result?.value;
};
const bis = async (expression, was, sekunden = 90) => {
  for (let i = 0; i < sekunden * 4; i++) { if (await ev(expression).catch(() => false)) return; await sleep(250); }
  throw new Error(`Zeitüberschreitung: ${was}`);
};
let fehler = 0;
const masse = [...new Set(Object.keys(LAGEN).filter((l) => l in lagen).map((l) => `${LAGEN[l][1]}x${LAGEN[l][2]}`))];
for (const mass of masse) {
  const [width, height] = mass.split('x').map(Number);
  await emulate(send, { width, height, dpr: 2.75, phone: true });
  const query = ['noadapt', 'nointro', `sky=${himmel}`, wahl.t ? `t=${wahl.t}` : '', process.env.SCHALTER ?? ''].filter(Boolean).join('&');
  await send('Page.navigate', { url: spiel.seite(query) });
  await bis('window.__prisma?.ticks > 2', 'Spiel läuft');
  await bis('window.__prisma?.skyReady?.() ?? true', 'Himmel eingeblendet');
  await ev(`__prismaDebug.zeige(${wahl.level ?? 0}); 'ok'`);
  await bis('window.__prisma.playing()', 'Level');
  await sleep(3000);
  for (const [lage, [zusatz, w, h, neigung]] of Object.entries(LAGEN)) {
    if (!(lage in lagen) || `${w}x${h}` !== mass) continue;
    for (const grad of lagen[lage].split(',')) {
      await ev(`cameraRig.goalTheta = ${(((+grad + 180) % 360) - 180) * Math.PI / 180}; cameraRig.goalPhi = ${neigung} * (cameraRig.phiMax - cameraRig.basePhi); sceneLoop.wake?.(); 'ok'`);
      await bis('Math.abs(cameraRig.goalTheta - cameraRig.userTheta) + Math.abs(cameraRig.goalPhi - cameraRig.userPhi) < 0.002', 'Kamera');
      await sleep(900);
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const datei = join(resolve(ordner), `${vorsatz}${zusatz}_${grad.padStart(3, '0')}.png`);
      writeFileSync(datei, Buffer.from(shot.result.data, 'base64'));
      console.log('Bild:', datei);
    }
  }
}
const wichtig = logs.filter((l) => !/GPU stall|swiftshader|WebGL-|Automatic fallback/i.test(l));
console.log(wichtig.length ? 'Konsole:\n  ' + wichtig.join('\n  ') : 'Konsole: keine Meldungen');
if (wichtig.some((l) => /\[exception\]|\[error\]|THREE\.WebGLProgram|ausgelassen/.test(l))) fehler = 1;
await close();
await spiel.close();
process.exit(fehler);
