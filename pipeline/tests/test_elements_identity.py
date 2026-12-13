"""G3: element kimliği (src/data/elements.json)."""

from __future__ import annotations

import collections
import re

import pytest

import build_10_elements
from mercek_pipeline import econf
from mercek_pipeline.inputs import ciaaw_standard_weights, mendeleev_elements, pubchem_rows
from mercek_pipeline.jsonio import dumps, load_json
from mercek_pipeline.madelung import block, slot
from mercek_pipeline.paths import DATA_DIR

ELEMENTS = load_json(DATA_DIR / "elements.json")
BY_Z = {e["z"]: e for e in ELEMENTS}
BY_SYMBOL = {e["symbol"]: e for e in ELEMENTS}
SOURCE_IDS = {s["id"] for s in load_json(DATA_DIR / "sources.json")}


def test_output_is_up_to_date() -> None:
    assert (DATA_DIR / "elements.json").read_text(encoding="utf-8") == dumps(build_10_elements.build())


def test_exactly_118_unique_elements() -> None:
    assert [e["z"] for e in ELEMENTS] == list(range(1, 119))
    assert len({e["symbol"] for e in ELEMENTS}) == 118


def test_symbols_agree_between_pubchem_and_mendeleev() -> None:
    pc, md = pubchem_rows(), mendeleev_elements()
    assert all(pc[z]["Symbol"] == md[z]["symbol"] == BY_Z[z]["symbol"] for z in range(1, 119))


def test_every_element_has_turkish_name() -> None:
    assert all(e["name_tr"] for e in ELEMENTS)


def test_identity_sources_are_registered() -> None:
    for e in ELEMENTS:
        for field, src in e["sources"].items():
            ids = src if isinstance(src, list) else [src]
            for s in ids:
                assert s in SOURCE_IDS or s.startswith("derived:"), (e["z"], field, s)
        for key in ("electron_configuration", "category", "discovery", "standard_atomic_weight"):
            assert e[key]["source"] in SOURCE_IDS


def test_category_counts_and_polonium() -> None:
    counts = collections.Counter(e["category"]["code"] for e in ELEMENTS)
    assert counts == {
        "transition_metal": 38, "lanthanide": 15, "actinide": 15, "post_transition_metal": 12,
        "reactive_nonmetal": 7, "noble_gas": 7, "alkali_metal": 6, "alkaline_earth_metal": 6,
        "metalloid": 6, "halogen": 6,
    }
    assert BY_SYMBOL["Po"]["category"]["code"] == "post_transition_metal"
    assert BY_SYMBOL["Po"]["category"]["override"]["from"] == "metalloid"
    metalloids = sorted(e["symbol"] for e in ELEMENTS if e["category"]["code"] == "metalloid")
    assert metalloids == sorted(["B", "Si", "Ge", "As", "Sb", "Te"])
    assert sum(1 for e in ELEMENTS if e["category"]["override"]) == 1


def test_lanthanides_and_actinides_are_15_each() -> None:
    assert [e["z"] for e in ELEMENTS if e["category"]["code"] == "lanthanide"] == list(range(57, 72))
    assert [e["z"] for e in ELEMENTS if e["category"]["code"] == "actinide"] == list(range(89, 104))


def test_ancient_elements() -> None:
    for e in ELEMENTS:
        d = e["discovery"]
        assert d["source"] in SOURCE_IDS
        assert d["criterion"] in {"first_observation", "ancient"}
        if d["ancient"]:
            assert d["year"] is None
            assert d["criterion"] == "ancient"
        else:
            assert isinstance(d["year"], int) and 1500 < d["year"] < 2100
            assert d["criterion"] == "first_observation"
    assert BY_SYMBOL["Au"]["discovery"]["ancient"] is True
    # İlk gözlem standardı (2026-12-13 kullanıcı kararı):
    assert BY_SYMBOL["He"]["discovery"]["year"] == 1868
    assert BY_SYMBOL["He"]["discovery"]["note_tr"] is not None
    assert BY_SYMBOL["Al"]["discovery"]["year"] == 1825
    assert BY_SYMBOL["Ca"]["discovery"]["year"] == 1808
    assert BY_SYMBOL["F"]["discovery"]["year"] == 1886
    assert BY_SYMBOL["Si"]["discovery"]["year"] == 1824
    assert BY_SYMBOL["V"]["discovery"]["year"] == 1801
    assert BY_SYMBOL["Nd"]["discovery"]["year"] == 1885
    assert BY_SYMBOL["Pa"]["discovery"]["year"] == 1913
    assert BY_SYMBOL["Rf"]["discovery"]["year"] == 1969 and BY_SYMBOL["Rf"]["discovery"]["source"] == "iupac-twg-1993"
    assert BY_SYMBOL["Db"]["discovery"]["year"] == 1970 and BY_SYMBOL["Db"]["discovery"]["source"] == "iupac-twg-1993"
    assert BY_SYMBOL["Nh"]["discovery"]["year"] == 2004 and BY_SYMBOL["Nh"]["discovery"]["source"] == "iupac-jwp-2016"
    assert BY_SYMBOL["Og"]["discovery"]["year"] == 2002 and BY_SYMBOL["Og"]["discovery"]["source"] == "iupac-jwp-2016"


def test_group_null_only_for_f_rows() -> None:
    for e in ELEMENTS:
        if 57 <= e["z"] <= 71 or 89 <= e["z"] <= 103:
            assert e["group"] is None
        else:
            assert 1 <= e["group"] <= 18
    assert BY_SYMBOL["Fe"]["group"] == 8 and BY_SYMBOL["He"]["group"] == 18


def test_blocks_follow_madelung() -> None:
    assert BY_SYMBOL["He"]["block"] == "s"
    assert BY_SYMBOL["La"]["block"] == "f" and BY_SYMBOL["Lu"]["block"] == "d"
    assert BY_SYMBOL["Ac"]["block"] == "f" and BY_SYMBOL["Lr"]["block"] == "d"
    assert collections.Counter(e["block"] for e in ELEMENTS) == {"s": 14, "p": 36, "d": 40, "f": 28}
    assert all(e["block"] == block(e["z"]) for e in ELEMENTS)


def test_madelung_slot_examples() -> None:
    assert (slot(26).n, slot(26).l) == (3, 2)
    assert (slot(57).n, slot(57).l, slot(57).index) == (4, 3, 0)
    with pytest.raises(ValueError):
        slot(119)


def test_electron_configuration_text_is_clean() -> None:
    for e in ELEMENTS:
        ec = e["electron_configuration"]
        for text in (ec["shorthand"], ec["full"]):
            assert "predicted" not in text and "calculated" not in text
            assert re.fullmatch(r"(\[[A-Z][a-z]?\] )?\d[spdf]\d+( \d[spdf]\d+)*", text), text
        assert re.fullmatch(r"\d[spdf]\d+( \d[spdf]\d+)*", ec["full"])


def test_full_configuration_matches_subshells_and_z() -> None:
    for e in ELEMENTS:
        ec = e["electron_configuration"]
        rebuilt = " ".join(f"{s['n']}{'spdf'[s['l']]}{s['electrons']}" for s in ec["subshells"])
        assert rebuilt == ec["full"]
        assert sum(s["electrons"] for s in ec["subshells"]) == e["z"]
    assert BY_SYMBOL["Fe"]["electron_configuration"]["shorthand"] == "[Ar] 3d6 4s2"
    assert BY_SYMBOL["Fe"]["electron_configuration"]["full"] == "1s2 2s2 2p6 3s2 3p6 3d6 4s2"
    assert BY_SYMBOL["Cr"]["electron_configuration"]["shorthand"] == "[Ar] 3d5 4s1"
    # R2 #1: lavrensiyumun görelilikli temel durumu (NIST ASD / mendeleev).
    assert BY_SYMBOL["Lr"]["electron_configuration"]["shorthand"] == "[Rn] 5f14 7s2 7p1"
    assert BY_SYMBOL["Lr"]["electron_configuration"]["source"] == "mendeleev"


def test_configuration_status_rules() -> None:
    for e in ELEMENTS:
        st = e["electron_configuration"]["status"]
        assert st in {"measured", "calculated"}
        if e["z"] >= 104:
            assert st != "measured"
    assert BY_SYMBOL["Og"]["electron_configuration"]["status"] == "calculated"
    assert BY_SYMBOL["Fe"]["electron_configuration"]["status"] == "measured"


def test_superheavy_flag() -> None:
    assert [e["z"] for e in ELEMENTS if e["superheavy"]] == list(range(104, 119))


def test_standard_atomic_weight_follows_ciaaw() -> None:
    ciaaw = ciaaw_standard_weights()
    without = {z for z, v in ciaaw.items() if v is None}
    assert without == {43, 61} | set(range(84, 90)) | set(range(93, 119))
    for e in ELEMENTS:
        exists = e["z"] not in without
        assert e["standard_atomic_weight"]["exists"] is exists
        assert (e["reference_isotope"] is None) is exists
    # Aralık biçimli 14 element standart değerlidir (R1 #3).
    for sym in ("H", "Li", "B", "C", "N", "O", "Mg", "Si", "S", "Cl", "Ar", "Br", "Tl", "Pb"):
        assert BY_SYMBOL[sym]["standard_atomic_weight"]["exists"]
        assert ciaaw[BY_SYMBOL[sym]["z"]].startswith("[")


def test_reference_isotopes_follow_ciaaw_2026() -> None:
    for e in ELEMENTS:
        ri = e["reference_isotope"]
        if ri is not None:
            assert ri["source"] == "ciaaw"
            assert ri["mass_number"] in ri["candidates"]
    assert BY_SYMBOL["Cn"]["reference_isotope"]["mass_number"] == 286
    assert BY_SYMBOL["Cn"]["reference_isotope"]["candidates"] == [285, 286, 287]
    assert BY_SYMBOL["Og"]["reference_isotope"]["mass_number"] == 295
    assert BY_SYMBOL["Mt"]["reference_isotope"]["candidates"] == [276, 278]
    assert BY_SYMBOL["Mc"]["reference_isotope"]["mass_number"] == 286
    assert BY_SYMBOL["Tc"]["reference_isotope"]["candidates"] == [97, 98]


def test_parse_rejects_garbage() -> None:
    with pytest.raises(ValueError):
        econf.parse("[Ar]3d6 4s2 foo", lambda s: {})


def test_half_life_units() -> None:
    assert build_10_elements.half_life_seconds(1, "kyear") == pytest.approx(1000 * 365.2422 * 86400)
    assert build_10_elements.half_life_seconds(2, "msec") == pytest.approx(0.002)
    with pytest.raises(ValueError):
        build_10_elements.half_life_seconds(1, "fortnight")
