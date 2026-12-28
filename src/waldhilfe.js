// Was die Führung (src/seite/fuehrung.js) am Rand des Dorfs und in den ersten Leveln danach entscheidet, als reine
// Funktionen (Welle 3, Ticket 17; geprüft in tests/logic.test.mjs).

/**
 * ms nach einem geschafften Schritt, bis der nächste Satz im Band steht (?w3=nachwackeln). e: das Ereignis, das ihn
 * schaffte (schrittErfuellt); satz: wie immer; wackeln: nach dem Antippen eines festen Steins, bis er ausgewackelt hat.
 */
export const satzNach = (e, { satz, wackeln }) => (e.art === 'angetippt' && e.el.fixed ? wackeln : satz);

/**
 * Sätze im Band für die ersten Level des Bergwalds (?w3=waldsatz), nach ihrem Platz im Kapitel c des Grads grad. text:
 * der Schlüssel; kristall: Er geht auch mit dem ersten Tipp auf einen Kristall (dessen Rezept antwortet), nicht nur mit
 * der ersten Drehung.
 */
export const WALDSATZ = { grad: 'leicht', c: 0, saetze: [{ text: 'fuehrung.wald.1' }, { text: 'fuehrung.wald.2', kristall: true }] };

/** Der Satz für das Level an der Stelle { grad, c, platz } des Durchgangs, solange es noch nie gelöst war, sonst null. */
export const waldsatz = ({ grad, c, platz, replay, geloest }) => (
  grad === WALDSATZ.grad && c === WALDSATZ.c && !replay && !geloest ? WALDSATZ.saetze[platz] ?? null : null);

/**
 * Wo der Kasten dieses Satzes steht (y in Pixeln der Oberfläche): unten; deckte er dort die Platte, oben unter der
 * Kopfzeile, aber nur, wenn dort über den hinteren Steinen Platz ist. Quer füllt das Brett die ganze Höhe: Oben deckte er
 * Kristalle, unten liegt er vor allem auf dem vorderen Rand (dort nur so breit wie der Satz, w3-p7c.css).
 */
export const satzLage = ({ kasten, platte, kopf, abstand }) => (
  kasten.oben - platte.unten < abstand && kopf + kasten.hoehe + 2 * abstand <= platte.oben ? 'oben' : 'unten');

/**
 * Zeigt die Hand im ersten Level des Bergwalds Tippen und langes Drücken vor (?w3=waldhand)? Einmal je Durchgang (Moment
 * waldhand in gesehen), und nur, wer das Dorf nicht zu Ende gespielt hat. stand: der Speicherstand des Grads.
 */
export const waldhand = (stand, { c, platz, replay }) => (
  c === 0 && platz === 0 && !replay && stand.dorf?.ende !== 'gespielt' && !stand.gesehen.includes('waldhand'));
