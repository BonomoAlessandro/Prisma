// Oberfläche: Kopfzeile, kleine Schaltflächen, «Level gelöst», Startbildschirm (Ticket 04 von .scratch/umbau/, bis
// dahin in index.html).
import { rezept } from '../rezept.js';
import { FUEHRUNG, fuehrung } from '../fuehrung.js';
import { nextFrame, ruhe, sceneLoop } from '../szene.js';
import { game } from '../brett/feld.js';
import { hellerHimmel } from '../brett/brett.js';
import { audio } from '../ton.js';
import { CUBE_START, fillTier, flow, restartLevel } from '../levelfluss.js';
import { $, IS_TOUCH } from './dom.ts';
import { story, vorwaermenVorStart } from '../geschichte/geschichte.js';
import { wagen } from '../geschichte/daten.js';
import { LEVELS, TUTORIAL_COUNT } from '../../logik.js';
import { beiSprachwechsel, levelTitel, t } from '../../texte/sprache.js';
import { FIXED_TIME, wenigerBewegung } from '../konfiguration.ts';
import { welle3 } from '../welle3.js';
import { skyTheme } from '../himmel/skybox.js';
import { knopfwerk } from './knopf.js';
import { ABSCHLUSS, wagenTakte } from '../../oberflaechenplan.js';
import { welle3 } from '../welle3.js';

/** Sekunden als m:ss bzw. h:mm:ss. */
function formatDuration(seconds) {
  const s = Math.floor(seconds), pad = (n) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

/** Bereich ein-/ausblenden; versteckt ist er auch für Tastatur und Screenreader weg (inert). */
function setShown(el, shown) {
  el.classList.toggle('hidden', !shown);
  el.inert = !shown;
  if (!shown && el.contains(document.activeElement)) document.activeElement.blur();
}

/** Der Seitenstart (seitenstart, am Ende des Scripts) hat alles aufgebaut und die Programme der Szene angestossen: Erst
 * dann beginnt die Enthüllung (ui.init), seine Stücke fielen sonst als Rucke in sie */
let markSeitenstart;
const seitenstartAngestossen = new Promise((resolve) => { markSeitenstart = resolve; });

/**
 * Intro ruhig: Strahl, Schriftzug, Farbfächer und Texte sind eingeblendet (CSS #intro: „Klicken zum Starten“ endet
 * 2,9 + 1,2 s nach Beginn der Enthüllung, danach pulsiert es nur noch langsam). Bis dahin ist keine Stelle ruhig (ruhe):
 * Eine Skybox wartet mit dem Übersetzen, Hochladen und ersten Zeichnen (siehe createPanoramaSky), ebenso das Vorwärmen
 * von Menü und Bühne und der Ton: Schon ein einzelnes ausgelassenes Bild sah man als Ruck in der langsamen Enthüllung.
 * Vorher laufen Dekodieren (Worker), Netz und Ebenen in Häppchen. Ohne Intro (?nointro) sofort.
 */
const INTRO_REVEAL_MS = 4200;
/**
 * Ab wann ein Tipp startet (ms ab .go): heute am Ende der Enthüllung; mit dem Startbild der Welle 3 (startbild), sobald
 * der Polarstern steht: Der Rest des Sternbilds und der Hinweis kommen noch, niemand muss auf sie warten.
 */
const BEREIT_MS = 2900, BEREIT_STARTBILD_MS = 2600;
/** einladung-frueh: Etwas vorher macht der volle Strahl dem Hinweis Platz (ms ab .go) */
const BALD_MS = 2300;
/** Dann ist die Enthüllung des Startbilds ganz vorbei (ms ab .go, der Hinweis ist da): Das Sternbild gibt seine Ebenen ab */
const RUHT_MS = 5800;
/** Beim Start gehen einzelne Teile vor dem Grund (gehtVoraus): der Polarstern samt Strahl (startbild), die Schrift (ein-titel) */
const VORAUS_MS = 250;
/** Vom Start zum Menü ohne zwei Schriftzüge (ein-titel), in ms: Der Kopf des Menüs kommt nach kopf (dann ist der
 * Startbildschirm unter 10 Prozent) in ein. */
const EIN_TITEL = { kopf: 800, ein: 300 };
let markIntroCalm;
const introCalm = new Promise((resolve) => { markIntroCalm = resolve; });

/**
 * Auftritt der Glaskarte «Gelöst» in ms (Wege, Kurven und Takte der Teile: oberflaeche.css): ab wann die Drehungen zählen
 * (am Abschluss einer Welt: abschluss), wie lange; aufbau: so lange kommt am
 * Abschluss etwas dazu; blitz: ab dann hat der neue Stern geblitzt; heben: so lange hebt sie sich; weg: danach ist sie aus.
 */
const KARTE = { zahlen: 120, abschluss: 200, zaehlen: 300, aufbau: 500, blitz: 520, heben: 450, weg: 300 };
const TAKT = welle3('abschluss-takt'); // Abschluss einer Welt gestaffelt (ABSCHLUSS, Verzögerungen in w3-p11.css)
if (TAKT) Object.assign(KARTE, { abschluss: ABSCHLUSS.zahlen, aufbau: ABSCHLUSS.aufbau, blitz: ABSCHLUSS.blitz + ABSCHLUSS.scheitel });
/**
 * Der Kleine Wagen auf der Karte (wagenBild): 96 × 39 Punkte, massstab: Pixel je Einheit seiner Form. So, wie sie ist,
 * wäre er bei 96 Breite 55 hoch, und die Karte stiesse an die Brettkante; darum um neigung (Grad) gekippt. sterne: Radius
 * schlafend, wach; hof: um den neuen.
 */
const WAGENBILD = { massstab: 0.8, neigung: -8, sterne: [1.7, 2.4], hof: 13 };
/** Eine Raute der Kopfzeile wächst beim Treffer einmal: auf das gross-Fache und zurück, in ms zusammen. */
const RAUTE = { gross: 1.5, ms: 420 };

const ui = {
  hud: $('hud'), kicker: $('hud-kicker'), title: $('hud-title'), tier: $('hud-tier'), goal: $('hud-goal'),
  ziele: $('hud-ziele'), grad: $('hud-grad'), sub: $('hud-sub'),
  controls: $('controls'), sound: $('btn-sound'),
  solved: $('solved'), solvedWagen: $('solved-wagen'), solvedSatz: $('solved-satz'), solvedMsg: $('solved-msg'), solvedBest: $('solved-best'), solvedStats: $('solved-stats'),
  next: $('btn-next'), overview: $('btn-overview'),
  intro: $('intro'),
  canStart: false, // „Klicken zum Starten“ ist da (siehe init)
  hudIndex: null,  // die Kopfzeile zeigt dieses Level (showHud); ein Wechsel der Sprache schreibt sie neu
  ziel: [0, 0],    // so viele Ziele leuchten, von so vielen (showGoal)
  geloest: null,   // «Gelöst» zeigt(e) { index, stats } (showSolved)
  // je Kristall eine Raute; voll: so viele sind gefüllt, still und brett: rautenLeer
  rauten: { wort: $('hud-rauten').firstElementChild, reihe: $('hud-rauten').lastElementChild, voll: 0, still: 0, brett: null },
  baut: 0,         // Karte «Gelöst»: Uhr des Aufbaus am Abschluss einer Welt, 0: keiner läuft

  init() {
    $('btn-restart').addEventListener('click', () => restartLevel());
    this.sound.addEventListener('click', () => this.toggleSound());
    $('btn-menu').addEventListener('click', () => story.toMenu());
    this.overview.addEventListener('click', () => story.toOverview());
    this.next.addEventListener('click', () => this.advance());
    this.intro.addEventListener('click', () => this.start());
    if (welle3('tippantwort')) this.intro.addEventListener('pointerdown', (e) => this.tippAntwort(e), { passive: true });
    this.intro.querySelector('.start span').textContent = t('start.tippen', { touch: IS_TOUCH });
    this.updateSound();
    beiSprachwechsel(() => this.sprachwechsel());
    // Enthüllung starten, sobald die Schrift geladen ist (spätestens nach 0,8 s), ohne auf die Szene zu warten (Ticket 03
    // der Leistung). Kein sichtbares Bild: Die Szene liegt hinter dem deckenden Startbildschirm und wird davor nur einmal
    // gezeichnet (aufwaermen; was das erste Bild bei three einrichtet, hielte sonst die Enthüllung an). Sind ihre Shader
    // dann noch nicht übersetzt (compileParallel im Hintergrund), zeichnet sie erst nach der Enthüllung (introCalm,
    // sceneLoop.mayDraw)
    const until = (promise, ms) => Promise.race([promise, new Promise((r) => setTimeout(r, ms))]);
    // (nach zwei Bildern: Ist die Schrift schon da, ehe die Seite fertig geladen hat, fiele der lange erste Frame sonst
    // in die Enthüllung; davor Menü und Bühne vorwärmen, vorwaermenVorStart). Der Seitenstart läuft in Stücken (Ticket 10
    // der Leistung): auch auf ihn warten
    Promise.all([until(document.fonts?.ready, 800), seitenstartAngestossen]).then(nextFrame).then(nextFrame)
      .then(() => vorwaermenVorStart().catch((e) => console.error(e))).then(() => {
      sceneLoop.aufwaermen();
      this.intro.classList.add('go');
      // reduzierte Bewegung: die Animationen sind gleich fertig (CSS), also nicht warten
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (welle3('startbild')) {
        const steht = still || FIXED_TIME !== null; // alles gleich im Endzustand (CSS)
        this.intro.classList.toggle('steht', steht);
        setTimeout(() => this.intro.classList.add('ruht'), steht ? 0 : RUHT_MS);
      }
      if (welle3('einladung-frueh')) setTimeout(() => this.intro.classList.add('bald'), BALD_MS);
      setTimeout(markIntroCalm, still ? 0 : INTRO_REVEAL_MS);
      introCalm.then(() => { sceneLoop.calm = ruhe.calm = true; sceneLoop.wake(); }); // was liegen blieb, jetzt
      // „Klicken zum Starten“ am Ende der Enthüllung (2,9 s: der Strahl ist verglüht), ohne auf den Himmel dahinter zu
      // warten: Er ist hinter dem deckenden Startbildschirm nicht zu sehen und lädt an ruhigen Stellen fertig (ruhe)
      setTimeout(() => {
        this.canStart = true;
        this.intro.classList.add('ready');
      }, still ? 0 : welle3('startbild') ? BEREIT_STARTBILD_MS : BEREIT_MS);
    });
    // Ton freischalten, sobald der Spieler irgendwo interagiert (Autoplay-Regeln der Browser)
    const unlock = (e) => { if (e.isTrusted) audio.unlock(); }; // synthetische Ereignisse (Tests) zählen nicht als Geste
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
  },

  /**
   * Kopfzeile. In Noas Geschichte zweistufig: klein der Kicker («Das Meer»), darunter der Name des Levels
   * («Brandung»), dann die Ziele als Rauten mit dem Grad dahinter («Ziele ◆◇◇ · ●●○○ Mittel»); im Dorf der Kicker mit der
   * Übung («Im Dorf · Übung 2 von 4») und kein Grad (der Satz des laufenden Schritts steht im Band unten, fuehrung). Ein
   * Level ausserhalb der Geschichte (Testschnittstelle zeige) in einer Stufe ohne Kicker: Titel oder Name mit dem Grad
   * dahinter, darunter die Ziele, im Tutorial der erste Schritt, im Würfel der Hinweis.
   */
  showHud(index) {
    const lvl = LEVELS[index];
    this.hud.classList.toggle('tutorial', !!lvl.tutorial || lvl.dim === 3);
    this.hud.classList.toggle('geschichte', story.drives(index)); // zweistufig (CSS)
    this.hud.classList.toggle('hell', hellerHimmel(skyTheme.current)); // dort trägt der Schleier nicht dichter auf (CSS)
    this.overview.hidden = !story.drives(index); // die Übersicht gibt es nur in einem Level der Geschichte
    this.hudIndex = index;
    this.hudTexte(index);
    this.rautenLeer();
    this.showGoal(0, game.board.elements.filter(e => e.type === 'target').length);
    // unter dem offenen Menü nicht (ein Level, das beim Öffnen gerade wechselte, wächst dahinter fertig heraus)
    this.hud.classList.toggle('hidden', story.choosing);
    if (story.choosing) fuehrung.verbergen(); else fuehrung.zeigen();
  },
  /** Die Texte der Kopfzeile zum Level index: Kicker, Titel, Grad, Unterzeile (showHud, Wechsel der Sprache). */
  hudTexte(index) {
    const lvl = LEVELS[index], { kicker, titel } = story.drives(index) ? story.hudText(index) : { kicker: '' };
    this.kicker.textContent = kicker; // ausserhalb der Geschichte leer: sonst bliebe die alte Sprache stehen
    this.kicker.hidden = !story.drives(index);
    fillTier(this.tier, lvl);
    fillTier(this.grad, {}); // verborgen und leer (sonst stünde dort der Grad eines früheren Levels, alte Sprache)
    // eine Übung ausserhalb der Führung zeigt ihren ersten Schritt (Testschnittstelle zeige)
    const hinweis = () => (lvl.schritte ? t(lvl.schritte[0].text, { touch: IS_TOUCH }) : '');
    if (story.drives(index)) {
      this.title.textContent = titel;
      this.tier.hidden = true; // der Grad steht hinter den Zielen
      fillTier(this.grad, lvl); // eine Übung im Dorf hat keinen
      this.sub.replaceChildren();
      // geführt: der Satz des Schritts steht im Band unten (fuehrung.zeichneBand, seit .scratch/tutorial-neu/)
      if (lvl.tutorial && !fuehrung.fuehrt(index)) { // Übung im Dorf ohne Führung: ihr erster Schritt in der Unterzeile
        const h = document.createElement('span');
        h.className = 'hinweis';
        h.textContent = hinweis();
        this.sub.append(h);
      }
    } else if (lvl.dim === 3) {
      this.title.textContent = t('kopf.wuerfel', { n: index - CUBE_START + 1, N: LEVELS.length - CUBE_START,
        titel: levelTitel(lvl) });
      this.sub.textContent = lvl.hint ?? '';
    } else if (lvl.tutorial) {
      this.title.textContent = t('kopf.tutorial', { n: index + 1, N: TUTORIAL_COUNT, titel: levelTitel(lvl) });
      this.sub.textContent = hinweis();
    } else {
      this.title.textContent = levelTitel(lvl);
      this.sub.textContent = '';
    }
  },
  /** Wie viele Ziele schon in ihrer Farbe leuchten – macht die Aufgabe in jedem Level sichtbar. */
  showGoal(lit, total) {
    this.ziel = [lit, total];
    const text = t('kopf.ziele', { n: lit, N: total });
    if (this.ziele.textContent !== text) this.ziele.textContent = text;
    this.goal.classList.toggle('done', lit === total); // hellt nur die Ziele auf, der Grad hat seine eigene Farbe
    this.rautenZeigen(lit, total);
  },
  /**
   * Je Kristall eine Raute statt der Ziffern; sie zählen von links und gehören keinem bestimmten Kristall.
   * «Ziele 0 / 3» bleibt für Bildschirmleser daneben stehen (CSS). Hier alle leer, neu gebaut und darum ohne Übergang
   * (showHud). still: so viele füllen sich ohne Wachsen, wenn dasselbe Brett wiederkommt (aus Menü oder Übersicht).
   */
  rautenLeer() {
    const r = this.rauten;
    r.still = r.brett === game.board ? r.voll : 0;
    r.brett = game.board;
    r.voll = 0;
    r.reihe.replaceChildren();
  },
  /**
   * Die Rauten zum Stand der Ziele: Bei einem Treffer wächst die letzte neu gefüllte einmal. Vor der ersten Drehung
   * nicht: Ein Ziel, das schon beim Beginn des Levels leuchtet, ist kein Treffer des Spielers.
   */
  rautenZeigen(lit, total) {
    const r = this.rauten, wort = t('kopf.zieleWort');
    if (r.wort.textContent !== wort) r.wort.textContent = wort;
    while (r.reihe.childElementCount < total) r.reihe.append(document.createElement('i'));
    if (lit === r.voll) return;
    const rauten = [...r.reihe.children];
    rauten.forEach((el, k) => el.classList.toggle('voll', k < lit));
    if (lit > Math.max(r.voll, r.still) && game.stats.turns && !wenigerBewegung() && FIXED_TIME === null) {
      rauten[lit - 1].animate([{ scale: 1 }, { scale: RAUTE.gross, offset: 0.4 }, { scale: 1 }], { duration: RAUTE.ms, easing: 'ease-in-out' });
    }
    r.voll = lit;
    if (lit) r.still = 0;
  },
  hideHud() { this.hud.classList.add('hidden'); fuehrung.verbergen(); rezept.aus(); },
  /**
   * «Gelöst» weg und die Kopfzeile im Levelwechsel, der gleich wieder eine zeigt (changeLevel mit Zeitplan):
   * Sie bleibt stehen, und showHud schreibt sie um. Nur mit dem Band der Führung blendet sie aus und ein, und auf dem
   * Handy quer, wo «Gelöst» sie ersetzt hat (CSS, is-solved): Sonst erschiene dort kurz noch der alte Titel.
   */
  wechsel() {
    const ersetzt = this.solvedVisible() && matchMedia('(max-height: 500px)').matches;
    this.hideSolved();
    if (ersetzt || fuehrung.fuehrt(game.levelIndex)) this.hideHud(); else rezept.aus();
  },

  /**
   * Meldung nach dem Lösen, mit Zeit und Drehungen. In der Geschichte sagt sie, wie es weitergeht (story.solvedText),
   * und „Weiter“ führt dorthin; ausserhalb der Geschichte (Testschnittstelle) gibt es kein „Weiter“. Eine neue
   * Bestmarke (flow.record, Entscheid 24) steht darunter, die Zahl dazu leuchtet auf. Unter dem offenen Menü oder der
   * Übersicht nicht: Wer mitten im Lösungsmoment dorthin geht, sieht sie, wenn er ins Level zurückkehrt (story.resume).
   * auftritt: Sie kommt aus der Feier (celebration.update) und hebt sich dann, sonst steht sie gleich.
   */
  showSolved(index, stats, { auftritt = false } = {}) {
    if (story.choosing) return;
    this.geloest = { index, stats };
    this.geloestTexte(index, stats);
    const inStory = story.drives(index);
    this.next.hidden = !inStory;
    if (inStory) story.preloadNext();
    setShown(this.solved, true);
    document.body.classList.add('is-solved'); // Handy quer: Meldung ersetzt die Kopfzeile
    this.karteZeigen(auftritt && !wenigerBewegung() && FIXED_TIME === null);
  },

  /* ---------- «Gelöst» als Glaskarte (Ticket 08 von .scratch/aussehen/) ---------- */

  /**
   * Texte der Karte zum Level index (showSolved, Sprachwechsel): links die Meldung, rechts zuerst die Drehungen,
   * dahinter klein die Zeit, darunter die Bestmarke und «Weiter». Ausserhalb der Geschichte nur die Meldung («Weiter»
   * ist dort verborgen, showSolved).
   */
  geloestTexte(index, stats) {
    const r = flow.record;
    const { stufe, satz, weiter, wagen: stern } = story.drives(index) ? story.solvedText()
      : { stufe: 'level', satz: t('geloest.level'), weiter: t('geloest.weiter'), wagen: null };
    const teil = (klasse, text) => Object.assign(document.createElement('span'), { className: klasse, textContent: text });
    const wert = (klasse, ...teile) => {
      const el = teil(klasse, '');
      el.append(...teile.flatMap((x) => [x, ' ']).slice(0, -1)); // Leerzeichen für Screenreader
      return el;
    };
    const werte = [];
    this.zahl = null;
    if (stats && stufe !== 'dorf') {
      // die sichtbare Zahl zählt beim Auftritt hoch (karteZeigen); vorgelesen wird vom ersten Bild an der Endwert daneben
      const zahl = this.zahl = teil(r?.wenigerDrehungen ? 'num best' : 'num', stats.turns);
      zahl.setAttribute('aria-hidden', 'true');
      werte.push(wert('drehungen', zahl, teil('sr', stats.turns), teil('unit', t(stats.turns === 1 ? 'geloest.drehung' : 'geloest.drehungen'))));
      werte.push(' ', wert('zeit', teil('sr', t('geloest.zeit')),
        teil(r?.neueBestzeit ? 'num best' : 'num', formatDuration(stats.seconds))));
    }
    this.solvedStats.replaceChildren(...werte);
    // unter der Zeile, auf dem Handy quer in ihr (dort ohne Zeit und Drehungen), und für den Bildschirmleser (aria-live)
    this.solvedBest.textContent = stufe === 'dorf' ? '' : [r?.neueBestzeit && t('geloest.neueBestzeit'),
      r?.wenigerDrehungen && t('geloest.wenigerDrehungen')].filter(Boolean).join(' · ');
    this.solved.dataset.stufe = stufe;
    const abschluss = stufe === 'abschluss';
    this.solvedMsg.textContent = abschluss ? t('geloest.kurz') : satz;
    this.solvedSatz.textContent = abschluss ? satz : '';
    this.solvedSatz.hidden = !abschluss;
    this.solvedWagen.hidden = !stern;
    this.solvedWagen.innerHTML = stern ? this.wagenBild(stern) : '';
    this.next.textContent = weiter;
  },
  /**
   * Der Kleine Wagen als Sternbild: jede Linie, die noch nicht gezogene blass (wie auf der Sternkarte), wache Sterne
   * grösser; der eben erwachte (neu) steht in einem Hof, der beim Auftritt aufleuchtet (CSS). Gestaffelt (TAKT) trägt
   * jeder Stern seinen Verzug (--d), eine Linie den ihres späteren Sterns.
   */
  wagenBild({ wach, linien, neu }) {
    const { massstab: m, neigung, sterne, hof } = WAGENBILD, a = neigung * Math.PI / 180;
    const p = wagen.form.map(([x, y]) => [(x * Math.cos(a) - y * Math.sin(a)) * m, (x * Math.sin(a) + y * Math.cos(a)) * m]);
    const links = Math.min(...p.map((q) => q[0])), oben = Math.min(...p.map((q) => q[1])), f = (v) => v.toFixed(1);
    const ort = (k) => [p[k - 1][0] - links, p[k - 1][1] - oben], alle = p.map((_, i) => i + 1);
    const breit = Math.max(...alle.map((k) => ort(k)[0])), hoch = Math.max(...alle.map((k) => ort(k)[1]));
    const takte = TAKT ? wagenTakte(p.length, wach) : null, ab = (...k) => (takte ? `--d:${Math.max(...k.map((i) => takte[i - 1]))}ms` : '');
    const linie = (x, klasse) => {
      const [ax, ay] = ort(x[0]), [bx, by] = ort(x[1]);
      return `<line${klasse ? ` class="${klasse}"` : ''} style="--len:${f(Math.hypot(bx - ax, by - ay) + 1)}${takte ? `;${ab(...x)}` : ''}" x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}"/>`;
    };
    const kreis = (k, r, klasse, stil = '') => `<circle class="${klasse}" cx="${f(ort(k)[0])}" cy="${f(ort(k)[1])}" r="${r}"${stil}/>`;
    return `<svg viewBox="0 0 ${f(breit)} ${f(hoch)}" width="${f(breit)}" height="${f(hoch)}">`
      + '<defs><radialGradient id="karte-hof"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="0.3" stop-color="#cdd4ff" stop-opacity="0.45"/><stop offset="1" stop-color="#aab4ff" stop-opacity="0"/></radialGradient></defs>'
      + wagen.linien.map((x) => linie(x, 'geist')).join('')
      + linien.map((x) => linie(x, x.includes(neu) ? 'neu' : '')).join('')
      + (neu ? kreis(neu, hof, 'hof', ` style="fill:url(#karte-hof)${takte ? `;${ab(neu)}` : ''}"`) : '')
      + alle.map((k) => kreis(k, sterne[+wach.includes(k)], [wach.includes(k) && 'wach', k === neu && 'neu'].filter(Boolean).join(' '), takte ? ` style="${ab(k)}"` : '')).join('') + '</svg>';
  },
  /**
   * Die Karte steht: mit auftritt hebt sie sich, und die Drehungen zählen hoch; «Weiter» steht und wirkt ab dem
   * ersten Bild, auch am Abschluss, wo Wagen und Zahlen in Takten dazukommen: Die Knöpfe wirken auch mitten im
   * Aufbau, ein Tipp neben sie beendet ihn nur (tippBeendet). Der neue Stern blitzt nur beim ersten Lösen, nicht nach Neustart.
   */
  karteZeigen(auftritt) {
    clearTimeout(this.nachher);
    Object.assign(this.solved.style, { opacity: '', translate: '', animation: '' }); // karteHaelt
    this.karteFertig();
    this.hebtBis = auftritt ? performance.now() + KARTE.heben : 0;
    if (!auftritt) return;
    const { index, stats } = this.geloest, abschluss = this.solved.dataset.stufe === 'abschluss';
    this.solved.classList.add('auftritt');
    const blitz = abschluss && this.geblitzt !== index && !this.solvedWagen.hidden && !matchMedia('(max-height: 500px)').matches;
    this.solved.classList.toggle('blitz', blitz);
    if (blitz) Object.assign(this, { geblitzt: index, blitzBei: performance.now() + KARTE.blitz });
    if (abschluss) {
      addEventListener('pointerdown', this.tippBeendet, true);
      this.baut = setTimeout(() => this.aufbauAus(), KARTE.aufbau);
    }
    const bis = stats?.turns, ab = performance.now() + (abschluss ? KARTE.abschluss : KARTE.zahlen);
    const zaehle = () => {
      const k = Math.min(1, Math.max(0, (performance.now() - ab) / KARTE.zaehlen));
      this.zahlSteht(Math.round(bis * (1 - (1 - k) ** 3)));
      if (k < 1) this.zaehlt = requestAnimationFrame(zaehle);
    };
    if (this.zahl && bis) zaehle();
  },
  /** Ein Tipp neben die Knöpfe während des Aufbaus: Alles steht sofort, und das Brett bekommt den Tipp nicht. */
  tippBeendet(e) {
    if (e.target.closest?.('button')) return;
    e.stopImmediatePropagation();
    ui.karteFertig();
  },
  /** Der Aufbau des Abschlusses ist zu Ende (oder abgebrochen): Tippen aufs Brett wirkt wieder. */
  aufbauAus() {
    clearTimeout(this.baut);
    this.baut = 0;
    removeEventListener('pointerdown', this.tippBeendet, true);
  },
  /** Abgang mitten im Auftritt: Die Animation gäbe ihren Wert sonst in einem Bild ab, statt von ihm aus auszublenden. */
  karteHaelt() {
    const { opacity, translate } = getComputedStyle(this.solved);
    Object.assign(this.solved.style, { opacity, translate, animation: 'none' });
    void getComputedStyle(this.solved).opacity; // von hier aus blendet .hidden aus
  },
  /** Vor dem Blitz abgebrochen (Tipp, schnelles «Weiter»): Der neue Stern hat auf der Karte noch nicht geblitzt. */
  blitzPruefen() { if (performance.now() < this.blitzBei) Object.assign(this, { geblitzt: null, blitzBei: 0 }); },
  /** Hat der neue Stern auf der Karte zum eben gelösten Level geblitzt? Sonst blitzt er in der Leiste der Reise. */
  sternGezeigt() { return !!this.geloest && this.geblitzt === this.geloest.index; },
  /** Die sichtbare Zahl der Drehungen; geschrieben wird nur, was sich ändert. */
  zahlSteht(n) { if (this.zahl.textContent !== String(n)) this.zahl.textContent = n; },
  /** Endzustand der Karte: nichts zählt oder bewegt sich mehr. */
  karteFertig() {
    this.blitzPruefen();
    if (this.baut) this.aufbauAus();
    cancelAnimationFrame(this.zaehlt);
    this.solved.classList.remove('auftritt');
    if (this.zahl) this.zahlSteht(this.geloest.stats.turns);
  },
  /** Tipp aufs gelöste Brett: «Weiter» leuchtet auf und zeigt, wo es weitergeht. */
  weiterLeuchte() {
    if (!this.solvedVisible() || this.next.hidden) return;
    if (welle3('weiterruf')) { // wie im Band der Führung
      this.weiterRuf?.cancel();
      this.weiterRuf = fuehrung.rufe(this.next, { ...FUEHRUNG.weiter, ...FUEHRUNG.weiterKarte });
    } else knopfwerk.leuchte(this.next, 300);
  },
  hideSolved() {
    if (this.solvedVisible()) { // sie blendet aus, wie sie gerade ist
      cancelAnimationFrame(this.zaehlt);
      if (this.baut) this.aufbauAus();
      this.blitzPruefen();
      if (performance.now() < this.hebtBis) this.karteHaelt();
      this.nachher = setTimeout(() => this.solved.classList.remove('auftritt'), KARTE.weg); // der nächste beginnt von vorn
    }
    setShown(this.solved, false);
    document.body.classList.remove('is-solved');
  },
  solvedVisible() { return !this.solved.classList.contains('hidden'); },
  advance() {
    // z. B. zweites Auslösen (Taste + Klick); ausserhalb der Geschichte gibt es kein Weiter
    if (flow.state !== 'play' || !this.solvedVisible() || !story.drives(game.levelIndex)) return;
    story.advance();
  },

  toggleSound() {
    audio.unlock();
    audio.setMuted(!audio.muted);
    this.updateSound();
  },
  updateSound() {
    this.sound.classList.toggle('muted', audio.muted);
    this.sound.setAttribute('aria-pressed', String(audio.muted));
    this.sound.setAttribute('aria-label', t(audio.muted ? 'steuerung.ton.an' : 'steuerung.ton.aus'));
  },

  /**
   * Wechsel der Sprache (Ticket 01 von .scratch/sprachwahl/, ohne Neuladen): die Texte mit Zustand neu, die sonst nur
   * beim Zeigen entstehen, auch verborgen (Kopfzeile und «Gelöst» unter dem Menü): Startbildschirm (je Gerät), Ton (an
   * oder aus), Kopfzeile des Levels, das sie zuletzt zeigte, samt Zielen, «Gelöst» mit Meldung und «Weiter» nach der
   * Lage der Geschichte. Die übrigen festen Texte (data-t) setzt die Übersetzungsschicht.
   */
  sprachwechsel() {
    this.intro.querySelector('.start span').textContent = t('start.tippen', { touch: IS_TOUCH });
    this.updateSound();
    if (this.hudIndex !== null) {
      this.hudTexte(this.hudIndex);
      this.showGoal(...this.ziel);
    }
    if (this.geloest) {
      this.karteFertig(); // auch mitten im Auftritt
      this.geloestTexte(this.geloest.index, this.geloest.stats);
    } else [this.solvedMsg.textContent, this.next.textContent] = [t('geloest.level'), t('geloest.weiter')];
  },

  /**
   * Antwort auf das Aufsetzen des Fingers am Start (tippantwort), noch im selben Bild: Der Hinweis springt auf volle
   * Helligkeit (steht er noch nicht, bleibt er weg), der Polarstern des Startbilds blitzt (bei weniger Bewegung nur in der
   * Deckkraft, ohne zu wachsen), am Finger erscheint der Ring. Gestartet wird beim Loslassen (click): Der Ton braucht die
   * ganze Geste. Bevor ein Tipp gilt, antwortet nichts.
   */
  tippAntwort(e) {
    if (flow.state !== 'intro' || !this.canStart || !e.isPrimary) return;
    const hinweis = this.intro.querySelector('.start'), hell = { opacity: 1, color: '#fff', textShadow: '0 0 14px rgba(255, 255, 255, 0.8)' };
    if (+getComputedStyle(hinweis).opacity) {
      for (const el of [hinweis, hinweis.firstElementChild]) el.animate([hell, { ...hell, offset: 0.6 }], 900); // danach pulsiert er weiter
    }
    this.intro.querySelector('.polar').animate([{ opacity: 1, scale: wenigerBewegung() ? 1 : 1.5, offset: 0 }], 120);
    if (e.pointerType !== 'mouse' && !knopfwerk.ziel(e.target)) knopfwerk.ring(e.clientX, e.clientY); // auf dem Hinweis macht ihn das Knopfwerk
  },
  /** Beim Start gehen diese Teile des Startbildschirms vor seinem Grund (der braucht 1,1 s) */
  gehtVoraus(teile) {
    for (const el of this.intro.querySelectorAll(teile)) {
      el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: VORAUS_MS, easing: 'ease', fill: 'forwards' });
    }
  },
  /** Nie zwei Schriftzüge zugleich (ein-titel): Die Schrift des Starts geht vor seinem Grund, der Kopf des Menüs kommt danach. */
  einTitel() {
    this.gehtVoraus('.stage, .wort, .sub, .start');
    $('menue').querySelector('.menue-kopf').animate([{ opacity: 0 }, { opacity: 1 }],
      { delay: EIN_TITEL.kopf, duration: EIN_TITEL.ein, easing: 'ease', fill: 'backwards' });
  },

  /** Startbildschirm verlassen: Ton freischalten, dann das Menü (story.start); die Knöpfe kommen mit dem Level. */
  start(gesture = true) {
    if (flow.state !== 'intro' || !this.canStart) return; // erst, wenn „Klicken zum Starten“ da ist
    if (gesture) audio.unlock(); // ohne Geste verweigert der Browser den Ton – dann beim ersten Klick
    setShown(this.intro, false);
    if (gesture && welle3('startbild')) this.gehtVoraus('.polar, .strahl, .strahlrest, .dorf'); // sonst stünden sie über Reitern und Karte
    if (gesture && welle3('ein-titel')) this.einTitel(); // mit ?nointro steht der Kopf gleich
    // nach dem Ausblenden ganz entfernen (die Puls-Animation liefe sonst endlos weiter)
    setTimeout(() => { this.intro.style.display = 'none'; }, 1200);
    story.start();
    sceneLoop.wake(); // aufgedeckt: die Szene zeichnet wieder
  },
};
ui.init();

export { introCalm, markIntroCalm, markSeitenstart, setShown, ui };
