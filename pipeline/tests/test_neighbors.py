"""G8: komşuluklar (src/data/neighbors.json)."""

from __future__ import annotations

import csv

import numpy as np
import pytest

import build_50_neighbors
from mercek_pipeline.jsonio import dumps, load_json
from mercek_pipeline.paths import DATA_DIR, SOURCES_DIR

NB = load_json(DATA_DIR / "neighbors.json")
SIM = load_json(DATA_DIR / "similarity.json")
SYM = {e["symbol"]: e["z"] for e in load_json(DATA_DIR / "elements.json")}


def grid(name: str) -> dict[int, list[int]]:
    return {x["z"]: x["neighbors"] for x in NB["grid"][name]}


def test_output_is_up_to_date() -> None:
    assert (DATA_DIR / "neighbors.json").read_text(encoding="utf-8") == dumps(build_50_neighbors.build())


@pytest.mark.parametrize("name", sorted(load_json(DATA_DIR / "layouts.json")))
def test_grid_neighbors_symmetric_and_at_most_four(name: str) -> None:
    g = grid(name)
    assert sorted(g) == list(range(1, 119))
    for z, near in g.items():
        assert len(near) <= 4 and z not in near
        for other in near:
            assert z in g[other], (name, z, other)


def test_helium_classic18_only_neon() -> None:
    for option in ("iupac", "la_ac", "lu_lr"):
        assert grid(f"classic18_{option}")[SYM["He"]] == [SYM["Ne"]]


def test_f_rows_not_adjacent_to_main_table_in_18_columns() -> None:
    g = grid("classic18_iupac")
    assert all(n in range(57, 72) or n in range(89, 104) for z in range(57, 72) for n in g[z])


def raw_knn(name: str, k: int = 4) -> dict[int, list[int]]:
    """Ham CSV'den bağımsız yeniden hesap (aynı ön işlem ve mesafe, ayrı kod)."""
    with (SOURCES_DIR / "elementembeddings" / f"{name}.csv").open(encoding="utf-8") as f:
        rows = list(csv.reader(f))[1:]
    zs = [SYM[r[0]] for r in rows]
    x = np.array([[float(v) for v in r[1:]] for r in rows])
    if name == "magpie":
        x = (x - x.mean(0)) / x.std(0)
        d = np.linalg.norm(x[:, None, :] - x[None, :, :], axis=2)
    else:
        u = x / np.linalg.norm(x, axis=1, keepdims=True)
        d = 1 - u @ u.T
    out = {}
    for i, z in enumerate(zs):
        order = sorted((j for j in range(len(zs)) if j != i), key=lambda j: (round(d[i, j], 12), zs[j]))
        out[z] = [zs[j] for j in order[:k]]
    return out


def sim_neighbors(name: str) -> dict[int, list[int] | None]:
    return {x["z"]: x["neighbors"] for x in NB["similarity"][name]["neighbors"]}


@pytest.mark.parametrize("name", ["magpie", "mat2vec"])
def test_similarity_neighbors_match_high_dimensional_knn(name: str) -> None:
    expected = raw_knn(name)
    got = sim_neighbors(name)
    for z, near in expected.items():
        assert got[z] == near, (name, z)
    assert NB["similarity"][name]["k"] == 4 and NB["similarity"][name]["space"] == "original"


@pytest.mark.parametrize("name", ["magpie", "mat2vec"])
def test_neighbors_are_not_from_2d_map(name: str) -> None:
    """En az bir elementte 2B harita koordinatlarından hesaplanan k-NN farklı çıkmalı."""
    pts = {p["z"]: (p["x"], p["y"]) for p in SIM[name]["points"] if p["status"] == "present"}
    zs = sorted(pts)
    xy = np.array([pts[z] for z in zs])
    d = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)
    two_d = {z: [zs[j] for j in sorted((j for j in range(len(zs)) if j != i), key=lambda j: (d[i, j], zs[j]))[:4]] for i, z in enumerate(zs)}
    got = sim_neighbors(name)
    differing = [z for z in zs if two_d[z] != got[z]]
    assert differing


def test_magpie_absent_elements_have_no_neighbors() -> None:
    for x in NB["similarity"]["magpie"]["neighbors"]:
        if x["z"] >= 98:
            assert x["status"] == "absent" and x["neighbors"] is None
        else:
            assert len(x["neighbors"]) == 4 and all(n < 98 for n in x["neighbors"])
