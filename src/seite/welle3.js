// Schalter der Welle 3 (.scratch/aussehen/issues/15-welle-3-nahtstellen.md): ?w3=<liste> schaltet einzelne Teile ein,
// je Name die Klasse w3-<name> auf <html>. Ohne ?w3= läuft kein neuer Zweig. Kurznamen: je Paket seine Grundfassung,
// «neu» alle sechs sichtbaren Pakete, «toene» alle Töne. Zweite Stufen, Varianten mit Risiko und Vorschläge, die eine
// frühere Wahl streifen, gelten nur, wenn man sie nennt.
import './konfiguration.ts'; // Reihenfolge beim Laden: nach der Konfiguration, vor der Szene

const P9A = ['sicht', 'raste', 'schwung', 'aufsetzring', 'nein-doppelt', 'jetztnicht', 'nein-voll', 'wellenrand', 'weiterruf'];
const P7C = ['uebergabe', 'wuermchen', 'waldsatz', 'bandzeile', 'nachwackeln'];
const P10 = ['fein', 'filterband', 'filterglas', 'zenit', 'faecher', 'kern', 'weissbreit', 'funken', 'naht', 'startpuls',
  'nachgluehen'];
const P7B = ['startbild', 'tippantwort', 'ein-titel', 'prologrein', 'kopfmarke'];
const P9B = ['reisetext', 'landung', 'schleier', 'kicker', 'scheiben', 'vignette'];
const P11 = ['menuekarte', 'abschluss-takt', 'abschluss-luft', 'abschluss-klein', 'pille', 'sprachliste',
  'datenschutz-leise', 'kapsel-ruhig', 'tafelzeile'];
const TOENE = ['nein-schlag', 'landeton', 'klang-wald', 'klang-meer', 'klang-wueste', 'klang-vulkan', 'klang-planeten',
  'klang-sterne', 'klang-dorf', 'ticks', 'ticks-trocken', 'abbautoene', 'abbautoene-tief'];
const NUR_GENANNT = ['sicht-band', 'raste-weit', 'kameraschritt', 'uebergabe-ruhig', 'waldhand', 'weiter-unten',
  'rezept-bleibt', 'filterglas-klar', 'knauf', 'faecher-stark', 'kern-heiss', 'steinstoff', 'atem', 'strahl-kurz',
  'einladung-frueh', 'schleier-dicht', 'vignette-leicht', 'kopfgrund', 'kopfgrund-stark'];

export const WELLE3 = [...P9A, ...P7C, ...P10, ...P7B, ...P9B, ...P11, ...TOENE, ...NUR_GENANNT];
const KURZ = { p9a: P9A, p7c: P7C, p10: P10, p7b: P7B, p9b: P9B, p11: P11, toene: TOENE,
  neu: [...P9A, ...P7C, ...P10, ...P7B, ...P9B, ...P11] };
const gesetzt = new Set((new URLSearchParams(globalThis.location?.search ?? '').get('w3') ?? '')
  .split(',').flatMap((n) => KURZ[n] ?? [n]).filter((n) => WELLE3.includes(n)));
for (const n of gesetzt) globalThis.document?.documentElement.classList.add(`w3-${n}`);
export const welle3 = (name) => gesetzt.has(name);
