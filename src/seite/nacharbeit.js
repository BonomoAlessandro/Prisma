// Nacharbeit zu Welle 1 von .scratch/aussehen/ (nach der Neubenotung vom 23.12.2026): sichtbare Änderungen, die der
// Nutzer erst am Handy wählt. ?nach=<liste> schaltet sie ein (Namen durch Komma, `neu` = alle); ohne den Schalter
// bleibt alles, wie es ist. Nach der Wahl fällt dieses Modul weg: Gewähltes wird Standard, der Rest kommt aus dem Code.
import './konfiguration.ts'; // Reihenfolge beim Laden: nach der Konfiguration, vor der Szene

const liste = (new URLSearchParams(globalThis.location?.search ?? '').get('nach') ?? '').split(',').filter(Boolean);

/** Ist die Nacharbeit `name` eingeschaltet? */
export const nacharbeit = (name) => liste.includes('neu') || liste.includes(name);
