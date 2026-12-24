"""Zoekt het berekende getij op voor een kustplaats, klaar om in site/locations.js te plakken.

Gebruik:  python3 simulation/lookup.py <breedtegraad> <lengtegraad>     (Passage ligt op lengtegraad 0)
"""
import pathlib, sys
from math import pi
import numpy as np


def nearest(data, lat, lon):
    dlon = (data["lon"] - lon + 180) % 360 - 180
    d = np.hypot(data["lat"] - lat, dlon * np.cos(np.radians(lat)))
    k = int(np.argmin(d)); out = {}
    for n, name in ((2, "twice"), (1, "once"), (3, "thrice")):
        z = data[f"z{n}"][k]
        # lengtegraad vanaf de linkerrand van het raster, omdat de simulatie die als nulpunt heeft
        edge = np.radians(data["lon"][k] + (13653 - 4240) / 24250 * 360)
        angle = (edge - np.angle(z) / n) % (2 * pi / n)
        out[name] = (float(abs(z)), float(angle / (2 * pi) * 24))
    return out, float(d[k]), float(data["lat"][k]), float(data["lon"][k])


def show(label, found):
    waves, dist, lat, lon = found
    print(f"{label}: dichtstbijzijnde zee op {lat:.1f}, {lon:.1f} ({dist:.1f} graden verderop)")
    if dist > 2: print("Let op: dit punt ligt ver van de berekende kust.")
    print("    tide: { " + ", ".join(f"{k}: [{a:.3f}, {h:.2f}]" for k, (a, h) in waves.items()) + " },")


if __name__ == "__main__":
    if len(sys.argv) != 3: sys.exit(__doc__)
    lat, lon = float(sys.argv[1]), float(sys.argv[2])
    show(f"{lat}, {lon}", nearest(np.load(pathlib.Path(__file__).parent / "coast.npz"), lat, lon))
