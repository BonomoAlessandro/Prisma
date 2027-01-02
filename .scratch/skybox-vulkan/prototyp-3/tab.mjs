import fs from 'node:fs';
const fl = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const lagen = ['oben', 'flach'].filter((l) => fl[0][l]);
for (const k of Object.keys(fl[0][lagen[0]])) {
  const z = fl.map((j) => lagen.map((l) => j[l]?.[k] ? j[l][k].ms.toFixed(2) : '  - ').join(' / ')).join('   |   ');
  console.log(k.padEnd(66), z, ' ', fl[0][lagen[0]][k].aufrufe);
}
