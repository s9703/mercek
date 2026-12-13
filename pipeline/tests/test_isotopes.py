"""Aşama 5 G6: izotop verileri (src/data/isotopes.json)."""

from __future__ import annotations

import build_70_isotopes as b
from mercek_pipeline.jsonio import dumps, load_json
from mercek_pipeline.paths import DATA_DIR

OUT = load_json(DATA_DIR / "isotopes.json")
BY_Z = {row["z"]: row for row in OUT}
ELEMENTS = {e["z"]: e for e in load_json(DATA_DIR / "elements.json")}


def test_output_is_up_to_date() -> None:
    assert (DATA_DIR / "isotopes.json").read_text(encoding="utf-8") == dumps(b.build())


def test_all_118_elements_present() -> None:
    assert [row["z"] for row in OUT] == list(range(1, 119))
    assert all(row["total_known"] >= 1 for row in OUT)


def test_observationally_stable_count_and_known_rules() -> None:
    # mendeleev elements.db'deki abundance=NULL, is_radioactive=0 hatalı satırlar dışlanır.
    total_stable = sum(len(row["stable"]) for row in OUT)
    assert total_stable == 253
    assert BY_Z[43]["stable"] == []  # Tc
    assert BY_Z[61]["stable"] == []  # Pm
    assert all(BY_Z[z]["stable"] == [] for z in range(83, 119))
    assert [iso["mass_number"] for iso in BY_Z[83]["natural_radioactive"]] == [209]  # Bi-209


def test_ciaaw_reference_isotopes_reconciled() -> None:
    for z, el in ELEMENTS.items():
        ref = el["reference_isotope"]
        if ref is not None:
            longest = BY_Z[z]["longest_lived_radioactive"]
            assert longest is not None
            assert longest["source"] == "ciaaw"
            assert longest["mass_number"] == ref["mass_number"]
    # Mc-286: elements.db'de eksik olsa da CIAAW 2026 üzerinden tutarlıdır.
    assert BY_Z[115]["longest_lived_radioactive"]["mass_number"] == 286
