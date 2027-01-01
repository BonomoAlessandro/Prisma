# Welle 3: Wahl für die Töne (29.12.2026, vom Nutzer an die Leitung übergeben)

Der Nutzer hat die Hörseite nicht ausgefüllt. Wörtlich am 29.12.2026: «Was die töne angeht, kann ich die am handy nicht
wirklich beurteilen. verwende einfach die bestmögliche töne. Also übernehme überall bei den tönen deine vorschläge».
Die Wahl unten ist darum die der Leitung, **ohne Gehör**, gestützt auf `uebergabe/welle-3/p8/messung.md` und eine
Abschätzung für den Lautsprecher eines Handys (Hochpass vierter Ordnung bei 600 Hz über die gerenderten Klänge in
`uebergabe/welle-3/p8/wav/`). Eine Hörprobe hat es nicht gegeben; die Abnahme am Poco ist die erste.

## Wird Standard (11 Namen)

| Name | Entscheid | Grund |
|---|---|---|
| `klang-wald`, `klang-meer`, `klang-wueste`, `klang-vulkan`, `klang-planeten`, `klang-dorf` | wie gebaut | Kern des Pakets: je Welt ein eigener Stoffklang zur Lichtwelle; Pegel 9 bis 19 dB unter dem Akkord, liegen über 400 Hz |
| `klang-sterne` | **6 dB lauter** (Pegel der drei Stimmen 0,008 → 0,016) | gebaut 25,5 dB unter dem Akkord und so leise wie der Tastenton (−48 dBFS), während der Akkord läuft; mit +6 dB auf der Höhe von Wüste und Dorf |
| `ticks` | wie gebaut (gestimmt) | hörbar auf Höhe des Tastentons; die steigenden Töne passen zum wachsenden Brett |
| `abbautoene` | wie gebaut (hoch, drei Töne) | liegt ganz über 400 Hz |
| `nein-schlag` | wie gebaut | derselbe Doppelschlag wie beim festen Stein: eine Sprache für «der bleibt» |
| `landeton` | **in der Tonhöhe des Sterns** statt eine Oktave tiefer (`oktave` fällt weg), Lautstärke 0,04 bleibt | eine Oktave tiefer liegt er in fünf von sechs Welten zu 93 bis 96 Prozent unter 400 Hz und verliert am Handylautsprecher geschätzt 12 bis 20 dB: Am Gerät, für das das Spiel gedacht ist, wäre er kaum da. In der Höhe des Sterns klammert er die Welt: Ihr Stern klingt leise bei der Ankunft und voll am Abschluss |

## Fällt weg (2 Namen)

| Name | Grund |
|---|---|
| `ticks-trocken` | −63 dBFS, 15 dB unter dem Tastenton: praktisch unhörbar, dazu der teuerste Aufbau (6,9 ms beim ersten Aufruf) |
| `abbautoene-tief` | verliert am Handylautsprecher geschätzt 4,6 dB gegen die hohe Fassung und ist ohnehin schon sehr leise (−50 dBFS) |

## Nicht geändert

Die acht festen Töne aus Welle 1 und 2 (Drehen, fester Stein, Tasten, Schritt, Sterne, Polarstern) bleiben.

## Offen für die Abnahme am Poco

Ob ein Klang nach vielen Leveln lästig wird und ob der Stoffklang den Akkord zudeckt, sagt nur das Ohr. Alle neuen
Klänge sind leise angelegt; der Ton lässt sich im Spiel stumm schalten. Fällt bei der Abnahme etwas auf, ist es je
Klang ein Wert in `src/klangwerte.js`.
