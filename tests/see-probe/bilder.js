// Bilder des Lavasees zu fester Spielzeit: je Lage ein ganzes Bild <lage>, mit ARG.folge dazu <lage>_f0 … (Bildfolge).
// ARG: t0, lagen { name: [Drehung in Grad, Neigung 0 (von oben) … 1 (flach)] }, folge { lage: [Zahl, Abstand in s] }.
// Andere Himmel (zwei Stände vergleichen): ohneSee, dazu QUERY="sky=forest&t=12".
draw = () => {};
const T0 = ARG.t0 ?? 100;
const lagen = ARG.lagen ?? { oben_000: [0, 0], oben_090: [90, 0], oben_180: [180, 0], oben_270: [270, 0], flach_000: [0, 1], flach_090: [90, 1] };
for (const [name, [grad, neigung]] of Object.entries(lagen)) {
  const lage = [grad * Math.PI / 180, neigung * (flach - 0.02)];
  merke(name, leinwand(bild(T0, lage)));
  const [n, dt] = ARG.folge?.[name] ?? [0, 0];
  for (let k = 0; k < n; k++) merke(`${name}_f${k}`, leinwand(bild(T0 + k * dt, lage)));
}
return JSON.stringify(out);
