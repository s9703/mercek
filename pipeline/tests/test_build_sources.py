"""G1b: src/data/sources.json kaynak kaydı."""

from __future__ import annotations

import shutil
from pathlib import Path

import pytest

import build_00_sources
import mercek_pipeline.sources as sources_mod
from mercek_pipeline.jsonio import dumps, load_json
from mercek_pipeline.paths import DATA_DIR, SOURCES_DIR
from mercek_pipeline.sources import SourceError

OUTPUT = DATA_DIR / "sources.json"


def test_output_is_up_to_date() -> None:
    """Depodaki dosya, veri hattının şu anki çıktısıyla bayt bayt aynı."""
    assert OUTPUT.read_text(encoding="utf-8") == dumps(build_00_sources.build())


def test_every_source_has_license_url_and_version_or_date() -> None:
    for record in load_json(OUTPUT):
        assert record["license"] and record["license_url"].startswith("https://")
        assert record["url"].startswith("https://")
        assert record.get("version") or record.get("retrieved")
        assert "kontrol edilecek" not in record["license"].lower()
        assert record["files"]


def test_mendeleev_record_has_version_and_db_checksum() -> None:
    record = next(r for r in load_json(OUTPUT) if r["id"] == "mendeleev")
    assert record["version"] == "1.4.0"
    (db,) = record["files"]
    assert db["name"] == "elements.db" and len(db["sha256"]) == 64


def test_tampered_snapshot_stops_pipeline(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    copy = tmp_path / "sources"
    shutil.copytree(SOURCES_DIR, copy)
    target = copy / "pubchem" / "periodictable.json"
    target.write_bytes(target.read_bytes() + b" ")
    monkeypatch.setattr(sources_mod, "SOURCES_DIR", copy)
    with pytest.raises(SourceError, match="sha256"):
        build_00_sources.build()


def test_unresolved_license_stops_pipeline() -> None:
    record = {
        "id": "x", "name": "x", "url": "https://x", "license": "Kontrol edilecek", "license_url": "https://x",
        "citation": "x", "verified_by": "x", "verified_on": "2026-12-03", "version": "1", "attribution_required": True,
    }
    with pytest.raises(SourceError, match="lisans"):
        build_00_sources.check_record(record)
