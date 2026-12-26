// Nacharbeit zu Welle 2 von .scratch/aussehen/ (nach der Neubenotung vom 26.12.2026, Ticket 13): sichtbare Änderungen,
// die der Nutzer erst am Handy wählt. ?nach=<liste> schaltet sie ein (Namen durch Komma, `neu` = alle); jeder aktive
// Name steht vor dem ersten Bild als Klasse nach-<name> auf <html>. Ohne den Schalter bleibt alles, wie es ist; ein
// unbekannter Name tut nichts. Nach der Wahl fällt dieses Modul weg.
import './konfiguration.ts'; // Reihenfolge beim Laden: nach der Konfiguration, vor der Szene

/** Alle Namen der Nacharbeit; `neu` schaltet sie alle ein. */
export const NACHARBEIT = ['ring', 'nein', 'ziel', 'rezept', 'kamerahinweis', 'prolog', 'rand', 'uebersicht',
  'hauptknopf', 'kopf', 'abschluss', 'filter'];

const gewaehlt = (new URLSearchParams(globalThis.location?.search ?? '').get('nach') ?? '').split(',');
const gesetzt = new Set(gewaehlt.includes('neu') ? NACHARBEIT : gewaehlt.filter((n) => NACHARBEIT.includes(n)));
for (const n of gesetzt) globalThis.document?.documentElement.classList.add(`nach-${n}`);

/** Ist die Nacharbeit `name` eingeschaltet? */
export const nacharbeit = (name) => gesetzt.has(name);
