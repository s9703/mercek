"""Özellik kataloğu: src/data/properties.json (docs/plan/ASAMA-1.md, "Çıktı dosyaları").

Türkçe adlar JSON'da tutulmaz; `label_key` src/i18n/tr.ts içindeki anahtara işaret eder
(AGENTS.md §2.2).
"""

from __future__ import annotations

import sys
from typing import Any

from mercek_pipeline.jsonio import write_json
from mercek_pipeline.paths import DATA_DIR
from mercek_pipeline.properties import PROPERTIES

CROSS_CHECK = {
    "atomic_mass": "mendeleev",
    "covalent_radius": "mendeleev",  # Pyykkö 2009 (covalent_radius_pyykko)
    "en_pauling": "pubchem",
    "ionization_energy_1": "pubchem",
    "electron_affinity": "pubchem",
    "density": "mendeleev",
    "melting_point": "pubchem",
    "boiling_point": "pubchem",
}


def build() -> list[dict[str, Any]]:
    return [
        {
            "id": p.id,
            "label_key": f"properties.{p.id}",
            "unit": p.unit,
            "scale": "linear",
            "log_allowed": p.log_allowed,
            "axis": True,
            "primary_source": p.primary,
            "cross_check_source": CROSS_CHECK.get(p.id),
        }
        for p in PROPERTIES
    ]


def main() -> int:
    write_json(DATA_DIR / "properties.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
