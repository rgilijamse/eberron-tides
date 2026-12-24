"""Berekent het getij van Zarantyr in alle oceanen van Eberron.

Gebruik:  python3 simulation/simulate.py            fijn rooster, ongeveer een half uur
          python3 simulation/simulate.py --coarse   grof rooster, twee minuten, schrijft niets weg
Nodig: gcc, numpy, scipy, opencv-python.

land-sea.png is een grof raster van land en zee (1440 x 999 vakjes van een kwart graad, Mercator).
Zwart is zee, wit is land. Lake Galifar hoort bij de zee; de andere meren zijn dichtgezet.
Het resultaat voor alle vakjes bij de kust komt in coast.npz, dat lookup.py leest.
"""
import pathlib, subprocess, sys, tempfile, time
from math import ceil, cos, pi, sqrt
import cv2, numpy as np
from scipy import ndimage as nd

HERE = pathlib.Path(__file__).parent
R = 16500 * 1609.344 / 2 / pi          # straal van Eberron in meters (omtrek 16.500 mijl)
EQ_ROW = 582.95                        # rij van de evenaar in land-sea.png (Stormreach)
LON0 = (13653 - 4240) / 24250 * 360    # graden van de linkerrand tot Passage
A = 0.242 * 0.69                       # evenwichtsgetij in meters: Zarantyr trekt als de maan van de aarde
X = R / (14300 * 1609.344)             # straal van Eberron / afstand van Zarantyr
SIGMA = 2 * pi * (1 - 1 / 77) / 86400  # hoeksnelheid van Zarantyr aan de hemel (cyclus 77 dagen)

# Verzonnen zeediepten in meters.
DEEP = 4500
SHELF_SOUTH = 100                      # zuidkust van Khorvaire, met Kraken Bay en The Hilt
SHELF = 200                            # alle andere kusten
FRICTION, DAMPING = 2.5e-3, 8e-6


def latitude(ny, nx):
    f = 1440 / nx
    return np.degrees(np.arctan(np.sinh((EQ_ROW / f - np.arange(ny) - .5) * 2 * pi / nx)))


def load(f):
    sea = cv2.imread(str(HERE / "land-sea.png"), 0) < 128
    if f > 1:
        ny = sea.shape[0] // f * f
        sea = sea[:ny].reshape(ny // f, f, 1440 // f, f).mean((1, 3)) >= .4
        lab, _ = nd.label(sea); size = np.bincount(lab.ravel()); size[0] = 0
        sea = np.isin(lab, np.argsort(size)[-2:])   # oceaan en Lake Galifar
    return sea


def depth(sea):
    ny, nx = sea.shape; f = 1440 / nx; lat = latitude(ny, nx)
    lon = (np.arange(nx) + .5) * 360 / nx - LON0
    south = (lat[:, None] > 5) & (lat[:, None] < 41) & (lon > -45) & (lon < 60)
    shelf = nd.gaussian_filter(np.where(south, SHELF_SOUTH, SHELF).astype(float), 16 / f, mode=("nearest", "wrap"))
    km = R * 2 * pi / nx * np.cos(np.radians(lat)) / 1000
    d = nd.distance_transform_edt(np.hstack([sea] * 3))[:, nx:2 * nx] * km[:, None]   # afstand tot de kust
    t = np.clip((d - 100) / 200, 0, 1)
    H = shelf * (.35 + .65 * np.clip(d / 100, 0, 1)) + (DEEP - shelf) * t * t * (3 - 2 * t)
    H = np.where(lat[:, None] > 70, np.minimum(H, 1000), H)
    return np.where(sea, H, 0).astype(np.float32)


def solve(exe, tmp, H, n, U, days=15):
    """Getij dat n keer per dag komt. Geeft de complexe hoogte en de stroomsnelheid."""
    ny, nx = H.shape; dl = 2 * pi / nx; c = np.cos(np.radians(latitude(ny, nx)))
    force = A * {2: c * c, 1: X * (2.5 * c**3 - 2 * c), 3: X * 5 / 6 * c**3}[n]
    drag = np.where(H > 0, DAMPING + FRICTION * np.maximum(U, .1) / np.maximum(H, 1), 0).astype(np.float32)
    with open(tmp / "in.bin", "wb") as o:
        H.tofile(o); drag.tofile(o); force.astype(float).tofile(o)
    T = 2 * pi / (n * SIGMA)
    dt = .9 * np.min(R * dl * c / np.sqrt(9.81 * np.maximum(H.max(1), 1))) / sqrt(2)
    t0 = time.time()
    subprocess.run([exe, tmp / "in.bin", tmp / "out.bin", str(nx), str(ny), str(n), repr(n * SIGMA), str(ceil(T / dt)),
                    str(round(days * 86400 / T)), repr(R), repr(EQ_ROW * nx / 1440), repr(dl)], check=True, stderr=subprocess.DEVNULL)
    C, S, a, b, p, q = np.fromfile(tmp / "out.bin", np.float32).reshape(6, ny, nx)
    print(f"{n}x per dag: {time.time() - t0:.0f} s", flush=True)
    return C - 1j * S, np.sqrt(a * a + b * b + p * p + q * q)


def main():
    coarse = "--coarse" in sys.argv
    with tempfile.TemporaryDirectory() as t:
        tmp = pathlib.Path(t); exe = str(tmp / "sim")
        subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-fopenmp", HERE / "sim.c", "-o", exe, "-lm"], check=True)
        # De wrijving hangt af van de stroming, dus eerst een paar rondes om die te vinden.
        H = depth(load(2)); U = np.full_like(H, .4)
        for _ in range(3):
            Z, V = solve(exe, tmp, H, 2, U); U = .5 * U + .5 * .85 * V
        if not coarse:
            H = depth(load(1)); U = np.kron(U, np.ones((2, 2), np.float32)); U = np.vstack([U, U[-1:]])[:H.shape[0]]
            Z, V = solve(exe, tmp, H, 2, U); U = .5 * U + .5 * .85 * V
        waves = {n: solve(exe, tmp, H, n, U)[0] for n in (2, 1, 3)}
    sea = H > 0; ny, nx = H.shape
    near = sea & (nd.distance_transform_edt(np.hstack([sea] * 3))[:, nx:2 * nx] <= 4)
    j, i = np.nonzero(near)
    data = dict(lat=latitude(ny, nx)[j].astype(np.float32), lon=((i + .5) * 360 / nx - LON0).astype(np.float32))
    data.update({f"z{n}": waves[n][near].astype(np.complex64) for n in waves})
    if coarse:
        from lookup import nearest, show
        show("Kraken Bay", nearest(data, 33.9, 23.1))
    else:
        np.savez_compressed(HERE / "coast.npz", **data); print("coast.npz geschreven")


if __name__ == "__main__":
    main()
