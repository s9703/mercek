"""İzotoplar: src/data/isotopes.json (Aşama 5, G6).

mendeleev/elements.db içindeki isotopes tablosundan (NUBASE2020) ve standart atom kütlesi
olmayan 34 element için CIAAW 2026 radyoaktif elementler tablosundan (Nubase2026) üretilir.

Kritik veri temizliği: elements.db içinde 84 yapay/damla-çizgisi çekirdeğinde
`is_radioactive = 0` iken `abundance IS NULL` ve `half_life IS NULL` durumu vardır
(ör. Tc-83..85, No-248). Gözlemsel kararlı izotoplar bu nedenle
`is_radioactive == 0 AND abundance IS NOT NULL` koşuluyla süzülür (tam 253 çekirdek;
Tc, Pm ve Z ≥ 83 için 0).
"""

from __future__ import annotations

import sys
from typing import Any

from build_10_elements import ciaaw_half_life_seconds, clean_float, half_life_seconds
from mercek_pipeline.inputs import ciaaw_radioactive_isotopes, mendeleev_query
from mercek_pipeline.jsonio import write_json
from mercek_pipeline.paths import DATA_DIR


def build() -> list[dict[str, Any]]:
    rows_by_z: dict[int, list[Any]] = {z: [] for z in range(1, 119)}
    for r in mendeleev_query(
        "SELECT atomic_number, mass_number, is_radioactive, abundance, half_life, half_life_unit "
        "FROM isotopes ORDER BY atomic_number, mass_number"
    ):
        rows_by_z[int(r["atomic_number"])].append(r)

    ciaaw_rad = ciaaw_radioactive_isotopes()
    out: list[dict[str, Any]] = []

    for z in range(1, 119):
        rows = rows_by_z[z]
        stable: list[dict[str, Any]] = []
        natural_radioactive: list[dict[str, Any]] = []
        rad_with_hl: list[tuple[float, dict[str, Any]]] = []
        known_mass_numbers: set[int] = set()

        for r in rows:
            a = int(r["mass_number"])
            known_mass_numbers.add(a)
            is_rad = bool(r["is_radioactive"])
            abund = r["abundance"]
            hl = r["half_life"]
            hl_unit = r["half_life_unit"]

            if not is_rad and abund is not None:
                stable.append(
                    {
                        "mass_number": a,
                        "abundance": clean_float(float(abund)),
                    }
                )
            elif is_rad and abund is not None:
                sec = half_life_seconds(float(hl), str(hl_unit)) if hl is not None and hl_unit else None
                natural_radioactive.append(
                    {
                        "mass_number": a,
                        "abundance": clean_float(float(abund)),
                        "half_life": clean_float(float(hl)) if hl is not None else None,
                        "half_life_unit": str(hl_unit) if hl_unit else None,
                        "half_life_seconds": sec,
                    }
                )

            if is_rad and hl is not None and hl_unit:
                sec = half_life_seconds(float(hl), str(hl_unit))
                rad_with_hl.append(
                    (
                        sec,
                        {
                            "mass_number": a,
                            "half_life": clean_float(float(hl)),
                            "half_life_unit": str(hl_unit),
                            "half_life_text": None,
                            "half_life_seconds": sec,
                            "candidates": [a],
                            "source": "mendeleev",
                        },
                    )
                )

        if z in ciaaw_rad:
            entries = ciaaw_rad[z]
            for a, _ in entries:
                known_mass_numbers.add(a)
            best_a, best_text = max(entries, key=lambda item: (ciaaw_half_life_seconds(item[1]), -item[0]))
            longest: dict[str, Any] | None = {
                "mass_number": best_a,
                "half_life": None,
                "half_life_unit": None,
                "half_life_text": best_text,
                "half_life_seconds": ciaaw_half_life_seconds(best_text),
                "candidates": [a for a, _ in entries],
                "source": "ciaaw",
            }
        elif rad_with_hl:
            _, longest = max(rad_with_hl, key=lambda item: (item[0], -item[1]["mass_number"]))
        else:
            longest = None

        out.append(
            {
                "z": z,
                "stable": stable,
                "natural_radioactive": natural_radioactive,
                "longest_lived_radioactive": longest,
                "total_known": len(known_mass_numbers),
                "source": "mendeleev",
            }
        )

    return out


def main() -> int:
    write_json(DATA_DIR / "isotopes.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
