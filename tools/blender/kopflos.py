# Läufe ohne MCP: blender -b [<stil>.blend] --python-exit-code 1 --python kopflos.py -- <befehl> <stil> […]
#   bau <stil>                     Szene neu bauen und als <stil>.blend speichern (wie wald_mcp.neu, ohne Zeitgeber)
#   lauf <stil> <skript> <…>       ein Schritt wie wald_mcp.run
#   skybox <stil> [<ganz> <str>]   alle Schritte der Skybox der Reihe nach (wald_mcp.plan), danach export; mit
#                                  Abtastwerten für das ganze Bild und die Streifen (beide): Vorabfassung
#   export <stil>                  nur die Daten der Ebenen (sky/<stil>/ebenen.json)
#   ruf <stil> <funktion> [<…>]    eine Funktion der Szene (etwa modellblatt), Argumente als Text
# bau und ruf laufen ohne offene Datei (--factory-startup), die übrigen brauchen die gespeicherte Szene. Immer mit
# --python-exit-code 1 vor --python: Sonst endet Blender auch nach einem Fehler im Skript mit 0. Immer nur ein Prozess.
import bpy, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import wald_mcp

befehl, stil, *rest = sys.argv[sys.argv.index('--') + 1:]
t0 = time.time()
if befehl == 'bau':
    bpy.ops.wm.read_homefile(use_empty=True, use_factory_startup=True, load_ui=False)
    wald_mcp.scene(stil).build()
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, stil + '.blend'), compress=True)
elif befehl == 'lauf':
    wald_mcp.run(*rest, stil=stil)
elif befehl == 'skybox':
    if len(rest) not in (0, 2):   # vor dem ersten Rendern, sonst fiele es erst beim ersten Streifen auf
        raise SystemExit('skybox: zwei Abtastwerte (ganzes Bild, Streifen) oder keine')
    for schritt in wald_mcp.plan(stil):
        if rest and schritt[1] in ('full', 'band'):
            schritt = schritt[:-1] + (int(rest[schritt[1] == 'band']),)
        t1 = time.time()
        wald_mcp.run(*schritt, stil=stil)
        print('FERTIG', ' '.join(map(str, schritt)), '%.0f s' % (time.time() - t1), flush=True)
    print(wald_mcp.scene(stil).export(stil), flush=True)
elif befehl == 'export':
    print(wald_mcp.scene(stil).export(stil), flush=True)
elif befehl == 'ruf':
    print(getattr(wald_mcp.scene(stil), rest[0])(*rest[1:]), flush=True)
else:
    raise SystemExit('unbekannter Befehl ' + befehl)
print('ALLES FERTIG', befehl, stil, '%.0f s' % (time.time() - t0), flush=True)
