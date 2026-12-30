// Schalter der Nachlese zu Welle 3 (.scratch/aussehen/issues/25-nachlese-welle-3-vorschlaege.md): ?n3=<liste> schaltet
// einzelne Vorschläge ein, je Name die Klasse n3-<name> auf <html>. Ohne ?n3= läuft kein neuer Zweig. Fällt nach der
// Wahl des Nutzers wieder weg (Gewähltes wird Standard, der Rest verschwindet).
import './konfiguration.ts'; // Reihenfolge beim Laden: nach der Konfiguration, vor der Szene

// Steuerung: Kamera gleitet beim Loslassen zur nächsten geraden Ansicht / Brett passt auch schräg ins Bild /
// Aufsetzring auf hellem Grund kräftiger
const STEUERUNG = ['raste-immer', 'sicht-passt', 'ring-hell'];
// Oberfläche: Schrift der Reise über hellem Himmel kräftiger (Schnitt / Schatten), Satz der Übergabe erst nach der
// Kamerafahrt, Menü mit Grund vor dem Text, keine einzelnen Wörter in der letzten Zeile
const OBERFLAECHE = ['reise-schnitt', 'reise-schatten', 'satz-spaet', 'menue-grund', 'umbruch'];

export const NACHLESE3 = [...STEUERUNG, ...OBERFLAECHE];
const gesetzt = new Set((new URLSearchParams(globalThis.location?.search ?? '').get('n3') ?? '')
  .split(',').filter((n) => NACHLESE3.includes(n)));
for (const n of gesetzt) globalThis.document?.documentElement.classList.add(`n3-${n}`);
export const nachlese3 = (name) => gesetzt.has(name);
