"""Çapraz ilişkiler: src/data/diagonals.json (PRODUCT.md, OpenStax Chemistry 2e + mendeleev).

2. ve 3. periyottaki üç kanonik çapraz çift (Li–Mg, Be–Al, B–Si) için doğrulanmış
sayısal karşılaştırma ölçütlerini (Pauling elektronegatifliği, kovalent yarıçap,
birinci iyonlaşma enerjisi ve Shannon iyonik yarıçap / yük-yarıçap oranı) derler.
"""

from __future__ import annotations

import sys
from typing import Any

from mercek_pipeline.inputs import mendeleev_query
from mercek_pipeline.jsonio import load_json, write_json
from mercek_pipeline.paths import CURATED_DIR, DATA_DIR


def _ionic_radius(z: int, charge: int, coordination: str) -> float:
    rows = mendeleev_query(
        "SELECT ionic_radius, most_reliable FROM ionicradii "
        "WHERE atomic_number = ? AND charge = ? AND coordination = ? "
        "ORDER BY most_reliable DESC, id ASC",
        (z, charge, coordination),
    )
    if not rows or rows[0]["ionic_radius"] is None:
        raise ValueError(f"Z={z}, yük={charge}, koordinasyon={coordination}: Shannon iyonik yarıçapı bulunamadı.")
    return round(float(rows[0]["ionic_radius"]), 4)


def _metric(label: str, v1: float, v2: float, unit: str | None, source: str, status: str) -> dict[str, Any]:
    return {
        "id": label,
        "v1": round(float(v1), 4),
        "v2": round(float(v2), 4),
        "unit": unit,
        "source": source,
        "status": status,
    }


def build() -> list[dict[str, Any]]:
    elements = {e["z"]: e for e in load_json(DATA_DIR / "elements.json")}
    sources = {s["id"] for s in load_json(DATA_DIR / "sources.json")}
    pairs = load_json(CURATED_DIR / "diagonal_pairs.json")

    out: list[dict[str, Any]] = []
    for pair in pairs:
        if pair["source_id"] not in sources:
            raise ValueError(f"{pair['id']}: kaynak kayıtlı değil: {pair['source_id']!r}")
        z1, z2 = int(pair["z1"]), int(pair["z2"])
        e1, e2 = elements[z1], elements[z2]

        en1 = e1["properties"]["en_pauling"]
        en2 = e2["properties"]["en_pauling"]
        rc1 = e1["properties"]["covalent_radius"]
        rc2 = e2["properties"]["covalent_radius"]
        ie1 = e1["properties"]["ionization_energy_1"]
        ie2 = e2["properties"]["ionization_energy_1"]
        if any(v["value"] is None for v in (en1, en2, rc1, rc2, ie1, ie2)):
            raise ValueError(f"{pair['id']}: temel özellik değeri eksik.")

        i1 = pair["ion1"]
        i2 = pair["ion2"]
        r1 = _ionic_radius(z1, int(i1["charge"]), str(i1["coordination"]))
        r2 = _ionic_radius(z2, int(i2["charge"]), str(i2["coordination"]))
        qr1 = round(int(i1["charge"]) / r1, 4)
        qr2 = round(int(i2["charge"]) / r2, 4)

        out.append(
            {
                "id": pair["id"],
                "z1": z1,
                "z2": z2,
                "ion1": {"charge": int(i1["charge"]), "coordination": str(i1["coordination"])},
                "ion2": {"charge": int(i2["charge"]), "coordination": str(i2["coordination"])},
                "source_id": pair["source_id"],
                "locator": pair["locator"],
                "summary_student_tr": pair["summary_student_tr"],
                "summary_technical_tr": pair["summary_technical_tr"],
                "metrics": [
                    _metric("en_pauling", en1["value"], en2["value"], None, "mendeleev", "measured"),
                    _metric("covalent_radius", rc1["value"], rc2["value"], "pm", "mendeleev", "measured"),
                    _metric("ionic_radius", r1, r2, "pm", "mendeleev", "measured"),
                    _metric("charge_radius_ratio", qr1, qr2, "e/pm", "mendeleev", "calculated"),
                    _metric("ionization_energy_1", ie1["value"], ie2["value"], "eV", "mendeleev", "measured"),
                ],
            }
        )
    return out


def main() -> int:
    write_json(DATA_DIR / "diagonals.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
