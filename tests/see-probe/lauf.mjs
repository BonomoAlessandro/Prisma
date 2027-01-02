// Proben zum Lavasee (Ebene lavaPool) im Level: Masse von Aussehen und Bewegung, Flimmern in der Ferne, Bilder zu fester
// Spielzeit, Einblenden in der Zeit (Ticket 04 von .scratch/skybox-vulkan/; Verfahren und Bedeutung der Werte dort in
// konzept-szene-technik-3.md, Abschnitt 4, Sollwerte in spec.md, «Prüfwerte See»). Baut das Spiel, öffnet es in
// Headless-Chrome und führt kopf.js und das Skript der Probe in der Seite aus. Misst keine Bildzeiten (dafür
// tests/himmel-anteile.js), also leichte Läufe.
// Aufruf: node tests/see-probe/lauf.mjs <probe> <name> [breite] [höhe] [werte als JSON]
//   masse       Glut, Kruste, Fugen, Deckung der Glut nach 0,65 … 10,4 s auf der Seefläche, vier Drehungen (masse.js)
//   flimmern    flimmernde Punkte unter dem Kameraschwanken, flach, fern/mittel/nah (flimmern.js)
//   bilder      Bilder zu fester Spielzeit je Lage, dazu Bildfolgen (bilder.js); paare.mjs stellt zwei Läufe nebeneinander
//   einblenden  Helligkeit des Sees über das Ein- und Ausblenden und die Schritte dazwischen (einblenden.js)
// Umgebung wie tests/screenshot.mjs: GPU=1, MOBILE=1, DPR, QUERY (Vorgabe sky=volcano). BAU=<ordner>: ein fertiger Build
// statt eines frischen, etwa der alte See (Commit der Etappe 0, mit baue() aus tools/spielserver.mjs gebaut):
//   GPU=1 MOBILE=1 DPR=2.75 LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 node tests/see-probe/lauf.mjs masse neu
//   BAU=C:/…/alt …                                                         node tests/see-probe/lauf.mjs masse alt
// Ergebnis: tests/output/see-probe/<name>.json und <name>_<bild>.png.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, emulate, sleep } from '../../tools/chrome.mjs';
import { root, spielServer } from '../../tools/spielserver.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const PROBEN = ['masse', 'flimmern', 'bilder', 'einblenden'];
const [probe, name, width = '393', height = '873', werte = '{}'] = process.argv.slice(2);
if (!PROBEN.includes(probe) || !name) {
  console.error(`Aufruf: node tests/see-probe/lauf.mjs ${PROBEN.join('|')} <name> [breite] [höhe] [JSON]`);
  process.exit(2);
}
JSON.parse(werte);
const out = join(root, 'tests', 'output', 'see-probe');
mkdirSync(out, { recursive: true });
const js = ['kopf.js', `${probe}.js`].map((f) => readFileSync(join(here, f), 'utf8')).join('\n');

const spiel = await spielServer(process.env.BAU ? { ordner: process.env.BAU, bauen: false } : {});
const { send, logs, close } = await startChrome({ width, height, gpu: !!process.env.GPU });
const hole = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'Ausnahme in der Seite');
  return r.result?.result?.value;
};
let ok = true;
try {
  await emulate(send, { width: +width, height: +height, dpr: +(process.env.DPR || 1), phone: !!process.env.MOBILE });
  await send('Page.navigate', { url: spiel.seite(`noadapt&nointro&${process.env.QUERY ?? 'sky=volcano'}`) });
  for (let i = 0; i < 100 && !(await hole('(window.__prisma?.ticks ?? 0) > 2')); i++) await sleep(200);
  for (let i = 0; i < 240 && !(await hole('window.__prisma?.skyReady?.() ?? true')); i++) await sleep(250);
  const text = await hole(`(async () => { const ARG = ${werte}; window.__bilder = {};\n${js}\n})()`);
  writeFileSync(join(out, `${name}.json`), text);
  console.log(text);
  for (const key of await hole('Object.keys(window.__bilder)')) {
    const url = await hole(`window.__bilder[${JSON.stringify(key)}]`);
    writeFileSync(join(out, `${name}_${key}.png`), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
    console.log('Bild:', join(out, `${name}_${key}.png`));
  }
} catch (e) { ok = false; console.error('FEHLGESCHLAGEN', e.message); }
const relevant = logs.filter((l) => /GL_INVALID|INVALID_/.test(l) || !/GPU stall|swiftshader|WebGL-|Automatic fallback/i.test(l));
console.log(relevant.length ? 'Konsole:\n  ' + relevant.slice(0, 20).join('\n  ') : 'Konsole: keine Meldungen');
if (relevant.some((l) => /INVALID_|\[exception\]|\[error\]|THREE\.WebGLProgram|ausgelassen/.test(l))) ok = false;
await close();
await spiel.close();
process.exit(ok ? 0 : 1);
