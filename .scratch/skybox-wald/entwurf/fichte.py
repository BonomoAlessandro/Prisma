# Entwurf: Fichte als Spielmodell aus den Teilen, die paintedInstances schon kennt (Builder aus szenen/beach/pflanzen.py:
# 'rohr' für den Stamm, 'blatt' für jeden Ast). Jeder Ast ist ein Sechseck mit nach unten gefalteten Schultern (Dach):
# zwei Flächen, eine im Licht, eine im Schatten. Höhe 1, Fuss im Ursprung, Blender-Achsen.
import numpy as np


def fichte(Builder, seed, detail=1.0, rmax=0.21):
    rng = np.random.default_rng(seed)
    b = Builder()
    lean = rng.normal(0, 0.012, 2)
    center = lambda t: np.array([lean[0] * t * t, lean[1] * t * t, t])
    zs = np.linspace(0, 0.98, 7)
    rad = 0.017 * (1 - zs) ** 0.8 + 0.002 + 0.012 * np.exp(-zs * 14)
    b.tube([center(t) for t in zs], rad, 5, 0, rings=zs)
    tiers = max(6, int(round(12 * (0.55 + 0.45 * detail))))
    z0 = rng.uniform(0.07, 0.12)
    for i in range(tiers):
        u = i / (tiers - 1)                                   # 0 unterste Lage, 1 Wipfel
        z = z0 + (0.91 - z0) * u ** 0.88
        R = rmax * (1 - u) ** 0.78 * rng.uniform(0.92, 1.08) + 0.028
        m = int(round(9 - 4 * u))
        az0 = rng.uniform(0, 2 * np.pi)
        for lage, (scale, lift, steeper, mm) in enumerate(((1.0, 0.0, 0.0, m), (0.62, 0.035 * (1 - 0.5 * u), 0.30, m if detail >= 0.8 else 0))):
            for k in range(mm):
                az = az0 + (k + 0.5 * lage) * 2 * np.pi / mm + rng.normal(0, 0.10)
                elev = np.radians(-40 + 48 * u) + steeper + rng.normal(0, 0.06)   # unten hängend, oben steigend
                L = R * scale * rng.uniform(0.84, 1.14) / max(np.cos(elev), 0.65)
                along = np.array([np.cos(elev) * np.cos(az), np.cos(elev) * np.sin(az), np.sin(elev)])
                side = np.array([-np.sin(az), np.cos(az), 0.0])
                width = 2 * np.pi * R * scale / mm * 1.25
                tone = np.clip(rng.uniform(0.2, 0.75) * (0.7 + 0.3 * u) + 0.18 * lage, 0, 1)
                b.leaf(center(z + lift), along, side, L, width, -0.30, 1, tone)
    # Wipfel: drei steile, schmale Äste
    for k in range(3):
        az = rng.uniform(0, 2 * np.pi) + k * 2.1
        along = np.array([0.16 * np.cos(az), 0.16 * np.sin(az), 1.0]); along /= np.linalg.norm(along)
        side = np.array([-np.sin(az), np.cos(az), 0.0])
        b.leaf(center(0.88), along, side, 0.12, 0.05, -0.3, 1, 0.8)
    return b.result()
