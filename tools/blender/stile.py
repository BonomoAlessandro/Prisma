# Belichtung und Malstil je Szene, nach WALD_STIL (zugleich der Ordner out/<stil>, sky/<stil>); gelesen von
# wald_export.py (Belichtung) und anime.py (Malen).
#   belichtung  Faktor auf das lineare Rendering
#   stops       Farbverlauf nach Helligkeit (Anzeige-Farben); die eigene Farbe der Szene bleibt nur in den Mitteltönen –
#               für Szenen in einer Grundfarbe (Mondnacht). Ohne stops: Farben der Szene, satter (saettigung), Schatten
#               farbig statt schwarz (schatten: Farbe, die sich in die dunklen Töne mischt)
#   licht       Faktor je Farbe für die hellen Töne (Abendlicht), ohne: keiner
#   glut        Farbe des Leuchtens um helle Stellen (Nebel, Mond, Sonne, Wolken)
#   knie        Anteil der Spitze (PEAK), ab dem helle Töne weich darunter gedrückt werden (Standard 0.6)
#   spitze      hellster Szenenwert nach dem Malen (Standard 0.95, unter der Bloom-Schwelle)
#   volumen     Streuungen im Volumen beim Rendern (Standard 2; dichte Wolken bleiben damit innen grau)
#   rauschen    Stärke der Farbschwankung wie bei Gouache (Standard 0.02; ein gerenderter Himmel wirkt damit fleckig)
#   pinsel      Grösse der Pinselstriche in Grad (Standard 0.28); kleiner für nahe Felsen mit feinen Linien
#   textur      Obergrenze eines Kanals in der Textur (anime.py TEX_MAX, Standard 0.91); spitze bleibt darunter
#   jpeg        Qualität des ganzen Bilds (anime.py pano, Standard 90; die Streifen bleiben bei 90)
#   himmel      'mondnacht': gemalter Nachthimmel mit Mond, Wolken und Sternen statt des gerenderten (Himmelsmaske);
#               'sterne': gemalter Sternenhimmel ohne Mond (Noas Dorf);
#               None: der gerenderte Himmel bleibt und wird wie alles andere gemalt
#   nacht       eigener gemalter Nachthimmel zu 'mondnacht' (anime.nacht_sky): mond (Azimut von +y über +x, Höhe,
#               Durchmesser in Grad), verlauf und verlauf_mond (Seite des Monds) nach dem Sinus der Höhe, nebel (Horizont,
#               Seite des Monds), Anzeige-Farben
#   streifen    Oberkante der hoch aufgelösten Streifen in Grad über dem Horizont (wald_export.py LAT_TOP, Standard 10);
#               höher, wenn nahe Formen weit hinaufragen (Wüste: Dünenkämme), kostet Grafikspeicher
#   proben      Abtastwerte beim Rendern (ganzes Bild, Streifen), Standard wald_mcp.ANIME (64, 32); mehr behält feine
#               Formen (der Entrauscher glättet sie sonst weg), kostet Renderzeit
#   maske       so viele Grad unter den Horizont reicht die Wassermaske (mit wasser; Standard 20); näher unter der
#               Kamera entscheidet sonst die grobe Tiefe, ob das Panorama Wasser zeigt (Ränder von Schollen treppig)

STILE = {
    '': {'belichtung': 5.5},   # realistischer Wald (wald_export.py encode, nicht gemalt)
    # Mondnacht wie in einem gemalten Anime-Hintergrund – tiefes Indigo in den Schatten, Wald blaugrün, Nebel und Dunst
    # leuchtend hellblau bis türkis, die hellsten Stellen fast weiss mit einem Hauch Cyan
    'anime': {
        'belichtung': 5.5,
        'stops': [
            (0.00, (0.012, 0.025, 0.040)),
            (0.12, (0.025, 0.068, 0.082)),
            (0.25, (0.058, 0.135, 0.145)),
            (0.40, (0.140, 0.275, 0.355)),
            (0.55, (0.340, 0.480, 0.620)),
            (0.72, (0.610, 0.715, 0.835)),
            (0.88, (0.810, 0.855, 0.925)),
            (1.00, (0.935, 0.950, 0.980)),
        ],
        'glut': (0.85, 0.95, 1.0),
        'himmel': 'mondnacht',
    },
    # Bergwald in der Mondnacht, gemalt wie der Strand (Neubau von 'anime', .scratch/skybox-wald): Farben der Szene statt
    # eines Verlaufs nach Helligkeit, mintkühles Mondlicht, Schatten indigo bis violett
    'forest': {
        'belichtung': 5.0,
        'saettigung': 1.25,
        'schatten': (0.020, 0.024, 0.085),
        'glut': (0.80, 0.95, 1.0),
        'himmel': 'mondnacht',
        'nacht': {
            # Der Mond steht tief: Flach gedreht sieht das Handy unter der Kopfzeile nur bis 6° über den Horizont. Die
            # Lampe der Szene steht höher (45°), damit die Schatten kurz bleiben
            'mond': (-98.0, 4.3, 1.9),
            'nebel': ((0.345, 0.510, 0.710), (0.560, 0.745, 0.850)),   # am Horizont, zur Mondseite
            'verlauf': [(0.00, (0.200, 0.373, 0.580)), (0.05, (0.173, 0.329, 0.533)), (0.10, (0.141, 0.275, 0.478)),
                        (0.20, (0.110, 0.204, 0.396)), (0.50, (0.090, 0.145, 0.322)), (1.00, (0.055, 0.078, 0.200))],
            'verlauf_mond': [(0.00, (0.353, 0.573, 0.706)), (0.05, (0.267, 0.478, 0.639)), (0.10, (0.196, 0.388, 0.565)),
                             (0.20, (0.137, 0.290, 0.471)), (0.35, (0.106, 0.184, 0.384)), (1.00, (0.055, 0.078, 0.200))],
        },
        'knie': 0.75,
        'spitze': 0.88,
        'rauschen': 0.006,
        'volumen': 1,
        'jpeg': 88,
        'pinsel': 0.22,   # Fichtenwipfel und Felskanten sind feiner als Palmwedel
    },
    # Abend am Meer wie bei Ghibli: satte Farben, warmes Licht, Schatten bläulich-violett statt schwarz
    'beach': {
        'belichtung': 1.1,
        'saettigung': 1.25,
        'schatten': (0.030, 0.030, 0.075),
        'glut': (1.0, 0.86, 0.66),
        'himmel': None,
        'licht': (1.0, 0.9, 0.76),   # helle Töne wärmer: Abendsonne
        'knie': 0.78,     # helle Töne erst spät unter die Spitze drücken (Sand und Lagune bleiben leuchtend)
        'spitze': 0.88,   # unter TEX_MAX (anime.py): kein hartes Kappen am Horizont zur Sonne hin
        'rauschen': 0.006,
        'volumen': 4,
        'wasser': -3.0,   # Wasserspiegel (Blender z): wald_export schreibt dazu eine Wassermaske fürs Spiel
    },
    # Vulkan von innen wie beim Strand gemalt: satt, Schatten fast schwarz mit einem Hauch Blau (Nacht wie am Gaskrater
    # Darvaza: das Licht kommt von der Lava), die Lava glüht warm
    'volcano': {
        'belichtung': 1.0,
        'saettigung': 1.5,
        'schatten': (0.006, 0.007, 0.018),
        'glut': (1.0, 0.58, 0.30),
        'himmel': None,
        'licht': (1.0, 0.86, 0.72),
        'knie': 0.72,
        'spitze': 0.8,    # unter textur
        'rauschen': 0.008,
        'volumen': 1,     # Dunst im Krater: mehr Streuungen kosteten Stunden
        'jpeg': 82,       # ganzes Bild (vorab gespeichert, sky-schema BUDGET.precacheBytes)
        'textur': 0.82,   # Obergrenze in der Textur (anime.py TEX_MAX): das satte Orange bliebe sonst bei 255
        'pinsel': 0.14,   # feinere Striche: Geröll, Kies und die Lagen der Abbruchkante bleiben lesbar
    },
    # Vulkan neu (szenen/krater, Skybox volcano): Glutnacht im Krater, violette Kruste gegen Bernstein. Die Farben rechnet
    # szenen/krater/formen.py durch diese Werte zurück: wer sie ändert, baut die Szene neu
    'krater': {
        'belichtung': 1.0,
        'saettigung': 1.25,
        'schatten': (0.030, 0.018, 0.060),
        'glut': (1.0, 0.58, 0.30),
        'himmel': None,
        'licht': (1.0, 0.86, 0.72),
        'knie': 0.72,
        'spitze': 0.8,
        'rauschen': 0.008,
        'volumen': 1,
        'jpeg': 82,
        'textur': 0.82,
        'pinsel': 0.22,
        'proben': (16, 12),   # nur Kanten glätten: alles leuchtet selbst
    },
    # Wüste am Nachmittag wie eine Anime-Landschaft: Sand golden, Schatten rosa-lila,
    # oben ein helles, klares Blau
    'desert': {
        'belichtung': 1.0,
        'saettigung': 1.3,
        'schatten': (0.055, 0.028, 0.060),   # rosa-lila wie in gemalten Wüsten (Journey, Nausicaä), nie grau
        'glut': (1.0, 0.90, 0.70),
        'himmel': None,
        'licht': (1.0, 0.95, 0.82),
        'knie': 0.75,
        'spitze': 0.86,
        'rauschen': 0.006,
        'volumen': 1,
        'jpeg': 85,
        'textur': 0.88,
        'streifen': 22.0,   # die nahen Dünen ragen bis 19° hinauf (szene.py _fit_view)
    },
    # Noas Dorf in einer klaren Nacht wie die Bühne des Prologs: tiefes Indigo, Schatten blauviolett, die Fenster und
    # Laternen leuchten warm; der Himmel gemalt mit Sternen, ohne Mond
    'village': {
        'belichtung': 6.0,
        'saettigung': 1.15,
        'schatten': (0.018, 0.020, 0.062),
        'glut': (1.0, 0.70, 0.40),
        'himmel': 'sterne',
        'knie': 0.7,
        'spitze': 0.85,
        'rauschen': 0.012,
        'volumen': 1,
        'jpeg': 85,
        'textur': 0.88,
        'pinsel': 0.2,
    },
    # Eishöhle im Gletscher wie ein Anime-Hintergrund: leuchtendes Blau, Schatten tief marineblau, die hellen Töne
    # kühl, Asche fast schwarz; feinere Pinselstriche für die Mulden im Eis
    'icecave': {
        'belichtung': 2.8,   # Runde 2: dunkleres, natürlicheres Eis; mit 1,4 waren die Wände im Spiel fast schwarz
        'saettigung': 1.3,
        'schatten': (0.004, 0.016, 0.055),
        'glut': (0.75, 0.92, 1.0),
        'himmel': None,
        'licht': (0.96, 1.0, 1.04),
        'knie': 0.75,
        'spitze': 0.88,
        'rauschen': 0.008,
        'volumen': 1,
        'jpeg': 85,
        'textur': 0.8,     # 13.11.: mit 0,9 (auch 0,87) schwang das JPEG an Glitzerpunkten im satten Blau auf 1,0 (Bloom)
        'pinsel': 0.12,     # Runde 2: feinere Striche, die Mulden, Kiesel und Zapfen bleiben lesbar
        'streifen': 22.0,   # die Wände ragen weit hinauf; höher sprengte das Budget (300 MB)
        'proben': (128, 96),
        'wasser': -4.0,     # Seespiegel: Wassermaske für die Ebene waterSurface (calm)
        'maske': 70.0,      # bis nah unters Brett: Schollen dort mit scharfem Rand
    },
}


def stil(name):
    return STILE[name]
