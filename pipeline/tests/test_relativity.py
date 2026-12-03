"""G9: görelilik vaka kartları."""

from __future__ import annotations

import build_60_relativity as b
from mercek_pipeline.jsonio import dumps, load_json
from mercek_pipeline.paths import CURATED_DIR, DATA_DIR

OUT = load_json(DATA_DIR / "relativity_cards.json")
CURATED = load_json(CURATED_DIR / "relativity_cards.json")
SOURCES = {s["id"]: s for s in load_json(DATA_DIR / "sources.json")}


def test_output_is_up_to_date() -> None:
    assert (DATA_DIR / "relativity_cards.json").read_text(encoding="utf-8") == dumps(b.build())


def test_only_verified_cards_are_output() -> None:
    assert [c["id"] for c in OUT] == [c["id"] for c in CURATED if c["verified"]]
    assert {c["id"] for c in OUT} == {"og_melting", "og_semiconductor", "cn_noble_liquid"}


def test_every_number_has_doi_locator_and_text_match() -> None:
    for card in OUT:
        assert card["doi"] and SOURCES[card["source_id"]]["url"] == f"https://doi.org/{card['doi']}"
        assert SOURCES[card["source_id"]]["license"] == "CC BY 4.0"
        text = b.article_text(card["source_id"])
        assert card["claims"]
        for claim in card["claims"]:
            assert claim["locator"] and claim["unit"]
            assert claim["match"] in text
            assert str(claim["value"]) in claim["match"]


def test_og_and_cn_never_measured() -> None:
    for card in OUT:
        if card["z"] in (112, 118):
            assert all(c["status"] != "measured" for c in card["claims"])


def test_excluded_cards_have_reasons() -> None:
    excluded = [c for c in CURATED if not c["verified"]]
    assert {c["id"] for c in excluded} == {"au_colour", "hg_melting"}
    assert all(c["exclusion_reason"] and c["claims"] == [] for c in excluded)


def test_no_prose_in_output() -> None:
    for card in OUT:
        assert set(card) == {"id", "z", "source_id", "doi", "verified_on", "claims"}


def test_og_semiconductor_includes_uncertainty() -> None:
    card = next(c for c in OUT if c["id"] == "og_semiconductor")
    (claim,) = card["claims"]
    assert claim["value"] == 1.5 and claim["uncertainty"] == 0.6 and claim["match"] == "1.5±0.6 eV"
