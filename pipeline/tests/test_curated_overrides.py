"""G4: durum istisnaları, veri yok nedenleri ve faz satırı seçimleri."""

from __future__ import annotations

import collections
from pathlib import Path

import pytest

import mercek_pipeline.inputs as inputs_mod
from mercek_pipeline.inputs import mendeleev_query, pubchem_rows, read_curated_csv
from mercek_pipeline.jsonio import load_json
from mercek_pipeline.paths import CURATED_DIR
from mercek_pipeline.properties import BASIS_PREFIXES, PROPERTY_IDS
from mercek_pipeline.schema import ABSENT_NOTES, STATUSES
from mercek_pipeline.sources import article_in_repo, article_text, value_in_quote

REGISTERED = {s["id"] for s in load_json(CURATED_DIR / "sources.json")}
SYMBOLS = {z: r["Symbol"] for z, r in pubchem_rows().items()}


def check_basis(basis: str) -> None:
    assert basis in REGISTERED or basis.startswith(BASIS_PREFIXES), basis


def check_common(row: dict[str, str]) -> None:
    z = int(row["z"])
    assert SYMBOLS[z] == row["sembol"], row
    assert row["reason"].strip()
    check_basis(row["basis"])


def test_status_overrides_are_valid() -> None:
    rows = read_curated_csv("status_overrides.csv")
    for row in rows:
        check_common(row)
        assert row["property"] in PROPERTY_IDS
        assert row["status"] in STATUSES - {"absent"}
        assert row["locator"].strip()


def test_absent_reasons_are_valid() -> None:
    rows = read_curated_csv("absent_reasons.csv")
    for row in rows:
        check_common(row)
        assert row["property"] in PROPERTY_IDS
        assert row["note"] in ABSENT_NOTES
    keys = [(r["z"], r["property"]) for r in rows]
    assert len(keys) == len(set(keys))


def test_literature_values_are_valid() -> None:
    rows = read_curated_csv("literature_values.csv")
    sources = {s["id"]: s for s in load_json(CURATED_DIR / "sources.json")}
    for row in rows:
        assert row["property"] in PROPERTY_IDS
        assert row["status"] in STATUSES - {"absent"}
        src = sources[row["source"]]
        assert row["locator"].strip() and row["reason"].strip()
        assert value_in_quote(row["value"], row["match"])
        if src["stored_in_repo"]:
            # Açık lisanslı tam metin depoda: alıntı her çalıştırmada metinde aranır.
            assert src["license"].startswith("CC BY") and article_in_repo(row["source"])
            assert row["match"] in article_text(row["source"])
        else:
            # Açık lisansı olmayan makale (AGENTS.md §4.3): metin depoda yok, DOI ve birebir alıntı zorunlu.
            assert not article_in_repo(row["source"])
            assert src["url"].startswith("https://doi.org/") and len(row["match"]) >= 10
    others = {(r["z"], r["property"]) for name in ("absent_reasons.csv", "status_overrides.csv") for r in read_curated_csv(name)}
    assert not {(r["z"], r["property"]) for r in rows} & others


def test_no_value_has_both_override_and_absent_reason() -> None:
    a = {(r["z"], r["property"]) for r in read_curated_csv("absent_reasons.csv")}
    s = {(r["z"], r["property"]) for r in read_curated_csv("status_overrides.csv")}
    assert not a & s


def test_undefined_requires_registered_source_or_project_rule() -> None:
    for row in read_curated_csv("absent_reasons.csv"):
        if row["note"] == "undefined":
            assert row["basis"] in REGISTERED or row["basis"].startswith("rule:")


def test_noble_gas_pauling_and_negative_affinities() -> None:
    rows = {(int(r["z"]), r["property"]): r["note"] for r in read_curated_csv("absent_reasons.csv")}
    for z in (2, 10, 18):
        assert rows[(z, "en_pauling")] == "undefined"
    for z in (2, 4, 7, 18, 54, 70):
        assert rows[(z, "electron_affinity")] == "undefined"


def test_phase_choices_cover_exactly_multi_row_elements() -> None:
    counts = collections.Counter(r["atomic_number"] for r in mendeleev_query("SELECT atomic_number FROM phasetransitions"))
    multi = {z for z, n in counts.items() if n > 1}
    choices = read_curated_csv("phase_choices.csv")
    assert {int(r["z"]) for r in choices} == multi
    for r in choices:
        check_basis(r["basis"])
        (row,) = mendeleev_query("SELECT atomic_number, allotrope FROM phasetransitions WHERE id = ?", (int(r["row_id"]),))
        assert row["atomic_number"] == int(r["z"]) and row["allotrope"] == r["allotrope"]


def test_econf_overrides_are_valid() -> None:
    rows = read_curated_csv("econf_overrides.csv")
    assert {int(r["z"]) for r in rows} == {103}
    for row in rows:
        check_common(row)
        assert row["source"] in REGISTERED
        assert row["status"] in {"measured", "calculated"}
        assert row["locator"].strip()


def test_read_curated_csv_rejects_unquoted_comma(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    bad = tmp_path / "bad.csv"
    bad.write_text("a,b\n1,286,35 K\n", encoding="utf-8")
    monkeypatch.setattr(inputs_mod, "CURATED_DIR", tmp_path)
    with pytest.raises(ValueError, match="sütun sayısı"):
        inputs_mod.read_curated_csv("bad.csv")


def test_value_in_quote_accepts_mev() -> None:
    assert value_in_quote("0.31497", "The electron affinity of U was measured to be 314.97(9) meV.")
    assert value_in_quote("0.10923", "881.0(37) cm−1 or 0.109 23(46) eV")
    assert not value_in_quote("0.31497", "measured to be 1314.97(9) meV")
    assert not value_in_quote("0.31497", "measured to be 314.97 eV")
