# 06 – Brettfarbe, Review, Abschluss

Status: resolved (2.1.2027; Teil C nach der Abnahme des Nutzers erledigt bis auf das Löschen der Rohdaten, siehe `../STAND.md`)

Grundlage: Endfassung `af0cf3d` (Ticket 05 Teil B), Spec E11, `pruefung-02.md` Abschnitt 6 und 9, `messwerte.md`.

Entscheid zu den Glühwürmchen (Orchestrierung, 2.1.2027): Es bleibt beim Stand der Endfassung (16 von 19 Kernen mit
Sättigung ≥ 0,3, die übrigen 0,27 bis 0,30). Das Schema wird dafür nicht geöffnet (kein negatives Blau). Ob in 270 und
315 zu wenige zu sehen sind, beurteilt der Nutzer am Gerät.

## Teil A – Brettfarbe E11 (Opus)

- Feld des Moosbretts von `#1D4A57` nach `#1E5850`, nur Daten (`pack.mjs --brett forest`), kein Spielcode.
- **Eigener Commit**, der sich allein zurücknehmen lässt (nichts anderes darin, auch keine Bilder ausserhalb der
  gepackten Daten).
- Bildpaar vorher/nachher im Spiel, Handy hochkant: Level 208 von oben und flach, dazu Tutorial 1 von oben. Dateien
  `brett_vorher_*.png` und `brett_nachher_*.png` sowie eine Gegenüberstellung `brett_vergleich.png` in
  `tools/blender/out/forest/spiel/`. Die Vorher-Bilder zuerst aufnehmen.
- Messen: Farbton und Helligkeit von Feld und Boden daneben, Abstand des blauen Zielsteins zum Feld, Lesbarkeit der
  Gitterlinien (Kontrast Linie zu Feld vorher und nachher).
- `node --test tests/logic.test.mjs`, falls der Test die Brettfarbe kennt; sonst nur den betroffenen Teil.
- Kein Push. Bericht höchstens 12 Zeilen.

## Teil B – Review (Fable, liest den Code frisch)

- Code: `git diff main...HEAD` ohne `.scratch/` und ohne gepackte Daten. Schwerpunkte: Option `on` an `glowParticles`
  (`src/seite/himmel/skybox.js`, `tools/sky-schema.mjs`; das Dorf darf sich nicht ändern), `tests/himmel-kosten.js`,
  `tools/blender/` (Stil `forest`, `kopflos.py`, Szene), Budget in `sky-schema.mjs`.
- Prüfläufe, gezielt und über `tools/leise.sh`:
  - `node --test tests/logic.test.mjs` (leicht)
  - Bildvergleich in SwiftShader: `--nur welt-1-2 --sprache de --groesse handy,quer,poco` (leicht). Abweichungen sind
    erwartet, weil der Wald neu ist; zu prüfen ist, dass **nur** Abläufe mit dem Wald abweichen und dort nur Himmel
    und Brett, nicht Oberfläche, Schrift oder Steine. Referenzen **nicht** neu schreiben (erst nach der Abnahme).
  - `tests/offline.mjs` (leicht): neue Revision in `sw.js`, alte Dateien weg.
  - allein, ohne `LEISE_ART`: `leerlauf-probe --handy --sky forest`, `ruhetakt-probe --nur wald`, `brett-probe`
    (wegen Teil A). Bei einer einzelnen Lücke über 100 ms wiederholen bzw. mit der Basis vergleichen.
  - Bildzeit des **alten** Walds quer nachmessen (Stand `main` in einer eigenen Arbeitskopie, gleiche Messung wie in
    `messwerte.md`), damit die 2,28 bis 2,31 ms der Endfassung einen Vergleich haben.
- Urteil zu den beiden Vorgaben: Aussehen (nur was der Code oder die Daten verraten, die Gestaltung ist geprüft) und
  Kosten (Rahmen der Spec, Zeile für Zeile gegen `messwerte.md`).
- Befunde nach Schwere geordnet in `.scratch/skybox-wald/review.md`; nichts am Code ändern.

## Teil C – Abschluss (nach der Abnahme des Nutzers am Poco)

- Referenzen des Bildvergleichs für den Wald neu (`de`, `handy,quer,poco`; GPU-Referenzen erst, wenn SwiftShader
  grün ist).
- README, `CONTEXT.md`, `CLAUDE.md` («Laufendes Vorhaben») nachführen; `STAND.md` für die Übergabe.
- Rohdaten der alten Fassung (`out/anime`, `sky/anime`, `wald_anime.blend`) erst nach der Abnahme aufräumen.
- Push und Zusammenführen nur auf das Ja des Nutzers.

## Comments

**2.1.2027, Teil A umgesetzt: Farb-Commit `e20d667`**, nur `moss` in `skybox.json`, `backgrounds/skies.js` und der
Registerstand in `sw.js`. Zurücknehmen mit `git revert e20d667`. Messwerte: `../messwerte.md`, letzter Abschnitt.

- Feld von 194° nach 172°, L 33,6 (Level 208: 34,7), also im verlangten Bereich L 32 bis 35.
- Der blaue Zielstein hebt sich deutlich besser ab: 53° statt 31°, ΔE2000 32 statt 16.
- Vom Boden trennt jetzt der Farbton stärker (14° statt 7°), die Helligkeit schwächer (16,5 statt 19,0 L). Der gesamte
  Abstand ist damit nicht grösser, sondern etwas kleiner (ΔE2000 16,4 statt 17,6).
- Etwas schwächer: Gitterlinien 4,07 : 1 statt 4,42 : 1 (Level 208: 3,80 statt 4,07), grüner Strahl gegen das Feld.
- Umriss in den acht Ansichten: höchstens 1 Prozentpunkt Unterschied, viermal tiefer, einmal höher.
- Mit dem Feld werden auch die Polster im Rand und das Moos über der Kante grüner, sie nutzen dasselbe Farbpaar.
- Der Aufruf heisst `pack.mjs --brett forest`; `pack.mjs --brett forest` packt den ganzen Wald.

**2.1.2027, Nachträge aus dem Review umgesetzt** (S1, S2, S3, M1 in `messwerte.md`, H2, H3, H4, H8). Ohne Wirkung auf das
Spiel und die gepackten Daten. H1, H5, H6, H7 und H9 bleiben als Hinweise stehen.
