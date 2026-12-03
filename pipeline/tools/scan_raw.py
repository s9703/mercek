"""G4: ham kaynak değerlerinin dökümü → docs/plan/ASAMA-1-tarama.md.

Durum istisnası araştırmasına girdi sağlar; veri üretmez. Elle çalıştırılır:
`cd pipeline && uv run python tools/scan_raw.py`
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from mercek_pipeline.inputs import mendeleev_elements, mendeleev_query, pubchem_rows  # noqa: E402
from mercek_pipeline.paths import REPO_DIR  # noqa: E402

OUT = REPO_DIR / "docs" / "plan" / "ASAMA-1-tarama.md"
HEAVY_BULK = [85, 87] + list(range(100, 119))


def fmt(v: object) -> str:
    return "—" if v in (None, "") else str(v)


def table(header: list[str], rows: list[list[object]]) -> list[str]:
    out = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    out += ["| " + " | ".join(fmt(c) for c in r) + " |" for r in rows]
    return out + [""]


def main() -> int:
    pc, md = pubchem_rows(), mendeleev_elements()
    sym = {z: pc[z]["Symbol"] for z in pc}
    pt: dict[int, list] = {}
    for r in mendeleev_query("SELECT * FROM phasetransitions ORDER BY atomic_number, id"):
        pt.setdefault(r["atomic_number"], []).append(r)
    ie = {r["atomic_number"]: r for r in mendeleev_query("SELECT * FROM ionizationenergies WHERE ion_charge = 0")}

    L = ["# Aşama 1 — Ham değer taraması (G4)", "",
         "`pipeline/tools/scan_raw.py` tarafından üretilir. Durum istisnaları (`status_overrides.csv`, `absent_reasons.csv`, `phase_choices.csv`) bu dökümden araştırılır. Değerler birincil kaynaktaki ham hâlleridir.", ""]

    L += ["## 1. Dökme özellikler: At, Fr ve Z ≥ 100", "",
          "Yoğunluk birincil kaynağı PubChem (g/cm³), erime ve kaynama mendeleev `phasetransitions` (K).", ""]
    rows = []
    for z in HEAVY_BULK:
        p = pt.get(z, [])
        rows.append([z, sym[z], pc[z]["Density"], md[z]["density"],
                     "; ".join(fmt(r["melting_point"]) for r in p) or None,
                     "; ".join(fmt(r["boiling_point"]) for r in p) or None, pc[z]["MeltingPoint"], pc[z]["BoilingPoint"]])
    L += table(["Z", "Sembol", "PubChem yoğunluk", "mendeleev yoğunluk", "mendeleev erime", "mendeleev kaynama", "PubChem erime", "PubChem kaynama"], rows)

    L += ["## 2. Faz geçişleri: birden fazla satırı olan, süblimleşen veya satırı olmayan elementler", ""]
    rows = []
    for z in range(1, 119):
        p = pt.get(z, [])
        if len(p) > 1 or any(r["is_sublimation_point"] or r["is_transition"] for r in p):
            for r in p:
                rows.append([z, sym[z], r["id"], r["allotrope"], r["melting_point"], r["boiling_point"],
                             r["is_sublimation_point"], r["is_transition"]])
    L += table(["Z", "Sembol", "satır id", "allotrop", "erime", "kaynama", "süblimleşme", "dönüşüm"], rows)
    missing = [f"{sym[z]} ({z})" for z in range(1, 119) if z not in pt]
    L += [f"`phasetransitions` satırı olmayan elementler ({len(missing)}): " + ", ".join(missing), ""]
    no_mp = [f"{sym[z]} ({z})" for z in pt if all(r["melting_point"] is None for r in pt[z])]
    L += [f"Satırı olup erime noktası boş olanlar: " + (", ".join(no_mp) or "yok"), ""]

    L += ["## 3. Kovalent yarıçap (Cordero 2008) ve Pyykkö", ""]
    rows = [[z, sym[z], md[z]["covalent_radius_cordero"], md[z]["covalent_radius_pyykko"]]
            for z in [2, 10, 18, 36, 54, 61, 84, 85, 86, 87, 88, 89] + list(range(90, 98))]
    L += table(["Z", "Sembol", "Cordero (pm)", "Pyykkö (pm)"], rows)
    have = [z for z in range(1, 119) if md[z]["covalent_radius_cordero"] is not None]
    L += [f"Cordero değeri olan Z aralığı: {min(have)}–{max(have)} ({len(have)} element).", ""]

    L += ["## 4. Pauling elektronegatifliği (mendeleev, CRC 2014) ve PubChem", ""]
    rows = [[z, sym[z], md[z]["en_pauling"], pc[z]["Electronegativity"]]
            for z in [2, 10, 18, 36, 54, 86, 118, 84, 85, 87, 88] + list(range(89, 104))]
    L += table(["Z", "Sembol", "mendeleev", "PubChem"], rows)

    L += ["## 5. Elektron ilgisi (mendeleev) — negatif değerler ve ağır elementler", ""]
    rows = [[z, sym[z], md[z]["electron_affinity"], pc[z]["ElectronAffinity"]]
            for z in range(1, 119) if (md[z]["electron_affinity"] is not None and md[z]["electron_affinity"] < 0)
            or z in (87, 88, 89) or z >= 104]
    L += table(["Z", "Sembol", "mendeleev (eV)", "PubChem (eV)"], rows)

    L += ["## 6. Birinci iyonlaşma enerjisi bayrakları (mendeleev, NIST ASD)", ""]
    rows = [[z, sym[z], ie[z]["ionization_energy"], bool(ie[z]["is_theoretical"]), bool(ie[z]["is_semi_empirical"])]
            for z in sorted(ie) if ie[z]["is_theoretical"] or ie[z]["is_semi_empirical"]]
    L += table(["Z", "Sembol", "eV", "kuramsal", "yarı ampirik"], rows)
    L += [f"İyonlaşma enerjisi olmayan elementler: " + (", ".join(f"{sym[z]} ({z})" for z in range(1, 119) if z not in ie or ie[z]['ionization_energy'] is None) or "yok"), ""]

    L += ["## 7. Kapsam özeti (birincil kaynakta dolu değer sayısı)", ""]
    cover = {
        "atom kütlesi (mendeleev)": sum(md[z]["atomic_weight"] is not None for z in md),
        "atom yarıçapı Rahm": sum(md[z]["atomic_radius_rahm"] is not None for z in md),
        "kovalent yarıçap Cordero": len(have),
        "Pauling": sum(md[z]["en_pauling"] is not None for z in md),
        "Allen": sum(md[z]["en_allen"] is not None for z in md),
        "elektron ilgisi": sum(md[z]["electron_affinity"] is not None for z in md),
        "yoğunluk (PubChem)": sum(bool(pc[z]["Density"]) for z in pc),
        "Mendeleev numarası": sum(md[z]["mendeleev_number"] is not None for z in md),
    }
    L += table(["Özellik", "Dolu"], [[k, v] for k, v in cover.items()])
    OUT.write_text("\n".join(L), encoding="utf-8")
    print(f"Yazıldı: {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
