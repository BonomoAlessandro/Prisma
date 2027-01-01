# 04 Gestaltungsprüfung an den Spielbildern

Status: ready-for-agent

Blocked by: 03

Spec: `../spec.md`. Massstab: `../konzept-art-direction.md` (AD 5, 21 Abnahmekriterien), `../pruefung-01.md`
(Ruhe-Regel nach Ringen, M1 bis M5), Befunde F1 bis F3 im Ticket 03.

## Umfang

- Die Vorabfassung im Spiel prüfen, Handy hochkant zuerst, je neben dem Strand in derselben Ansicht. Bilder:
  `tools/blender/out/forest/spiel/` (`uebersicht_oben.png`, `uebersicht_flach.png`, `wald_000` bis `_315`,
  `waldflach_000/090/180/270`, `waldquer_000`, dasselbe mit `strand…`, `pinsel_aus|3|2_oben|flach.png`).
- Oberstes Kriterium (Nutzer): Die Skybox soll aussehen «als wäre sie von einem der renomiertesten gamestudios der
  welt». Gleichrangig: Rechenleistung und Grösse bleiben klein, tiefer Akkuverbrauch (Kostenrahmen der Spec,
  Messwerte in `../messwerte.md`).
- Urteil je Kriterium aus AD 5, dazu eine Mängelliste in der Form von `../pruefung-01.md` (Muss, Soll, Kann, je mit
  «Behoben, wenn» und wo möglich einem Messwert). Höchstens, was in zwei Runden Nachbesserung zu schaffen ist.
- Entscheide mit Begründung: Pinsel am Handy (aus, 3, 2; mit den gemessenen Kosten), Brettfarbe (E11, eigener
  rücknehmbarer Schritt), Mond (Grösse, Höhe 4,3°), Glühwürmchen (Anzahl im Bild, Ruhe), sechs statt fünf Modelle.
- Was am Gerät zu prüfen bleibt (Bewegung, Flimmern der Glühwürmchen), als Liste für den Nutzer.

## Nicht in diesem Ticket

Umsetzen (Ticket 05), Blender-Läufe, Endrendern.

## Fertig, wenn

`../pruefung-02.md` liegt vor: Urteil, Mängelliste, Entscheide, Liste fürs Gerät.
