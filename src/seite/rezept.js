// Rezept eines Kristalls: woraus sich seine Farbe mischt, kurz neben ihm, wenn man ihn antippt.
import { fuehrung } from './fuehrung.js';
import { $ } from './oberflaeche/dom.ts';
import { camera } from './szene.js';
import { BEAM_Y, COLOR_RGB, gridToWorld } from './brett/elemente.js';
import { game } from './brett/feld.js';
import { welle2 } from './welle2.js';
import { wenigerBewegung } from './konfiguration.ts';
import { canvasEl } from './eingabe.js';
import { flow } from './levelfluss.js';
import { besterPlatz, schildAm } from '../rezeptlage.js';
import { COLOR_NAMES, primariesOf } from '../logik.js';
import { beiSprachwechsel, t } from '../texte/sprache.js';
import { alsGlobal } from './testschnittstelle.ts';

/**
 * «Was ist das?»: Antippen eines Kristalls zeigt neben ihm sein Rezept (#rezept), etwa «Rot + Grün = Gelb», je Farbe
 * mit ihrem Punkt; bei einer Grundfarbe «Nur Rot» (dort stört jedes andere Licht). Weiss ist immer Rot + Grün + Blau,
 * auch wo es direkt aus einer weissen Quelle kommt: Deren Licht enthält alle drei.
 * Es geht von selbst (REZEPT.dauer), beim nächsten Tippen aufs Brett, mit der Kopfzeile (ui.hideHud: Levelwechsel,
 * Menü, Übersicht, Zwischenszene) und mit dem Lösen (updateFlow); ist das Level gelöst, kommt keines mehr. Unter der
 * Sperre der Führung nur am Element des Schritts (fuehrung.darf), dort erklärt das Band. Derselbe Kristall noch einmal:
 * Es bleibt stehen, die Zeit beginnt von vorn.
 * Es nimmt nie Tippen an (CSS). Seinen Platz wählt es beim Zeigen so, dass es möglichst wenig verdeckt (besterPlatz),
 * und behält ihn, während es der Kamera folgt (platziere je Bild, solange es zu sehen ist).
 * Mit ?w2=schild (Ticket 10 von .scratch/aussehen/) bleibt es unter der Führung stehen, bis sein Kristall erfüllt ist und
 * kein Schritt mehr auf ihn zeigt, auch über Menü und Übersicht hinweg (stehend, wieder), und liegt nie über ihrem Band.
 * Je Zutat sieht man, ob ihr Licht schon angekommen ist: ein hohler Ring, der pulst, oder ein voller Punkt (pruefe).
 */
const REZEPT = {
  dauer: 4,                       // s bis zum Ausblenden
  kristall: 0.46, element: 0.42,  // Halbmesser, die es freilässt, in der Höhe hoehe über dem Brett (Welt; CELL 1,2)
  hoehe: 0.3,
  abstand: 9, rand: 8,            // px: zum Kristall (dazwischen die Spitze), zum Rand des Bildschirms
  da: 0.5,                        // ab hier gilt das Licht am Ring als angekommen (arrive des Ringstücks)
  puls: { ms: 400, gross: 1.15 }, flash: 0.6, // erfüllt: «= Gelb» pulst, der Kristall flammt auf
  nachher: 900,                   // ms: so lange steht es noch, wenn kein Schritt mehr auf den Kristall zeigt
};

const rezept = {
  ziel: null,   // der Kristall (Element), dessen Rezept zu sehen ist
  board: null,
  farbe: 0,     // die zuletzt gezeigte Farbe (0: noch keine), für den Wechsel der Sprache
  platz: null,  // { seite, versatz } (besterPlatz)
  b: 0, h: 0,   // Grösse des Schilds
  feld: null,   // wo es liegen darf: unter der Kopfzeile, neben den Knöpfen (messeFeld)
  lage: '',
  uhr: 0,       // setTimeout: Ende
  stehend: null,                 // ?w2=schild: der Kristall, dessen Rezept unter der Führung stehen bleibt
  wartet: false,                 // dazu nach Menü oder Übersicht: Es kommt wieder, sobald sein Kristall im Bild liegt
  zutaten: new Map(),            // dazu je Grundfarbe ihr Teil im Schild
  erfuellt: false, erfuelltAb: 0, // ob alles angekommen ist und seit wann (performance.now)
  el: null, schild: null, vorlesen: null, // #rezept, das Schild darin, #rezept-vorlesen in der Kopfzeile

  /** Ein Tippen aufs Brett (eingabe.js), auf el oder daneben (null). Zurück true, wenn das Rezept von el zu sehen ist. */
  getippt(el) {
    const zeigt = el?.type === 'target' && flow.state === 'play' && !flow.solved && game.board.elements[el.id] === el
      && fuehrung.darf(el);
    if (zeigt) this.zeige(el); else if (!this.bleibt()) this.aus();
    return zeigt;
  },
  /** Steht das Rezept unter der Führung (?w2=schild)? */
  bleibt: () => welle2('schild') && fuehrung.fuehrt(game.levelIndex) && fuehrung.aktiv(),
  /**
   * Die Kopfzeile ist wieder da (nach Menü oder Übersicht): Das Rezept, das stehen soll, kommt wieder, aber erst mit dem
   * Brett (kommtWieder): Jetzt schaut die Kamera noch in den Himmel.
   */
  wieder() {
    const el = this.stehend;
    this.wartet = !!el && !this.ziel && this.bleibt() && flow.state === 'play' && game.board.elements[el.id] === el;
  },
  /**
   * Je Bild, solange es wartet (fuehrung.platziere): Es blendet ein, sobald es neben seinem Kristall ganz ins Feld passt,
   * sonst, wenn die Kamera steht (fliegt: noch nicht), und zwar dort, wo es stand (seither hat sich das Licht bewegt, ein
   * neu gesuchter Platz wäre ein anderer).
   */
  kommtWieder(fliegt) {
    const { stehend: el, platz, bild, b, h } = this;
    if (!this.bleibt() || game.board.elements[el.id] !== el) { this.wartet = false; return; }
    if (fliegt) {
      this.messeFeld();
      const k = this.kreis(el, REZEPT.kristall), y = (feld) => schildAm(platz, k, b, h, REZEPT.abstand, feld).y;
      if (k.r <= 0 || Math.abs(y(this.feld) - y({ ...this.feld, oben: -Infinity, unten: Infinity })) > 1) return;
    }
    this.zeige(el);
    if (this.b !== b || this.bild.join() !== bild.join()) return; // andere Sprache, anderer Bildschirm
    this.platz = platz;
    this.el.dataset.seite = platz.seite;
    this.platziere();
  },
  zeige(el) {
    clearTimeout(this.uhr);
    this.wartet = false;
    if (!this.bleibt()) this.uhr = setTimeout(() => this.aus(), REZEPT.dauer * 1000);
    if (this.ziel === el) return;
    this.stehend = this.bleibt() ? el : null;
    this.erfuellt = !!game.objects.get(el.id).userData.hitGoal;
    this.teile();
    Object.assign(this, { ziel: el, board: game.board, farbe: el.color, lage: '' });
    this.el.classList.add('an'); // zuerst: ausgeblendet (display: none) hätte es keine Grösse
    this.texte();
    this.messe();
    this.platziere();
    this.el.animate([{ opacity: 0 }, { opacity: 1 }], 180); // auch beim Wechsel von einem Kristall zum nächsten
  },
  aus() {
    this.wartet = false;
    if (!this.ziel) return;
    clearTimeout(this.uhr);
    this.ziel = this.board = null;
    this.el.classList.remove('an');
    this.vorlesen.textContent = ''; // dasselbe Rezept wird beim nächsten Antippen wieder vorgelesen
  },
  teile() {
    if (this.el) return;
    this.el = $('rezept');
    this.schild = this.el.querySelector('.rezept-schild');
    this.vorlesen = $('rezept-vorlesen');
  },
  /** Schild und Vorlesetext zur Farbe in der aktuellen Sprache (auch ausgeblendet: Wechsel der Sprache). */
  texte() {
    if (!this.farbe) return;
    const name = (c) => t(`rezept.farbe.${COLOR_NAMES[c]}`), zutaten = primariesOf(this.farbe), rein = zutaten.length === 1;
    const teil = (klasse, text) => {
      const s = document.createElement('span');
      s.className = klasse;
      s.textContent = text;
      return s;
    };
    const farbe = (c, text = name(c)) => {
      const s = teil('farbe', text), punkt = document.createElement('i');
      punkt.style.color = COLOR_RGB[c].getStyle(); // dieselbe Farbe wie Strahl und Ring
      s.prepend(punkt);
      return s;
    };
    const nur = t('rezept.nur', { farbe: name(this.farbe) });
    this.schild.replaceChildren(...(rein ? [farbe(this.farbe, nur)] : [
      ...zutaten.flatMap((c, i) => (i ? [teil('zeichen', '+'), farbe(c)] : [farbe(c)])),
      teil('zeichen', '='), farbe(this.farbe)]));
    this.zutaten.clear();
    if (this.stehend && this.ziel && !rein) {
      const teile = [...this.schild.querySelectorAll('.farbe')];
      zutaten.forEach((c, i) => { teile[i].classList.add('zutat'); this.zutaten.set(c, teile[i]); });
      this.zeigeZutaten();
    }
    if (!this.ziel) return;
    // ohne Intl.ListFormat: Es kostete beim ersten Antippen 15–35 ms (Desktop), ein Ruckler genau beim Tippen
    const namen = zutaten.map(name);
    this.vorlesen.textContent = rein ? nur : t('rezept.vorlesen', { farbe: name(this.farbe),
      zutaten: namen.slice(0, -1).join(', '), letzte: namen.at(-1) });
  },

  /** Je Zutat: Ist ihr Licht sichtbar am Ring des Kristalls angekommen? Zurück: alle. */
  zeigeZutaten() {
    let alle = true;
    for (const { userData: s } of game.objects.get(this.stehend.id).userData.ringSegs) {
      const da = s.arrive > REZEPT.da;
      if (s.on && !da) alle = false;
      this.zutaten.get(s.primary)?.classList.toggle('da', da);
    }
    return alle;
  },
  /** Je Bild, solange es unter der Führung steht: Zutaten, der Augenblick, in dem alles da ist, und das Ende. */
  pruefe() {
    if (!this.bleibt()) { this.stehend = null; this.aus(); return; }
    const u = game.objects.get(this.stehend.id).userData, erfuellt = this.zeigeZutaten() && !!u.hitGoal;
    if (erfuellt && !this.erfuellt) {
      this.erfuelltAb = performance.now();
      u.flash = REZEPT.flash;
      if (!wenigerBewegung()) {
        for (const el of [...this.schild.children].slice(-2)) {
          el.animate([{ scale: 1 }, { scale: REZEPT.puls.gross }, { scale: 1 }], { duration: REZEPT.puls.ms, easing: 'ease-in-out' });
        }
      }
    }
    this.erfuellt = erfuellt;
    if (erfuellt && !fuehrung.zeigtAuf(this.stehend) && performance.now() - this.erfuelltAb > REZEPT.nachher) {
      this.stehend = null;
      this.aus();
    }
  },

  /** Lage (Pixel des Canvas) und Halbmesser im Bild eines Elements; halb: sein Halbmesser (Welt). */
  kreis(el, halb) {
    const obj = game.objects.get(el.id), v = obj.getWorldPosition(_rzMitte);
    v.y += REZEPT.hoehe;
    const tiefe = -v.applyMatrix4(camera.matrixWorldInverse).z;
    return { ...fuehrung.bildpunkt(obj, REZEPT.hoehe),
      r: halb * canvasEl.clientHeight / 2 * camera.projectionMatrix.elements[5] / tiefe };
  },
  /** Das Feld; steht das Rezept unter der Führung, reicht es nur bis an ihr Band (auch neu, wenn das seine Höhe ändert). */
  messeFeld() {
    const w = canvasEl.clientWidth, h = canvasEl.clientHeight, rand = REZEPT.rand;
    // getBoundingClientRect misst in Pixeln des Layouts (SEITE); die Knöpfe stehen unten in einer Reihe oder, auf dem
    // Handy quer, rechts übereinander
    const kopf = $('hud').getBoundingClientRect(), knoepfe = $('controls').getBoundingClientRect();
    const stehend = knoepfe.height > knoepfe.width;
    const unten = Math.min(stehend ? h : knoepfe.top / SEITE, this.bleibt() ? fuehrung.bandOben() : Infinity);
    this.feld = { links: rand, oben: kopf.bottom / SEITE + rand,
      rechts: (stehend ? knoepfe.left / SEITE : w) - rand, unten: unten - rand };
  },
  /** Grösse, Feld und Platz für das gezeigte Rezept (beim Zeigen, beim Wechsel der Sprache und der Bildschirmgrösse). */
  messe() {
    const w = canvasEl.clientWidth, h = canvasEl.clientHeight;
    this.bild = [w, h];
    this.b = this.schild.offsetWidth;
    this.h = this.schild.offsetHeight;
    this.messeFeld();
    camera.updateMatrixWorld();
    const punkt = (x, z) => {
      const v = gridToWorld(x, z, BEAM_Y, _rzMitte).project(camera);
      return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h];
    };
    const hand = fuehrung.naechsteHand(); // in der Übung «Mischung» zeigt sie gleich nach dem Antippen auf den Spiegel
    this.platz = besterPlatz({
      kristall: this.kreis(this.ziel, REZEPT.kristall), b: this.b, h: this.h, abstand: REZEPT.abstand, feld: this.feld,
      elemente: [...game.board.elements.filter((e) => e !== this.ziel).map((e) => this.kreis(e, REZEPT.element)),
        ...(hand ? [hand] : [])],
      strahlen: game.result.segments.map((s) => [...punkt(s.x0, s.z0), ...punkt(s.x1, s.z1)]),
    });
    this.el.dataset.seite = this.platz.seite;
  },
  /** Je Bild, solange es zu sehen ist: an die Bildschirmlage des Kristalls (Kamera, Zoom). */
  platziere() {
    if (this.board !== game.board) { this.aus(); return; }
    if (this.stehend) {
      this.pruefe();
      if (!this.ziel) return;
    }
    if (this.bild[0] !== canvasEl.clientWidth || this.bild[1] !== canvasEl.clientHeight) this.messe();
    camera.updateMatrixWorld();
    const k = this.kreis(this.ziel, REZEPT.kristall);
    const p = schildAm(this.platz, k, this.b, this.h, REZEPT.abstand, this.feld);
    const rund = (x) => Math.round(x * 2) / 2; // wie der Lichtkegel: die Kamera schwebt
    const lage = `translate(${rund(p.x)}px, ${rund(p.y)}px)`;
    if (lage === this.lage) return;
    this.lage = lage;
    this.el.style.transform = lage;
    // die Spitze zum Kristall: wo sie oben oder unten am Schild ansetzt
    this.el.style.setProperty('--spitze', `${rund(Math.max(20, Math.min(this.b - 20, k.x - p.x)))}px`);
  },
};
const _rzMitte = new THREE.Vector3();
beiSprachwechsel(() => {
  if (!rezept.el) return;
  rezept.texte();
  if (rezept.ziel) { rezept.messe(); rezept.platziere(); }
});

// Testschnittstelle: Diese Namen lesen Proben als globale Namen (src/seite/testschnittstelle.ts)
alsGlobal({ rezept: () => rezept });

export { rezept };
