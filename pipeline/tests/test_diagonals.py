"""Çapraz ilişkiler veri bütünlüğü testi (src/data/diagonals.json)."""

from __future__ import annotations

import build_80_diagonals
from mercek_pipeline.jsonio import dumps, load_json
from mercek_pipeline.paths import DATA_DIR

DIAGONALS = load_json(DATA_DIR / "diagonals.json")
SOURCE_IDS = {s["id"] for s in load_json(DATA_DIR / "sources.json")}


def test_diagonals_output_is_up_to_date() -> None:
    assert (DATA_DIR / "diagonals.json").read_text(encoding="utf-8") == dumps(build_80_diagonals.build())


def test_three_canonical_diagonal_pairs() -> None:
    pairs = {(p["z1"], p["z2"]) for p in DIAGONALS}
    assert pairs == {(3, 12), (4, 13), (5, 14)}


def test_every_diagonal_has_verified_source_and_metrics() -> None:
    for p in DIAGONALS:
        assert p["source_id"] in SOURCE_IDS
        assert p["summary_student_tr"] and p["summary_technical_tr"]
        metric_ids = {m["id"] for m in p["metrics"]}
        assert metric_ids == {"en_pauling", "covalent_radius", "ionic_radius", "charge_radius_ratio", "ionization_energy_1"}
        for m in p["metrics"]:
            assert m["source"] in SOURCE_IDS
            assert m["status"] in {"measured", "calculated"}
            assert isinstance(m["v1"], (int, float)) and m["v1"] > 0
            assert isinstance(m["v2"], (int, float)) and m["v2"] > 0
