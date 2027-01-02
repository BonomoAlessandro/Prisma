import { readFileSync } from 'node:fs';
const j = JSON.parse(readFileSync(process.argv[2], 'utf8'));
console.log(j.fehler, JSON.stringify(j.zelltextur));
const m = (v, k) => v[k] ? String(v[k][0]).padStart(5) : '    –';
console.log('Zustand   Glut%  GlutL50/95   Kruste5/50/95    Fugen/100  Breite10/50/90   Deckung 0,65/1,3/2,6/5,2/10,4 s     >10L  Wechsel');
for (const [k, v] of Object.entries(j.masse)) console.log(k.padEnd(8), m(v, 'glut'), m(v, 'glutL50'), m(v, 'glutL95'), ' ', m(v, 'kruste5'), m(v, 'kruste50'), m(v, 'kruste95'), ' ', m(v, 'fugenJe100'), ' ', m(v, 'breite10'), m(v, 'breite50'), m(v, 'breite90'), ' ',
  m(v, 'deckung_0.65'), m(v, 'deckung_1.3'), m(v, 'deckung_2.6'), m(v, 'deckung_5.2'), m(v, 'deckung_10.4'), ' ', m(v, 'ueber10L_065'), m(v, 'wechsel_065'));
