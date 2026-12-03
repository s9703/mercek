"""G2: Türkçe element adları (pipeline/curated/names_tr.csv)."""

from __future__ import annotations

import csv
import re
from pathlib import Path

from mercek_pipeline.jsonio import load_json
from mercek_pipeline.paths import CURATED_DIR, REPO_DIR, SOURCES_DIR

NAMES = CURATED_DIR / "names_tr.csv"
RAW = CURATED_DIR / "names_tr_sources.csv"
NAME_SOURCES = {"tubitak-bt-poster", "meb-kimya10", "tdk-gts"}


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def names() -> dict[int, dict[str, str]]:
    return {int(r["z"]): r for r in read_csv(NAMES)}


def test_118_unique_rows_with_symbols_matching_pubchem() -> None:
    rows = read_csv(NAMES)
    assert [int(r["z"]) for r in rows] == list(range(1, 119))
    pubchem = load_json(SOURCES_DIR / "pubchem" / "periodictable.json")["Table"]["Row"]
    symbols = {int(r["Cell"][0]): r["Cell"][1] for r in pubchem}
    assert all(r["sembol"] == symbols[int(r["z"])] for r in rows)


def test_every_name_is_filled_and_sourced() -> None:
    registered = {s["id"] for s in load_json(CURATED_DIR / "sources.json")}
    for z, row in names().items():
        assert row["ad_tr"].strip(), f"{z}: ad boş"
        ids = [s.strip() for s in row["kaynak"].split(";")]
        assert ids and set(ids) <= (NAME_SOURCES & registered), f"{z}: kaynak {ids}"


def test_names_match_sources_unless_a_decision_is_recorded() -> None:
    """İki kaynak aynıysa ad onlardan gelir; değilse kullanıcı kararı not edilmiş ve farklar belgesinde yer alır."""
    diff_doc = (REPO_DIR / "docs" / "plan" / "ASAMA-1-ad-farklari.md").read_text(encoding="utf-8")
    for raw in read_csv(RAW):
        z = int(raw["z"])
        row = names()[z]
        decided = "kullanıcı kararı" in row["not"]
        if raw["tubitak_bt_poster"] == raw["meb_kimya10"] and not decided:
            assert row["ad_tr"] == raw["tubitak_bt_poster"]
        else:
            assert decided, f"{z}: fark var ama karar kaydı yok"
            assert row["ad_tr"] in {raw["tubitak_bt_poster"], raw["meb_kimya10"]}, f"{z}: ad kaynaklarda yok"
            assert re.search(rf"^\| {z} \| {raw['sembol']} \|.*\*\*{row['ad_tr']}\*\*", diff_doc, re.M), f"{z}: farklar belgesinde yok"


def test_terimler_fixed_names() -> None:
    """TERIMLER.md §1'deki kesinleşmiş adlar; 104 asla Kurçatovyum değildir."""
    n = names()
    assert n[104]["ad_tr"] == "Rutherfordiyum"
    assert n[113]["ad_tr"] == "Nihonyum"
    assert n[115]["ad_tr"] == "Moskovyum"
    assert n[117]["ad_tr"] == "Tennesin"
    assert n[118]["ad_tr"] == "Oganesson"
    terimler = (REPO_DIR / "TERIMLER.md").read_text(encoding="utf-8")
    for z in (113, 115, 117, 118):
        assert f"{n[z]['ad_tr']} ({z})" in terimler
    assert all("Kurçatovyum" not in r["ad_tr"] for r in n.values())


def test_names_are_capitalised_turkish_words() -> None:
    for z, row in names().items():
        assert re.fullmatch(r"[A-ZÇĞİÖŞÜ][a-zçğıöşü]+", row["ad_tr"]), f"{z}: {row['ad_tr']!r}"
