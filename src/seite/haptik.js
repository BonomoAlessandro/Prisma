// Haptik: kurze Stösse des Geräts zu den Tönen (Tickets 01 und 04 von .scratch/aussehen/). Wer ruft, prüft nichts; ob
// etwas geschieht, entscheidet dieses Modul: nur in der App, nur mit dem Schalter der neuen Drehung (drehwerte.js), nur
// bei Ton an. Im Browser bleibt es still.
import { audio } from './ton.js';
import { alsGlobal } from './testschnittstelle.ts';
import { drehteil, SCHALTER } from '../drehwerte.js';

const DOPPEL_MS = 40; // Weigerung: Abstand der zwei Stösse

const haptik = {
  /**
   * Das Gerät: impact({ style }) und notification({ type }) wie Haptics aus @capacitor/haptics. Noch null, das Paket fehlt:
   * Es kommt mit der Bauumgebung für Android, nachgeladen nur in der App wie @capacitor/app in geschichte.js
   * (import.meta.env.MODE === 'app'). Bis dahin ist auch die App still.
   */
  geraet: null,
  /** Ein gedrehtes Element rastet ein, je Klick einmal. Ruft: animateRotations in brett/feld.js (C). */
  einrasten() { if (drehteil('haptik')) stoss('LIGHT'); },
  /** Licht kommt richtig am Kristall an, neben audio.hit. Ruft: updateTargetGoals in brett/feld.js (B). */
  treffer() { if (drehteil('haptik')) stoss('MEDIUM'); },
  /** Ein Element weigert sich. Ruft: weigern in brett/feld.js (C). */
  weigerung() {
    if (!SCHALTER.weigern || (SCHALTER.an && !drehteil('haptik'))) return; // weigern gilt auch ohne drehen
    stoss('MEDIUM');
    if (haptik.geraet) setTimeout(stoss, DOPPEL_MS, 'MEDIUM');
  },
  /** Das Level ist gelöst, beim Akkord. Ruft: die Feier in levelfluss.js (D). */
  geloest() { if (drehteil('haptik') && !audio.muted) haptik.geraet?.notification({ type: 'SUCCESS' }); },
};
const stoss = (style) => { if (!audio.muted) haptik.geraet?.impact({ style }); };

// Testschnittstelle: für Proben (src/seite/testschnittstelle.ts)
alsGlobal({ haptik: () => haptik });

export { haptik };
