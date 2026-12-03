"""Kaynak kaydını üretir: pipeline/curated/sources.json + manifestler → src/data/sources.json.

Her kaynağın ham dosyaları sha256 ile doğrulanır. Lisansı, URL'si, sürüm veya
alınma tarihi ve doğrulama kaydı eksik olan kaynak varsa veri hattı durur
(AGENTS.md §4.3).
"""

from __future__ import annotations

import sys
from typing import Any

from mercek_pipeline.jsonio import write_json
from mercek_pipeline.paths import DATA_DIR
from mercek_pipeline.sources import SourceError, all_manifests, curated_sources, verify_source

REQUIRED_TEXT = ("name", "url", "license", "license_url", "citation", "verified_by", "verified_on")
UNRESOLVED_LICENSE = ("kontrol edilecek", "belirsiz")


def check_record(record: dict[str, Any]) -> None:
    source_id = record.get("id", "?")
    for key in REQUIRED_TEXT:
        if not isinstance(record.get(key), str) or not record[key].strip():
            raise SourceError(f"{source_id}: {key} boş.")
    if not record.get("version") and not record.get("retrieved"):
        raise SourceError(f"{source_id}: sürüm veya alınma tarihi yok.")
    if any(word in record["license"].lower() for word in UNRESOLVED_LICENSE):
        raise SourceError(f"{source_id}: lisans çözülmemiş: {record['license']!r}")
    if not isinstance(record.get("attribution_required"), bool):
        raise SourceError(f"{source_id}: attribution_required true/false olmalı.")


def build() -> list[dict[str, Any]]:
    records = {r["id"]: r for r in curated_sources()}
    manifests = all_manifests()
    if set(records) != set(manifests):
        raise SourceError(
            f"Kayıt ve manifest kümeleri farklı: kayıtta fazla {sorted(set(records) - set(manifests))}, "
            f"manifestte fazla {sorted(set(manifests) - set(records))}"
        )
    output = []
    for source_id in sorted(records):
        record = records[source_id]
        check_record(record)
        manifest = verify_source(source_id)
        output.append(
            {
                **record,
                "retrieved": manifest["retrieved"],
                "files": [
                    {"name": f["name"], "url": f["url"], "sha256": f["sha256"], "stored": f["stored"]}
                    for f in manifest["files"]
                ],
            }
        )
    return output


def main() -> int:
    write_json(DATA_DIR / "sources.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
