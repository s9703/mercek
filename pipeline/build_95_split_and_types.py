"""Veri paketi ayrımı (core / detail) ve TypeScript tip üretici (v2.0).

Girdiler (src/data/):
- elements.json, layouts.json, properties.json, relativity_cards.json, diagonals.json,
  similarity.json, neighbors.json, spectra.json

Çıktılar (src/data/):
- elements_core.json: Sahne ilk açılışı için hafif element kayıtları
- elements_detail.json: İnceleme paneli açıldığında tembel yüklenebilen ayrıntı kayıtları
- types.generated.ts: Veri hattından türetilmiş kesin TypeScript arayüzleri (`as unknown as` kullanmadan)
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "src" / "data"


def split_elements() -> tuple[int, int]:
    elements = json.loads((DATA_DIR / "elements.json").read_text(encoding="utf-8"))
    core: list[dict[str, object]] = []
    detail: dict[str, dict[str, object]] = {}

    for el in elements:
        z = el["z"]
        econf = el["electron_configuration"]
        disc = el["discovery"]
        core.append(
            {
                "z": z,
                "symbol": el["symbol"],
                "name_tr": el["name_tr"],
                "period": el["period"],
                "group": el["group"],
                "block": el["block"],
                "category": el["category"],
                "superheavy": el["superheavy"],
                "sublimes": el["sublimes"],
                "discovery": {
                    "year": disc["year"],
                    "ancient": disc["ancient"],
                    "source": disc["source"],
                },
                "electron_configuration": {
                    "shorthand": econf["shorthand"],
                    "status": econf["status"],
                    "note": econf["note"],
                    "source": econf["source"],
                },
                "properties": el["properties"],
            }
        )
        detail[str(z)] = {
            "z": z,
            "precision": el.get("precision", {}),
            "standard_atomic_weight": el["standard_atomic_weight"],
            "reference_isotope": el["reference_isotope"],
            "discovery": {
                "criterion": disc.get("criterion"),
                "note_tr": disc.get("note_tr"),
            },
            "electron_configuration": {
                "full": econf["full"],
                "subshells": econf["subshells"],
            },
            "sources": el.get("sources", []),
        }

    core_text = json.dumps(core, ensure_ascii=False, separators=(",", ":")) + "\n"
    detail_text = json.dumps(detail, ensure_ascii=False, separators=(",", ":")) + "\n"
    (DATA_DIR / "elements_core.json").write_text(core_text, encoding="utf-8")
    (DATA_DIR / "elements_detail.json").write_text(detail_text, encoding="utf-8")
    return len(core_text.encode("utf-8")), len(detail_text.encode("utf-8"))


def generate_types() -> None:
    elements = json.loads((DATA_DIR / "elements.json").read_text(encoding="utf-8"))
    properties = json.loads((DATA_DIR / "properties.json").read_text(encoding="utf-8"))
    layouts = json.loads((DATA_DIR / "layouts.json").read_text(encoding="utf-8"))

    prop_ids = [p["id"] for p in properties]
    categories = sorted({el["category"]["code"] for el in elements})
    layout_keys = sorted(layouts.keys())

    def union_literal(values: list[str]) -> str:
        return " | ".join(f"'{v}'" for v in values)

    ts = f"""// Bu dosya pipeline/build_95_split_and_types.py tarafından otomatik üretilir; elle düzenlenmez.

export type GeneratedCategoryCode = {union_literal(categories)}
export type GeneratedPropertyId = {union_literal(prop_ids)}
export type GeneratedLayoutKey = {union_literal(layout_keys)}
export type GeneratedBlock = 's' | 'p' | 'd' | 'f'
export type GeneratedValueStatus = 'measured' | 'calculated' | 'estimated' | 'absent'

export interface GeneratedScientificValue {{
  value: number | null
  unit: string | null
  status: GeneratedValueStatus
  source: string
  note: string | null
}}

export interface GeneratedElementCore {{
  z: number
  symbol: string
  name_tr: string
  period: number
  group: number | null
  block: GeneratedBlock
  category: {{
    code: GeneratedCategoryCode
    source: string
    override: {{ from: string; basis: string }} | null
  }}
  superheavy: boolean
  sublimes: {{
    value: boolean
    temperature_k: number | null
    source: string
    locator: string | null
  }}
  discovery: {{
    year: number | null
    ancient: boolean
    source: string
  }}
  electron_configuration: {{
    shorthand: string
    status: string
    note: string | null
    source: string
  }}
  properties: Record<GeneratedPropertyId, GeneratedScientificValue>
}}

export interface GeneratedElementDetail {{
  z: number
  precision: Partial<Record<GeneratedPropertyId, number>>
  standard_atomic_weight: {{
    exists: boolean
    source: string
  }}
  reference_isotope: {{
    mass_number: number
    candidates: number[]
    basis: string
    source: string
  }} | null
  discovery: {{
    criterion?: string
    note_tr?: string | null
  }}
  electron_configuration: {{
    full: string
    subshells: Array<{{ n: number; l: number; electrons: number }}>
  }}
  sources: Record<string, string | string[]>
}}

export interface GeneratedLayoutPosition {{
  z: number
  col: number
  row: number
  x: number
  y: number
  n_plus_l?: number
}}

export interface GeneratedLayoutPlaceholder {{
  label: string
  z_from: number
  z_to: number
  col: number
  row: number
  x: number
  y: number
}}

export interface GeneratedLayoutData {{
  cols: number
  rows: number
  positions: GeneratedLayoutPosition[]
  placeholders: GeneratedLayoutPlaceholder[]
}}

export interface GeneratedSimPoint {{
  z: number
  status: string
  x: number | null
  y: number | null
  reason?: string
}}

export interface GeneratedSimilarityMap {{
  points: GeneratedSimPoint[]
}}

export type GeneratedSimilarityDataset = Record<'magpie' | 'mat2vec', GeneratedSimilarityMap>

export interface GeneratedNeighborEntry {{
  z: number
  neighbors: number[] | null
  status?: string
}}

export type GeneratedGridLayoutKey =
  | 'janet'
  | 'classic18_iupac'
  | 'classic18_la_ac'
  | 'classic18_lu_lr'
  | 'classic32_la_ac'
  | 'classic32_lu_lr'

export interface GeneratedNeighborsDataset {{
  grid: Record<GeneratedGridLayoutKey, GeneratedNeighborEntry[]>
  similarity: Record<'magpie' | 'mat2vec', {{ k: number; neighbors: GeneratedNeighborEntry[] }}>
}}

export interface GeneratedSpectralLine {{
  nm: number
  rel: number
  stage: string
}}

export interface GeneratedElementSpectrum {{
  status: string
  note: string | null
  source: string
  lines: GeneratedSpectralLine[]
}}

export interface GeneratedSpectraDataset {{
  source: string
  range_nm: number[]
  elements: Record<string, GeneratedElementSpectrum>
}}
"""
    (DATA_DIR / "types.generated.ts").write_text(ts, encoding="utf-8")


def main() -> int:
    core_bytes, detail_bytes = split_elements()
    generate_types()
    full_bytes = (DATA_DIR / "elements.json").stat().st_size
    print(
        f"Veri ayrımı ve tip üretimi tamamlandı: elements.json={full_bytes} B, "
        f"core={core_bytes} B, detail={detail_bytes} B, types.generated.ts yazıldı."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
