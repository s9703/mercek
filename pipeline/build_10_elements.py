"""Elementler: src/data/elements.json (docs/plan/ASAMA-1.md, K1, K1b, K1c, K3).

Kimlik alanları ve 11 özellik değeri (§4.2 şeması). Bir özellik için tek birincil
kaynak vardır; birincilde değer yoksa ikincilden doldurulmaz. İstisnalar yalnızca
pipeline/curated/ altındaki dosyalardan gelir. `literature_values.csv` satırları,
depodaki açık erişimli makalede alıntısı birebir bulunan değerlerdir.
"""

from __future__ import annotations

import re
import sys
from typing import Any

from mercek_pipeline import econf
from mercek_pipeline.inputs import (
    ciaaw_atomic_weight_decimals,
    ciaaw_atomic_weights,
    ciaaw_radioactive_isotopes,
    ciaaw_standard_weights,
    mendeleev_elements,
    mendeleev_query,
    pubchem_rows,
    read_curated_csv,
)
from mercek_pipeline.jsonio import write_json
from mercek_pipeline.madelung import block
from mercek_pipeline.paths import DATA_DIR
from mercek_pipeline.properties import BY_ID, PROPERTIES, PROPERTY_IDS
from mercek_pipeline.schema import Value, absent, present, validate_value
from mercek_pipeline.sources import article_in_repo, article_text, ungroup_digits

SUPERHEAVY_MIN_Z = 104  # aktinitlerden (Ac–Lr; IUPAC Red Book 2005, IR-3.5) sonraki elementler

CATEGORY_CODES = {
    "Alkali metal": "alkali_metal",
    "Alkaline earth metal": "alkaline_earth_metal",
    "Transition metal": "transition_metal",
    "Post-transition metal": "post_transition_metal",
    "Metalloid": "metalloid",
    "Nonmetal": "reactive_nonmetal",
    "Halogen": "halogen",
    "Noble gas": "noble_gas",
    "Lanthanide": "lanthanide",
    "Actinide": "actinide",
}

GROUPLESS = set(range(57, 72)) | set(range(89, 104))  # 3. grup üyeliği düzen seçeneğine bağlı (K5)

SECONDS = {
    "ysec": 1e-24, "zsec": 1e-21, "asec": 1e-18, "psec": 1e-12, "nsec": 1e-9, "usec": 1e-6,
    "msec": 1e-3, "sec": 1.0, "minute": 60.0, "hour": 3600.0, "day": 86400.0,
}
YEAR = 365.2422 * 86400.0
YEAR_PREFIX = {"": 1.0, "k": 1e3, "M": 1e6, "G": 1e9, "T": 1e12, "P": 1e15, "E": 1e18, "Z": 1e21, "Y": 1e24}


CIAAW_HALF_LIFE_RE = re.compile(r"^(\d+(?:\.\d+)?)(?:\([^)]+\))?\s*(Ma|ka|a|d|h|min|s|ms)$")
CIAAW_UNITS = {
    "ms": 1e-3,
    "s": 1.0,
    "min": 60.0,
    "h": 3600.0,
    "d": 86400.0,
    "a": YEAR,
    "ka": 1e3 * YEAR,
    "Ma": 1e6 * YEAR,
}


def half_life_seconds(value: float, unit: str) -> float:
    if unit in SECONDS:
        return value * SECONDS[unit]
    if unit.endswith("year") and unit[:-4] in YEAR_PREFIX:
        return value * YEAR_PREFIX[unit[:-4]] * YEAR
    raise ValueError(f"Bilinmeyen yarılanma süresi birimi: {unit!r}")


def ciaaw_half_life_seconds(text: str) -> float:
    m = CIAAW_HALF_LIFE_RE.fullmatch(text.strip())
    if not m:
        raise ValueError(f"Beklenmeyen CIAAW yarılanma süresi biçimi: {text!r}")
    return float(m.group(1)) * CIAAW_UNITS[m.group(2)]


def noble_core(symbol: str) -> econf.Occupancy:
    rows = {r["Symbol"]: r for r in pubchem_rows().values()}
    core, valence = econf.parse(rows[symbol]["ElectronConfiguration"], noble_core)
    return econf.expand(core, valence, noble_core)


def mendeleev_noble_core(symbol: str) -> econf.Occupancy:
    rows = {r["symbol"]: r for r in mendeleev_elements().values()}
    core, valence = econf.parse(rows[symbol]["electronic_configuration"], mendeleev_noble_core, implicit_one=True)
    return econf.expand(core, valence, mendeleev_noble_core)


def electron_configuration(
    z: int, raw: str, md_raw: str, overrides: dict[int, dict[str, str]]
) -> dict[str, Any]:
    if z in overrides:
        o = overrides[z]
        core, valence = econf.parse(md_raw, mendeleev_noble_core, implicit_one=True)
        full = econf.expand(core, valence, mendeleev_noble_core)
        shorthand = (f"[{core}] " if core else "") + econf.format_occ(valence)
        if shorthand != o["shorthand"]:
            raise ValueError(f"Z={z}: econf_overrides {o['shorthand']!r} bekliyor, mendeleev {shorthand!r} diyor.")
        status = "calculated" if z >= SUPERHEAVY_MIN_Z else o["status"]
        note = "z_ge_104" if z >= SUPERHEAVY_MIN_Z else (o["note"].strip() or None)
        source = o["source"]
    else:
        core, valence = econf.parse(raw, noble_core)
        full = econf.expand(core, valence, noble_core)
        if z >= SUPERHEAVY_MIN_Z:
            status, note = "calculated", "z_ge_104"
        elif any(mark in raw for mark in econf.ANNOTATIONS):
            status, note = "calculated", "predicted"
        else:
            status, note = "measured", None
        shorthand = (f"[{core}] " if core else "") + econf.format_occ(valence)
        source = "pubchem"
    if econf.electron_count(full) != z:
        raise ValueError(f"Z={z}: dizilimdeki elektron sayısı {econf.electron_count(full)}")
    return {
        "shorthand": shorthand,
        "full": econf.format_occ(full),
        "subshells": [{"n": n, "l": l, "electrons": full[(n, l)]} for n, l in econf.ordered(full)],
        "status": status,
        "note": note,
        "source": source,
    }


def category(z: int, raw: str, overrides: dict[int, dict[str, str]]) -> dict[str, Any]:
    code = CATEGORY_CODES[raw]
    result: dict[str, Any] = {"code": code, "source": "pubchem", "override": None}
    if z in overrides:
        o = overrides[z]
        if o["from"] != code:
            raise ValueError(f"Z={z}: kategori istisnası {o['from']} bekliyor, kaynak {code} diyor.")
        result = {"code": o["to"], "source": "pubchem", "override": {"from": code, "basis": o["basis"]}}
    return result


def discovery(z: int, md_year: int | None, overrides: dict[int, dict[str, str]]) -> dict[str, Any]:
    if z in overrides:
        o = overrides[z]
        ancient = o["ancient"].strip().lower() == "true"
        raw_year = o["year"].strip()
        if ancient:
            if raw_year:
                raise ValueError(f"Z={z}: ancient=true iken discovery year dolu olamaz.")
            year = None
        else:
            year = int(raw_year)
        criterion = o["criterion"].strip()
        if criterion not in {"first_observation", "ancient"}:
            raise ValueError(f"Z={z}: geçersiz keşif ölçütü {criterion!r}")
        note_tr = o["note_tr"].strip() or None
        return {
            "year": year,
            "ancient": ancient,
            "criterion": criterion,
            "source": o["source"].strip(),
            "note_tr": note_tr,
        }
    if md_year is None:
        return {"year": None, "ancient": True, "criterion": "ancient", "source": "mendeleev", "note_tr": None}
    return {"year": int(md_year), "ancient": False, "criterion": "first_observation", "source": "mendeleev", "note_tr": None}


def reference_isotope(z: int) -> dict[str, Any]:
    entries = ciaaw_radioactive_isotopes()[z]
    best_a, _ = max(entries, key=lambda item: (ciaaw_half_life_seconds(item[1]), -item[0]))
    return {
        "mass_number": best_a,
        "candidates": [a for a, _ in entries],
        "basis": "ciaaw_radioactive_elements_2026",
        "source": "ciaaw",
    }


# ---------------------------------------------------------------- özellik değerleri

NO_BULK = {85, 87} | set(range(100, 119))  # dökme hâlde elde edilmemiş (K1b.6)
BULK_PROPERTIES = {"density", "melting_point", "boiling_point"}


def clean_float(x: float) -> float:
    """İkili kayan nokta kalıntısını siler (ör. 317.29999999999995 → 317.3).

    Yalnızca en fazla 64 ulp (≈10⁻¹⁴ göreli) uzaklıktaki en kısa ondalık gösterim seçilir; kaynaktaki
    anlamlı basamaklara dokunulmaz (13.598434599702 olduğu gibi kalır).
    """
    import math

    tolerance = 64 * math.ulp(x)
    for digits in range(0, 16):
        candidate = round(x, digits)
        if abs(candidate - x) <= tolerance:
            return float(candidate)
    return x


def pubchem_number(text: str) -> float | None:
    text = text.strip()
    return clean_float(float(text)) if text else None


def phase_rows() -> dict[int, Any]:
    """Her element için seçilmiş tek phasetransitions satırı (K1c)."""
    rows: dict[int, list[Any]] = {}
    for r in mendeleev_query("SELECT * FROM phasetransitions ORDER BY atomic_number, id"):
        rows.setdefault(r["atomic_number"], []).append(r)
    choices = {int(c["z"]): int(c["row_id"]) for c in read_curated_csv("phase_choices.csv")}
    chosen = {}
    for z, rs in rows.items():
        if len(rs) == 1:
            chosen[z] = rs[0]
        elif z in choices:
            chosen[z] = next(r for r in rs if r["id"] == choices[z])
        else:
            raise ValueError(f"Z={z}: birden fazla faz satırı var ama phase_choices.csv'de seçim yok.")
    return chosen


def first_ionization() -> dict[int, Any]:
    return {r["atomic_number"]: r for r in mendeleev_query("SELECT * FROM ionizationenergies WHERE ion_charge = 0")}


def raw_value(
    prop: str, z: int, md: Any, pc: dict[str, str], phase: Any, ie: Any, ciaaw_mass: float | None
) -> tuple[float | None, str]:
    """Birincil kaynaktaki ham değer ve varsayılan durum (K1b.3–4)."""
    if prop == "atomic_mass":
        return ciaaw_mass, "measured"
    if prop == "atomic_radius":
        return md["atomic_radius_rahm"], "calculated"  # K2: hesaplanmış serbest atom yarıçapı
    if prop == "covalent_radius":
        return md["covalent_radius_cordero"], "measured"
    if prop in ("en_pauling", "en_allen", "electron_affinity"):
        return md[prop], "measured"
    if prop == "mendeleev_number":
        return md["mendeleev_number"], "calculated"
    if prop == "ionization_energy_1":
        if ie is None:
            return None, "measured"
        if ie["is_theoretical"]:
            return ie["ionization_energy"], "calculated"
        if ie["is_semi_empirical"]:
            return ie["ionization_energy"], "estimated"
        return ie["ionization_energy"], "measured"
    if prop == "density":
        return pubchem_number(pc["Density"]), "measured"
    if prop in ("melting_point", "boiling_point"):
        return (phase[prop] if phase is not None else None), "measured"
    raise KeyError(prop)


def literature_value(row: dict[str, str], unit: str | None) -> Value:
    """Makaleden alınan değer: değer alıntıda geçmeli; tam metin depodaysa alıntı da metinde geçmeli.

    Açık lisansı olmayan makalelerin metni depoya alınmaz (AGENTS.md §4.3); o alıntılar
    otomatik denetlenemez, bilim denetiminde (R2) elle kontrol edilir.
    """
    key = f"Z={row['z']} {row['property']}"
    if article_in_repo(row["source"]) and row["match"] not in article_text(row["source"]):
        raise ValueError(f"{key}: '{row['match']}' {row['source']} metninde yok.")
    if row["value"] not in ungroup_digits(row["match"]):
        raise ValueError(f"{key}: değer {row['value']} alıntıda geçmiyor.")
    return present(clean_float(float(row["value"])), unit, row["status"], row["source"])


def property_values(
    z: int, md: Any, pc: dict[str, str], phase: Any, ie: Any, ciaaw_mass: float | None, has_standard_weight: bool,
    overrides: dict[tuple[int, str], dict[str, str]], reasons: dict[tuple[int, str], dict[str, str]],
    literature: dict[tuple[int, str], dict[str, str]],
) -> tuple[dict[str, Value], list[dict[str, Any]]]:
    values: dict[str, Value] = {}
    suppressed: list[dict[str, Any]] = []
    for p in PROPERTIES:
        raw, status = raw_value(p.id, z, md, pc, phase, ie, ciaaw_mass)
        if isinstance(raw, float):
            raw = clean_float(raw)
        source = p.primary
        if (z, p.id) in literature:
            values[p.id] = literature_value(literature[(z, p.id)], p.unit)
            REPLACED.append({"z": z, "property": p.id, "raw": raw, "basis": p.primary})
            continue
        if p.id == "atomic_mass" and not has_standard_weight:
            # Standart atom kütlesi yok (CIAAW); başvuru izotopu ayrı alanda (K1).
            values[p.id] = absent("ciaaw", "undefined", p.unit)
            if md["atomic_weight"] is not None:
                suppressed.append({"z": z, "property": p.id, "raw": clean_float(float(md["atomic_weight"])), "basis": "ciaaw"})
            continue
        if (z, p.id) in reasons:
            r = reasons[(z, p.id)]
            values[p.id] = absent(source, r["note"], p.unit)
            if raw is not None:
                suppressed.append({"z": z, "property": p.id, "raw": raw, "basis": r["basis"]})
            continue
        if raw is None:
            values[p.id] = absent(source, "not_measured", p.unit)
            continue
        if (z, p.id) in overrides:
            status = overrides[(z, p.id)]["status"]
        values[p.id] = present(raw, p.unit, status, source)
    check_hard_rules(z, values)
    return values, suppressed


def check_hard_rules(z: int, values: dict[str, Value]) -> None:
    """K1b.6: kaynaklı istisnası olmayan bir ihlal veri hattını durdurur."""
    for prop, v in values.items():
        if v["status"] == "absent":
            if v["value"] is not None:
                raise ValueError(f"Z={z} {prop}: absent değer dolu.")
            continue
        if z in (112, 118) and v["status"] == "measured":
            raise ValueError(f"Z={z} {prop}: Og ve Cn'de ölçüm olamaz.")
        if z in NO_BULK and prop in BULK_PROPERTIES and v["status"] == "measured":
            raise ValueError(f"Z={z} {prop}: dökme hâlde elde edilmemiş elementte ölçüm olamaz.")
        if z >= 104 and prop == "electron_affinity" and v["status"] == "measured":
            raise ValueError(f"Z={z}: elektron ilgisi ölçüm olamaz.")


def sublimes(phase: Any) -> dict[str, Any]:
    flag = bool(phase is not None and phase["is_sublimation_point"])
    temp = clean_float(float(phase["boiling_point"])) if flag and phase["boiling_point"] is not None else None
    return {
        "value": flag,
        "temperature_k": temp,
        "source": "mendeleev",
        "locator": f"phasetransitions id={phase['id']}" if phase is not None else None,
    }


def decimal_places_from_str(text: str) -> int | None:
    s = text.strip()
    if not s or "e" in s.lower():
        return None
    if "." not in s:
        return 0
    return len(s.split(".", 1)[1])


def source_precision(z: int, pc: dict[str, str], values: dict[str, Value], ciaaw_dec: dict[int, int | None]) -> dict[str, int]:
    """Ham kaynak metninde sondaki sıfırları veya açık ondalık basamağı bilinen alanlar."""
    out: dict[str, int] = {}
    if values["atomic_mass"]["status"] != "absent" and ciaaw_dec[z] is not None:
        out["atomic_mass"] = int(ciaaw_dec[z])
    if values["density"]["status"] != "absent" and values["density"]["source"] == "pubchem":
        dec = decimal_places_from_str(pc["Density"])
        if dec is not None:
            out["density"] = dec
    return out


def load_curated_index(name: str) -> dict[tuple[int, str], dict[str, str]]:
    out = {}
    for r in read_curated_csv(name):
        key = (int(r["z"]), r["property"])
        if r["property"] not in PROPERTY_IDS or key in out:
            raise ValueError(f"{name}: geçersiz veya yinelenen satır {key}")
        out[key] = r
    return out


SUPPRESSED: list[dict[str, Any]] = []
REPLACED: list[dict[str, Any]] = []  # literature_values.csv ile değiştirilen birincil kaynak değerleri


def build() -> list[dict[str, Any]]:
    pubchem = pubchem_rows()
    mendeleev = mendeleev_elements()
    ciaaw = ciaaw_standard_weights()
    ciaaw_masses = ciaaw_atomic_weights()
    ciaaw_dec = ciaaw_atomic_weight_decimals()
    names = {int(r["z"]): r for r in read_curated_csv("names_tr.csv")}
    overrides = {int(r["z"]): r for r in read_curated_csv("category_overrides.csv")}
    econf_overrides = {int(r["z"]): r for r in read_curated_csv("econf_overrides.csv")}
    discovery_overrides = {int(r["z"]): r for r in read_curated_csv("discovery_years.csv")}
    status_overrides = load_curated_index("status_overrides.csv")
    absent_reasons = load_curated_index("absent_reasons.csv")
    literature = load_curated_index("literature_values.csv")
    clash = set(literature) & (set(absent_reasons) | set(status_overrides))
    if clash:
        raise ValueError(f"literature_values.csv başka bir istisnayla çakışıyor: {sorted(clash)}")
    phases = phase_rows()
    ies = first_ionization()
    SUPPRESSED.clear()
    REPLACED.clear()

    elements = []
    for z in range(1, 119):
        pc, md = pubchem[z], mendeleev[z]
        if pc["Symbol"] != md["symbol"] or names[z]["sembol"] != pc["Symbol"]:
            raise ValueError(f"Z={z}: semboller eşleşmiyor ({pc['Symbol']}, {md['symbol']}, {names[z]['sembol']}).")
        name = names[z]["ad_tr"].strip() or None
        has_standard_weight = ciaaw[z] is not None
        values, suppressed = property_values(
            z, md, pc, phases.get(z), ies.get(z), ciaaw_masses[z], has_standard_weight, status_overrides, absent_reasons,
            literature,
        )
        SUPPRESSED.extend(suppressed)
        elements.append(
            {
                "z": z,
                "symbol": pc["Symbol"],
                "name_tr": name,
                "period": md["period"],
                "group": None if z in GROUPLESS else md["group_id"],
                "block": block(z),
                "electron_configuration": electron_configuration(z, pc["ElectronConfiguration"], md["electronic_configuration"], econf_overrides),
                "category": category(z, pc["GroupBlock"], overrides),
                "superheavy": z >= SUPERHEAVY_MIN_Z,
                "sublimes": sublimes(phases.get(z)),
                "discovery": discovery(z, md["discovery_year"], discovery_overrides),
                "standard_atomic_weight": {"exists": has_standard_weight, "source": "ciaaw"},
                "reference_isotope": None if has_standard_weight else reference_isotope(z),
                "sources": {
                    "symbol": "pubchem",
                    "name_tr": [s.strip() for s in names[z]["kaynak"].split(";")],
                    "period": "mendeleev",
                    "group": "mendeleev",
                    "block": "derived:madelung",
                    "superheavy": "iupac-redbook-2005",
                },
                "properties": values,
                "precision": source_precision(z, pc, values, ciaaw_dec),
            }
        )
    return elements


def main() -> int:
    write_json(DATA_DIR / "elements.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
