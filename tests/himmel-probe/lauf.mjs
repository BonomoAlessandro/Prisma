// Proben zum Bild einer Skybox im Level: Flackern der nahen Modelle beim Schwanken der Kamera, falsche Bewegung des
// Panoramas auf seinem Tiefennetz (Ticket 07 von .scratch/skybox-wald/; Verfahren und Bedeutung der Werte dort in
// diagnose-07.md). Baut das Spiel, öffnet es in Headless-Chrome, hält die Hauptschleife an und führt kopf.js und das
// Skript der Probe in der Seite aus. Misst keine Zeiten, also leichte Läufe.
// Aufruf: node tests/himmel-probe/lauf.mjs <probe> <name> [breite] [höhe] [werte als JSON]
//   flackern  Helligkeit je Pixel über eine Bildfolge im Schwanken, je Klasse (flackern.js)
//   bewegung  um wie viele Pixel sich das Panorama anders bewegt als die wahre Szene (bewegung.js)
//   versatz   um wie viele Pixel es im Standbild daneben liegt, dazu die Bilder der Ansichten (versatz.js)
// Umgebung wie tests/screenshot.mjs: GPU=1, MOBILE=1, DPR, QUERY='sky=<id>' (nötig). Massgeblich ist das Handy hochkant:
//   GPU=1 MOBILE=1 DPR=2.75 QUERY='sky=forest' LEISE_ART=leicht sh tools/leise.sh timeout -k 30 900 \
//     node tests/himmel-probe/lauf.mjs flackern wald-ausgang
//   … flackern wald-flach 393 873 '{"phi":0.55}'      … bewegung wald-bewegung
// Ergebnis: tests/output/himmel-probe/<name>.json und <name>_<bild>.png.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startChrome, emulate, sleep } from '../../tools/chrome.mjs';
import { root, spielServer } from '../../tools/spielserver.mjs';
import { loadSkies } from '../../tools/sky-schema.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const PROBEN = { flackern: [], bewegung: ['tiefe.js'], versatz: ['tiefe.js'] }; // Skripte zwischen Kopf und Probe
const [probe, name, width = '393', height = '873', werte = '{}'] = process.argv.slice(2);
const id = new URLSearchParams(process.env.QUERY ?? '').get('sky');
const eintrag = loadSkies(root).find((s) => s.id === id);
if (!PROBEN[probe] || !name || !eintrag) {
  console.error(`Aufruf: QUERY='sky=<id>' node tests/himmel-probe/lauf.mjs ${Object.keys(PROBEN).join('|')} <name> [breite] [höhe] [JSON]`);
  process.exit(2);
}
JSON.parse(werte);
const out = join(root, 'tests', 'output', 'himmel-probe');
mkdirSync(out, { recursive: true });
const js = ['kopf.js', ...PROBEN[probe], `${probe}.js`].map((f) => readFileSync(join(here, f), 'utf8')).join('\n');

const spiel = await spielServer();
const { send, logs, close } = await startChrome({ width, height, gpu: !!process.env.GPU });
const hole = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'Ausnahme in der Seite');
  return r.result?.result?.value;
};
let ok = true;
try {
  await emulate(send, { width: +width, height: +height, dpr: +(process.env.DPR || 1), phone: !!process.env.MOBILE });
  await send('Page.navigate', { url: spiel.seite(`noadapt&nointro&${process.env.QUERY}`) });
  for (let i = 0; i < 100 && !(await hole('(window.__prisma?.ticks ?? 0) > 2')); i++) await sleep(200);
  for (let i = 0; i < 240 && !(await hole('window.__prisma?.skyReady?.() ?? true')); i++) await sleep(250);
  const text = await hole(`(async () => { const ARG = ${werte}, EINTRAG = ${JSON.stringify(eintrag)}; window.__bilder = {};\n${js}\n})()`);
  writeFileSync(join(out, `${name}.json`), text);
  console.log(text);
  for (const key of await hole('Object.keys(window.__bilder)')) {
    const url = await hole(`window.__bilder[${JSON.stringify(key)}]`);
    writeFileSync(join(out, `${name}_${key}.png`), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
    console.log('Bild:', join(out, `${name}_${key}.png`));
  }
} catch (e) { ok = false; console.error('FEHLGESCHLAGEN', e.message); }
const relevant = logs.filter((l) => !/GPU stall|swiftshader|WebGL-|Automatic fallback/i.test(l));
if (relevant.length) console.log('Konsole:\n  ' + relevant.slice(0, 20).join('\n  '));
if (relevant.some((l) => /\[exception\]|\[error\]|THREE\.WebGLProgram/.test(l))) ok = false;
await close();
await spiel.close();
process.exit(ok ? 0 : 1);
