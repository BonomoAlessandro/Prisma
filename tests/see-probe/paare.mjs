// Stellt Bilder zweier Läufe von lauf.mjs bilder nebeneinander: links alt, rechts neu, gleiche Ansicht, gleiche Spielzeit.
// Aufruf: node tests/see-probe/paare.mjs <plan.json> <ausgabeordner>
//   plan: [{ name, titel, zeilen: [[datei, …], …], ausschnitt?: [x, y, b, h], breite?: Pixel je Bild, zeilentitel?: [..] }]
// Dateien relativ zu tests/output/see-probe/. Ohne breite 1:1.
// Oder zählen, was zwei Läufe unterscheidet (je Bild die Pixel mit mehr als 2 Stufen in einem Kanal, die grösste Abweichung):
//   node tests/see-probe/paare.mjs unterschied <name> <name>
// Leichter Lauf.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { startChrome } from '../../tools/chrome.mjs';
import { root } from '../../tools/spielserver.mjs';

const quelle = join(root, 'tests', 'output', 'see-probe');
const alsUrl = (f) => `data:image/png;base64,${readFileSync(join(quelle, f)).toString('base64')}`;
const { send, close } = await startChrome({ width: 800, height: 600 });
if (process.argv[2] === 'unterschied') {
  const [a, b] = process.argv.slice(3);
  for (const f of readdirSync(quelle).filter((n) => n.startsWith(`${a}_`) && n.endsWith('.png'))) {
    const g = b + f.slice(a.length);
    await send('Runtime.evaluate', { expression: `window.P = ${JSON.stringify([alsUrl(f), alsUrl(g)])}; 1` });
    const r = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
      const [a, b] = await Promise.all(P.map(async (src) => {
        const i = new Image(); i.src = src; await i.decode();
        const x = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d');
        x.drawImage(i, 0, 0);
        return x.getImageData(0, 0, i.width, i.height);
      }));
      let n = 0, max = 0, kasten = [1e9, 1e9, -1, -1];
      for (let i = 0; i < a.data.length; i += 4) {
        const d = Math.max(...[0, 1, 2].map((c) => Math.abs(a.data[i + c] - b.data[i + c])));
        max = Math.max(max, d);
        if (d <= 2) continue;
        const x = i / 4 % a.width, y = Math.floor(i / 4 / a.width);
        n++; kasten = [Math.min(kasten[0], x), Math.min(kasten[1], y), Math.max(kasten[2], x), Math.max(kasten[3], y)];
      }
      return n + ' Pixel über 2, grösste Abweichung ' + max + (n ? ', im Rechteck ' + kasten.join(' ') : '');
    })()` });
    console.log(`${f} gegen ${g}: ${r.result?.result?.value ?? JSON.stringify(r)}`);
  }
  await close();
  process.exit(0);
}
const [planDatei, ordner] = process.argv.slice(2);
const plan = JSON.parse(readFileSync(planDatei, 'utf8'));
mkdirSync(resolve(ordner), { recursive: true });
for (const p of plan) {
  const bilder = p.zeilen.map((z) => z.map(alsUrl));
  await send('Runtime.evaluate', { expression: `window.P = ${JSON.stringify({ ...p, bilder })}; 1` });
  const r = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
    const lade = (src) => new Promise((ok, aus) => { const i = new Image(); i.onload = () => ok(i); i.onerror = aus; i.src = src; });
    const zeilen = await Promise.all(P.bilder.map((z) => Promise.all(z.map(lade)))), rand = 8, kopf = 30;
    const mass = (i) => { const [, , b, h] = P.ausschnitt ?? [0, 0, i.width, i.height], k = P.breite ? P.breite / b : 1; return [Math.round(b * k), Math.round(h * k)]; };
    const B = Math.max(...zeilen.map((z) => z.reduce((s, i) => s + mass(i)[0] + rand, rand)));
    const H = zeilen.reduce((s, z) => s + Math.max(...z.map((i) => mass(i)[1])) + rand + kopf, rand);
    const c = Object.assign(document.createElement('canvas'), { width: B, height: H }), x = c.getContext('2d');
    x.fillStyle = '#202024'; x.fillRect(0, 0, B, H); x.fillStyle = '#fff'; x.font = '20px sans-serif'; x.imageSmoothingQuality = 'high';
    let y = rand;
    zeilen.forEach((z, k) => {
      x.fillText(P.zeilentitel?.[k] ?? (k ? '' : P.titel), rand, y + 20);
      y += kopf;
      let xx = rand;
      for (const i of z) { const [b, h] = mass(i), [ax, ay, ab, ah] = P.ausschnitt ?? [0, 0, i.width, i.height]; x.drawImage(i, ax, ay, ab, ah, xx, y, b, h); xx += b + rand; }
      y += Math.max(...z.map((i) => mass(i)[1])) + rand;
    });
    return c.toDataURL('image/png');
  })()` });
  const url = r.result?.result?.value;
  if (!url) throw new Error(`${p.name}: ${JSON.stringify(r.result?.exceptionDetails?.exception?.description ?? r)}`);
  const datei = join(resolve(ordner), `${p.name}.png`);
  writeFileSync(datei, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  console.log('Bild:', datei);
}
await close();
process.exit(0);
