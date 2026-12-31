// Klänge als reine Werte (Ticket 22 von .scratch/aussehen/): die Glockentöne der Sterne und die Töne des Levelwechsels.
// Ohne Dokument und ohne AudioContext (tests/klangwerte.test.mjs); die Knoten baut src/seite/ton.js. Alle Töne liegen
// über 400 Hz (der Lautsprecher eines Handys gibt darunter kaum etwas wieder) und in A-Dur wie die Töne der Ziele.
import { ROLLEN, SCHEITEL } from './wechselplan.js';

// Glockentöne der Sterne 1–6 des Kleinen Wagens (audio.stern, Ticket 05 von .scratch/kleiner-wagen/): A4 … A5 in der
// Pentatonik der Zieltöne, Stern 1 der tiefste; über dem Akkord der Strahlen, unter dem Glitzern
const STERN_HZ = [440, 493.88, 554.37, 659.26, 739.99, 880];

/**
 * Töne des Levelwechsels. abbau: absteigend nach dem Tipp auf «Weiter», [Zeit s, Hz], eine Oktave über dem Tastenton (E5),
 * der bei 0 s bleibt. ticks: je Rolle im Aufbau einer.
 */
const WECHSELTON = {
  abbau: { toene: [[0.06, STERN_HZ[3] * 2], [0.16, STERN_HZ[2] * 2], [0.26, STERN_HZ[0] * 2]],
    glocke: { gain: 0.012, attack: 0.002, decay: 0.14, wet: 0.4 } },
  ticks: { hz: STERN_HZ.map((hz) => hz * 2), pegel: 0.012, kristall: 0.016, abstand: 0.04,
    glocke: { attack: 0.002, decay: 0.09, wet: 0.3 } },
};
const KRISTALL = ROLLEN.length - 1;

/**
 * Ticks zu einem Aufbau (plan: aufbauplan aus src/wechselplan.js): je Rolle auf dem Brett einer, sobald ihr erstes Element
 * am Scheitel des Wachsens ist (moment, s ab Beginn des Aufbaus), nach der Zeit geordnet. Wegen der Diagonale kommt
 * eine spätere Rolle manchmal vor einer früheren; die Tonhöhen der vorhandenen Rollen steigen darum mit der Zeit und
 * hängen nicht an der Rolle. Zwei Ticks liegen mindestens abstand auseinander: zeit rückt nach hinten, nie vor moment.
 */
function tickzeiten(plan) {
  const { hz, pegel, kristall, abstand } = WECHSELTON.ticks, da = [];
  ROLLEN.forEach((arten, rolle) => {
    const ab = [...plan.verzug].filter(([el]) => arten.includes(el.type)).map(([, verzug]) => verzug);
    if (ab.length) da.push({ rolle, moment: Math.min(...ab) + SCHEITEL * plan.je });
  });
  const hoehen = da.map(({ rolle }) => hz[rolle]);
  let frei = 0;
  return da.sort((a, b) => a.moment - b.moment || a.rolle - b.rolle).map(({ rolle, moment }, i) => {
    const zeit = Math.max(moment, frei);
    frei = zeit + abstand;
    return { rolle, moment, zeit, hz: hoehen[i], pegel: rolle === KRISTALL ? kristall : pegel };
  });
}

export { STERN_HZ, tickzeiten, WECHSELTON };
