// Oberfläche: Kopfzeile, kleine Schaltflächen, «Level gelöst», Startbildschirm (Ticket 04 von .scratch/umbau/, bis
// dahin in index.html).
import { rezept } from '../rezept.js';
import { fuehrung } from '../fuehrung.js';
import { nextFrame, ruhe, sceneLoop } from '../szene.js';
import { game } from '../brett/feld.js';
import { audio } from '../ton.js';
import { CUBE_START, fillTier, flow, restartLevel } from '../levelfluss.js';
import { $, IS_TOUCH } from './dom.ts';
import { story, vorwaermenVorStart } from '../geschichte/geschichte.js';
import { wagen } from '../geschichte/daten.js';
import { LEVELS, TUTORIAL_COUNT } from '../../logik.js';
import { beiSprachwechsel, levelTitel, t } from '../../texte/sprache.js';
import { FIXED_TIME, wenigerBewegung } from '../konfiguration.ts';
import { welle2 } from '../welle2.js';
import { knopfwerk } from './knopf.js';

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
let markIntroCalm;
const introCalm = new Promise((resolve) => { markIntroCalm = resolve; });

/**
 * Auftritt der Glaskarte in ms (?w2=karte; Wege, Kurven und Takte der Teile: w2-p6b.css): ab wann die Drehungen zählen
 * (am Abschluss einer Welt: abschluss), wie lange; aufbau: so lange kommt am
 * Abschluss etwas dazu; blitz: ab dann hat der neue Stern geblitzt; heben: so lange hebt sie sich; weg: danach ist sie aus.
 * massstab: Pixel je Einheit der Form des Kleinen Wagens (24 hoch)
 */
const KARTE = { zahlen: 120, abschluss: 200, zaehlen: 300, aufbau: 500, blitz: 520, heben: 450, weg: 300, massstab: 0.375 };
/** Eine Raute der Kopfzeile wächst beim Treffer einmal (?w2=rauten): auf das gross-Fache und zurück, in ms zusammen. */
const RAUTE = { gross: 1.5, ms: 420 };

const ui = {
  hud: $('hud'), title: $('hud-title'), tier: $('hud-tier'), goal: $('hud-goal'), ziele: $('hud-ziele'),
  grad: $('hud-grad'), sub: $('hud-sub'),
  controls: $('controls'), sound: $('btn-sound'),
  solved: $('solved'), solvedMsg: $('solved-msg'), solvedBest: $('solved-best'), solvedStats: $('solved-stats'),
  next: $('btn-next'), overview: $('btn-overview'),
  intro: $('intro'),
  canStart: false, // „Klicken zum Starten“ ist da (siehe init)
  hudIndex: null,  // die Kopfzeile zeigt dieses Level (showHud); ein Wechsel der Sprache schreibt sie neu
  ziel: [0, 0],    // so viele Ziele leuchten, von so vielen (showGoal)
  geloest: null,   // «Gelöst» zeigt(e) { index, stats } (showSolved)
  kicker: null,    // ?w2=kopf: die Welt über dem Titel (kopfTexte)
  rauten: null,    // ?w2=rauten: { wort, reihe, voll, still, brett } (rautenLeer)
  baut: 0,         // Glaskarte (?w2=karte): Uhr des Aufbaus am Abschluss einer Welt, 0: keiner läuft

  init() {
    $('btn-restart').addEventListener('click', () => restartLevel());
    this.sound.addEventListener('click', () => this.toggleSound());
    $('btn-menu').addEventListener('click', () => story.toMenu());
    this.overview.addEventListener('click', () => story.toOverview());
    this.next.addEventListener('click', () => this.advance());
    this.intro.addEventListener('click', () => this.start());
    this.intro.querySelector('.start span').textContent = t('start.tippen', { touch: IS_TOUCH });
    this.updateSound();
    if (welle2('karte')) this.karteBauen();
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
      setTimeout(markIntroCalm, still ? 0 : INTRO_REVEAL_MS);
      introCalm.then(() => { sceneLoop.calm = ruhe.calm = true; sceneLoop.wake(); }); // was liegen blieb, jetzt
      // „Klicken zum Starten“ am Ende der Enthüllung (2,9 s: der Strahl ist verglüht), ohne auf den Himmel dahinter zu
      // warten: Er ist hinter dem deckenden Startbildschirm nicht zu sehen und lädt an ruhigen Stellen fertig (ruhe)
      setTimeout(() => {
        this.canStart = true;
        this.intro.classList.add('ready');
      }, still ? 0 : 2900);
    });
    // Ton freischalten, sobald der Spieler irgendwo interagiert (Autoplay-Regeln der Browser)
    const unlock = (e) => { if (e.isTrusted) audio.unlock(); }; // synthetische Ereignisse (Tests) zählen nicht als Geste
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
  },

  /**
   * Kopfzeile. In Noas Geschichte: «Das Meer – Brandung» (Kapitel und Titel des Levels), darunter die Ziele mit dem
   * Grad dahinter («Ziele 0 / 3 · ●●○○ Mittel»; Kapitel, Level und Bedienung stehen seit dem 09.11.2026 nicht mehr
   * da, Wunsch des Nutzers); im Dorf «Im Dorf – Brechung», darunter ebenso Ziele und Grad, dann «Übung 2 / 4» (der Satz
   * des laufenden Schritts steht seit .scratch/tutorial-neu/ im Band unten, fuehrung). Ein Level ausserhalb der
   * Geschichte (Testschnittstelle zeige): Titel oder Name mit dem Grad dahinter, im Tutorial darunter der erste
   * Schritt, im Würfel der Hinweis.
   */
  showHud(index) {
    const lvl = LEVELS[index];
    this.hud.classList.toggle('tutorial', !!lvl.tutorial || lvl.dim === 3);
    this.hud.classList.toggle('geschichte', story.drives(index)); // Handy quer: die Unterzeile bleibt (CSS)
    this.overview.hidden = !story.drives(index); // die Übersicht gibt es nur in einem Level der Geschichte
    this.hudIndex = index;
    this.hudTexte(index);
    if (welle2('rauten')) this.rautenLeer();
    this.showGoal(0, game.board.elements.filter(e => e.type === 'target').length);
    // unter dem offenen Menü nicht (ein Level, das beim Öffnen gerade wechselte, wächst dahinter fertig heraus)
    this.hud.classList.toggle('hidden', story.choosing);
    if (story.choosing) fuehrung.verbergen(); else fuehrung.zeigen();
  },
  /** Die Texte der Kopfzeile zum Level index: Titel, Grad, Unterzeile (showHud, Wechsel der Sprache). */
  hudTexte(index) {
    const lvl = LEVELS[index];
    fillTier(this.tier, lvl);
    fillTier(this.grad, {}); // verborgen und leer (sonst stünde dort der Grad eines früheren Levels, alte Sprache)
    // eine Übung ausserhalb der Führung zeigt ihren ersten Schritt (Testschnittstelle zeige)
    const hinweis = () => (lvl.schritte ? t(lvl.schritte[0].text, { touch: IS_TOUCH }) : '');
    if (story.drives(index)) {
      const [title, info] = story.hudText(index);
      this.title.textContent = title;
      this.tier.hidden = true; // der Grad steht hinter den Zielen
      // eine Übung im Dorf hat keinen Grad: der gewählte
      fillTier(this.grad, lvl.tutorial ? { grad: story.grade } : lvl);
      const zeile = [];
      if (info) { // im Dorf «Übung 2 / 4», am Stück: Auf dem Handy hochkant bräche es sonst vor der 4 um
        const teil = document.createElement('span');
        teil.className = 'teil';
        teil.textContent = info;
        zeile.push(teil);
      }
      // geführt: der Satz des Schritts steht im Band unten (fuehrung.zeichneBand, seit .scratch/tutorial-neu/)
      if (lvl.tutorial && !fuehrung.fuehrt(index)) { // Übung im Dorf ohne Führung: ihr erster Schritt in eigener Zeile
        const h = document.createElement('span');
        h.className = 'hinweis';
        h.textContent = hinweis();
        zeile.push(h);
      }
      this.sub.replaceChildren(...zeile);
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
    if (welle2('kopf')) this.kopfTexte(index);
  },
  /**
   * ?w2=kopf (Ticket 11 von .scratch/aussehen/; Stil: src/stil/w2-p6c.css): In der Geschichte steht die Welt als kleine
   * Zeile (Kicker) über dem Namen des Levels, im Dorf mit der Übung statt der dritten Zeile und ohne Grad. Ausserhalb
   * bleibt die Kopfzeile einzeilig, der Kicker verborgen.
   */
  kopfTexte(index) {
    const zwei = story.drives(index);
    if (!this.kicker) {
      this.kicker = Object.assign(document.createElement('div'), { id: 'hud-kicker' });
      this.hud.prepend(this.kicker);
    }
    this.kicker.hidden = !zwei;
    this.hud.classList.toggle('zweistufig', zwei);
    const { kicker, titel } = zwei ? story.kopfTeile(index) : { kicker: '' }; // leer: sonst bliebe die alte Sprache stehen
    this.kicker.textContent = kicker;
    if (!zwei) return;
    this.title.textContent = titel;
    if (LEVELS[index].tutorial) { // im Dorf: die Übung steht im Kicker, der Grad fällt weg; ein Hinweis bleibt
      fillTier(this.grad, {});
      this.sub.querySelector('.teil')?.remove();
    }
  },
  /** Wie viele Ziele schon in ihrer Farbe leuchten – macht die Aufgabe in jedem Level sichtbar. */
  showGoal(lit, total) {
    this.ziel = [lit, total];
    const text = t('kopf.ziele', { n: lit, N: total });
    if (this.ziele.textContent !== text) this.ziele.textContent = text;
    this.goal.classList.toggle('done', lit === total); // hellt nur die Ziele auf, der Grad hat seine eigene Farbe
    if (welle2('rauten')) this.rautenZeigen(lit, total);
  },
  /**
   * ?w2=rauten: je Kristall eine Raute statt der Ziffern; sie zählen von links und gehören keinem bestimmten Kristall.
   * «Ziele 0 / 3» bleibt für Bildschirmleser daneben stehen (CSS). Hier alle leer, neu gebaut und darum ohne Übergang
   * (showHud). still: so viele füllen sich ohne Wachsen, wenn dasselbe Brett wiederkommt (aus Menü oder Übersicht).
   */
  rautenLeer() {
    if (!this.rauten) {
      const el = Object.assign(document.createElement('span'), { id: 'hud-rauten' });
      el.setAttribute('aria-hidden', 'true');
      this.rauten = { wort: document.createElement('span'), reihe: document.createElement('span') };
      this.rauten.reihe.className = 'reihe';
      el.append(this.rauten.wort, this.rauten.reihe);
      this.ziele.after(el);
    }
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
    const r = this.rauten;
    if (!r) return; // vor der ersten Kopfzeile
    const wort = t('kopf.zieleWort');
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
   * auftritt: Sie kommt aus der Feier (celebration.update); die Glaskarte hebt sich dann (?w2=karte), sonst steht sie gleich.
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
    if (welle2('karte')) this.karteZeigen(auftritt && !wenigerBewegung() && FIXED_TIME === null);
  },
  /** Texte von «Gelöst» zum Level index: Zeit, Drehungen, Bestmarke, Meldung, «Weiter» (showSolved, Sprachwechsel). */
  geloestTexte(index, stats) {
    if (welle2('karte')) { this.karteTexte(index, stats); return; }
    const r = flow.record;
    const stat = (num, unit, best) => {
      const el = document.createElement('span'), n = document.createElement('span'), u = document.createElement('span');
      n.className = best ? 'num best' : 'num'; n.textContent = num;
      u.className = 'unit'; u.textContent = unit;
      el.append(n, ' ', u); // Leerzeichen für Screenreader
      return el;
    };
    this.solvedStats.replaceChildren(...(stats ? [
      stat(formatDuration(stats.seconds), t('geloest.zeit'), r?.neueBestzeit), ' ',
      stat(stats.turns, t(stats.turns === 1 ? 'geloest.drehung' : 'geloest.drehungen'), r?.wenigerDrehungen)] : []));
    // in der Zeile oben (Handy quer: dort ohne Zeit und Drehungen) und für den Bildschirmleser (aria-live)
    this.solvedBest.textContent = [r?.neueBestzeit && t('geloest.neueBestzeit'),
      r?.wenigerDrehungen && t('geloest.wenigerDrehungen')].filter(Boolean).join(' · ');
    // ausserhalb der Geschichte nur die Meldung («Weiter» ist dort verborgen, showSolved)
    const [meldung, weiter] = story.drives(index) ? story.solvedText() : [t('geloest.level'), t('geloest.weiter')];
    this.solvedMsg.textContent = meldung;
    this.next.textContent = weiter;
  },

  /* ---------- «Gelöst» als Glaskarte (?w2=karte, Ticket 08 von .scratch/aussehen/; Stil: src/stil/w2-p6b.css) ---------- */

  /** Die Karte: dieselben Elemente wie der Stapel, davor zwei für den Abschluss einer Welt (Kleiner Wagen, Satz). */
  karteBauen() {
    this.solved.classList.add('glas');
    this.next.classList.add('k-haupt');
    const neu = (id) => Object.assign(document.createElement('div'), { id, hidden: true });
    this.solvedWagen = neu('solved-wagen');
    this.solvedWagen.setAttribute('aria-hidden', 'true');
    this.solvedSatz = neu('solved-satz');
    this.solved.prepend(this.solvedWagen, this.solvedSatz);
  },
  /**
   * Texte der Karte zum Level index: links die Meldung, rechts zuerst die Drehungen, dahinter klein die Zeit (mit
   * zeit-best nur eine neue Bestzeit, mit zeit-gross so gross wie die Drehungen), darunter die Bestmarke und «Weiter».
   */
  karteTexte(index, stats) {
    const r = flow.record, gross = welle2('zeit-gross');
    const { stufe, satz, weiter, wagen: stern } = story.drives(index) ? story.geloestStufe()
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
      if (gross || !welle2('zeit-best') || r?.neueBestzeit) {
        const zeit = teil(r?.neueBestzeit ? 'num best' : 'num', formatDuration(stats.seconds)), wort = t('geloest.zeit');
        werte.push(' ', gross ? wert('zeit gross', zeit, teil('unit', wort)) : wert('zeit', teil('sr', wort), zeit));
      }
    }
    this.solvedStats.replaceChildren(...werte);
    this.solvedBest.textContent = stufe === 'dorf' ? '' : [r?.neueBestzeit && t('geloest.neueBestzeit'),
      r?.wenigerDrehungen && t('geloest.wenigerDrehungen')].filter(Boolean).join(' · ');
    this.solved.dataset.stufe = stufe;
    const abschluss = stufe === 'abschluss';
    this.solvedMsg.textContent = abschluss ? t('geloest.kurz') : satz;
    this.solvedSatz.textContent = abschluss ? satz : '';
    this.solvedSatz.hidden = !abschluss;
    this.solvedWagen.hidden = !stern || !welle2('welt-wagen');
    this.solvedWagen.innerHTML = this.solvedWagen.hidden ? '' : this.wagenBild(stern);
    this.next.textContent = weiter;
    if (gross) this.zeitPasst();
  },
  /** Der Kleine Wagen in seiner Form: Sterne als Punkte (schlafend blass), Linien zwischen wachen; .neu: eben erwacht. */
  wagenBild({ wach, linien, neu }) {
    const { form } = wagen, xs = form.map((p) => p[0]), ys = form.map((p) => p[1]), m = KARTE.massstab;
    const ort = (k) => [(form[k - 1][0] - Math.min(...xs)) * m, (form[k - 1][1] - Math.min(...ys)) * m];
    const mass = [xs, ys].map((v) => (Math.max(...v) - Math.min(...v)) * m);
    return `<svg viewBox="0 0 ${mass.join(' ')}" width="${mass[0]}" height="${mass[1]}">`
      + linien.map(([a, b]) => {
        const [ax, ay] = ort(a), [bx, by] = ort(b), klasse = a === neu || b === neu ? ' class="neu"' : '';
        return `<line${klasse} style="--len:${(Math.hypot(bx - ax, by - ay) + 1).toFixed(1)}" x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/>`;
      }).join('')
      + form.map((_, i) => {
        const k = i + 1, [x, y] = ort(k), klasse = [wach.includes(k) && 'wach', k === neu && 'neu'];
        return `<circle class="${klasse.filter(Boolean).join(' ')}" cx="${x}" cy="${y}" r="1.5"/>`;
      }).join('') + '</svg>';
  },
  /** zeit-gross: Bleiben zwischen Meldung und Zahlen weniger als 12 px, steht die Zeit ohne ihr Wort da. */
  zeitPasst() {
    this.solvedStats.classList.remove('ohne-wort');
    const wort = document.createRange();
    wort.selectNodeContents(this.solvedMsg);
    const frei = this.solvedStats.getBoundingClientRect().left - wort.getBoundingClientRect().right;
    this.solvedStats.classList.toggle('ohne-wort', frei / SEITE < 12);
  },
  /**
   * Die Karte steht: mit auftritt hebt sie sich, und die Drehungen zählen hoch; «Weiter» steht und wirkt ab dem
   * ersten Bild, auch am Abschluss, wo Wagen, Linie und Zahlen in Takten dazukommen: Die Knöpfe wirken auch mitten im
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
  sternGezeigt() { return welle2('welt-wagen') && !!this.geloest && this.geblitzt === this.geloest.index; },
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
    if (welle2('karte') && this.solvedVisible() && !this.next.hidden) knopfwerk.leuchte(this.next, 300);
  },
  hideSolved() {
    if (welle2('karte') && this.solvedVisible()) { // sie blendet aus, wie sie gerade ist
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
    if (this.geloest && welle2('karte')) this.karteFertig(); // auch mitten im Auftritt
    if (this.geloest) this.geloestTexte(this.geloest.index, this.geloest.stats);
    else [this.solvedMsg.textContent, this.next.textContent] = [t('geloest.level'), t('geloest.weiter')];
  },

  /** Startbildschirm verlassen: Ton freischalten, dann das Menü (story.start); die Knöpfe kommen mit dem Level. */
  start(gesture = true) {
    if (flow.state !== 'intro' || !this.canStart) return; // erst, wenn „Klicken zum Starten“ da ist
    if (gesture) audio.unlock(); // ohne Geste verweigert der Browser den Ton – dann beim ersten Klick
    setShown(this.intro, false);
    // nach dem Ausblenden ganz entfernen (die Puls-Animation liefe sonst endlos weiter)
    setTimeout(() => { this.intro.style.display = 'none'; }, 1200);
    story.start();
    sceneLoop.wake(); // aufgedeckt: die Szene zeichnet wieder
  },
};
ui.init();

export { introCalm, markIntroCalm, markSeitenstart, setShown, ui };
