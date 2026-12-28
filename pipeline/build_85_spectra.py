"""NIST Handbook of Basic Atomic Spectroscopic Data (Strong Lines) görünür emisyon spektrumları.

Girdi: pipeline/curated/nist_handbook_lines.json — `npm run data:fetch` sırasında NIST SRD 108
sayfalarından çıkarılan görünür bölge çizgileri (sayfalar telifli SRD olduğu için depoya alınmaz;
sağlama toplamları pipeline/sources/nist-handbook/manifest.json içinde). Bu betik ağ kullanmaz.

Çıktı: src/data/spectra.json (118 element için 380–750 nm görünür emisyon çizgileri; Z ≥ 100 için absent).
`rel`, elementin seçilen en güçlü çizgisine göre NIST şiddetidir (0–1); çizimdeki alt sınır yalnızca
arayüzde (SpectrumStrip) uygulanır, veriye yazılmaz. NIST şiddetleri yalnızca aynı element içinde karşılaştırılabilir.

NIST'in çizgiyi listeleyip şiddet vermediği element (fransiyum) `note: "intensity_unknown"` alır; çizgileri
`rel = 1` ile eşit yazılır ve arayüz bunu açıkça söyler.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINES_PATH = ROOT / "pipeline" / "curated" / "nist_handbook_lines.json"
DATA_DIR = ROOT / "src" / "data"
OUT_PATH = DATA_DIR / "spectra.json"

MIN_NM = 380.0
MAX_NM = 750.0
MAX_LINES = 24


def select_unrated_lines(visible: list[dict[str, object]]) -> list[dict[str, object]]:
    """Şiddeti verilmemiş çizgiler: hepsi eşit (rel = 1), dalga boyu sırasıyla."""
    lines = sorted({(round(float(r["wavelength_a"]) / 10.0, 2), str(r["stage"])) for r in visible})
    return [{"nm": nm, "rel": 1.0, "stage": stage} for nm, stage in lines[:MAX_LINES]]


def select_lines(visible: list[dict[str, object]]) -> list[dict[str, object]]:
    visible = [r for r in visible if r["intensity"] is not None]
    raw_lines = [(float(r["wavelength_a"]) / 10.0, float(r["intensity"]), str(r["stage"])) for r in visible]
    if not raw_lines:
        return []

    # Nötr atom (I) çizgileri varsa önceliklendir; azsa (≤ 4) tek iyonlaşmış (II) çizgileri de dahil et.
    neutral = [row for row in raw_lines if row[2] == "I"]
    chosen = neutral if len(neutral) >= 4 else raw_lines

    # En güçlü çizgilerden seçip 0,35 nm'den yakın üst üste çizgileri tekilleştir.
    chosen_sorted = sorted(chosen, key=lambda r: (-r[1], r[0]))
    selected: list[tuple[float, float, str]] = []
    for nm, intensity, stage in chosen_sorted:
        if any(abs(nm - prev_nm) < 0.35 and stage == prev_stage for prev_nm, _, prev_stage in selected):
            continue
        selected.append((nm, intensity, stage))
        if len(selected) >= MAX_LINES:
            break

    max_int = max(r[1] for r in selected)
    selected.sort(key=lambda r: r[0])
    return [
        {
            "nm": round(nm, 2),
            "rel": round(intensity / max_int, 4),
            "stage": stage,
        }
        for nm, intensity, stage in selected
    ]


def main() -> None:
    curated = json.loads(LINES_PATH.read_text(encoding="utf-8"))["elements"]

    elements_out: dict[str, dict[str, object]] = {}
    measured_count = 0
    for z in range(1, 119):
        visible = curated.get(str(z), [])
        lines = select_lines(visible)
        if lines:
            measured_count += 1
            elements_out[str(z)] = {"status": "measured", "note": None, "source": "nist-handbook", "lines": lines}
        elif visible:
            # Fr: NIST görünür bölgede üç Fr I çizgisi listeler ama şiddet sütunu boştur.
            measured_count += 1
            elements_out[str(z)] = {
                "status": "measured",
                "note": "intensity_unknown",
                "source": "nist-handbook",
                "lines": select_unrated_lines(visible),
            }
        else:
            # Z ≥ 100 Handbook'ta yok; At sayfasında görünür bölgede çizgi yok.
            elements_out[str(z)] = {"status": "absent", "note": "not_measured", "source": "nist-handbook", "lines": []}

    payload = {"source": "nist-handbook", "range_nm": [MIN_NM, MAX_NM], "elements": elements_out}
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"NIST spektrum verisi üretildi: {measured_count} elementte görünür (380–750 nm) çizgi.")


if __name__ == "__main__":
    main()
