// Läufer für das technische Konzept 3 des Vulkans: eigener Bau der Hauptkopie (alter Vulkan) im Scratchpad, führt
// Skripte in der Seite aus, holt Werte und Bilder. Ändert nichts im Repo.
// Aufruf: node lauf.mjs <name> <breite> <hoehe> <arg-json> <skript.js> [skript.js …]
// Umgebung wie tests/screenshot.mjs: GPU=1, MOBILE=1, DPR, QUERY
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = 'file:///C:/workspace/custom/prisma/';
const { startChrome, emulate, sleep } = await import(repo + 'tools/chrome.mjs');
const { spielServer, baue } = await import(repo + 'tools/spielserver.mjs');
const here = dirname(fileURLToPath(import.meta.url));
const [name, width, height, arg = '{}', ...skripte] = process.argv.slice(2);
const bau = join(here, 'bau');
if (!existsSync(join(bau, 'index.html'))) { console.log('baue …'); baue(bau); }
if (name === 'nurbau') process.exit(0);
const spiel = await spielServer({ ordner: bau, bauen: false });
const { send, logs, close } = await startChrome({ width, height, gpu: !!process.env.GPU });
await emulate(send, { width: +width, height: +height, dpr: +(process.env.DPR || 1), phone: !!process.env.MOBILE });
const query = ['noadapt', 'nointro', process.env.QUERY ?? ''].filter(Boolean).join('&');
await send('Page.navigate', { url: spiel.seite(query) });
for (let i = 0; i < 100; i++) {
  const r = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__prisma || null)', returnByValue: true });
  const s = JSON.parse(r.result?.result?.value ?? 'null');
  if (s && s.ticks > 2) break;
  await sleep(200);
}
for (let i = 0; i < 240; i++) {
  const r = await send('Runtime.evaluate', { expression: 'window.__prisma?.skyReady?.() ?? true', returnByValue: true });
  if (r.result?.result?.value) break;
  await sleep(250);
}
const code = skripte.map((s) => readFileSync(join(here, s), 'utf8')).join('\n');
const expr = `(async () => { const ARG = ${arg}; window.__bilder = {}; ${code} })()`;
const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
let ok = true;
if (r.result?.exceptionDetails) { ok = false; console.error('AUSNAHME', r.result.exceptionDetails.exception?.description ?? JSON.stringify(r.result.exceptionDetails)); }
else {
  const v = r.result?.result?.value;
  mkdirSync(join(here, 'werte'), { recursive: true });
  writeFileSync(join(here, 'werte', `${name}.json`), typeof v === 'string' ? v : JSON.stringify(v ?? null));
  console.log('Werte:', typeof v === 'string' ? v.slice(0, 12000) : JSON.stringify(v));
  const k = await send('Runtime.evaluate', { expression: 'JSON.stringify(Object.keys(window.__bilder))', returnByValue: true });
  const out = join(here, 'bilder'); mkdirSync(out, { recursive: true });
  for (const key of JSON.parse(k.result.result.value)) {
    const b = await send('Runtime.evaluate', { expression: `window.__bilder[${JSON.stringify(key)}]`, returnByValue: true });
    const url = b.result.result.value;
    writeFileSync(join(out, `${name}_${key}.png`), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  }
  console.log('Bilder:', JSON.parse(k.result.result.value).map((x) => `${name}_${x}.png`).join(' '));
}
const relevant = logs.filter((l) => !/GPU stall|swiftshader|WebGL-|Automatic fallback/i.test(l));
if (relevant.length) console.log('Konsole:\n  ' + relevant.slice(0, 20).join('\n  '));
await close(); await spiel.close();
process.exit(ok ? 0 : 1);
