// Knopfwerk (Ticket 07 von .scratch/aussehen/, P6a): was alle Knöpfe gemeinsam haben. Drücken, Ring am Tipp-Punkt und
// Aufleuchten, dazu der Pfeil von «Neustart», die Namen der vier Knöpfe und der Tastenton. Die Formen stehen in
// src/stil/baustein.css. Jeder Teil hängt an seinem Schalter der Welle 2 (src/seite/welle2.js).
import { ui } from './ui.js';
import { wenigerBewegung } from '../konfiguration.ts';
import { welle2 } from '../welle2.js';
import { alsGlobal } from '../testschnittstelle.ts';

/* =====================================================================
   KNOPFWERK — ein Zuhörer am Dokument für alle Knöpfe und Links, auch für die, die erst später entstehen. Am Handy
   verdeckt der Daumen den Knopf: Darum gibt er nach, und ein Ring erscheint neben dem Daumen. Keine Vibration.
   ===================================================================== */

/** Zeiten in ms, Längen in Pixeln der Oberfläche (Wertetabelle in Ticket 07: W20 bis W25, W33, W34). */
const KNOPFWERTE = {
  hin: 70, zurueck: 260, federn: 'cubic-bezier(0.3, 1.4, 0.6, 1)', // Drücken und Loslassen
  rund: 48, breit: 361, hoch: 80, // bis hier gilt ein Knopf als rund; was breiter oder höher ist, bekommt nur den Ring
  weg: 10,                        // so weit gerutscht: nicht mehr gedrückt
  ringAus: 150,
  pfeil: 450, pfeilKurve: 'cubic-bezier(0.3, 0, 0.2, 1)',
};

const knopfwerk = {
  druck: null,     // { el, id, x, y, weg }: der Knopf unter dem Finger, weg: die Animation des Drückens (oder des Rings)
  spaeter: null,   // Loslassen, das nach einem kurzen Tipp noch wartet, bis der Knopf ganz gedrückt war
  ringEl: null, ringUhr: 0,

  init() {
    if (welle2('knoepfe')) {
      ui.controls.classList.add('glas');
      for (const b of ui.controls.querySelectorAll('button')) b.classList.add('k-rund');
      document.getElementById('btn-skip').classList.add('k-neben');
      this.buehne();
      this.baueRing();
      const wo = { capture: true, passive: true };
      document.addEventListener('pointerdown', (e) => this.druecke(e), wo);
      for (const art of ['pointerup', 'pointercancel']) document.addEventListener(art, (e) => this.hoch(e), wo);
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.loese(); });
      document.getElementById('btn-restart').addEventListener('click', () => this.dreheNeustart());
    }
  },

  /** Der Knopf oder Link unter dem Ziel eines Ereignisses; gesperrt oder verborgen (inert) keiner. */
  ziel(el) {
    const k = el?.closest?.('button, a[href], [role="button"]');
    return k && !k.disabled && !k.closest('[inert]') ? k : null;
  },
  /** «Überspringen» der Bühne entsteht mit ihr (buehne.js): seine Form, sobald sie da ist. */
  buehne() {
    const el = document.getElementById('story');
    const form = () => { const b = el.querySelector('.scene .skip'); b?.classList.add('k-neben'); return !!b; };
    if (!form()) new MutationObserver((_, o) => { if (form()) o.disconnect(); }).observe(el, { childList: true });
  },

  /* ---------- Drücken ---------- */

  druecke(e) {
    if (!e.isPrimary || e.button > 0) return;
    const el = this.ziel(e.target);
    if (!el) return;
    this.loese();
    this.sofort();
    const d = this.druck = { el, id: e.pointerId, x: e.clientX, y: e.clientY, weg: null };
    const r = el.getBoundingClientRect(), b = Math.round(r.width / SEITE), h = Math.round(r.height / SEITE);
    if (b <= KNOPFWERTE.breit && h <= KNOPFWERTE.hoch) {
      const rund = el.classList.contains('k-rund') || Math.max(b, h) <= KNOPFWERTE.rund;
      d.weg = this.stelle(el, true, rund);
    }
    if (e.pointerType !== 'mouse') d.weg = this.ringAn(e.clientX, e.clientY);
    document.addEventListener('pointermove', this.rutscht, { capture: true, passive: true });
  },
  /** Zuhörer nur, solange ein Knopf gedrückt ist: Wischen über die Kacheln löst ihn. */
  rutscht(e) {
    const d = knopfwerk.druck;
    if (d?.id === e.pointerId && Math.hypot(e.clientX - d.x, e.clientY - d.y) / SEITE > KNOPFWERTE.weg) knopfwerk.loese();
  },
  hoch(e) { if (this.druck?.id === e.pointerId) this.loese(); },
  /** Loslassen; auch ein ganz kurzer Tipp drückt den Knopf erst ganz (KNOPFWERTE.hin ab dem ersten Bild). */
  loese() {
    const d = this.druck;
    if (!d) return;
    this.druck = null;
    document.removeEventListener('pointermove', this.rutscht, { capture: true });
    const fn = () => { if (d.el.classList.contains('gedrueckt')) this.stelle(d.el, false); this.ringAus(); };
    if (d.weg?.playState !== 'running') { fn(); return; }
    this.spaeter = fn;
    d.weg.finished.then(() => { if (this.spaeter === fn) this.sofort(); }, () => {}); // abgebrochen: sofort() kam zuvor
  },
  /** Ein wartendes Loslassen jetzt (es wird Zeit, oder der nächste Knopf ist schon gedrückt). */
  sofort() {
    const fn = this.spaeter;
    this.spaeter = null;
    fn?.();
  },
  /** Knopf gedrückt oder nicht: Den Endwert (Grösse, --druck) hat das CSS, von hier kommt der Weg vom jetzigen Wert. */
  stelle(el, an, rund = false) {
    const cs = getComputedStyle(el), von = { offset: 0, scale: cs.scale === 'none' ? 1 : cs.scale,
      '--druck': cs.getPropertyValue('--druck') || 0 };
    for (const a of el.getAnimations()) if (a.id === 'druck') a.cancel();
    if (an) { el.classList.add('druck'); el.classList.toggle('druck-rund', rund); }
    el.classList.toggle('gedrueckt', an);
    return el.animate([von], { id: 'druck', duration: an ? KNOPFWERTE.hin : KNOPFWERTE.zurueck,
      easing: an ? 'ease-out' : KNOPFWERTE.federn });
  },
  /** Den Knopf el einmal aufleuchten lassen (ms). */
  leuchte(el, ms = 300) {
    el.classList.remove('leuchtet');
    void el.offsetWidth; // läuft es noch: von vorn
    el.style.setProperty('--leuchten', `${ms}ms`);
    el.classList.add('leuchtet');
    clearTimeout(el.leuchtUhr);
    el.leuchtUhr = setTimeout(() => { el.classList.remove('leuchtet'); el.style.removeProperty('--leuchten'); }, ms);
  },

  /* ---------- Ring am Tipp-Punkt ---------- */

  baueRing() {
    const el = this.ringEl = document.createElement('div');
    el.id = 'tippring';
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
    el.animate([{ opacity: 0.01 }, { opacity: 0.01 }], 500); // einmal vorzeichnen, damit der erste Tipp nicht stockt
  },
  /** Ring an einem Punkt (clientX, clientY eines Zeigers) zeigen und gleich wieder vergehen lassen. */
  ring(x, y) {
    this.ringAn(x, y);
    this.ringUhr = setTimeout(() => this.ringAus(), KNOPFWERTE.hin);
  },
  ringAn(x, y) {
    if (!this.ringEl) this.baueRing();
    clearTimeout(this.ringUhr);
    const el = this.ringEl;
    for (const a of el.getAnimations()) a.cancel();
    el.style.left = `${x / SEITE}px`; // clientX zählt in Pixeln des Layouts, das Element liegt im vergrösserten body
    el.style.top = `${y / SEITE}px`;
    return el.animate([{ opacity: 0, scale: wenigerBewegung() ? 1 : 0.6 }, { opacity: 1, scale: 1 }],
      { duration: KNOPFWERTE.hin, easing: 'ease-out', fill: 'forwards' });
  },
  ringAus() {
    const el = this.ringEl, von = el && getComputedStyle(el).opacity;
    if (!+von) return;
    for (const a of el.getAnimations()) a.cancel();
    el.animate([{ opacity: von }, { opacity: 0 }], { duration: KNOPFWERTE.ringAus, easing: 'ease-out' });
  },

  /* ---------- Neustart-Pfeil ---------- */

  dreheNeustart() {
    if (wenigerBewegung()) return;
    const svg = document.querySelector('#btn-restart svg');
    for (const a of svg.getAnimations()) a.cancel();
    svg.animate([{ rotate: '0deg' }, { rotate: '-360deg' }], { duration: KNOPFWERTE.pfeil, easing: KNOPFWERTE.pfeilKurve });
  },

};
knopfwerk.init();

// Testschnittstelle: Werkzeuge messen Ring und Drücken (src/seite/testschnittstelle.ts)
alsGlobal({ knopfwerk: () => knopfwerk });

export { knopfwerk };
