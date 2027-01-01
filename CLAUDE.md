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

**«Aussehen auf Studio-Niveau»** (seit 21.12.2026, Branch `feature/aussehen`): Alle drei Wellen sind gebaut, vom Nutzer
an Vorschauseiten gewählt und fest im Code (Welle 1 am 23.12.2026 mit elf Punkten Nacharbeit; Welle 2 am 25.12.2026 mit
zwölf Punkten Nacharbeit am 26.12.2026; Welle 3 am 30.12.2026, die Töne hat der Nutzer der Leitung überlassen; es gibt
keinen Schalter `?w2=`, `?nach=`, `?w3=` oder `?n3=` mehr; nach der Neubenotung vom 30.12.2026 kamen Fehlerbehebungen und
die Nachlese zu Welle 3 dazu, sechs gewählte Punkte, fest seit 31.12.2026). Am 1.1.2027 vom Nutzer am Poco abgenommen und nach `main`. Massgeblich ist
das Handy: vorerst keine Aufnahmen und Tests im Desktopformat. **Die Referenzen des Bildvergleichs stehen fürs Handy
wieder auf dem heutigen Stand** (seit 31.12.2026: nur Deutsch, Grössen `handy`, `quer`, `poco`, also
`--sprache de --groesse handy,quer,poco`; `desktop` und Englisch zeigen weiter das Aussehen vor Welle 1 und sind kein
Massstab. Abläufe mit Animationen zusätzlich in der Zeit messen: Standbilder mit fester Uhr sehen nicht, wann eine
Animation beginnt). Nach dem Test am Poco hat der Nutzer zwei gewählte Punkte wieder verworfen: Der Stoffklang ist entfernt
(31.12.2026), und die Sicht dreht wieder frei, nichts rastet ein, der Schwung bleibt (1.1.2027; es gibt keine «Raste» der
Kamera mehr, das Einrasten meint nur noch die Steine). Der ganze Testsatz fürs Handy ist am 1.1.2027 gelaufen und grün.
Offen: Aufräumen (Arbeitskopien, Hilfs-Branches, Rohdaten; Liste in STAND.md, vor dem Löschen dem Nutzer zeigen).
**Zuerst `.scratch/aussehen/STAND.md` lesen** (Übergabe, Entscheide, nächste Schritte, Aufräumliste); das Konzept ist
`.scratch/aussehen/spec.md`.

Zuletzt abgeschlossen: PLAN 3a.3 «Sprachwahl» (18.11.2026 vom Nutzer abgenommen und nach `main`: Wechsel der
Sprache ohne Neuladen, Liste beim Antippen, Kürzel DE/EN auf dem Smartphone; `.scratch/sprachwahl/`, zwei kleine
offene Punkte oben in der Spec); davor PLAN 3a.1
«Umbau für die Stores» (Tickets 01–09 am 18.11.2026 nach `main`, 08d3d80; `.scratch/umbau/`; Ticket 10 «Android mit
Capacitor» fertig auf `feature/umbau`, mit der Sprachwahl zusammengeführt, noch nicht in `main`); davor «Energie auf dem Handy» (16.11.2026 nach `main`: Ruhe-Bildrate 30, Spiegelung nur im All, −50 % Strom auf dem Poco;
`.scratch/energie/`); davor PLAN 1a.3 «Tutorial neu» (15.11.2026 nach `main`, Übergabe in
`.scratch/tutorial-neu/STAND.md`; offen nur der Test mit einer fremden Person); davor PLAN 1a.1 «Führung im Dorf» (10.11.2026 nach `main`, Übergabe in
`.scratch/tutorial-fuehrung/STAND.md`); davor PLAN 1.1 «Ein Brett je Himmel» (`.scratch/brett-je-himmel/STAND.md`).
