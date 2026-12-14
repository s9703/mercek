"""Benzerlik haritası: src/data/similarity.json (docs/plan/ASAMA-1.md, K6).

Vektörler UMAP ile 2 boyuta indirgenir (sabit tohum), en-boy oranı korunarak
[s/2, 1 − s/2] aralığına ölçeklenir ve kare kutuların çakışması deterministik
bir itme döngüsüyle çözülür. Vektörü olmayan element `absent` olarak kayıtlıdır.
"""

from __future__ import annotations

import sys
import warnings
from importlib.metadata import version
from typing import Any

import numpy as np

from mercek_pipeline.embeddings import Embedding, load
from mercek_pipeline.jsonio import write_json
from mercek_pipeline.paths import DATA_DIR

BOX = 0.04  # kare kenarı (normalleştirilmiş birim)
MARGIN = 2e-4  # yuvarlama payı: hedef ayrım BOX + MARGIN
MAX_ROUNDS = 1000
MAX_DISPLACEMENT = 0.1
EPS = 1e-9  # kayan nokta artığı çakışma sayılmaz; itme bu kadar fazla yapılır
DECIMALS = 4

UMAP_PARAMS = {
    "n_components": 2,
    "n_neighbors": 15,
    "min_dist": 0.3,
    "init": "spectral",
    "n_epochs": 500,
    "n_jobs": 1,
    "random_state": 42,
    "transform_seed": 42,
}


def umap_2d(emb: Embedding) -> np.ndarray:
    import os
    import umap

    os.environ.setdefault("OMP_NUM_THREADS", "1")
    os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
    os.environ.setdefault("MKL_NUM_THREADS", "1")
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")  # random_state verilince paralellik kapanır uyarısı
        reducer = umap.UMAP(metric=emb.metric, **UMAP_PARAMS)
        return np.asarray(reducer.fit_transform(emb.matrix), dtype=np.float64)


def scale(points: np.ndarray) -> np.ndarray:
    """En-boy oranını koruyarak [s/2, 1 − s/2] karesine sığdırır; kısa eksen ortalanır."""
    lo, hi = BOX / 2, 1 - BOX / 2
    mins, maxs = points.min(axis=0), points.max(axis=0)
    span = float((maxs - mins).max())
    out = (points - mins) / span * (hi - lo) + lo
    extent = (maxs - mins) / span * (hi - lo)
    out += ((hi - lo) - extent) / 2  # kısa ekseni ortala
    return out


def resolve(points: np.ndarray, zs: tuple[int, ...]) -> tuple[np.ndarray, int]:
    """Eksene hizalı karelerin çakışmasını çözer. Rastgelelik yok; çiftler (Z₁, Z₂) sırasıyla taranır."""
    p = points.copy()
    target = BOX + MARGIN
    lo, hi = BOX / 2, 1 - BOX / 2
    n = len(zs)
    for round_no in range(1, MAX_ROUNDS + 1):
        moved = False
        for i in range(n):
            for j in range(i + 1, n):
                dx, dy = p[j, 0] - p[i, 0], p[j, 1] - p[i, 1]
                ox, oy = target - abs(dx), target - abs(dy)
                if ox <= EPS or oy <= EPS:
                    continue
                moved = True
                axis, overlap, delta = (0, ox, dx) if ox <= oy else (1, oy, dy)
                sign = 1.0 if delta > 0 else -1.0 if delta < 0 else 1.0  # eşitlikte küçük Z sola/yukarı
                p[i, axis] -= sign * (overlap / 2 + EPS)
                p[j, axis] += sign * (overlap / 2 + EPS)
                np.clip(p[i], lo, hi, out=p[i])
                np.clip(p[j], lo, hi, out=p[j])
        if not moved:
            return p, round_no
    raise RuntimeError(f"{MAX_ROUNDS} turda çakışma çözülemedi.")


def verify(points: np.ndarray) -> None:
    lo, hi = BOX / 2, 1 - BOX / 2
    if np.any(points < lo - 1e-12) or np.any(points > hi + 1e-12):
        raise RuntimeError("Yuvarlanmış koordinatlar sınır dışında.")
    d = np.abs(points[:, None, :] - points[None, :, :]).max(axis=2)
    np.fill_diagonal(d, np.inf)
    if d.min() < BOX - 1e-9:
        raise RuntimeError(f"Yuvarlanmış çıktıda çakışma var (en küçük ayrım {d.min():.5f}).")


def build_map(name: str) -> dict[str, Any]:
    emb = load(name)
    scaled = scale(umap_2d(emb))
    resolved, rounds = resolve(scaled, emb.zs)
    final = np.round(resolved, DECIMALS)
    verify(final)
    shift = np.linalg.norm(final - scaled, axis=1)
    if shift.max() > MAX_DISPLACEMENT:
        raise RuntimeError(f"{name}: en büyük yer değiştirme {shift.max():.4f} > {MAX_DISPLACEMENT}")
    coords = {z: final[i] for i, z in enumerate(emb.zs)}
    points = []
    for z in range(1, 119):
        if z in coords:
            points.append({"z": z, "status": "present", "x": float(coords[z][0]), "y": float(coords[z][1])})
        else:
            points.append({"z": z, "status": "absent", "x": None, "y": None, "reason": "not_in_source"})
    return {
        "source": "elementembeddings",
        "file": f"{name}.csv",
        "preprocessing": "z-score (her özellik, vektörü olan elementler üzerinden)" if name == "magpie" else "ham vektörler",
        "metric": emb.metric,
        "dimensions": int(emb.matrix.shape[1]),
        "count": len(emb.zs),
        "umap": {**UMAP_PARAMS, "metric": emb.metric, "umap_learn": version("umap-learn")},
        "box": BOX,
        "resolution": {
            "rounds": rounds,
            "max_displacement": round(float(shift.max()), DECIMALS),
            "mean_displacement": round(float(shift.mean()), DECIMALS),
        },
        "points": points,
    }


def build() -> dict[str, Any]:
    return {name: build_map(name) for name in ("magpie", "mat2vec")}


def main() -> int:
    write_json(DATA_DIR / "similarity.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
