// Was die Führung (src/seite/fuehrung.js) am Rand des Dorfs entscheidet, als reine Funktionen (Welle 3, Ticket 17;
// geprüft in tests/logic.test.mjs).

/**
 * ms nach einem geschafften Schritt, bis der nächste Satz im Band steht (?w3=nachwackeln). e: das Ereignis, das ihn
 * schaffte (schrittErfuellt); satz: wie immer; wackeln: nach dem Antippen eines festen Steins, bis er ausgewackelt hat.
 */
export const satzNach = (e, { satz, wackeln }) => (e.art === 'angetippt' && e.el.fixed ? wackeln : satz);
