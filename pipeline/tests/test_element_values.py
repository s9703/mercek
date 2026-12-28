"""G5: özellik değerleri (§4.2 şeması, K1b, K1c) ve özellik kataloğu."""

from __future__ import annotations

import build_10_elements
import build_20_properties
from mercek_pipeline.inputs import mendeleev_query, read_curated_csv
from mercek_pipeline.jsonio import dumps, load_json
from mercek_pipeline.paths import DATA_DIR
from mercek_pipeline.properties import PROPERTY_IDS
from mercek_pipeline.schema import validate_value

ELEMENTS = load_json(DATA_DIR / "elements.json")
PROPS = load_json(DATA_DIR / "properties.json")
BY = {e["symbol"]: e for e in ELEMENTS}
SOURCE_IDS = {s["id"] for s in load_json(DATA_DIR / "sources.json")}


def v(symbol: str, prop: str) -> dict:
    return BY[symbol]["properties"][prop]


def test_outputs_are_up_to_date() -> None:
    assert (DATA_DIR / "elements.json").read_text(encoding="utf-8") == dumps(build_10_elements.build())
    assert (DATA_DIR / "properties.json").read_text(encoding="utf-8") == dumps(build_20_properties.build())


def test_every_value_follows_schema_and_has_registered_source() -> None:
    for e in ELEMENTS:
        assert set(e["properties"]) == PROPERTY_IDS
        for value in e["properties"].values():
            validate_value(value, SOURCE_IDS)


def test_units_are_consistent_with_catalog() -> None:
    units = {p["id"]: p["unit"] for p in PROPS}
    for e in ELEMENTS:
        for pid, value in e["properties"].items():
            assert value["unit"] == units[pid]


def test_catalog_units_match_mendeleev_metadata() -> None:
    meta = {(r["table_name"], r["column_name"]): r["unit"] for r in mendeleev_query("SELECT * FROM propertymetadata")}
    column = {
        "atomic_radius": ("elements", "atomic_radius_rahm"),
        "covalent_radius": ("elements", "covalent_radius_cordero"),
        "en_pauling": ("elements", "en_pauling"),
        "en_allen": ("elements", "en_allen"),
        "electron_affinity": ("elements", "electron_affinity"),
        "density": ("elements", "density"),
        "melting_point": ("phasetransitions", "melting_point"),
        "boiling_point": ("phasetransitions", "boiling_point"),
        "ionization_energy_1": ("ionizationenergies", "ionization_energy"),
        "mendeleev_number": ("elements", "mendeleev_number"),
    }
    units = {p["id"]: p["unit"] for p in PROPS}
    for pid, key in column.items():
        expected = meta[key]
        expected = None if expected is None else expected.replace("^3", "³")
        assert units[pid] == expected, pid
    # Bilinçli fark: standart atom kütlesi boyutsuzdur (Ar°); mendeleev "Da" yazıyor.
    assert meta[("elements", "atomic_weight")] == "Da" and units["atomic_mass"] is None


def test_catalog() -> None:
    assert [p["id"] for p in PROPS] == [
        "atomic_mass", "atomic_radius", "covalent_radius", "en_pauling", "en_allen", "ionization_energy_1",
        "electron_affinity", "density", "melting_point", "boiling_point", "mendeleev_number",
    ]
    for p in PROPS:
        assert p["scale"] == "linear" and p["axis"] is True
        assert p["log_allowed"] is (p["id"] in {"density", "melting_point", "boiling_point"})
        assert p["label_key"] == f"properties.{p['id']}"
        assert "status_label" not in p


def test_undefined_is_never_zero() -> None:
    for e in ELEMENTS:
        for value in e["properties"].values():
            if value["status"] == "absent":
                assert value["value"] is None


def test_noble_gas_pauling() -> None:
    for s in ("He", "Ne", "Ar"):
        assert v(s, "en_pauling")["status"] == "absent" and v(s, "en_pauling")["note"] == "undefined"
    assert v("Xe", "en_pauling")["value"] == 2.6 and v("Xe", "en_pauling")["status"] == "measured"
    assert v("Kr", "en_pauling")["note"] == "not_measured"  # mendeleev'de yok; PubChem'den doldurulmaz


def test_hard_rules() -> None:
    for e in ELEMENTS:
        z = e["z"]
        for pid, value in e["properties"].items():
            if z in (112, 118):
                assert value["status"] != "measured", (z, pid)
            if (z in (85, 87) or z >= 100) and pid in {"density", "melting_point", "boiling_point"}:
                assert value["status"] != "measured", (z, pid)
            if z >= 104 and pid == "electron_affinity":
                assert value["status"] != "measured"


def test_sublimation_and_phase_choices() -> None:
    assert v("He", "melting_point")["status"] == "absent" and v("He", "melting_point")["note"] == "undefined"
    for s in ("C", "As"):
        assert BY[s]["sublimes"]["value"] is True
        assert v(s, "melting_point")["note"] == "undefined"
        assert v(s, "boiling_point")["note"] == "undefined"  # süblimleşme sıcaklığı yazılmaz
    assert sum(e["sublimes"]["value"] for e in ELEMENTS) == 2
    assert v("S", "melting_point")["value"] == 388.36
    assert v("Sn", "melting_point")["value"] == 505.078
    assert v("P", "melting_point")["value"] == 317.3


def test_ionization_flag_mapping() -> None:
    assert v("H", "ionization_energy_1")["status"] == "calculated"
    assert v("Rf", "ionization_energy_1")["status"] == "calculated"
    for s in ("Pr", "Pa", "Fm", "Md", "Sg", "Bh", "Hs"):
        assert v(s, "ionization_energy_1")["status"] == "estimated", s
    assert v("Fe", "ionization_energy_1")["status"] == "measured"
    assert v("Og", "ionization_energy_1")["status"] == "absent"


def test_atomic_mass_and_radius_rules() -> None:
    assert v("Og", "atomic_mass") == {"value": None, "unit": None, "status": "absent", "source": "ciaaw", "note": "undefined"}
    assert v("Fe", "atomic_mass")["value"] == 55.845 and v("Fe", "atomic_mass")["source"] == "ciaaw"
    # R2 #8: CIAAW 2024 güncellemeleri ve kısaltılmış değer (Ar 39,95).
    assert v("Zr", "atomic_mass")["value"] == 91.222
    assert v("Gd", "atomic_mass")["value"] == 157.249
    assert v("Lu", "atomic_mass")["value"] == 174.96669
    assert v("Hf", "atomic_mass")["value"] == 178.486
    assert v("Ar", "atomic_mass")["value"] == 39.95
    assert all(e["properties"]["atomic_radius"]["status"] in {"calculated", "absent"} for e in ELEMENTS)
    assert all(e["properties"]["mendeleev_number"]["status"] == "calculated" for e in ELEMENTS)


def test_r2_suppressions_and_unbound_affinities() -> None:
    # R2 #2 ve #4: yanlış ölçüm etiketli eski tahminler ve Lu Pauling 1,0 hatası bastırıldı.
    for sym, prop in [
        ("Lu", "en_pauling"), ("Hf", "electron_affinity"), ("Po", "electron_affinity"),
        ("Po", "en_allen"), ("At", "en_allen"),
        ("Rn", "en_allen"), ("Ac", "boiling_point"),
    ]:
        assert v(sym, prop)["status"] == "absent" and v(sym, prop)["note"] == "unknown", (sym, prop)
    # R2 #6: kararlı anyonu olmayan elementler tutarlı biçimde undefined.
    for sym in ("He", "Be", "N", "Ne", "Mg", "Ar", "Mn", "Zn", "Kr", "Cd", "Xe", "Yb", "Hg", "Rn"):
        assert v(sym, "electron_affinity")["status"] == "absent", sym
        assert v(sym, "electron_affinity")["note"] == "undefined", sym


def test_curated_rows_are_applied() -> None:
    for r in read_curated_csv("absent_reasons.csv"):
        value = next(e for e in ELEMENTS if e["z"] == int(r["z"]))["properties"][r["property"]]
        assert value["status"] == "absent" and value["note"] == r["note"]
    for r in read_curated_csv("status_overrides.csv"):
        value = next(e for e in ELEMENTS if e["z"] == int(r["z"]))["properties"][r["property"]]
        assert value["status"] == r["status"]
    assert v("At", "density")["status"] == "estimated"


def test_literature_values_are_applied() -> None:
    # Astatinin elektron ilgisi: CRC 2014 tahmini bastırılmıştı, yerine ilk ölçüm (Leimbach ve ark. 2020).
    at = v("At", "electron_affinity")
    assert at == {"value": 2.41578, "unit": "eV", "status": "measured", "source": "leimbach2020-at", "note": None}
    for r in read_curated_csv("literature_values.csv"):
        value = next(e for e in ELEMENTS if e["z"] == int(r["z"]))["properties"][r["property"]]
        assert value["value"] == float(r["value"]) and value["status"] == r["status"] and value["source"] == r["source"]


def test_no_float_noise() -> None:
    text = (DATA_DIR / "elements.json").read_text(encoding="utf-8")
    assert "99999999" not in text and "00000001" not in text


def test_lanthanide_and_actinide_affinities_use_modern_measurements() -> None:
    # 2026-12-14: mendeleev'deki eski lantanit değerleri (ör. Nd 1,916 eV) fotoelektron görüntüleme
    # ölçümlerinin dokuz-yirmi katıydı; yerlerine güncel ölçümler girdi. Th ve U ilk kez ölçümle dolar.
    # 2026-12-28 (R2): Th ve U birincil ölçüm makalelerinden (Tang ve ark. 2019, 2021).
    expected = {
        "La": ("blondel2020-la", 0.557546), "Ce": ("fu2020-ce", 0.60016), "Pr": ("fu2020-prndtb", 0.10923),
        "Nd": ("fu2020-prndtb", 0.09748), "Eu": ("cheng2015-eu", 0.116), "Tb": ("fu2020-prndtb", 0.13131),
        "Lu": ("fu2019-lu", 0.23882), "Th": ("tang2019-th", 0.60769), "U": ("tang2021-u", 0.31497),
    }
    for sym, (source, value) in expected.items():
        ea = v(sym, "electron_affinity")
        assert ea == {"value": value, "unit": "eV", "status": "measured", "source": source, "note": None}, sym
    # Ölçülmüş lantanit elektron ilgilerinin hiçbiri 0,7 eV'yi geçmez (Tm hariç: 1,029 eV, Davis ve Thompson 2001).
    for z in range(57, 72):
        ea = next(e for e in ELEMENTS if e["z"] == z)["properties"]["electron_affinity"]
        if ea["status"] == "measured" and z != 69:
            assert ea["value"] < 0.7, z
