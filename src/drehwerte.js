// Drehen mit Gewicht (Ticket 04 von .scratch/aussehen/): alle Werte und die Schalter der Adresse an einer Stelle, ohne
// Szene und Dokument (tests/drehkurve.test.mjs). Ohne Schalter bleibt alles, wie es war: INPUT (eingabe.js), ROTATE und
// WEIGERN (brett/feld.js) gelten dann allein.

/**
 * Die W-Nummern sind die Zeilen der Wertetabelle im Ticket. Zeiten in Sekunden, Winkel in Grad, sonst Welteinheiten;
 * px: Pixel der Oberfläche. Die Stufen des Strichrings sind Vielfache seiner Ruhe (W1).
 */
const DREHWERTE = {
  // Strichring (W1 bis W5)
  stufeRuhe: 1, stufeSchweben: 1.4, stufeDruecken: 1.8, stufeEinrasten: 2.5, stufePuls: 1.8,
  blitzDauer: 0.12,
  blitzVoll: 0.5,            // so lange (Anteil) steht der Blitz ganz hell, dann fällt er weich auf den Rest
  // Teller (W6 bis W9)
  hebenHoehe: 0.04, hebenDauer: 0.12, senkenDauer: 0.06, abbruchDauer: 0.12,
  // Langes Drücken (W10: INPUT.longPressMs) und sein Füllring (W11, W12, W14; Strich W13 im Stil). Er beginnt erst, wenn ein
  // üblicher Tipp vorbei ist (mit 0,12 s blitzte bei fast jedem Tipp ein Bogen auf), und blendet weich ein
  fuellringPx: 36, fuellringAb: 0.18, fuellringEin: 0.06, fuellringAus: 0.12,
  // Drehung (W15, W16, W18; das Überschwingen W17 steht im Schalter drehen)
  einrasten: 0.07, scheitel: 0.09, ruhe: 0.34,
  // Ring, der am Boden ausläuft (W19, W20): Halbmesser von, bis; W21: Blitz und Ring je Element höchstens so oft
  ringMaus: { von: 0.5, bis: 0.8, dauer: 0.2 }, ringFinger: { von: 0.5, bis: 1.1, dauer: 0.35 },
  folgeAbstand: 0.2,
  // Weigerung (W25 in rad, W26); Dauer und Blitz bleiben die von WEIGERN
  wackelnWinkel: 0.22, ruettelnHz: 9, ruettelnWege: [0.09, 0.05, 0.025], ruettelnDauer: 0.36,
  dorf: 0.5,                 // W32: so stark ist das Einrasten unter der Führung
};

const TEILE = ['druck', 'feder', 'einrasten', 'fuellring', 'heben', 'ton', 'haptik'];

/**
 * Die Schalter aus der Adresse (search wie in location.search). Unbekannte Werte zählen als «alt».
 * drehen=0|3|5 (Überschwingen in Grad) oder neu (Sammelschalter: drehen=5&weigern=ruetteln&schutz=frei, ein einzelner
 * daneben geht vor), drehteile=a,b: nur diese Teile, weigern=wackeln|ruetteln, schutz=frei|zu.
 */
function leseSchalter(search) {
  const p = new URLSearchParams(search), neu = p.get('drehen') === 'neu';
  const wahl = (name, werte, sammel) => {
    const v = p.get(name);
    return v === null ? (neu ? sammel : null) : werte.includes(v) ? v : null;
  };
  const drehen = neu ? '5' : wahl('drehen', ['0', '3', '5'], null), an = drehen !== null;
  const liste = p.get('drehteile')?.split(',') ?? TEILE;
  return {
    an,                                                // die neue Drehung
    ueber: an ? +drehen : 0,                           // Überschwingen in Grad
    teile: new Set(an ? TEILE.filter((t) => liste.includes(t)) : []),
    weigern: wahl('weigern', ['wackeln', 'ruetteln'], 'ruetteln'), // null: wie bisher
    schutz: wahl('schutz', ['frei', 'zu'], 'frei'),    // null: kein Schutz des Lösungsmoments
  };
}

const SCHALTER = leseSchalter(globalThis.location?.search ?? '');
/** Ist dieser Teil der neuen Drehung (TEILE) an? */
const drehteil = (name) => SCHALTER.teile.has(name);

export { DREHWERTE, drehteil, leseSchalter, SCHALTER, TEILE };
