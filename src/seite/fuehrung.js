// Führung im Dorf: Band, Lichtkegel, Hand, Sperre (Ticket 04 von .scratch/umbau/, bis dahin in index.html).
import { $, IS_TOUCH } from './oberflaeche/dom.ts';
import { camera, sceneLoop } from './szene.js';
import { FIXED_TIME, PLATE, PLATE_THICK, wenigerBewegung } from './konfiguration.ts';
import { game } from './brett/feld.js';
import { wuermchen } from './brett/brett.js';
import { canvasEl, halten, sicht } from './eingabe.js';
import { cameraRig } from './kamera.js';
import { audio } from './ton.js';
import { flow } from './levelfluss.js';
import { story } from './geschichte/geschichte.js';
import { rezept } from './rezept.js';
import {
  LEVELS, NEBENBEI, schrittErfuellt, schrittErlaubt, schrittGeste, schrittHandBleibt, schrittRichtungErlaubt,
  schrittZellen, schrittZiele, zelleVon,
} from '../logik.js';
import { huelle, stuetzpunkte } from '../umriss.js';
import { KAMERAWERTE, verdreht } from '../kamerawerte.js';
import { satzLage, satzNach, waldhand, waldsatz } from '../waldhilfe.js';
import { welle3 } from './welle3.js';
import { alsGlobal } from './testschnittstelle.ts';
import { beiSprachwechsel, t } from '../texte/sprache.js';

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
 * Lichtkegel, Hand). Erklärt der nächste Schritt einen Kristall, gehen Lichtkegel und Hand schon mit dem Licht dorthin
 * (licht). Die Sperre gilt in der Zeit dazwischen schon für den neuen Schritt. Fehlversuche bleiben ohne
 * Tadel. Der letzte Schritt endet erst mit dem Lösen; gelöst wird nie von selbst. Wird die Übung früher gelöst, gilt
 * das sofort: Die restlichen Schritte entfallen, nichts bleibt stehen.
 * Jedes neue Brett (enterLevel: Neustart, Neuladen, nächster Grad, aus der Übersicht) beginnt beim ersten Schritt;
 * Menü und Übersicht (hideHud, showHud) behalten ihn. Kein Speicherstand.
 * Anschlüsse: gedreht (rotateElement), angetippt (weigern: ein Schritt «antippen» eines festen Elements wartet darauf),
 * kamera (dragCamera, zoomCamera), neustart (restartLevel), start (das Brett steht), licht (updateTargetGoals), darf und
 * vorrang (Eingabe: rotatableOnly, pickElement, weigern), platziere (je Bild, solange über dem Brett etwas zu sehen ist).
 */
const FUEHRUNG = {
  hand: { tippen: 2.6, zurueck: 3.6 }, // s: so lange zeigt die Hand die Geste zu Beginn eines Schritts vor
  handPause: 5,                        // s: so lange bleibt die Hand weg, bis sie die Geste noch einmal vorzeigt
  kuppe: 0.42,                         // Höhe über dem Brett, wo die Fingerkuppe aufsetzt (Welt)
  wechsel: 0.6,                        // s nach einem geschafften Schritt, bis der nächste weich einblendet
  satz: 120,                           // ms: So bald steht der nächste Satz im Band, vor den Lichtkegeln
  wackeln: 480,                        // ms: ebenso nach dem Antippen eines festen Steins (?w3=nachwackeln), WEIGERN.dauer + 60
  // Im Bergwald (waldhilfe): ms, nachdem das Brett steht, bis der Satz bzw. die Hand kommt; ms: so lange zeigt sie dort das
  // lange Drücken (eine Runde der Schleife); px, die der Satz mindestens von der Platte weg ist
  wald: { satz: 600, hand: 1000, halten: 1800, abstand: 8 },
  // Lichtkegel: Halbmesser um das Element (Welt; die Zelle misst CELL) in der Höhe hoehe über dem Brett; bis innen
  // (Anteil des Halbmessers) ganz hell, dann weich ins Abdunkeln (dunkel: Deckkraft über der übrigen Szene)
  kegel: { radius: 0.78, hoehe: 0.3, innen: 0.55, dunkel: 0.52 }, // dunkel 0,46 → 0,52 nach dem Poco-Test
  kegelAus: { dauer: 200, klein: 0.6 }, // ms: so geht ein alter Kegel, dabei schrumpft er auf klein
  // Hand am Handy hochkant (80 Prozent, CSS .fz-hand): ihr Kreis neben der Fingerspitze (naechsteHand); aus: ms
  handKlein: { x: 18, y: 26, r: 27 }, handAus: 160,
  wort: { gold: 400, zurueck: 300 },   // ms: das Wort der Geste im Band nach blossem Tippen (zeigeLang), ebenso ein ganzer Satz (zeigeWisch)
  wisch: { dauer: 1300, weit: 64 },    // ms, px: So weit links und rechts der Mitte des Bretts zieht die Hand (zeigeWisch)
  // Das lange Drücken zeigt die Hand in Schleife (Bewegung und Takt im CSS, .schleife). Nach einem Tipp steigt sie dort
  // ein, kurz bevor der Finger aufsetzt (ms)
  schleifeAb: 380,
  // ms: Der Kegel gibt den roten Rand des festen Spiegels frei (dauerVoll: die ganze rote Welle über, ?w3=nein-voll)
  schein: { weg: 80, dauer: 500, dauerVoll: 600, wieder: 200 },
  // Um einen Stein, der nicht dran ist, gibt das Abdunkeln sein Weigern frei (nichtDran; Halbmesser radius in der Welt,
  // so weit läuft sein roter Ring; ms, zusammen etwas länger als WEIGERN.dauer), der Kegel des richtigen pulst (puls)
  nein: { radius: 1.15, auf: 70, dauer: 380, zu: 250 }, puls: { dauer: 620, gross: 1.22 },
  // «Weiter» nach einem Tipp aufs Brett in einer Erklärung: Der Knopf wächst um gross und leuchtet, mit
  // einem Schein um sich, damit es vom Brett aus auffällt; dauer: ms
  weiter: { dauer: 680, gross: 1.06, flaeche: '#fff6e2', schein: '0 0 0 4px rgba(255, 217, 138, 0.35), 0 0 30px 8px rgba(255, 217, 138, 0.6)' },
  // ebenso auf der Karte «Gelöst», in Weiss: Gold bleibt der Führung (?w3=weiterruf)
  weiterKarte: { flaeche: 'rgba(255, 255, 255, 0.3)', schein: '0 0 0 4px rgba(255, 255, 255, 0.28), 0 0 30px 8px rgba(255, 255, 255, 0.45)' },
};

/** Kleinere Hand? Am Handy hochkant (dieselbe Breite wie im CSS, .fz-hand). */
const kleineHand = () => matchMedia(seiteMedia('(max-width: 520px)')).matches;

const fuehrung = {
  level: null,        // die geführte Übung (LEVELS[i]) oder null: keine Führung
  board: null,        // ihr Brett; ein neues (enterLevel) beginnt beim ersten Schritt
  schritte: [],       // ihre Schritte (mitVorab)
  schritt: 0,         // Platz in schritte; der letzte bleibt bis zum Lösen
  los: false,         // das Brett steht (flow play): Lichtkegel und Hand dürfen erscheinen
  fertig: false,      // gelöst: nichts mehr bis zum nächsten Brett
  wechselt: false,    // ein Schritt ist geschafft, der nächste blendet nach FUEHRUNG.wechsel ein
  satzWechselt: false, // im Band: so lange fehlt der Satz (FUEHRUNG.satz, kürzer als wechselt)
  satzHaelt: false,   // dabei steht noch der alte, bis der feste Stein ausgewackelt hat (?w3=nachwackeln)
  satzUhr: 0,         // setTimeout dazu
  vorige: [],         // Zellen des geschafften Schritts: ihr Lichtkegel bleibt, solange es wechselt
  vorigeZiele: [],    // ebenso seine Ziele (zeigeZiele)
  vorigeArt: null,    // und was ihn weitergeschaltet hat (weiter)
  hand: false,        // die Hand zeigt die Geste des Schritts vor (einmal je Schritt)
  vorzeigen: false,   // die Hand hat die Geste des Schritts noch nicht vorgezeigt (unter Menü und Übersicht wartet sie)
  nebenbei: [],       // offene Hinweise nebenbei (Schlüssel in NEBENBEI)
  benutzt: new Set(), // benutzte Hinweise nebenbei der Übung benutztIn: kommen beim Neustart nicht wieder
  benutztIn: -1,
  kameraBenutzt: false, // Die Ansicht wurde gedreht, der Hinweis dazu kommt nicht mehr, bis das Dorf von vorn beginnt
  neustarten: false,  // ein Neustart (restartLevel) kommt: nur dann bleiben die benutzten Hinweise nebenbei weg
  handUhr: 0, wechselUhr: 0, ausUhr: 0, // setTimeout: Ende des Vorzeigens, nächster Schritt, Ebene weg
  sichtbar: false,    // Abdunkeln, Lichtkegel oder Hand zu sehen: platziere je Bild
  kegel: [],          // Lichtkegel { el, loch, schein, x, y, r } (x, y, r in Pixeln des Canvas; platziere)
  kegelZellen: '',    // ihre Zellen (ein neuer Satz Kegel wächst neu auf)
  gehende: [],        // was gerade von selbst geht, sonst wie kegel: alte Lichtkegel (FUEHRUNG.kegelAus), das Freie um
                      // einen Stein, der nicht dran ist (nichtDran; radius statt FUEHRUNG.kegel.radius, ohne schein)
  ziele: [],          // Ziele des Schritts { el, loch, umriss, d }: Das Abdunkeln spart ihren Umriss aus
  rezeptFuer: null,   // der Kristall, dessen Rezept zum Satz des Schritts offen ist
  handZiel: null,     // Element der Hand
  band: null,         // das Band unten (#band, bandTeile)
  vergeblich: 0,      // blosse Tipps in diesem Schritt, wo nur langes Drücken dreht (schrittHandBleibt)
  handWeg: null,      // die Animation, mit der die Hand gerade geht
  weiterRuf: null,    // die Animation, mit der «Weiter» auf sich aufmerksam macht
  wisch: null,        // die Hand, die das Ziehen vorzeigt (zeigeWisch)
  wald: null,         // Hilfe im Bergwald { satz, steht: Er ist im Band zu sehen, hand: Zelle } (waldhilfe); null: keine oder vorbei
  bild: null, handEl: null, // Ebene über dem Brett (#fuehrung): Abdunkeln, Lichtkegel, Hand

  /** Läuft die Führung für LEVELS[index] auf dem Brett? */
  fuehrt(index) { return !!this.level && this.level === LEVELS[index] && this.board === game.board; },
  aktiv() { return !!this.level && !this.fertig; },
  /** Der laufende Schritt (null: keiner mehr oder keine Führung). */
  aktuell() { return this.aktiv() ? this.schritte[this.schritt] ?? null : null; },
  /** Sperre: Darf el reagieren (drehen, als festes angetippt werden)? Ohne laufende Führung immer. */
  darf(el) { return !this.aktiv() || this.board !== game.board || schrittErlaubt(this.aktuell(), el); },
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
    wuermchen?.sitzen(gefuehrt && (index > 0 || this.neustarten && wuermchen.da)); // bis das Dorf von vorn beginnt
    this.neustarten = false;
    this.level = gefuehrt ? lvl : null;
    this.schritte = gefuehrt ? this.mitVorab(lvl) : [];
    this.board = game.board;
    this.wald = gefuehrt ? null : this.waldhilfe(index);
    this.schritt = 0;
    this.los = this.fertig = this.wechselt = this.satzWechselt = this.satzHaelt = this.hand = this.vorzeigen = false;
    this.vorige = [];
    this.vorigeZiele = [];
    this.vergeblich = 0;
    this.nebenbei = gefuehrt ? (lvl.nebenbei ?? []).filter((n) => !this.benutzt.has(n) && !this.schritte.some((s) => s.weiter === n)) : [];
    this.stoppeUhren();
    this.zeichneBild(true); // das vorige Brett: nichts mehr darüber
    this.zeichneBand();
  },
  /** Die Schritte der Übung lvl; nur mit «Sicht zurück» gibt es den Vergleich, in dem die Kamera ein eigener ist. */
  mitVorab(lvl) {
    if (!welle3('sicht')) return lvl.schritte;
    return welle3('kameraschritt') ? [...lvl.vorab ?? [], ...lvl.schritte] : lvl.schritte;
  },
  /** Das Brett steht (updateFlow): Abdunkeln, Lichtkegel, die Hand zeigt den laufenden Schritt vor. */
  start() {
    this.waldStart();
    if (!this.aktiv() || this.board !== game.board || this.los) return;
    this.los = true;
    this.beginneSchritt();
  },
  /**
   * Nach dem Dorf, in den ersten Leveln des Bergwalds, hilft die Führung noch einmal, ohne Schritte (aktiv bleibt false):
   * nichts ist gesperrt oder abgedunkelt. ?w3=waldsatz: ein Satz im Band; ?w3=waldhand: Wer das Dorf nicht gespielt hat,
   * sieht einmal die Hand am ersten Stein der Lösung. Beides geht mit der ersten Drehung (waldEnde).
   */
  waldhilfe(index) {
    if (!story.drives(index) || story.inDorf) return null;
    const { grade, steps, step, stand, replay } = story, { c } = steps[step];
    const lage = { grad: grade, c, platz: step - steps.findIndex((s) => s.c === c), replay, geloest: stand.geloest.includes(LEVELS[index].name) };
    const satz = welle3('waldsatz') ? waldsatz(lage) : null;
    const hand = welle3('waldhand') && waldhand(stand, lage) ? Object.keys(LEVELS[index].solution)[0] : null;
    return satz || hand ? { satz, steht: false, hand } : null;
  },
  /** Das Brett steht, oder es ist nach Menü und Übersicht wieder zu sehen (zeigen). */
  waldStart() {
    if (!this.wald || flow.state !== 'play' || story.choosing || this.board !== game.board) return;
    clearTimeout(this.satzUhr);
    clearTimeout(this.handUhr);
    const { satz, steht, hand } = this.wald, zeit = FUEHRUNG.wald;
    if (satz && !steht) this.satzUhr = setTimeout(() => { this.wald.steht = true; this.zeichneBand(); }, zeit.satz);
    if (hand) this.handUhr = setTimeout(() => this.zeigeWaldhand(), zeit.hand);
  },
  /** Die Hand zeigt einmal Tippen, dann langes Drücken vor, allein über dem hellen Brett; einmal je Durchgang (Moment). */
  zeigeWaldhand() {
    const el = this.board.elements.find((e) => zelleVon(e) === this.wald.hand);
    story.see('waldhand');
    if (!this.bild) this.baueBild();
    clearTimeout(this.ausUhr);
    this.bild.style.display = '';
    this.hand = this.sichtbar = true;
    this.handEl.classList.remove('schleife');
    this.wechsleHand(el, 'tippen');
    this.platziere();
    this.handUhr = setTimeout(() => {
      this.handEl.classList.toggle('schleife', IS_TOUCH && !wenigerBewegung());
      this.wechsleHand(el, IS_TOUCH ? 'halten' : 'rechtsklick');
      this.handUhr = setTimeout(() => this.waldhandEnde(), FUEHRUNG.wald.halten);
    }, FUEHRUNG.hand.tippen * 1000);
  },
  waldhandEnde() {
    clearTimeout(this.handUhr);
    if (this.wald) this.wald.hand = null;
    if (!this.hand) return;
    this.hand = false;
    this.zeichneBild();
  },
  /** Der Spieler spielt: keine Hilfe mehr auf diesem Brett. */
  waldEnde() {
    if (!this.wald) return;
    this.wald = null;
    clearTimeout(this.satzUhr);
    this.zeichneBand();
    this.waldhandEnde();
  },
  /**
   * Schritt beginnen (auch nach dem Weiterschalten, weich: nach FUEHRUNG.wechsel). Trifft der Strahl schon: gleich
   * weiter (nie über den letzten hinaus). satz: ms, bis im Band der nächste Satz steht; länger als FUEHRUNG.satz bleibt
   * bis kurz davor der alte stehen.
   */
  beginneSchritt(weich = false, satz = FUEHRUNG.satz) {
    const letzter = this.schritte.length - 1;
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
    this.vergeblich = 0;
    this.vorzeigen = !!(s && schrittGeste(s));
    this.wechselt = this.satzWechselt = weich;
    this.satzHaelt = weich && satz > FUEHRUNG.satz;
    if (weich) {
      const wechsle = () => { this.satzUhr = setTimeout(() => { this.satzWechselt = false; this.zeichneBand(); }, FUEHRUNG.satz); };
      if (this.satzHaelt) this.satzUhr = setTimeout(() => { this.satzHaelt = false; this.zeichneBand(); wechsle(); }, satz - FUEHRUNG.satz);
      else wechsle();
      this.wechselUhr = setTimeout(() => {
        this.wechselt = this.satzWechselt = this.satzHaelt = false;
        this.zeigeHand();
        this.zeichne();
      }, FUEHRUNG.wechsel * 1000);
    } else this.zeigeHand();
    this.zeichne();
  },
  /**
   * Das Licht ist sichtbar am Kristall el angekommen (updateTargetGoals, vor platziere im selben Bild): Liegt der
   * Lichtkegel des neuen Schritts dort, wandert er jetzt, nicht erst nach FUEHRUNG.wechsel. Der Satz kommt wie sonst.
   */
  licht(el) {
    if (!this.wechselt || this.board !== game.board || !schrittZellen(this.aktuell()).includes(zelleVon(el))) return;
    clearTimeout(this.wechselUhr);
    this.wechselt = false;
    this.zeigeHand();
    this.zeichneBild();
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
    if (this.schritt >= this.schritte.length - 1) return false;
    this.geschafft(s, e.tonAb);
    this.schritt++;
    this.beginneSchritt(true, welle3('nachwackeln') ? satzNach(e, FUEHRUNG) : undefined);
    return true;
  },
  /** Rückmeldung zum geschafften Schritt s: Ton (nach tonAb s); den Punkt füllt zeichne. Kein Funkeln (Wunsch des Nutzers nach Ticket 01). */
  geschafft(s, tonAb = 0) {
    this.vorige = schrittZellen(s);
    this.vorigeZiele = schrittZiele(s);
    this.vorigeArt = s.weiter;
    if (tonAb) setTimeout(() => audio.schritt(), tonAb * 1000);
    else audio.schritt();
  },
  /** Ein Element wurde gedreht (rotateElement, nach der neuen Rechnung). */
  gedreht(el, delta) {
    this.waldEnde();
    if (!this.aktiv() || this.board !== game.board) return;
    if (game.result.solved) { this.beenden(); return; } // früher gelöst: gilt sofort
    if (!this.ereignis({ art: 'gedreht', el, delta })) this.ereignis({ art: 'strahl', board: this.board, result: game.result });
    if (!schrittRichtungErlaubt(this.aktuell(), delta)) this.zeigeLang(el);
    else if (schrittHandBleibt(this.aktuell(), this.vergeblich)) { // lang gedrückt, der Schritt ist noch offen: Die Schleife endet
      this.vergeblich = 0;
      this.pausiereHand();
    }
  },
  /** Dreht im laufenden Schritt nur langes Drücken bzw. der Rechtsklick? */
  nurLang() { return this.aktuell()?.richtung === -1; },
  /**
   * Antwort auf blosses Tippen, wo langes Drücken gefragt ist (ohne eigenen Satz): Die Hand zeigt die Geste
   * sofort vor, der Füllring läuft einmal um das Element, und das Wort der Geste im Band leuchtet. Kein Ton, kein Tadel.
   * Zeigt die Hand es in Schleife (schleift), ist der Ring ihrer. Dreht hier nur langes Drücken, bleibt sie ab dem dritten
   * Tipp stehen, bis lang gedrückt wird oder der Schritt endet.
   */
  zeigeLang(el) {
    if (this.nurLang() && !this.wechselt) this.vergeblich++;
    this.zeigeSofort();
    if (!this.schleift()) halten.zeige(el);
    const wort = this.bandTeile().geste;
    if (wort) this.leuchte(wort);
  },
  /** Ein Element weigert sich (weigern): der Anschluss für einen Schritt «antippen» eines festen Elements; tonAb: geschafft. */
  angetippt(el, tonAb = 0) {
    if (this.wald?.satz?.kristall && el.type === 'target') this.waldEnde();
    if (!this.aktiv()) return;
    if (el.fixed) this.nimmSchein(el);
    this.ereignis({ art: 'angetippt', el, tonAb });
  },
  /**
   * Der Stein el, der im laufenden Schritt nicht dran ist, weigert sich gleich (weigern). Das Abdunkeln gibt
   * ihn dafür kurz frei, die Hand zeigt sofort wieder vor, und der Lichtkegel des richtigen Steins pulst einmal. Zurück
   * true: So ist es, er zeigt auch sein Rot. Liegt er noch im Lichtkegel des geschafften Schritts, bleibt es beim Wackeln.
   */
  nichtDran(el) {
    if (!this.aktiv() || !this.sichtbar || this.darf(el) || this.kegel.some((k) => k.el === el)) return false;
    this.gibFrei(el);
    if (!this.wechselt) for (const k of this.kegel) this.pulse(k);
    this.zeigeSofort();
    return true;
  },
  gibFrei(el) {
    const { radius, auf, dauer, zu } = FUEHRUNG.nein, ganz = auf + dauer + zu;
    const alt = this.gehende.find((k) => k.radius && k.el === el), von = alt ? getComputedStyle(alt.loch.firstElementChild).opacity : 0;
    if (alt) this.nimmKegel(alt); // noch einmal angetippt: von da, wo es ist, wieder auf
    const loch = this.kegelTeil('fz-loch');
    this.bild.querySelector('.fz-loecher').append(loch);
    const k = { el, loch, schein: null, radius, x: 0, y: 0, r: 0 };
    this.gehende.push(k);
    loch.firstElementChild.style.animation = 'none'; // sie wächst nicht auf wie ein Lichtkegel
    loch.firstElementChild.animate([{ opacity: von }, { opacity: 1, offset: auf / ganz }, { opacity: 1, offset: (auf + dauer) / ganz },
      { opacity: 0 }], { duration: ganz, fill: 'forwards' }).onfinish = () => this.nimmKegel(k);
    this.platziere();
  },
  /** Der Lichtkegel k pulst einmal: Er wird kurz grösser und wärmer, mit «weniger Bewegung» und fester Zeit nur wärmer. */
  pulse(k) {
    const { dauer, gross } = FUEHRUNG.puls, zeit = { duration: dauer, easing: 'ease-in-out' };
    k.schein.querySelector('.fz-puls')?.remove();
    const warm = this.kegelTeil('fz-puls').firstElementChild;
    warm.setAttribute('class', 'fz-puls');
    k.schein.append(warm);
    warm.animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { ...zeit, fill: 'both' }).onfinish = () => warm.remove();
    if (wenigerBewegung() || FIXED_TIME !== null) return;
    for (const c of [k.loch.firstElementChild, k.schein.firstElementChild, warm]) {
      c.animate([{}, { transform: `scale(${gross})`, offset: 0.35 }, {}], zeit);
    }
  },
  /** Der warme Schein im Lichtkegel auf el geht kurz weg und kommt wieder: Sein roter Rand beim Weigern ist so zu sehen. */
  nimmSchein(el) {
    const { weg, wieder } = FUEHRUNG.schein, dauer = FUEHRUNG.schein[welle3('nein-voll') ? 'dauerVoll' : 'dauer'], ganz = weg + dauer + wieder;
    this.kegel.find((k) => k.el === el)?.schein.animate([{ opacity: 1 }, { opacity: 0, offset: weg / ganz },
      { opacity: 0, offset: (weg + dauer) / ganz }, { opacity: 1 }], ganz);
  },
  /** «Weiter» an einer Erklärung (nicht, solange der nächste Satz einblendet). */
  weiter() { if (this.aktiv() && !this.satzWechselt) this.ereignis({ art: 'weiter' }); },
  /**
   * Ein Tipp aufs Brett (el: das getroffene Element oder nichts; delta: seine Richtung), den die Führung selbst
   * beantwortet, statt dass sich etwas dreht oder weigert: true (eingabe.js).
   */
  beantworte(el, delta) {
    const s = this.aktuell();
    if (!s || !this.los || this.board !== game.board) return false;
    if (s.weiter === 'erklaerung') { // hier geht es nur mit «Weiter»
      if (!this.satzWechselt) this.zeigeWeiter();
      return true;
    }
    if (s.weiter === 'kamera') { // hier geht es nur mit Ziehen
      if (!this.satzWechselt) this.zeigeWisch();
      return true;
    }
    if (this.nurLang() && el && schrittErlaubt(s, el) && !schrittRichtungErlaubt(s, delta)) { // hier dreht nur langes Drücken
      this.zeigeLang(el);
      return true;
    }
    return false;
  },
  /**
   * «Weiter» macht auf sich aufmerksam: ein weicher Schwung auf und ab. Mit «weniger Bewegung» leuchtet es nur (als
   * Animation im Skript, denn dort hält das CSS im Band jede an).
   */
  zeigeWeiter() {
    this.weiterRuf?.cancel();
    this.weiterRuf = this.rufe(this.bandTeile().knopf, FUEHRUNG.weiter);
  },
  /** Der Schwung selbst, auch für «Weiter» auf der Karte «Gelöst» (ui.weiterLeuchte): seine Animation. */
  rufe(knopf, { dauer, gross, flaeche, schein }) {
    const hoch = { backgroundColor: flaeche, boxShadow: schein, ...(wenigerBewegung() ? {} : { scale: gross }) };
    return knopf.animate([{ easing: 'ease-out' }, { ...hoch, offset: 0.28 }, { ...hoch, offset: 0.5, easing: 'ease-in-out' }, {}], dauer);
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
    const ab = this.schleift() ? FUEHRUNG.schleifeAb : 0;
    for (const a of this.handEl.getAnimations({ subtree: true })) {
      if (!ab || a.effect.getComputedTiming().iterations === Infinity) a.currentTime = ab; // in der Schleife ohne neuen Anflug
    }
  },
  /**
   * Zeigt die Hand gerade das lange Drücken in Schleife, mit dem Ring des langen Drückens? Auf blosses Tippen antwortet dann
   * nur ihr Ring (zeigeLang). Mit «weniger Bewegung» und mit der Maus steht sie nur da.
   */
  schleift() {
    return this.hand && IS_TOUCH && !wenigerBewegung() && schrittGeste(this.aktuell()) === 'zurueck';
  },
  /**
   * Antwort auf einen Tipp aufs Brett im Schritt «Sicht drehen» (ohne eigenen Satz): Die Hand zieht einmal waagrecht über
   * das Brett (FUEHRUNG.wisch), und der Satz leuchtet; mit «weniger Bewegung» leuchtet nur er. Zieht der Spieler, geht sie.
   */
  zeigeWisch() {
    this.leuchte(this.bandTeile().satz);
    this.wisch?.remove();
    if (wenigerBewegung()) return;
    const hand = this.handEl.querySelector('.fz-tippen').cloneNode(true);
    hand.querySelector('.fz-welle').remove();
    hand.setAttribute('class', 'fz-wischen');
    const p = _fzMitte.set(0, 0, 0).project(camera), w = canvasEl.clientWidth, h = canvasEl.clientHeight;
    this.wisch = this.handEl.cloneNode();
    this.wisch.style.display = '';
    this.wisch.setAttribute('transform', `translate(${((p.x + 1) / 2 * w).toFixed(1)} ${((1 - p.y) / 2 * h).toFixed(1)})`);
    this.wisch.append(hand);
    this.bild.append(this.wisch);
    const { dauer, weit } = FUEHRUNG.wisch, wisch = this.wisch;
    hand.animate([{ opacity: 0, translate: `${-weit}px` }, { opacity: 1, translate: `${-weit}px`, offset: 0.16, easing: 'ease-in-out' },
      { opacity: 1, translate: `${weit}px`, offset: 0.8 }, { opacity: 0, translate: `${weit}px` }], dauer).onfinish = () => wisch.remove();
  },
  /** Ein Stück des Satzes im Band leuchtet kurz. */
  leuchte(wort) {
    const { gold, zurueck } = FUEHRUNG.wort;
    for (const a of wort.getAnimations()) a.cancel();
    wort.animate([{ color: '#ffd98a' }, { color: '#ffd98a', offset: gold / (gold + zurueck) }, {}], gold + zurueck);
  },
  /** Eine Geste der Kamera (Ziehen, Zoomen): beendet den Hinweis nebenbei zur Kamera, weit genug gedreht den Schritt dazu. */
  kamera() {
    this.wisch?.remove();
    if (this.nebenbei.includes('kamera')) this.nutze('kamera');
    if (this.aktuell()?.weiter !== 'kamera' || !this.los) return;
    if (verdreht({ theta: cameraRig.goalTheta, phi: cameraRig.goalPhi }, KAMERAWERTE.schritt) && this.ereignis({ art: 'kamera' })) sicht.rufe();
  },
  /** Neustart der Übung (restartLevel), vor dem neuen Brett. */
  neustart() {
    this.neustarten = true;
    halten.vorbei();
  },
  nutze(n) {
    if (n === 'kamera') this.kameraBenutzt = true;
    this.benutzt.add(n);
    this.nebenbei = this.nebenbei.filter((m) => m !== n);
    this.zeichneBand();
  },
  /** Gelöst: Schritte und Hinweise nebenbei entfallen, Band, Abdunkeln und Hand gehen weich. */
  beenden() {
    this.fertig = true;
    wuermchen?.sitzen(true, true);
    this.wechselt = this.satzWechselt = this.satzHaelt = this.hand = false;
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
    this.waldStart();
    this.zeichneBand();
    this.zeigeHand();
    this.zeichneBild();
    this.anflugMitEbene();
  },
  /**
   * Nach dem Fall ins Level und aus Menü und Übersicht zurück blendet die ganze Ebene erst nach einem Verzug ein
   * (story.imFall, Animation «ebene»): Anflug und Schleife der Hand beginnen mit ihr. Sonst wäre der Anflug vorbei,
   * bevor man die Hand sieht, und sie stiege mitten in der Schleife ein. Ist der Verzug vorbei, läuft sie, wie sie läuft.
   */
  anflugMitEbene() {
    if (!this.hand) return;
    const ebene = this.bild.getAnimations().filter((a) => a.id === 'ebene').pop();
    const noch = ebene ? ebene.effect.getTiming().delay - ebene.currentTime : 0; // ms, bis sie einblendet
    if (noch > 0) for (const a of this.handEl.getAnimations({ subtree: true })) a.currentTime = -noch;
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
    if (this.wald?.steht) { this.zeichneWaldsatz(this.wald.satz); return; }
    const b = this.bandTeile(), schritte = this.schritte;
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
    if (welle3('waldsatz')) b.el.classList.remove('wald', 'oben');
    b.zeile.classList.toggle('wechsel', this.satzWechselt && !this.satzHaelt);
    if (!this.satzWechselt) {
      const s = this.aktuell();
      b.satzSchluessel = s.text;
      b.knopf.hidden = s.weiter !== 'erklaerung';
      if (welle3('bandzeile') || welle3('weiter-unten')) b.el.classList.toggle('mit-weiter', !b.knopf.hidden); // CSS
      b.schritt = this.schritt;
    } else if (b.knopf.contains(document.activeElement)) b.knopf.blur();
    // ab: erst, wenn so viele Schritte der Übung geschafft sind, zusammen mit dem Satz des nächsten
    b.nebenSchluessel = this.nebenbei.map((n) => NEBENBEI[n]).filter((h) => !(h.ab > b.schritt)).map((h) => h.text);
    this.bandTexte();
  },
  /**
   * Der Satz im Bergwald: derselbe Kasten, nur mit dem Satz (Klasse wald). Unten steht er wie in den Übungen; deckte er
   * dort die Platte zu (die Level nutzen auch ihre untersten Reihen), oben unter der Kopfzeile (oben).
   */
  zeichneWaldsatz(satz) {
    const b = this.bandTeile(), { el } = b, h = canvasEl.clientHeight;
    b.zeile.classList.remove('wechsel');
    b.knopf.hidden = true;
    b.satzSchluessel = satz.text;
    b.nebenSchluessel = [];
    this.bandTexte();
    el.classList.remove('oben', 'mit-weiter');
    el.classList.add('wald');
    camera.updateMatrixWorld();
    // hinten samt der Höhe eines Steins (1), vorn samt der Dicke der Platte
    const ecken = (y) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => (1
      - _fzMitte.set(x * PLATE / 2, y, z * PLATE / 2).project(camera).y) / 2 * h);
    const K = b.zeile.parentElement.getBoundingClientRect(), { abstand } = FUEHRUNG.wald, kopf = $('hud').getBoundingClientRect().bottom / SEITE;
    if (satzLage({ kasten: { oben: K.top / SEITE, hoehe: K.height / SEITE }, kopf, abstand,
      platte: { oben: Math.min(...ecken(1)), unten: Math.max(...ecken(-PLATE_THICK)) } }) === 'oben') {
      el.style.setProperty('--band-oben', `${kopf + abstand}px`);
      el.classList.add('oben');
    }
    el.classList.remove('aus');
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
      this.trenneGeste(b, text);
    }
    const neben = (b.nebenSchluessel ?? []).map((s) => t(s, { touch: IS_TOUCH })).join(' ');
    if (b.neben.textContent !== neben) b.neben.textContent = neben;
    b.neben.hidden = !neben;
  },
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
    this.rezeptFuer = null;
    if (zeigt) {
      const am = (z) => this.board.elements.find((el) => zelleVon(el) === z);
      this.zeigeKegel((this.wechselt ? this.vorige : schrittZellen(s)).map(am).filter(Boolean));
      // ein Ziel, auf das als Nächstes der Lichtkegel geht, bleibt dazu ausgespart: Sonst würde es dazwischen dunkler
      this.zeigeZiele((this.wechselt ? this.vorigeZiele : [...schrittZiele(s),
        ...this.vorigeZiele.filter((z) => schrittZellen(s).includes(z))]).map(am).filter(Boolean));
      // ?w3=rezept-bleibt: Das Antippen in Schritt 1 hat es geöffnet; bis zu seiner Erklärung geht es nicht mehr zu
      const bleibt = welle3('rezept-bleibt') && (s.rezeptBleibt || (s.rezept && this.schritte[this.schritt - 1]?.rezeptBleibt));
      if (bleibt) this.rezeptFuer = am(bleibt) ?? null;
      else if (s.rezept && !this.wechselt) this.rezeptFuer = am(schrittZellen(s)[0]) ?? null;
    } else if (aus) this.zeigeKegel([], true);
    if (!this.rezeptFuer) rezept.halte(null); // offen hält es platziere
    const geste = zeigt && !this.wechselt ? schrittGeste(s) : null;
    const hand = geste && this.hand ? this.kegel[0]?.el ?? null : null;
    const art = !hand ? '' : geste === 'tippen' ? 'tippen' : IS_TOUCH ? 'halten' : 'rechtsklick';
    if (hand) this.handEl.classList.toggle('schleife', this.schleift()); // beginnt sie damit, läuft sie von vorn (CSS)
    this.wechsleHand(hand, art, aus);
    const dunkel = zeigt && (this.wechselt ? this.vorigeArt : s.weiter) !== 'kamera'; // die Sicht: alles hell
    this.bild.classList.toggle('dunkel', dunkel);
    wuermchen?.hinter(dunkel ? FUEHRUNG.kegel.dunkel : 0);
    this.sichtbar = zeigt;
    if (zeigt) {
      this.bild.style.display = '';
      this.platziere();
    }
    if (aus) this.bild.style.display = 'none';
    // gelöst: Abdunkeln und Kegel blenden aus (CSS), danach ist die Ebene weg
    else if (!zeigt) this.ausUhr = setTimeout(() => { this.bild.style.display = 'none'; this.zeigeKegel([], true); }, 700);
  },
  /** Die Hand kommt mit einem Anflug (CSS) und geht weich; sofort: gleich weg (Menü, neues Brett). */
  wechsleHand(hand, art, sofort) {
    const el = this.handEl;
    const weg = () => {
      this.handWeg?.cancel();
      this.handWeg = this.handZiel = null;
      // erst ihre Form (CSS: display je Form), dann das Ganze: Unter einer verborgenen Hand rechnet Chrome den Stil der
      // Teile nicht neu, ihre Bewegung liefe weiter, und die nächste Hand derselben Form stünde mittendrin, ohne Anflug
      el.dataset.art = '';
      if (el.style.display !== 'none') void el.getBoundingClientRect();
      el.style.display = 'none';
    };
    if (hand) {
      if (this.handWeg) weg(); // sie ging gerade: von vorn
      this.handZiel = hand;
      if (el.dataset.art !== art) el.dataset.art = art;
      el.style.display = '';
    } else if (sofort || el.style.display === 'none') weg();
    else if (!this.handWeg) { // sie bleibt bis zuletzt an ihrem Element
      // drückt der Spieler gerade, ist sie schon weg (CSS, #fuehrung.drueckt) und bleibt es
      const von = getComputedStyle(el).opacity;
      this.handWeg = el.animate([{ opacity: von }, { opacity: 0 }], { duration: FUEHRUNG.handAus, fill: 'forwards' });
      this.handWeg.onfinish = weg;
    }
  },
  /**
   * Lichtkegel auf die Elemente ziele: ein neuer Satz wächst auf (CSS), derselbe bleibt stehen, der alte geht weich.
   * sofort (mit leerem ziele: Menü, neues Brett, nach dem Lösen): Alles, was das Abdunkeln ausspart, ist gleich weg,
   * auch was gerade noch geht (gehende) und die Ziele (zeigeZiele).
   */
  zeigeKegel(ziele, sofort = false) {
    if (sofort) {
      for (const k of [...this.gehende, ...this.ziele]) this.nimmKegel(k);
      this.ziele = [];
    }
    const key = ziele.map((el) => el.id).join();
    if (key === this.kegelZellen) return;
    this.kegelZellen = key;
    for (const k of this.kegel) if (sofort || FIXED_TIME !== null) this.nimmKegel(k); else this.blendeKegel(k);
    const loecher = this.bild.querySelector('.fz-loecher'), scheine = this.bild.querySelector('.fz-scheine');
    this.kegel = ziele.map((el) => {
      const loch = this.kegelTeil('fz-loch'), schein = this.kegelTeil('fz-schein');
      loecher.append(loch);
      scheine.append(schein);
      return { el, loch, schein, x: 0, y: 0, r: 0 };
    });
    sceneLoop.wake();
  },
  /** Ein Kreis vom Halbmesser 1 mit dem Verlauf (baueBild) in einer Gruppe, die ihn an seinen Platz stellt (platziere). */
  kegelTeil(verlauf) {
    const ns = this.bild.namespaceURI, g = document.createElementNS(ns, 'g'), c = document.createElementNS(ns, 'circle');
    c.setAttribute('r', '1');
    c.setAttribute('fill', `url(#${verlauf})`);
    c.setAttribute('class', 'fz-kegel');
    g.append(c);
    return g;
  },
  /**
   * Die Elemente ziele bleiben so hell wie ohne Führung. Das Abdunkeln spart genau ihren Umriss aus: kein
   * Kegel, kein Schein, kein Rand. Zu Beginn der Übung gleich, sonst weich (CSS).
   */
  zeigeZiele(ziele) {
    if (ziele.length === this.ziele.length && ziele.every((el, i) => this.ziele[i].el === el)) return;
    const alte = this.ziele;
    this.ziele = ziele.map((el) => alte.find((k) => k.el === el) ?? this.neuesZiel(el));
    for (const k of alte) if (!this.ziele.includes(k)) if (FIXED_TIME !== null) this.nimmKegel(k); else this.blendeKegel(k);
    sceneLoop.wake();
  },
  neuesZiel(el) {
    const loch = document.createElementNS(this.bild.namespaceURI, 'g'), pfad = document.createElementNS(this.bild.namespaceURI, 'path');
    pfad.setAttribute('class', 'fz-ziel');
    if (!this.bild.classList.contains('dunkel')) pfad.style.animation = 'none';
    loch.append(pfad);
    this.bild.querySelector('.fz-loecher').append(loch);
    return { el, loch, schein: null, umriss: this.umriss(game.objects.get(el.id)), d: '' };
  },
  /**
   * Die äussersten Punkte des Modells obj, je Teil (Sockel, Drehteil, Stein) { traeger, punkte }, in den Koordinaten des
   * Trägers. Der Stein eines Kristalls dreht sich dauernd: Hier ist er rund, und sein Träger ist das Modell.
   */
  umriss(obj) {
    const { gem, pivot } = obj.userData, teile = new Map(), v = _fzMitte, m = new THREE.Matrix4();
    obj.updateMatrixWorld(true);
    obj.traverseVisible((netz) => {
      if (!netz.isMesh || !netz.material.visible || netz.material.blending === THREE.AdditiveBlending) return;
      let teil = netz;
      while (teil !== obj && teil !== gem && teil !== pivot) teil = teil.parent;
      if (!teile.has(teil)) teile.set(teil, []);
      const ecken = netz.geometry.attributes.position, punkte = teile.get(teil);
      m.copy(teil.matrixWorld).invert().multiply(netz.matrixWorld);
      for (let i = 0; i < ecken.count; i++) punkte.push(v.fromBufferAttribute(ecken, i).applyMatrix4(m).toArray());
    });
    return [...teile].map(([teil, punkte]) => {
      if (teil !== gem) return { traeger: teil, punkte: stuetzpunkte(punkte) };
      const rund = [0, 1, 2, 3].flatMap((k) => { // acht Facetten: vier Stellungen dazwischen
        const c = Math.cos(k * Math.PI / 16), s = Math.sin(k * Math.PI / 16);
        return punkte.map(([x, y, z]) => [x * c + z * s, y, z * c - x * s]);
      });
      return { traeger: obj, stein: gem, punkte: stuetzpunkte(rund) };
    });
  },
  /**
   * Ein alter Lichtkegel (oder ein Ziel) geht: Er schrumpft und wird dunkel, bis zuletzt an seinem Element (platziere),
   * mit allem, was darauf liegt (ein Puls, pulse).
   */
  blendeKegel(k) {
    const { dauer, klein } = FUEHRUNG.kegelAus;
    const weg = { opacity: 0, ...(k.umriss || wenigerBewegung() ? {} : { transform: `scale(${klein})` }) };
    this.gehende.push(k);
    for (const c of [k.loch, k.schein].flatMap((g) => [...g?.children ?? []])) {
      c.animate([{}, weg], { duration: dauer, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => this.nimmKegel(k);
    }
  },
  nimmKegel(k) {
    k.loch.remove();
    k.schein?.remove();
    this.gehende = this.gehende.filter((g) => g !== k);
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
        <radialGradient id="fz-puls"><stop offset="0" stop-color="#ffe6b0" stop-opacity="0.16"/>
          <stop offset="${k.innen}" stop-color="#ffd98a" stop-opacity="0.3"/>
          <stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
        <mask id="fz-maske" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <rect class="fz-flaeche-maske" width="100%" height="100%" fill="#fff"/><g class="fz-loecher"></g></mask>
      </defs>
      <rect class="fz-dunkel" width="100%" height="100%" mask="url(#fz-maske)" style="--fz-dunkel: ${k.dunkel}"/>
      <g class="fz-scheine"></g>
      <g class="fz-hand">
      <g class="fz-tippen"><circle class="fz-welle" r="22"/><g transform="rotate(-18)">${finger}</g></g>
      <g class="fz-halten"><circle class="fz-ring" pathLength="100"/>
        <g transform="rotate(-18)">${finger}</g></g>
      <g class="fz-rechtsklick"><circle class="fz-welle" r="22"/><g transform="translate(6 6)">
        <path class="fz-maus" d="M0 12A12 12 0 0 1 24 12V26A12 12 0 0 1 0 26Z"/>
        <path class="fz-taste" d="M12 0A12 12 0 0 1 24 12V14H12Z"/><path class="fz-maus" d="M12 0V14H0V12A12 12 0 0 1 12 0Z"/></g></g>
    </g></svg>`;
    this.bild = tmp.firstElementChild;
    this.handEl = this.bild.querySelector('.fz-hand');
    this.handEl.style.display = 'none';
    if (welle3('aufsetzring')) { // auch ihr Ring füllt sich auf seiner Bahn, im Takt des echten (w3-p9a.css)
      const ring = this.bild.querySelector('.fz-ring'), bahn = ring.cloneNode();
      bahn.setAttribute('class', 'fz-ring fz-bahn');
      ring.after(bahn);
    }
    this.bild.classList.add(...halten.svg.classList);
    document.body.insertBefore(this.bild, halten.svg); // über der Szene, unter dem Füllring (sonst dunkelte sie ihn ab)
  },
  /**
   * Wo die Hand des nächsten Schritts liegen wird, als Kreis { x, y, r } in Pixeln des Canvas (null: keine): Tippt man
   * einen Kristall an, schaltet das den Schritt weiter, und sein Rezept (rezept.js) lässt ihr den Platz frei.
   */
  naechsteHand() {
    const s = this.aktiv() ? this.schritte[this.schritt + 1] : null;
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
  /** Der Umriss eines Ziels k im Bild, je Teil eine Hülle; der Stein schwebt (dass er beim Treffer kurz wächst, sieht man nicht). */
  platziereZiel(k, w, h, rund) {
    const v = _fzMitte;
    const d = k.umriss.map(({ traeger, stein, punkte }) => {
      const im = punkte.map(([x, y, z]) => {
        v.set(x, y + (stein?.position.y ?? 0), z).applyMatrix4(traeger.matrixWorld).project(camera);
        return [rund((v.x + 1) / 2 * w), rund((1 - v.y) / 2 * h)];
      });
      return `M${huelle(im).map((p) => p.join(' ')).join('L')}Z`;
    }).join('');
    if (d === k.d) return;
    k.d = d;
    k.loch.firstElementChild.setAttribute('d', d);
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
    const rechts = _fzRechts.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    const rund = (x) => Math.round(x * 2) / 2;
    if (this.rezeptFuer && !story.running) rezept.halte(this.rezeptFuer); // erst, wenn die Kamera steht (aus dem Menü)
    for (const k of [...this.kegel, ...this.ziele, ...this.gehende]) {
      const obj = game.objects.get(k.el.id);
      if (!obj) continue;
      if (k.umriss) { this.platziereZiel(k, w, h, rund); continue; }
      const p = this.bildpunkt(obj, FUEHRUNG.kegel.hoehe);
      // Halbmesser im Bild: ein Punkt um radius nach rechts (in der Ebene des Bildschirms) neben der Mitte
      const v = obj.getWorldPosition(_fzMitte);
      v.y += FUEHRUNG.kegel.hoehe * obj.scale.x;
      v.addScaledVector(rechts, (k.radius ?? FUEHRUNG.kegel.radius) * Math.max(obj.scale.x, 0.01)).project(camera);
      const r = Math.max(4, rund(Math.hypot((v.x + 1) / 2 * w - p.x, (1 - v.y) / 2 * h - p.y)));
      const x = rund(p.x), y = rund(p.y);
      if (x === k.x && y === k.y && r === k.r) continue;
      Object.assign(k, { x, y, r });
      const t = `translate(${x} ${y}) scale(${r})`;
      k.loch.setAttribute('transform', t);
      k.schein?.setAttribute('transform', t);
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

export { FUEHRUNG, fuehrung };
