// Haptik: kurze Stösse des Geräts zu den Tönen (Ticket 01 von .scratch/aussehen/, noch leer). Wer ruft, prüft nichts; ob
// etwas geschieht, entscheidet dieses Modul. Im Browser bleibt es still.
import './ton.js';
import { alsGlobal } from './testschnittstelle.ts';

const haptik = {
  /** Ein gedrehtes Element rastet ein. Ruft: das Drehen (C). */
  einrasten() {},
  /** Licht kommt richtig am Kristall an, neben audio.hit. Ruft: updateTargetGoals in brett/feld.js (B). */
  treffer() {},
  /** Ein Element weigert sich. Ruft: weigern in brett/feld.js (C). */
  weigerung() {},
  /** Das Level ist gelöst, beim Akkord. Ruft: die Feier in levelfluss.js (D). */
  geloest() {},
};

// Testschnittstelle: für Proben (src/seite/testschnittstelle.ts). Hält das Modul auch im Build, solange niemand es ruft.
alsGlobal({ haptik: () => haptik });

export { haptik };
