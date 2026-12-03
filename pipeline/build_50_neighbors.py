"""Komşuluklar: src/data/neighbors.json (docs/plan/ASAMA-1.md, K7).

- Klasik ve Janet: ızgarada dik bitişik (yukarı, aşağı, sol, sağ) dolu hücreler; yer tutucu
  ve boş hücre komşu değildir. En fazla 4.
- Benzerlik haritası: özgün çok boyutlu uzayda, K6 ön işlemi ve mesafesiyle k = 4 en yakın
  komşu; 2B izdüşüm kullanılmaz. Eşitlikte küçük Z önce gelir.
"""

from __future__ import annotations

import sys
from typing import Any

from mercek_pipeline.embeddings import distances, load
from mercek_pipeline.jsonio import load_json, write_json
from mercek_pipeline.paths import DATA_DIR

K = 4
STEPS = ((0, -1), (0, 1), (-1, 0), (1, 0))


def grid_neighbors(layout: dict[str, Any]) -> list[dict[str, Any]]:
    by_cell = {(p["col"], p["row"]): p["z"] for p in layout["positions"]}
    out = []
    for p in layout["positions"]:
        near = [by_cell[c] for dc, dr in STEPS if (c := (p["col"] + dc, p["row"] + dr)) in by_cell]
        out.append({"z": p["z"], "neighbors": sorted(near)})
    return out


def similarity_neighbors(name: str) -> list[dict[str, Any]]:
    emb = load(name)
    d = distances(emb)
    index = {z: i for i, z in enumerate(emb.zs)}
    out = []
    for z in range(1, 119):
        if z not in index:
            out.append({"z": z, "status": "absent", "neighbors": None})
            continue
        i = index[z]
        ranked = sorted((zz for zz in emb.zs if zz != z), key=lambda zz: (float(d[i, index[zz]]), zz))
        out.append({"z": z, "status": "present", "neighbors": ranked[:K]})
    return out


def build() -> dict[str, Any]:
    layouts = load_json(DATA_DIR / "layouts.json")
    grid = {name: grid_neighbors(lay) for name, lay in sorted(layouts.items())}
    sim = {name: similarity_neighbors(name) for name in ("magpie", "mat2vec")}
    return {
        "grid": grid,
        "similarity": {name: {"k": K, "space": "original", "neighbors": v} for name, v in sim.items()},
    }


def main() -> int:
    write_json(DATA_DIR / "neighbors.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
