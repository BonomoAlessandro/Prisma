// Schalter der Welle 2 von .scratch/aussehen/ (Ticket 06, Nahtstellen): sichtbare Änderungen, die der Nutzer erst am
// Handy wählt. ?w2=<liste> schaltet sie ein (Namen durch Komma; Kurznamen: ein Paket in der empfohlenen Fassung, `neu`
// alle Pakete, `toene` alle Töne). Jeder aktive Name steht vor dem ersten Bild als Klasse w2-<name> auf <html>. Ohne den
// Schalter bleibt alles, wie es ist; ein unbekannter Name tut nichts. Nach der Wahl fällt dieses Modul weg.
import './konfiguration.ts'; // Reihenfolge beim Laden: nach der Konfiguration, vor der Szene

const W2_KURZ = { p6a: ['knoepfe', 'namen'], toene: ['tastenton'] }; // je Paket eine Zeile dazu
W2_KURZ.p6b = ['karte', 'welt-wagen', 'dorf-satz'];
W2_KURZ.toene.push('glocke');
W2_KURZ.p7 = ['lampe', 'angebot', 'angebot-gold', 'vorladen', 'einstieg'];
W2_KURZ.p6c = ['kopf', 'rauten'];
W2_KURZ.p5 = ['ablauf', 'hand', 'kegel2', 'schild', 'lang-nur', 'band', 'nicken', 'schein'];
W2_KURZ.neu = ['p6a', 'p6b', 'p7', 'p6c', 'p5'].flatMap((p) => W2_KURZ[p]); // alle Pakete, ohne Töne

const w2Namen = new Set((new URLSearchParams(globalThis.location?.search ?? '').get('w2') ?? '').split(',')
  .filter((n) => /^[a-z][a-z0-9-]*$/.test(n)).flatMap((n) => (Object.hasOwn(W2_KURZ, n) ? W2_KURZ[n] : [n])));
for (const n of w2Namen) globalThis.document?.documentElement.classList.add(`w2-${n}`);

/** Ist der Teil `name` der Welle 2 eingeschaltet? */
export const welle2 = (name) => w2Namen.has(name);
