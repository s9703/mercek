"""G7: benzerlik haritası (src/data/similarity.json)."""

from __future__ import annotations

import csv
import os
import subprocess
import sys

import numpy as np
import pytest

import build_40_similarity as b
from mercek_pipeline.embeddings import load
from mercek_pipeline.jsonio import load_json
from mercek_pipeline.paths import DATA_DIR, PIPELINE_DIR, SOURCES_DIR

SIM = load_json(DATA_DIR / "similarity.json")


_REBUILD = "import sys, build_40_similarity as b; from mercek_pipeline.jsonio import dumps; sys.stdout.write(dumps(b.build()))"


def _rebuild_in_fresh_process() -> str:
    out = subprocess.run([sys.executable, "-c", _REBUILD], cwd=PIPELINE_DIR, capture_output=True, text=True, check=True, encoding="utf-8")
    return out.stdout


def test_two_fresh_processes_give_identical_bytes() -> None:
    """Belirlenimcilik: aynı makinede iki ayrı süreçte üretim aynı baytları vermeli (sabit tohum, tek iş parçacığı)."""
    assert _rebuild_in_fresh_process() == _rebuild_in_fresh_process()


@pytest.mark.skipif(
    os.environ.get("MERCEK_SIMILARITY_EXACT") != "1",
    reason=(
        "UMAP (numba) kayan nokta sonuçları işletim sistemi ve işlemciye göre değişir; depodaki dosya başka "
        "bir platformda üretildi (2026-12-13'te Linux x86_64'te farklı koordinatlar doğrulandı). Dosyanın "
        "üretildiği makinede MERCEK_SIMILARITY_EXACT=1 ile çalıştırılır."
    ),
)
def test_rebuild_matches_committed_file() -> None:
    """Depodaki dosya, üretildiği platformda yeniden üretimle bayt bayt aynı olmalı."""
    assert _rebuild_in_fresh_process() == (DATA_DIR / "similarity.json").read_text(encoding="utf-8")


@pytest.mark.parametrize("name", ["magpie", "mat2vec"])
def test_all_118_recorded(name: str) -> None:
    assert [p["z"] for p in SIM[name]["points"]] == list(range(1, 119))


def test_magpie_absent_cf_to_og() -> None:
    absent = [p["z"] for p in SIM["magpie"]["points"] if p["status"] == "absent"]
    assert absent == list(range(98, 119))
    assert all(p["x"] is None and p["y"] is None for p in SIM["magpie"]["points"] if p["status"] == "absent")
    assert all(p["status"] == "present" for p in SIM["mat2vec"]["points"])


@pytest.mark.parametrize("name", ["magpie", "mat2vec"])
def test_no_overlap_and_inside_bounds_on_rounded_output(name: str) -> None:
    m = SIM[name]
    s = m["box"]
    pts = np.array([[p["x"], p["y"]] for p in m["points"] if p["status"] == "present"])
    assert np.all(pts >= s / 2) and np.all(pts <= 1 - s / 2)
    d = np.abs(pts[:, None, :] - pts[None, :, :]).max(axis=2)
    np.fill_diagonal(d, np.inf)
    assert d.min() >= s - 1e-9
    assert all(round(v, 4) == v for v in pts.ravel())


@pytest.mark.parametrize("name", ["magpie", "mat2vec"])
def test_displacement_and_parameters(name: str) -> None:
    m = SIM[name]
    assert m["resolution"]["max_displacement"] <= 0.1
    assert m["umap"]["random_state"] == 42 and m["umap"]["n_neighbors"] == 15 and m["umap"]["min_dist"] == 0.3
    assert m["metric"] == {"magpie": "euclidean", "mat2vec": "cosine"}[name]


@pytest.mark.parametrize("name", ["magpie", "mat2vec"])
def test_input_vectors_finite_and_nonzero(name: str) -> None:
    with (SOURCES_DIR / "elementembeddings" / f"{name}.csv").open(encoding="utf-8") as f:
        rows = list(csv.reader(f))[1:]
    raw = np.array([[float(x) for x in r[1:]] for r in rows])
    assert np.all(np.isfinite(raw))
    assert np.all(np.linalg.norm(raw, axis=1) > 0)
    emb = load(name)
    assert emb.matrix.shape[0] == {"magpie": 97, "mat2vec": 118}[name]


def test_loader_rejects_nan() -> None:
    from mercek_pipeline.embeddings import check_finite

    with pytest.raises(ValueError):
        check_finite("x", np.array([[1.0, np.nan]]))


def test_resolver_separates_identical_points_deterministically() -> None:
    pts = np.array([[0.5, 0.5], [0.5, 0.5], [0.5, 0.5]])
    out1, _ = b.resolve(pts, (1, 2, 3))
    out2, _ = b.resolve(pts, (1, 2, 3))
    assert np.array_equal(out1, out2)
    b.verify(np.round(out1, 4))


def _procrustes_disparity(a: np.ndarray, b_pts: np.ndarray) -> float:
    """İki 2B nokta kümesi arasında döndürme/yansıtma/ölçek sonrası normalleştirilmiş Procrustes farkı."""
    ac = a - a.mean(axis=0)
    bc = b_pts - b_pts.mean(axis=0)
    an = ac / np.linalg.norm(ac)
    bn = bc / np.linalg.norm(bc)
    u, _, vt = np.linalg.svd(an.T @ bn)
    rot = u @ vt
    return float(np.sum((an @ rot - bn) ** 2))


@pytest.mark.parametrize("name", ["magpie", "mat2vec"])
def test_procrustes_structural_stability(name: str) -> None:
    """Platformlar arası kayan nokta farkları olsa bile UMAP küresel geometrisi korunmalı (Procrustes farkı < 0,15)."""
    rebuilt = b.build_map(name)
    ref = np.array([[p["x"], p["y"]] for p in SIM[name]["points"] if p["status"] == "present"])
    cur = np.array([[p["x"], p["y"]] for p in rebuilt["points"] if p["status"] == "present"])
    assert ref.shape == cur.shape
    assert _procrustes_disparity(ref, cur) < 0.15

