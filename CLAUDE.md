## Agent skills

### Issue tracker

Issues and specs live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels, recorded as a `Status:` line in each issue file: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Prüfläufe

Schwere Läufe über `tools/leise.sh` mit Zeitgrenze. Läufe ohne Zeitmessung (Node-Tests, Golden, Bildvergleich,
`offline`, `screenshot`, Werkzeuge) als leichte (`LEISE_ART=leicht`, bis zu vier gleichzeitig), Proben
mit Bildzeiten oder Messungen (auch `brett-probe` und `geschichte-probe`) allein (ohne `LEISE_ART`); Tabelle im README,
Abschnitt Tests.
- **Gezielt prüfen** (Nutzer, 19.11.2026), beim Umsetzer wie beim Reviewer: Nach einer Änderung laufen nur die
  Prüfungen, die sie betrifft. Das sind die Node-Tests der geänderten Teile und der Bildvergleich mit `--nur` (dazu
  `--sprache`, `--groesse`) für die Abläufe, die das Geänderte zeigen: beim Umsetzer auf der Grafikkarte (`--gpu`),
  beim Reviewer in SwiftShader. Dazu kommen die Proben des geänderten Teils; die mit Zeitmessung lässt nur der Reviewer
  laufen, und nur, wenn die Änderung den Bildtakt berühren kann. Welcher Test was abdeckt: README, Abschnitt Tests.
  Den ganzen Satz nur bei breiten Umbauten (wie dem Umbau für die Stores) oder auf Wunsch des Nutzers.
- Nach einem Treiberupdate (oder neuem Chrome) die GPU-Referenzen (`referenz-gpu/`) erst mit `--gpu --write` neu
  schreiben, wenn der Bildvergleich in SwiftShader grün ist.
- Wackelt ein paralleler Lauf (Zeitüberschreitung, Flake), als alleinigen wiederholen (Bildvergleich mit `--jobs 1`).
- Proben mit Bildtakt: Eine einzelne Lücke über 100 ms kommt auf diesem Rechner schon auf der Basis vor. Dann
  wiederholen bzw. mit der Basis vergleichen; es zählt nur ein Fehler, der auf der Basis nicht kommt.

## Laufendes Vorhaben

**«Skyboxen im Strandstil»** (seit 1.1.2027): Der Zeichenstil der Strandinsel kommt auf die anderen Skyboxen, eine Welt
nach der anderen. Vorgaben des Nutzers: Es soll aussehen wie von einem der renommiertesten Studios, und keine Welt darf
am Handy teurer werden als ihre Vorgängerin (Download, Grafikspeicher, Bildzeit; Ruhe-Bildrate ungestört).
- **Wald** (`forest`): fertig, am 2.1.2027 am Poco abgenommen und in `main`. Übergabe `.scratch/skybox-wald/STAND.md`.
- **Vulkan** (`volcano`): in Arbeit auf `feature/skybox-vulkan` (Arbeitskopie `../prisma-vulkan`, nicht gepusht; ihr
  `node_modules` ist eine Junction auf diese Kopie: dort kein `git clean`, kein `npm install`, vor dem Entfernen zuerst
  die Junction lösen). Spec Fassung 2 in `.scratch/skybox-vulkan/spec.md` (nur auf jenem Branch).
- Was dabei gilt: **Ruhe unter dem Brett ist kein Kriterium** (jede Welt hat ihr Leben: Fische am Strand, Lava im
  Vulkan). Gefällt dem Nutzer eine Welt, ist ihr bestehender Look der Massstab: neu mastern, nicht neu erfinden, und früh
  ein Bildpaar alt gegen neu aus dem Spiel zeigen, zuerst hochkant von oben. Freistehende gemalte Einzelteile im
  Panorama verbiegen sich beim Schwanken der Kamera; nach jedem Packen `node tests/himmelsmodelle.test.mjs`.
  Rendern in Blender: immer nur ein Prozess, auf dem Prozessor, mit niedriger Priorität.

Davor abgeschlossen: **«Aussehen auf Studio-Niveau»** (21.12.2026 bis 1.1.2027, am 1.1.2027 vom Nutzer am Poco
abgenommen und nach `main`, 688d2fe; Konzept `.scratch/aussehen/spec.md`, Verlauf und Entscheide
`.scratch/aussehen/STAND.md`). Drei Wellen mit Nacharbeiten, alles vom Nutzer an Vorschauseiten gewählt und fest im
Code; es gibt keinen Schalter `?w2=`, `?nach=`, `?w3=` oder `?n3=` mehr. Was davon weiter gilt:
- **Massgeblich ist das Handy.** Die Referenzen des Bildvergleichs sind nur für Deutsch und die Grössen `handy`, `quer`,
  `poco` aktuell (`--sprache de --groesse handy,quer,poco`); `desktop` und Englisch zeigen das Aussehen vor dem Vorhaben
  und sind kein Massstab, bis jemand sie neu schreibt. Abläufe mit Animationen zusätzlich in der Zeit messen: Standbilder
  mit fester Uhr sehen nicht, wann eine Animation beginnt.
- **Am Gerät verworfen, obwohl an der Vorschau gewählt:** der Stoffklang (entfernt) und die Raste der Kamera (die Sicht
  dreht frei, der Schwung bleibt; «Einrasten» meint nur noch die Steine). Wie sich Steuerung anfühlt und wie etwas klingt,
  entscheidet der Nutzer am Gerät, nicht an Filmen.
- Zurückgestellt: Zusatzpaket «Kristall und Glas», Test mit einer fremden Person; die Haptik ist ungeprüft.

Davor: PLAN 3a.3 «Sprachwahl» (18.11.2026 vom Nutzer abgenommen und nach `main`: Wechsel der
Sprache ohne Neuladen, Liste beim Antippen, Kürzel DE/EN auf dem Smartphone; `.scratch/sprachwahl/`, zwei kleine
offene Punkte oben in der Spec); davor PLAN 3a.1
«Umbau für die Stores» (Tickets 01–09 am 18.11.2026 nach `main`, 08d3d80; `.scratch/umbau/`; Ticket 10 «Android mit
Capacitor» fertig auf `feature/umbau`, mit der Sprachwahl zusammengeführt, noch nicht in `main`); davor «Energie auf dem Handy» (16.11.2026 nach `main`: Ruhe-Bildrate 30, Spiegelung nur im All, −50 % Strom auf dem Poco;
`.scratch/energie/`); davor PLAN 1a.3 «Tutorial neu» (15.11.2026 nach `main`, Übergabe in
`.scratch/tutorial-neu/STAND.md`; offen nur der Test mit einer fremden Person); davor PLAN 1a.1 «Führung im Dorf» (10.11.2026 nach `main`, Übergabe in
`.scratch/tutorial-fuehrung/STAND.md`); davor PLAN 1.1 «Ein Brett je Himmel» (`.scratch/brett-je-himmel/STAND.md`).
