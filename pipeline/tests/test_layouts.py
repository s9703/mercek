"""G6: Klasik ve Janet düzenleri (src/data/layouts.json). Konumlar `(col, row)`, 0 tabanlı."""

from __future__ import annotations

import collections

import pytest

import build_30_layouts
from mercek_pipeline.jsonio import dumps, load_json
from mercek_pipeline.paths import DATA_DIR

LAYOUTS = load_json(DATA_DIR / "layouts.json")
SYM = {e["symbol"]: e["z"] for e in load_json(DATA_DIR / "elements.json")}
BLOCK = {e["z"]: e["block"] for e in load_json(DATA_DIR / "elements.json")}


def pos(layout: str, symbol: str) -> tuple[int, int]:
    p = next(p for p in LAYOUTS[layout]["positions"] if p["z"] == SYM[symbol])
    return p["col"], p["row"]


def test_output_is_up_to_date() -> None:
    assert (DATA_DIR / "layouts.json").read_text(encoding="utf-8") == dumps(build_30_layouts.build())


def test_layout_set() -> None:
    assert set(LAYOUTS) == {"classic18_iupac", "classic18_la_ac", "classic18_lu_lr", "classic32_la_ac", "classic32_lu_lr", "janet"}


@pytest.mark.parametrize("name", sorted(LAYOUTS))
def test_118_elements_one_cell_each_inside_unit_square(name: str) -> None:
    lay = LAYOUTS[name]
    zs = [p["z"] for p in lay["positions"]]
    assert zs == list(range(1, 119))
    cells = [(p["col"], p["row"]) for p in lay["positions"]] + [(p["col"], p["row"]) for p in lay["placeholders"]]
    assert len(cells) == len(set(cells))
    for p in lay["positions"] + lay["placeholders"]:
        assert 0 <= p["col"] < lay["cols"] and 0 <= p["row"] < lay["rows"]
        assert 0 < p["x"] < 1 and 0 < p["y"] < 1
        assert p["x"] == round((p["col"] + 0.5) / lay["cols"], 6)
        assert p["y"] == round((p["row"] + 0.5) / lay["rows"], 6)


@pytest.mark.parametrize(
    ("symbol", "cell"),
    [("H", (30, 0)), ("He", (31, 0)), ("Be", (31, 1)), ("La", (0, 6)), ("Lu", (14, 6)), ("Y", (14, 5)),
     ("Ac", (0, 7)), ("Lr", (14, 7)), ("Ra", (31, 6)), ("Og", (29, 7))],
)
def test_janet_checkpoints(symbol: str, cell: tuple[int, int]) -> None:
    assert pos("janet", symbol) == cell


def test_janet_he_above_be_in_s_block() -> None:
    he, be = pos("janet", "He"), pos("janet", "Be")
    assert he[0] == be[0] and he[1] == be[1] - 1
    assert BLOCK[SYM["He"]] == "s"


def test_janet_row_lengths_and_block_order() -> None:
    lay = LAYOUTS["janet"]
    counts = collections.Counter(p["row"] for p in lay["positions"])
    assert [counts[r] for r in range(8)] == [2, 2, 8, 8, 18, 18, 32, 30]
    order = "fdps"
    for row in range(8):
        cells = sorted((p["col"], BLOCK[p["z"]]) for p in lay["positions"] if p["row"] == row)
        ranks = [order.index(b) for _, b in cells]
        assert ranks == sorted(ranks), row
    for p in lay["positions"]:
        assert p["n_plus_l"] == p["row"] + 1


def test_classic18_checkpoints() -> None:
    for option in ("iupac", "la_ac", "lu_lr"):
        name = f"classic18_{option}"
        assert pos(name, "Fe") == (7, 3)
        assert pos(name, "He") == (17, 0)
        assert pos(name, "Og") == (17, 6)
        assert LAYOUTS[name]["cols"] == 18 and LAYOUTS[name]["rows"] == 10
        assert not any(p["row"] == 7 for p in LAYOUTS[name]["positions"])  # ayraç satırı boş


def test_group3_options_18() -> None:
    assert (pos("classic18_lu_lr", "Lu"), pos("classic18_lu_lr", "Lr")) == ((2, 5), (2, 6))
    assert (pos("classic18_lu_lr", "La"), pos("classic18_lu_lr", "Ac")) == ((3, 8), (3, 9))
    assert (pos("classic18_la_ac", "La"), pos("classic18_la_ac", "Ac")) == ((2, 5), (2, 6))
    assert (pos("classic18_la_ac", "Lu"), pos("classic18_la_ac", "Lr")) == ((16, 8), (16, 9))
    assert (pos("classic18_iupac", "La"), pos("classic18_iupac", "Lu")) == ((2, 8), (16, 8))
    assert (pos("classic18_iupac", "Ac"), pos("classic18_iupac", "Lr")) == ((2, 9), (16, 9))


def test_iupac_placeholders() -> None:
    ph = LAYOUTS["classic18_iupac"]["placeholders"]
    assert [(p["label"], p["z_from"], p["z_to"], p["col"], p["row"]) for p in ph] == [
        ("57–71", 57, 71, 2, 5), ("89–103", 89, 103, 2, 6)]
    for name in LAYOUTS:
        if name != "classic18_iupac":
            assert LAYOUTS[name]["placeholders"] == []


def test_group3_options_32() -> None:
    assert pos("classic32_lu_lr", "La") == (2, 5) and pos("classic32_lu_lr", "Yb") == (15, 5)
    assert pos("classic32_lu_lr", "Lu") == (16, 5) and pos("classic32_lu_lr", "Y") == (16, 4)
    assert pos("classic32_la_ac", "La") == (2, 5) and pos("classic32_la_ac", "Y") == (2, 4)
    assert pos("classic32_la_ac", "Ce") == (3, 5) and pos("classic32_la_ac", "Lu") == (16, 5)
    for option in ("la_ac", "lu_lr"):
        assert pos(f"classic32_{option}", "Hf") == (17, 5)
        assert pos(f"classic32_{option}", "Og") == (31, 6)
        assert LAYOUTS[f"classic32_{option}"]["rows"] == 7
