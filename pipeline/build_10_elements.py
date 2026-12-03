"""Element kimliği: src/data/elements.json (docs/plan/ASAMA-1.md, K1 kimlik alanları, K3).

Özellik değerleri (§4.2 şeması) G5'te bu dosyaya eklenir.
"""

from __future__ import annotations

import sys
from typing import Any

from mercek_pipeline import econf
from mercek_pipeline.inputs import (
    ciaaw_standard_weights,
    mendeleev_elements,
    mendeleev_query,
    pubchem_rows,
    read_curated_csv,
)
from mercek_pipeline.jsonio import write_json
from mercek_pipeline.madelung import block
from mercek_pipeline.paths import DATA_DIR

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


def half_life_seconds(value: float, unit: str) -> float:
    if unit in SECONDS:
        return value * SECONDS[unit]
    if unit.endswith("year") and unit[:-4] in YEAR_PREFIX:
        return value * YEAR_PREFIX[unit[:-4]] * YEAR
    raise ValueError(f"Bilinmeyen yarılanma süresi birimi: {unit!r}")


def noble_core(symbol: str) -> econf.Occupancy:
    rows = {r["Symbol"]: r for r in pubchem_rows().values()}
    core, valence = econf.parse(rows[symbol]["ElectronConfiguration"], noble_core)
    return econf.expand(core, valence, noble_core)


def electron_configuration(z: int, raw: str) -> dict[str, Any]:
    core, valence = econf.parse(raw, noble_core)
    full = econf.expand(core, valence, noble_core)
    if econf.electron_count(full) != z:
        raise ValueError(f"Z={z}: dizilimdeki elektron sayısı {econf.electron_count(full)}")
    if z >= SUPERHEAVY_MIN_Z:
        status, note = "calculated", "z_ge_104"
    elif any(mark in raw for mark in econf.ANNOTATIONS):
        status, note = "calculated", "predicted"
    else:
        status, note = "measured", None
    shorthand = (f"[{core}] " if core else "") + econf.format_occ(valence)
    return {
        "shorthand": shorthand,
        "full": econf.format_occ(full),
        "subshells": [{"n": n, "l": l, "electrons": full[(n, l)]} for n, l in econf.ordered(full)],
        "status": status,
        "note": note,
        "source": "pubchem",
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


def discovery(raw: str) -> dict[str, Any]:
    if raw == "Ancient":
        return {"year": None, "ancient": True, "source": "pubchem"}
    if not raw.isdigit():
        raise ValueError(f"Beklenmeyen keşif yılı: {raw!r}")
    return {"year": int(raw), "ancient": False, "source": "pubchem"}


def reference_isotope(z: int) -> dict[str, Any]:
    rows = mendeleev_query(
        "SELECT mass_number, half_life, half_life_unit FROM isotopes "
        "WHERE atomic_number = ? AND half_life IS NOT NULL AND half_life_unit IS NOT NULL",
        (z,),
    )
    if not rows:
        raise ValueError(f"Z={z}: yarılanma süresi bilinen izotop yok.")
    best = max(rows, key=lambda r: (half_life_seconds(r["half_life"], r["half_life_unit"]), -r["mass_number"]))
    return {"mass_number": best["mass_number"], "basis": "longest_half_life", "source": "mendeleev"}


def build() -> list[dict[str, Any]]:
    pubchem = pubchem_rows()
    mendeleev = mendeleev_elements()
    ciaaw = ciaaw_standard_weights()
    names = {int(r["z"]): r for r in read_curated_csv("names_tr.csv")}
    overrides = {int(r["z"]): r for r in read_curated_csv("category_overrides.csv")}

    elements = []
    for z in range(1, 119):
        pc, md = pubchem[z], mendeleev[z]
        if pc["Symbol"] != md["symbol"] or names[z]["sembol"] != pc["Symbol"]:
            raise ValueError(f"Z={z}: semboller eşleşmiyor ({pc['Symbol']}, {md['symbol']}, {names[z]['sembol']}).")
        name = names[z]["ad_tr"].strip() or None
        has_standard_weight = ciaaw[z] is not None
        elements.append(
            {
                "z": z,
                "symbol": pc["Symbol"],
                "name_tr": name,
                "period": md["period"],
                "group": None if z in GROUPLESS else md["group_id"],
                "block": block(z),
                "electron_configuration": electron_configuration(z, pc["ElectronConfiguration"]),
                "category": category(z, pc["GroupBlock"], overrides),
                "superheavy": z >= SUPERHEAVY_MIN_Z,
                "discovery": discovery(pc["YearDiscovered"]),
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
                "properties": {},
            }
        )
    return elements


def main() -> int:
    write_json(DATA_DIR / "elements.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
