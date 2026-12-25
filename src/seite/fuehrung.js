// Führung im Dorf: Band, Lichtkegel, Hand, Sperre (Ticket 04 von .scratch/umbau/, bis dahin in index.html).
import { $, IS_TOUCH } from './oberflaeche/dom.ts';
import { camera, markShadowsDirty, sceneLoop } from './szene.js';
import { FIXED_TIME, wenigerBewegung } from './konfiguration.ts';
import { game } from './brett/feld.js';
import { canvasEl, halten } from './eingabe.js';
import { audio } from './ton.js';
import { flow } from './levelfluss.js';
import { story } from './geschichte/geschichte.js';
import { rezept } from './rezept.js';
import { welle2 } from './welle2.js';
import {
  isRotatable, LEVELS, NEBENBEI, NEBENBEI_W2, schrittErfuellt, schrittErlaubt, schrittGeste, schrittHandBleibt, schrittRichtungErlaubt,
  schrittZellen, schrittZiel, zelleVon,
} from '../logik.js';
import { alsGlobal } from './testschnittstelle.ts';
import { beiSprachwechsel, t, titelErsatz } from '../texte/sprache.js';

/**
 * Führung im Dorf (Spec .scratch/tutorial-fuehrung/, neu gestaltet mit .scratch/tutorial-neu/): zeigt die Schritte
 * einer Übung (LEVELS[i].schritte), wartet auf die Handlung des Spielers und geht dann weiter. Der Satz steht im Band
 * unten (#band), mit Punkten für den Fortschritt der Übung und bei einer Erklärung «Weiter»; Hinweise nebenbei klein
 * darüber. Die Szene ist leicht abgedunkelt, ein Lichtkegel liegt auf jedem Element des Schritts; bei einem
 * Handlungsschritt zeigt die Hand seine Geste sofort vor, nach FUEHRUNG.handPause s ohne Fortschritt wieder, bis der
 * Schritt geschafft ist (Wunsch des Nutzers nach dem Poco-Test).
 * Strikt (Sperre): Bei einem Handlungsschritt reagieren nur seine Elemente (darf, vorrang; schrittErlaubt), alle
 * anderen weigern sich (weigern, auch drehbare); bei einer Erklärung ist das ganze Brett gesperrt bis «Weiter». Kamera,
 * Knöpfe, Menü, Übersicht, Ton, Neustart und «Dorf überspringen» bleiben frei. Ohne Führung ist nichts gesperrt.
 * Rückmeldung: Ist ein Schritt geschafft, füllt sich sein Punkt, ein leiser Ton (audio.schritt, nur bei Ton an); nach FUEHRUNG.wechsel s blendet der nächste weich ein (Satz,
 * Lichtkegel, Hand). Die Sperre gilt in der Zeit dazwischen schon für den neuen Schritt. Fehlversuche bleiben ohne
 * Tadel. Der letzte Schritt endet erst mit dem Lösen; gelöst wird nie von selbst. Wird die Übung früher gelöst, gilt
 * das sofort: Die restlichen Schritte entfallen, nichts bleibt stehen.
 * Jedes neue Brett (enterLevel: Neustart, Neuladen, nächster Grad, aus der Übersicht) beginnt beim ersten Schritt;
 * Menü und Übersicht (hideHud, showHud) behalten ihn. Kein Speicherstand.
 * Anschlüsse: gedreht (rotateElement), angetippt (weigern: ein Schritt «antippen» eines festen Elements wartet darauf),
 * kamera (dragCamera, zoomCamera), neustart (restartLevel), start (das Brett steht), darf und vorrang (Eingabe:
 * rotatableOnly, pickElement, weigern), platziere (je Bild, solange über dem Brett etwas zu sehen ist).
 */
const FUEHRUNG = {
  hand: { tippen: 2.6, zurueck: 3.6 }, // s: so lange zeigt die Hand die Geste zu Beginn eines Schritts vor
  handPause: 5,                        // s: so lange bleibt die Hand weg, bis sie die Geste noch einmal vorzeigt
  kuppe: 0.42,                         // Höhe über dem Brett, wo die Fingerkuppe aufsetzt (Welt)
  wechsel: 0.6,                        // s nach einem geschafften Schritt, bis der nächste weich einblendet
  satz: 120,                           // ms: So bald steht mit ?w2=band der nächste Satz da, vor den Lichtkegeln
  // Lichtkegel: Halbmesser um das Element (Welt; die Zelle misst CELL) in der Höhe hoehe über dem Brett; bis innen
  // (Anteil des Halbmessers) ganz hell, dann weich ins Abdunkeln (dunkel: Deckkraft über der übrigen Szene)
  kegel: { radius: 0.78, hoehe: 0.3, innen: 0.55, dunkel: 0.52 }, // dunkel 0,46 → 0,52 nach dem Poco-Test
  zweiter: { radius: 0.6 },            // der zweite Kegel, wohin das Licht soll (?w2=kegel2), sonst wie der erste
  // Von links zeigt die Hand, wenn das Element des zweiten Kegels im Nachbarfeld sonst unter ihr läge: Es liegt so weit
  // nach rechts und unten (−1 … 1, Anteil des Abstands). Nach einer Geste der Kamera wechselt sie die Seite erst klar darüber
  seite: { ab: -0.3, klar: 0.15 },
  // Hand am Handy mit ?w2=hand (80 Prozent, w2-p5.css): ihr Kreis neben der Fingerspitze (naechsteHand); aus: ms
  handKlein: { x: 18, y: 26, r: 27 }, handAus: 160,
  wort: { gold: 400, zurueck: 300 },   // ms: das Wort der Geste im Band nach blossem Tippen (?w2=lang, lang-nur)
  // ?w2=lang-nur, nach drei vergeblichen Tipps: Die Hand zeigt das lange Drücken in Schleife, mit dem echten Füllring.
  // takt wie nicken.takt.zurueck, ring: Der Finger ist unten, der Ring beginnt (450 ms später, bei nicken.bei.zurueck, ist
  // er voll; Finger in w2-p5.css), ab: Hier steigt sie nach dem Tipp ein (ms)
  schleife: { takt: 1800, ring: 630, ab: 380 },
  // ?w2=nicken: Das Drehteil nickt um winkel (rad) mit, wenn die Hand drückt. takt: Dauer der Bewegung in w2 bzw.
  // oberflaeche.css (ms), bei: Anteil, bei dem sie drückt bzw. der Ring voll ist; hin, zurueck: ms
  nicken: { winkel: Math.PI / 18, takt: { tippen: 1300, zurueck: 1800 }, bei: { tippen: 0.4, zurueck: 0.6 }, hin: 110, zurueck: 300 },
  schein: { weg: 80, dauer: 500, wieder: 200 }, // ms, ?w2=schein: Der Kegel gibt den roten Rand des festen Spiegels frei
  // «Weiter» nach einem Tipp aufs Brett in einer Erklärung (?w2=ablauf): Der Knopf wächst um gross und leuchtet, mit
  // einem Schein um sich, damit es vom Brett aus auffällt; dauer: ms
  weiter: { dauer: 680, gross: 1.06, flaeche: '#fff6e2', schein: '0 0 0 4px rgba(255, 217, 138, 0.35), 0 0 30px 8px rgba(255, 217, 138, 0.6)' },
};

/**
 * Der neue Ablauf der vier Übungen (?w2=ablauf, Ticket 10 von .scratch/aussehen/): Seine Schritte und Hinweise treten
 * einmal beim Laden an die Stelle der heutigen. So lesen Band, Kopfzeile und Proben überall die laufende Liste. Zwei
 * Übungen heissen anders; ihr Name bleibt die Kennung (Bestwerte).
 */
const HINWEISE = welle2('ablauf') ? NEBENBEI_W2 : NEBENBEI;
if (welle2('ablauf')) {
  for (const l of LEVELS) if (l.schritteW2) Object.assign(l, { schritte: l.schritteW2, nebenbei: l.nebenbeiW2 });
  titelErsatz({ Brechung: () => t('fuehrung.w2.titel.brechung'), Farbenlehre: () => t('fuehrung.w2.titel.farbenlehre') });
}

/** Halbmesser eines Lichtkegels (Welt). */
const kegelRadius = (k) => (k.zweiter ? FUEHRUNG.zweiter : FUEHRUNG.kegel).radius;
/** Kleinere Hand (?w2=hand)? Am Handy hochkant (dieselbe Breite wie in w2-p5.css). */
const kleineHand = () => welle2('hand') && matchMedia(seiteMedia('(max-width: 520px)')).matches;

const fuehrung = {
  level: null,        // die geführte Übung (LEVELS[i]) oder null: keine Führung
  board: null,        // ihr Brett; ein neues (enterLevel) beginnt beim ersten Schritt
  schritt: 0,         // Platz in level.schritte; der letzte bleibt bis zum Lösen
  los: false,         // das Brett steht (flow play): Lichtkegel und Hand dürfen erscheinen
  fertig: false,      // gelöst: nichts mehr bis zum nächsten Brett
  wechselt: false,    // ein Schritt ist geschafft, der nächste blendet nach FUEHRUNG.wechsel ein
  satzWechselt: false, // im Band: so lange fehlt der Satz (mit ?w2=band kürzer als wechselt)
  satzUhr: 0,         // setTimeout dazu
  vorige: [],         // Zellen des geschafften Schritts: ihr Lichtkegel bleibt, solange es wechselt
  vorigesZiel: null,  // dazu die Zelle seines zweiten Kegels (?w2=kegel2)
  hand: false,        // die Hand zeigt die Geste des Schritts vor (einmal je Schritt)
  vorzeigen: false,   // die Hand hat die Geste des Schritts noch nicht vorgezeigt (unter Menü und Übersicht wartet sie)
  nebenbei: [],       // offene Hinweise nebenbei (Schlüssel in NEBENBEI)
  benutzt: new Set(), // benutzte Hinweise nebenbei der Übung benutztIn: kommen beim Neustart nicht wieder
  benutztIn: -1,
  kameraBenutzt: false, // ?w2=ablauf: Die Ansicht wurde gedreht, der Hinweis dazu kommt in keiner Übung mehr
  neustarten: false,  // ein Neustart (restartLevel) kommt: nur dann bleiben die benutzten Hinweise nebenbei weg
  handUhr: 0, wechselUhr: 0, ausUhr: 0, // setTimeout: Ende des Vorzeigens, nächster Schritt, Ebene weg
  sichtbar: false,    // Abdunkeln, Lichtkegel oder Hand zu sehen: platziere je Bild
  kegel: [],          // Lichtkegel { el, loch, schein, x, y, r } (x, y, r in Pixeln des Canvas; platziere)
  kegelZellen: '',    // ihre Zellen (ein neuer Satz Kegel wächst neu auf)
  handZiel: null,     // Element der Hand
  band: null,         // das Band unten (#band, bandTeile)
  nickt: null,        // ?w2=nicken: { obj, ab (performance.now), geste, winkel }, solange etwas nickt oder zurückfedert
  vergeblich: 0,      // ?w2=lang-nur: blosse Tipps in diesem Schritt, wo nur langes Drücken dreht (schrittHandBleibt)
  handSeite: null,    // ?w2=kegel2: { links, neu }: ihre Seite in diesem Schritt; neu: seither eine Geste der Kamera
  handWeg: null,      // ?w2=hand: die Animation, mit der die Hand gerade geht
  weiterRuf: null,    // ?w2=ablauf: die Animation, mit der «Weiter» auf sich aufmerksam macht
  bild: null, handEl: null, // Ebene über dem Brett (#fuehrung): Abdunkeln, Lichtkegel, Hand

  /** Läuft die Führung für LEVELS[index] auf dem Brett? */
  fuehrt(index) { return !!this.level && this.level === LEVELS[index] && this.board === game.board; },
  aktiv() { return !!this.level && !this.fertig; },
  /** Der laufende Schritt (null: keiner mehr oder keine Führung). */
  aktuell() { return this.aktiv() ? this.level.schritte[this.schritt] ?? null : null; },
  /** Sperre: Darf el reagieren (drehen, als festes angetippt werden)? Ohne laufende Führung immer. */
  darf(el) { return !this.aktiv() || this.board !== game.board || schrittErlaubt(this.aktuell(), el); },
  /** Zeigt der laufende Schritt auf das Element el (Lichtkegel, auch der zweite, oder wohin das Licht soll)? */
  zeigtAuf(el) {
    const s = this.aktuell(), z = zelleVon(el);
    return !!s && (schrittZellen(s).includes(z) || schrittZiel(s) === z || s.trifft === z);
  },
  /** Für die Auswahl beim Antippen (pickTapped): die Elemente des Schritts gewinnen; ohne Führung null. */
  vorrang() {
    if (!this.aktiv() || this.board !== game.board) return null;
    const s = this.aktuell();
    return (el) => schrittErlaubt(s, el);
  },

  /** Neues Brett (enterLevel): Führung nur für eine Übung im Dorf mit Schritten, beim ersten Schritt. */
  neu(index) {
    const lvl = LEVELS[index];
    const gefuehrt = !!lvl.schritte?.length && story.drives(index) && story.inDorf;
    // benutzte Hinweise nebenbei bleiben nur beim Neustart derselben Übung weg; sonst (nächster Grad, aus der
    // Übersicht) läuft die Führung ganz (Review Ticket 02 Gerüst)
    if (index !== this.benutztIn || !this.neustarten) { this.benutzt.clear(); this.benutztIn = index; }
    if (index === 0 && !this.neustarten) this.kameraBenutzt = false; // das Dorf beginnt von vorn
    if (this.kameraBenutzt) this.benutzt.add('kamera');
    this.neustarten = false;
    this.level = gefuehrt ? lvl : null;
    this.board = game.board;
    this.schritt = 0;
    this.los = this.fertig = this.wechselt = this.satzWechselt = this.hand = this.vorzeigen = false;
    this.vorige = [];
    this.vorigesZiel = this.handSeite = null;
    this.vergeblich = 0;
    this.nebenbei = gefuehrt ? (lvl.nebenbei ?? []).filter((n) => !this.benutzt.has(n)) : [];
    this.stoppeUhren();
    this.zeichneBild(true); // das vorige Brett: nichts mehr darüber
    this.zeichneBand();
  },
  /** Das Brett steht (updateFlow): Abdunkeln, Lichtkegel, die Hand zeigt den laufenden Schritt vor. */
  start() {
    if (!this.aktiv() || this.board !== game.board || this.los) return;
    this.los = true;
    this.beginneSchritt();
  },
  /**
   * Schritt beginnen (auch nach dem Weiterschalten, weich: nach FUEHRUNG.wechsel). Trifft der Strahl schon: gleich
   * weiter (nie über den letzten hinaus).
   */
  beginneSchritt(weich = false) {
    const letzter = this.level.schritte.length - 1;
    let s = this.aktuell();
    while (s?.weiter === 'strahl' && this.schritt < letzter
      && schrittErfuellt(s, { art: 'strahl', board: this.board, result: game.result })) {
      this.schritt++;
      s = this.aktuell();
    }
    clearTimeout(this.handUhr);
    clearTimeout(this.wechselUhr);
    clearTimeout(this.satzUhr);
    this.hand = false;
    this.handSeite = null;
    this.vergeblich = 0;
    this.vorzeigen = !!(s && schrittGeste(s));
    this.wechselt = this.satzWechselt = weich;
    if (weich) {
      if (welle2('band')) this.satzUhr = setTimeout(() => { this.satzWechselt = false; this.zeichneBand(); }, FUEHRUNG.satz);
      this.wechselUhr = setTimeout(() => {
        this.wechselt = this.satzWechselt = false;
        this.zeigeHand();
        this.zeichne();
      }, FUEHRUNG.wechsel * 1000);
    } else this.zeigeHand();
    this.zeichne();
  },
  /**
   * Die Hand zeigt die Geste des laufenden Schritts vor, sobald das Brett steht, der Schritt eingeblendet und zu sehen
   * ist (stand es unter dem Menü fertig, beim Zurückkommen; Review Ticket 02 Gerüst). Danach bleibt sie
   * FUEHRUNG.handPause s weg und zeigt wieder vor, bis der Schritt wechselt (beginneSchritt hält die Uhr an).
   */
  zeigeHand() {
    const s = this.aktuell(), geste = s && schrittGeste(s);
    if (!this.vorzeigen || !this.los || this.wechselt || story.choosing || !geste) return;
    this.vorzeigen = false;
    this.hand = true;
    this.handUhr = setTimeout(() => this.pausiereHand(), FUEHRUNG.hand[geste] * 1000);
  },
  /** Die Hand geht und zeigt nach FUEHRUNG.handPause s noch einmal vor. */
  pausiereHand() {
    clearTimeout(this.handUhr);
    this.hand = false;
    this.zeichneBild();
    this.handUhr = setTimeout(() => { this.vorzeigen = true; this.zeigeHand(); this.zeichneBild(); },
      FUEHRUNG.handPause * 1000);
  },
  /** Ereignis e (schrittErfuellt) für den laufenden Schritt; schaltet es weiter: true. Der letzte endet mit dem Lösen. */
  ereignis(e) {
    const s = this.aktuell();
    if (!s || this.board !== game.board || !schrittErfuellt(s, e)) return false;
    if (this.schritt >= this.level.schritte.length - 1) return false;
    this.geschafft(s);
    this.schritt++;
    this.beginneSchritt(true);
    return true;
  },
  /** Rückmeldung zum geschafften Schritt s: Ton; den Punkt füllt zeichne. Kein Funkeln (Wunsch des Nutzers nach Ticket 01). */
  geschafft(s) {
    this.vorige = schrittZellen(s);
    this.vorigesZiel = schrittZiel(s);
    audio.schritt();
  },
  /** Ein Element wurde gedreht (rotateElement, nach der neuen Rechnung). */
  gedreht(el, delta) {
    if (!this.aktiv() || this.board !== game.board) return;
    if (game.result.solved) { this.beenden(); return; } // früher gelöst: gilt sofort
    if (!this.ereignis({ art: 'gedreht', el, delta })) this.ereignis({ art: 'strahl', board: this.board, result: game.result });
    // Entscheid 8 (langes Drücken): Beide Fassungen, lang und lang-nur, antworten gleich und teilen diesen Zweig
    if ((welle2('lang') || welle2('lang-nur')) && !schrittRichtungErlaubt(this.aktuell(), delta)) this.zeigeLang(el);
    else if (schrittHandBleibt(this.aktuell(), this.vergeblich)) { // lang gedrückt, der Schritt ist noch offen: Die Schleife endet
      this.vergeblich = 0;
      this.pausiereHand();
    }
  },
  /** Dreht im laufenden Schritt nur langes Drücken bzw. der Rechtsklick (?w2=lang-nur)? */
  nurLang() { return welle2('lang-nur') && this.aktuell()?.richtung === -1; },
  /**
   * Antwort auf blosses Tippen, wo langes Drücken gefragt ist (Entscheid 8, ohne eigenen Satz): Die Hand zeigt die Geste
   * sofort vor, der Füllring läuft einmal um das Element, und das Wort der Geste im Band leuchtet. Kein Ton, kein Tadel.
   * Dreht hier nur langes Drücken, bleibt die Hand ab dem dritten Tipp stehen und zeigt es in Schleife, bis lang gedrückt
   * wird oder der Schritt endet; der Ring läuft dann mit ihr.
   */
  zeigeLang(el) {
    if (this.nurLang() && !this.wechselt) this.vergeblich++;
    this.zeigeSofort();
    if (!this.schleift()) halten.zeige(el);
    const { gold, zurueck } = FUEHRUNG.wort, wort = this.bandTeile().geste;
    if (!wort) return;
    for (const a of wort.getAnimations()) a.cancel();
    wort.animate([{ color: '#ffd98a' }, { color: '#ffd98a', offset: gold / (gold + zurueck) }, {}], gold + zurueck);
  },
  /** Ein Element weigert sich (weigern): der Anschluss für einen Schritt «antippen» eines festen Elements. */
  angetippt(el) {
    if (this.nickt?.obj === game.objects.get(el.id)) this.nicke(null, null, true); // gleich wackelt es: aus der Ruhe
    if (!this.aktiv()) return;
    if (welle2('schein') && el.fixed) this.nimmSchein(el);
    this.ereignis({ art: 'angetippt', el });
  },
  /** Der warme Schein im Lichtkegel auf el geht kurz weg und kommt wieder (?w2=schein). */
  nimmSchein(el) {
    const { weg, dauer, wieder } = FUEHRUNG.schein, ganz = weg + dauer + wieder;
    this.kegel.find((k) => k.el === el)?.schein.animate([{ opacity: 1 }, { opacity: 0, offset: weg / ganz },
      { opacity: 0, offset: (weg + dauer) / ganz }, { opacity: 1 }], ganz);
  },
  /** «Weiter» an einer Erklärung (nicht, solange der nächste Satz einblendet). */
  weiter() { if (this.aktiv() && !this.satzWechselt) this.ereignis({ art: 'weiter' }); },
  /**
   * Ein Tipp aufs Brett (el: das getroffene Element oder nichts; delta: seine Richtung), den die Führung selbst
   * beantwortet, statt dass sich etwas dreht oder weigert: true. Alle Fälle stehen hinter ?w2= (eingabe.js).
   */
  beantworte(el, delta) {
    const s = this.aktuell();
    if (!s || !this.los || this.board !== game.board) return false;
    if (welle2('ablauf') && s.weiter === 'erklaerung') { // hier geht es nur mit «Weiter»
      if (!this.satzWechselt) this.zeigeWeiter();
      return true;
    }
    if (this.nurLang() && el && schrittErlaubt(s, el) && !schrittRichtungErlaubt(s, delta)) { // hier dreht nur langes Drücken
      this.zeigeLang(el);
      return true;
    }
    if (welle2('kegel2') && el && schrittZiel(s) === zelleVon(el) && !schrittErlaubt(s, el)) { // dorthin soll das Licht
      this.zeigeSofort();
      return true;
    }
    return false;
  },
  /**
   * «Weiter» macht auf sich aufmerksam: ein weicher Schwung auf und ab. Mit «weniger Bewegung» leuchtet es nur (als
   * Animation im Skript, denn dort hält das CSS im Band jede an).
   */
  zeigeWeiter() {
    const { dauer, gross, flaeche, schein } = FUEHRUNG.weiter, { knopf } = this.bandTeile();
    this.weiterRuf?.cancel();
    const hoch = { backgroundColor: flaeche, boxShadow: schein, ...(wenigerBewegung() ? {} : { scale: gross }) };
    this.weiterRuf = knopf.animate([{ easing: 'ease-out' }, { ...hoch, offset: 0.28 }, { ...hoch, offset: 0.5, easing: 'ease-in-out' }, {}], dauer);
  },
  /** Die Hand zeigt die Geste jetzt vor, von vorn, auch wenn sie sie gerade zeigt (wechselt es, gleich danach). */
  zeigeSofort() {
    clearTimeout(this.handUhr);
    this.vorzeigen = true;
    this.hand = false;
    this.zeigeHand();
    if (!this.hand) return;
    if (schrittHandBleibt(this.aktuell(), this.vergeblich)) clearTimeout(this.handUhr); // sie bleibt stehen
    this.zeichneBild();
    const ab = this.schleift() ? FUEHRUNG.schleife.ab : 0, jetzt = performance.now();
    for (const a of this.handEl.getAnimations({ subtree: true })) {
      if (!ab || a.effect.getComputedTiming().iterations === Infinity) a.currentTime = ab; // in der Schleife ohne neuen Anflug
    }
    if (this.nickt) this.nickt.ab = jetzt - ab;
    if (ab) this.fuelleRing(jetzt + FUEHRUNG.schleife.ring - ab);
  },
  /** Zeigt die Hand das lange Drücken in Schleife? Mit «weniger Bewegung» und mit der Maus steht sie nur da. */
  schleift() {
    return this.hand && schrittHandBleibt(this.aktuell(), this.vergeblich) && IS_TOUCH && !wenigerBewegung();
  },
  /** Der Füllring läuft mit der Schleife, das nächste Mal zur Zeit wann (performance.now); nicht, solange ein Finger drückt. */
  fuelleRing(wann) {
    this.handUhr = setTimeout(() => {
      if (this.handZiel && (!halten.obj || halten.vor)) halten.zeige(this.handZiel);
      const { takt } = FUEHRUNG.schleife;
      this.fuelleRing(wann + takt * Math.max(1, Math.ceil((performance.now() - wann) / takt))); // Verpasstes (Tab im Hintergrund) entfällt
    }, wann - performance.now());
  },
  /** Eine Geste der Kamera (Ziehen, Zoomen): beendet den Hinweis nebenbei zur Kamera. */
  kamera() {
    if (this.handSeite) this.handSeite.neu = true;
    if (this.nebenbei.length && this.nebenbei.includes('kamera')) this.nutze('kamera');
  },
  /** Neustart der Übung (restartLevel), vor dem neuen Brett. */
  neustart() {
    this.neustarten = true;
    halten.vorbei();
    if (this.nebenbei.includes('neustart')) this.nutze('neustart');
  },
  nutze(n) {
    if (welle2('ablauf') && n === 'kamera') this.kameraBenutzt = true;
    this.benutzt.add(n);
    this.nebenbei = this.nebenbei.filter((m) => m !== n);
    this.zeichneBand();
  },
  /** Gelöst: Schritte und Hinweise nebenbei entfallen, Band, Abdunkeln und Hand gehen weich. */
  beenden() {
    this.fertig = true;
    this.wechselt = this.satzWechselt = this.hand = false;
    this.nebenbei = [];
    this.stoppeUhren();
    this.zeichne();
  },
  stoppeUhren() { clearTimeout(this.handUhr); clearTimeout(this.wechselUhr); clearTimeout(this.satzUhr); },
  /** Kopfzeile ausgeblendet (Menü, Übersicht, Levelwechsel, Zwischenszene): nichts über dem Brett. */
  verbergen() {
    this.vergeblich = 0;
    clearTimeout(this.handUhr); // der Wechsel zum nächsten Schritt läuft weiter, die Hand wartet (zeigeHand)
    // mitten im Vorzeigen oder in der Pause danach: beim Zurückkommen zeigt sie noch einmal ganz vor
    if (!this.fertig) this.vorzeigen = true;
    this.hand = false;
    halten.vorbei(); // auch mit «Dorf überspringen»
    if (this.band?.knopf.contains(document.activeElement)) this.band.knopf.blur(); // das Band ist nur ausgeblendet
    this.zeichneBild(true);
  },
  /** Kopfzeile wieder da (showHud): weiter im selben Schritt. */
  zeigen() {
    this.zeichneBand();
    this.zeigeHand();
    this.zeichneBild();
    if (welle2('schild')) rezept.wieder();
  },
  zeichne() { this.zeichneBand(); this.zeichneBild(); },

  /** Die Teile des Bands (#band in der Kopfzeile), beim ersten Gebrauch. */
  bandTeile() {
    if (this.band) return this.band;
    const el = $('band');
    const knopf = el.querySelector('.fuehrung-weiter');
    knopf.addEventListener('click', () => this.weiter());
    return this.band = { el, knopf, satz: el.querySelector('.band-satz'), zeile: el.querySelector('.band-zeile'),
      punkte: el.querySelector('.band-punkte'), neben: el.querySelector('.band-neben') };
  },
  /**
   * Das Band: der Satz des Schritts, ein Punkt je Schritt (voll: geschafft, mit Ring: der laufende), «Weiter» an einer
   * Erklärung, darüber die Hinweise nebenbei. Während es wechselt, blendet der Satz aus und mit dem neuen wieder ein
   * (CSS .wechsel). Ohne laufende Führung (gelöst, anderes Brett) blendet es aus und behält dabei seinen Inhalt.
   */
  zeichneBand() {
    const b = this.bandTeile(), schritte = this.level?.schritte ?? [];
    const an = this.aktiv() && this.board === game.board;
    b.el.classList.toggle('aus', !an);
    if (b.punkte.childElementCount !== schritte.length && (an || !schritte.length)) {
      b.punkte.replaceChildren(...schritte.map(() => document.createElement('i')));
    }
    [...b.punkte.children].forEach((p, i) => {
      p.classList.toggle('voll', this.fertig || i < this.schritt);
      p.classList.toggle('jetzt', an && !this.satzWechselt && i === this.schritt);
    });
    if (!an) return;
    b.zeile.classList.toggle('wechsel', this.satzWechselt);
    if (!this.satzWechselt) {
      const s = this.aktuell();
      b.satzSchluessel = s.text;
      b.knopf.hidden = s.weiter !== 'erklaerung';
      b.schritt = this.schritt;
    } else if (b.knopf.contains(document.activeElement)) b.knopf.blur();
    // ab: erst, wenn so viele Schritte der Übung geschafft sind, zusammen mit dem Satz des nächsten
    b.nebenSchluessel = this.nebenbei.map((n) => HINWEISE[n]).filter((h) => !(h.ab > b.schritt)).map((h) => h.text);
    this.bandTexte();
  },
  /**
   * Satz und Hinweise nebenbei im Band in der aktuellen Sprache (zeichneBand; ein Wechsel der Sprache schreibt sie neu,
   * auch im ausgeblendeten Band, das seinen Inhalt behält). Die Schlüssel merkt sich das Band.
   */
  bandTexte() {
    const b = this.bandTeile();
    const text = b.satzSchluessel ? t(b.satzSchluessel, { touch: IS_TOUCH }) : b.satz.textContent;
    if (b.satz.textContent !== text) {
      b.satz.textContent = text;
      b.geste = null;
      if (welle2('lang') || welle2('lang-nur')) this.trenneGeste(b, text); // beide Fassungen von Entscheid 8, wie in gedreht
    }
    const neben = (b.nebenSchluessel ?? []).map((s) => t(s, { touch: IS_TOUCH })).join(' ');
    if (b.neben.textContent !== neben) b.neben.textContent = neben;
    b.neben.hidden = !neben;
    if (rezept.stehend && rezept.ziel) rezept.messeFeld(); // ?w2=schild: Es liegt nie über dem Band, auch wenn das höher wird
  },
  /** Oberkante des Bands samt den Hinweisen darüber, in Pixeln der Oberfläche. */
  bandOben() { return this.bandTeile().el.getBoundingClientRect().top / SEITE; },

  /** Verlangt der Satz langes Drücken, steht das Wort dafür in einem eigenen Element (zeigeLang lässt es leuchten). */
  trenneGeste(b, text) {
    const wort = t('geraet.Drücke lang', { touch: IS_TOUCH }), ab = text.indexOf(wort);
    if (ab < 0) return;
    b.geste = document.createElement('span');
    b.geste.textContent = wort;
    b.satz.replaceChildren(text.slice(0, ab), b.geste, text.slice(ab + wort.length));
  },

  /**
   * Was über dem Brett zu sehen ist: das Abdunkeln mit einem Lichtkegel je Element des Schritts (während es wechselt,
   * die des geschafften), die Hand beim Vorzeigen. aus: sofort nichts (Menü, neues Brett); gelöst blenden Abdunkeln und
   * Kegel weich aus.
   */
  zeichneBild(aus = false) {
    const s = this.aktuell();
    const zeigt = !aus && this.aktiv() && this.los && flow.state === 'play' && !story.choosing
      && this.board === game.board;
    clearTimeout(this.ausUhr);
    if (!zeigt && !this.bild) return;
    if (!this.bild) this.baueBild();
    if (zeigt) {
      const am = (z) => this.board.elements.find((el) => zelleVon(el) === z);
      const zweites = welle2('kegel2') && am(this.wechselt ? this.vorigesZiel : schrittZiel(s));
      this.zeigeKegel((this.wechselt ? this.vorige : schrittZellen(s)).map(am).filter(Boolean), zweites || null);
    } else if (aus) this.zeigeKegel([]);
    const geste = zeigt && !this.wechselt ? schrittGeste(s) : null;
    const hand = geste && this.hand ? this.kegel[0]?.el ?? null : null;
    if (hand && welle2('kegel2')) this.handEl.classList.toggle('gespiegelt', this.zielUnterHand());
    const art = !hand ? '' : geste === 'tippen' ? 'tippen' : IS_TOUCH ? 'halten' : 'rechtsklick';
    if (hand && welle2('lang-nur')) this.handEl.classList.toggle('schleife', this.schleift());
    if (welle2('nicken')) this.nicke(hand, geste, aus);
    if (welle2('hand')) this.wechsleHand(hand, art, aus);
    else {
      this.handZiel = hand;
      if (this.handEl.dataset.art !== art) this.handEl.dataset.art = art;
      this.handEl.style.display = hand ? '' : 'none';
    }
    this.bild.classList.toggle('dunkel', zeigt);
    this.sichtbar = zeigt;
    if (zeigt) {
      this.bild.style.display = '';
      this.platziere();
    }
    if (aus) this.bild.style.display = 'none';
    // gelöst: Abdunkeln und Kegel blenden aus (CSS), danach ist die Ebene weg
    else if (!zeigt) this.ausUhr = setTimeout(() => { this.bild.style.display = 'none'; this.zeigeKegel([]); }, 700);
  },
  /**
   * Solange die Hand eine Geste an einem drehbaren Element vorzeigt, nickt es im selben Takt in die Drehrichtung und
   * federt zurück. Nur das ganze Modell (obj.rotation.y, wie beim Weigern), nie das Drehteil selbst: So bleiben Drehen und
   * Zielwinkel (rotateElement) unberührt. Eigene Bilder nur, solange etwas nickt; sofort: gleich in die Ruhe.
   */
  nicke(el, geste, sofort) {
    const obj = el && isRotatable(el) && FIXED_TIME === null && !wenigerBewegung() ? game.objects.get(el.id) : null;
    const n = this.nickt;
    if (n && (n.obj !== obj || sofort)) {
      if (sofort || obj) { n.obj.rotation.y = 0; markShadowsDirty(); this.nickt = null; }
      else n.geste = null; // die Hand geht: ausfedern
    } else if (n) n.geste = geste;
    if (!obj || this.nickt) return;
    this.nickt = { obj, geste, ab: performance.now(), winkel: 0 };
    const bild = () => {
      const m = this.nickt, W = FUEHRUNG.nicken;
      if (m?.obj !== obj) return;
      let ziel = 0;
      if (m.geste) {
        const takt = W.takt[m.geste], t = (performance.now() - m.ab) % takt - W.bei[m.geste] * takt;
        if (t >= 0 && t < W.hin + W.zurueck) {
          const k = t < W.hin ? t / W.hin : 1 - (t - W.hin) / W.zurueck; // hinauf, dann mit kleinem Überschwingen zurück
          ziel = t < W.hin ? k * (2 - k) : k * k * Math.cos((1 - k) * Math.PI * 0.75);
        }
        m.winkel = ziel * W.winkel * (m.geste === 'zurueck' ? 1 : -1);
      } else m.winkel *= 0.75;
      if (Math.abs(m.winkel) < 1e-3) m.winkel = 0;
      if (obj.rotation.y !== m.winkel) {
        obj.rotation.y = m.winkel;
        markShadowsDirty();
        sceneLoop.wake();
      }
      if (!m.geste && !m.winkel) this.nickt = null; else requestAnimationFrame(bild);
    };
    requestAnimationFrame(bild);
  },
  /** Die Hand kommt mit einem Anflug (CSS) und geht weich (?w2=hand); sofort: gleich weg (Menü, neues Brett). */
  wechsleHand(hand, art, sofort) {
    const el = this.handEl;
    const weg = () => {
      this.handWeg?.cancel();
      this.handWeg = this.handZiel = null;
      el.style.display = 'none';
      el.dataset.art = '';
    };
    if (hand) {
      if (this.handWeg) { weg(); void el.getBoundingClientRect(); } // sie ging gerade: von vorn
      this.handZiel = hand;
      if (el.dataset.art !== art) el.dataset.art = art;
      el.style.display = '';
    } else if (sofort || el.style.display === 'none') weg();
    else if (!this.handWeg) { // sie bleibt bis zuletzt an ihrem Element
      this.handWeg = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FUEHRUNG.handAus, fill: 'forwards' });
      this.handWeg.onfinish = weg;
    }
  },
  /**
   * Zeigt die Hand gespiegelt von links? Wenn das Element des zweiten Kegels im Nachbarfeld im Bild rechts oder unten
   * neben dem des Schritts steht (Kombinator in «Mischung»): Sie läge darüber. Die Seite gilt für den ganzen Schritt, sonst
   * wechselte sie an der Grenze mit dem Schweben der Kamera (solange die fliegt, gilt sie nur vorläufig).
   */
  zielUnterHand() {
    const [a, b] = [this.kegel[0], this.kegel.find((k) => k.zweiter)].map((k) => k?.el);
    if (!a || !b || Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) > 1) return false;
    const { ab, klar } = FUEHRUNG.seite, fliegt = story.running;
    if (!this.handSeite || (this.handSeite.neu && !fliegt)) {
      const [p, q] = [a, b].map((el) => this.bildpunkt(game.objects.get(el.id), FUEHRUNG.kegel.hoehe));
      const lage = Math.min(q.x - p.x, q.y - p.y) / Math.hypot(q.x - p.x, q.y - p.y) - ab;
      if (!this.handSeite || Math.abs(lage) > klar) this.handSeite = { links: lage > 0, neu: fliegt };
    }
    return this.handSeite.links;
  },
  /**
   * Lichtkegel auf die Elemente ziele: ein neuer Satz wächst auf (CSS), derselbe bleibt stehen. zweites (?w2=kegel2):
   * das Element, wohin das Licht soll, mit einem kleineren, matten Kegel, der nur einblendet.
   */
  zeigeKegel(ziele, zweites = null) {
    const key = ziele.map((el) => el.id).join() + (zweites ? `;${zweites.id}` : '');
    if (key === this.kegelZellen) return;
    this.kegelZellen = key;
    const vorher = welle2('kegel2') ? this.kegel : [];
    for (const k of this.kegel) { k.loch.remove(); k.schein.remove(); }
    const ns = this.bild.namespaceURI, loecher = this.bild.querySelector('.fz-loecher');
    const scheine = this.bild.querySelector('.fz-scheine');
    this.kegel = (zweites ? [...ziele, zweites] : ziele).map((el, i) => {
      const zweiter = i >= ziele.length, schon = vorher.find((k) => k.el === el);
      const teil = (verlauf) => {
        const g = document.createElementNS(ns, 'g'), c = document.createElementNS(ns, 'circle');
        c.setAttribute('r', '1');
        c.setAttribute('fill', `url(#${verlauf})`);
        c.setAttribute('class', `fz-kegel${zweiter ? ' fz-zweiter' : ''}${schon ? ' fz-schon' : ''}`);
        // lag das Element schon im Licht, geht der Kegel von seiner bisherigen Grösse aus, statt dass es dunkel wird
        if (schon) c.style.setProperty('--von', kegelRadius(schon) / (zweiter ? FUEHRUNG.zweiter : FUEHRUNG.kegel).radius);
        g.append(c);
        return g;
      };
      const loch = teil('fz-loch'), schein = teil('fz-schein');
      loecher.append(loch);
      scheine.append(schein);
      return { el, loch, schein, zweiter, x: 0, y: 0, r: 0 };
    });
    sceneLoop.wake();
  },
  /** Die Ebene #fuehrung (beim ersten Gebrauch): Abdunkeln mit Löchern für die Lichtkegel, die Hand. */
  baueBild() {
    const tmp = document.createElement('div');
    // Zeigehand (Ticket 06, Wahl B des Nutzers): Kuppe des Zeigefingers im Ursprung, die Hand unten rechts, in Pixeln;
    // eingerollte Finger, Daumen, goldener Ärmel. Maus mit der rechten Taste. Die Drehung steht an einer eigenen Gruppe:
    // Die Animationen (transform in CSS) ersetzten sonst die des Attributs
    const form = ['<rect x="-6.5" y="0" width="13" height="36" rx="6.5"/>', '<rect x="5" y="19" width="11.5" height="17" rx="5.75"/>',
      '<rect x="15" y="22" width="11" height="16" rx="5.5"/>', '<rect x="24" y="26" width="9.5" height="14" rx="4.75"/>',
      '<rect x="-8" y="26" width="41" height="32" rx="11"/>',
      '<rect x="-15" y="31" width="10" height="22" rx="5" transform="rotate(-32 -10 42)"/>',
      '<rect x="-4" y="55" width="33" height="10" rx="2"/>'].join('');
    const finger = `<g class="fz-finger"><g class="fz-kontur">${form}</g><g class="fz-flaeche">${form}</g>
      <rect class="fz-aermel" x="-4" y="57" width="33" height="8" rx="2"/><path class="fz-falte" d="M15.7 27V33M25 30V35M-2 6.5H2"/></g>`;
    // Lichtkegel: Im Abdunkeln (Maske: weiss deckt) liegt je Kegel ein Loch, innen ganz offen, aussen weich, nach
    // aussen durchsichtig statt weiss, so stören sich nahe Kegel nicht; darüber ein schwacher warmer Schein
    const k = FUEHRUNG.kegel;
    tmp.innerHTML = `<svg id="fuehrung" aria-hidden="true" style="display: none">
      <defs>
        <radialGradient id="fz-loch"><stop offset="${k.innen}" stop-color="#000"/>
          <stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <radialGradient id="fz-schein"><stop offset="0" stop-color="#ffe6b0" stop-opacity="0.12"/>
          <stop offset="${k.innen}" stop-color="#ffd98a" stop-opacity="0.07"/>
          <stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
        <mask id="fz-maske" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <rect class="fz-flaeche-maske" width="100%" height="100%" fill="#fff"/><g class="fz-loecher"></g></mask>
      </defs>
      <rect class="fz-dunkel" width="100%" height="100%" mask="url(#fz-maske)" style="--fz-dunkel: ${k.dunkel}"/>
      <g class="fz-scheine"></g>
      <g class="fz-hand">
      <g class="fz-tippen"><circle class="fz-welle" r="22"/><g transform="rotate(-18)">${finger}</g></g>
      <g class="fz-halten"><circle class="fz-ring" r="28" pathLength="100" transform="rotate(-90)"/>
        <g transform="rotate(-18)">${finger}</g></g>
      <g class="fz-rechtsklick"><circle class="fz-welle" r="22"/><g transform="translate(6 6)">
        <path class="fz-maus" d="M0 12A12 12 0 0 1 24 12V26A12 12 0 0 1 0 26Z"/>
        <path class="fz-taste" d="M12 0A12 12 0 0 1 24 12V14H12Z"/><path class="fz-maus" d="M12 0V14H0V12A12 12 0 0 1 12 0Z"/></g></g>
    </g></svg>`;
    this.bild = tmp.firstElementChild;
    this.handEl = this.bild.querySelector('.fz-hand');
    this.handEl.style.display = 'none';
    document.body.insertBefore(this.bild, $('hud')); // unter Kopfzeile und Band, über der Szene
  },
  /**
   * Wo die Hand des nächsten Schritts liegen wird, als Kreis { x, y, r } in Pixeln des Canvas (null: keine): Tippt man
   * einen Kristall an, schaltet das den Schritt weiter, und sein Rezept (rezept.js) lässt ihr den Platz frei. Kommt das
   * Rezept erst mitten im nächsten Schritt wieder (?w2=schild, nach dem Menü), ist es die des laufenden.
   */
  naechsteHand() {
    let s = this.aktiv() ? this.level.schritte[this.schritt + 1] : null;
    if (welle2('schild') && this.aktuell()?.weiter !== 'antippen') s = this.aktuell();
    const el = s && schrittGeste(s) && this.board.elements.find((q) => zelleVon(q) === schrittZellen(s)[0]);
    if (!el) return null;
    const p = this.bildpunkt(game.objects.get(el.id), FUEHRUNG.kuppe);
    if (kleineHand()) { const h = FUEHRUNG.handKlein; return { x: p.x + h.x, y: p.y + h.y, r: h.r }; }
    return { x: p.x + 22, y: p.y + 32, r: 34 }; // die Kuppe sitzt am Element, die Hand liegt rechts darunter
  },
  /** Bildschirmlage (Pixel des Canvas) des Modells obj, hoehe über seiner Mitte (mit seiner Grösse beim Herauswachsen). */
  bildpunkt(obj, hoehe) {
    const v = _fzMitte, w = canvasEl.clientWidth, h = canvasEl.clientHeight;
    obj.getWorldPosition(v);
    v.y += hoehe * obj.scale.x;
    v.project(camera);
    return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h };
  },
  /**
   * Je Bild, solange sichtbar: Die Lichtkegel und die Hand gehen an die Bildschirmlage ihres Elements (Kamera, Zoom,
   * Herauswachsen), die Kegel in der Grösse des Elements im Bild, die Hand in ihrer eigenen. Gesetzt wird nur, was
   * sich um einen halben Pixel ändert (die Kamera schwebt).
   */
  platziere() {
    if (!this.bild) return;
    const w = canvasEl.clientWidth, h = canvasEl.clientHeight;
    const box = `0 0 ${w} ${h}`;
    if (this.bild.getAttribute('viewBox') !== box) this.bild.setAttribute('viewBox', box);
    camera.updateMatrixWorld();
    if (rezept.wartet) rezept.kommtWieder(story.running); // ?w2=schild: nach Menü und Übersicht erst mit dem Brett
    const rechts = _fzRechts.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    const rund = (x) => Math.round(x * 2) / 2;
    for (const k of this.kegel) {
      const obj = game.objects.get(k.el.id);
      if (!obj) continue;
      const p = this.bildpunkt(obj, FUEHRUNG.kegel.hoehe);
      // Halbmesser im Bild: ein Punkt um radius nach rechts (in der Ebene des Bildschirms) neben der Mitte
      const v = obj.getWorldPosition(_fzMitte);
      v.y += FUEHRUNG.kegel.hoehe * obj.scale.x;
      v.addScaledVector(rechts, kegelRadius(k) * Math.max(obj.scale.x, 0.01)).project(camera);
      const r = Math.max(4, rund(Math.hypot((v.x + 1) / 2 * w - p.x, (1 - v.y) / 2 * h - p.y)));
      const x = rund(p.x), y = rund(p.y);
      if (x === k.x && y === k.y && r === k.r) continue;
      Object.assign(k, { x, y, r });
      const t = `translate(${x} ${y}) scale(${r})`;
      k.loch.setAttribute('transform', t);
      k.schein.setAttribute('transform', t);
    }
    const obj = this.handZiel && game.objects.get(this.handZiel.id);
    if (!obj) return;
    const p = this.bildpunkt(obj, FUEHRUNG.kuppe);
    const t = `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`;
    if (this.handEl.getAttribute('transform') !== t) this.handEl.setAttribute('transform', t);
  },
};
const _fzMitte = new THREE.Vector3(), _fzRechts = new THREE.Vector3();
// Wechsel der Sprache (Ticket 01 von .scratch/sprachwahl/, ohne Neuladen): das Band im selben Schritt neu
beiSprachwechsel(() => fuehrung.bandTexte());

// Testschnittstelle: Diese Namen lesen Proben als globale Namen (src/seite/testschnittstelle.ts)
alsGlobal({
  fuehrung: () => fuehrung, FUEHRUNG: () => FUEHRUNG,
});

export { fuehrung };
