"""G1a: ham kaynak anlık görüntüleri ve lisans kayıtları."""

from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

import pytest

PIPELINE_DIR = Path(__file__).resolve().parents[1]
SOURCES_DIR = PIPELINE_DIR / "sources"
CURATED_DIR = PIPELINE_DIR / "curated"

EXPECTED_SOURCES = {
    "pubchem", "mendeleev", "elementembeddings", "iupac-pt", "ciaaw",
    "tubitak-bt-poster", "meb-kimya10", "tdk-gts", "iupac-redbook-2005",
    "smits2020-og", "mewes2019-og", "mewes2019-cn", "mewes2021-g12", "leimbach2020-at",
    "glantschnig2010-au", "pyykko1988-au", "iupac-twg-1993", "iupac-jwp-2016", "openstax-chem2e",
    "calvo2013-hg", "nist-handbook",
    "cheng2015-eu", "tang2019-th", "tang2021-u", "fu2020-ce", "fu2020-prndtb", "fu2019-lu", "blondel2020-la",
}


def load_json(path: Path) -> object:
    return json.loads(path.read_text(encoding="utf-8"))


def manifests() -> dict[str, dict]:
    return {p.parent.name: load_json(p) for p in sorted(SOURCES_DIR.glob("*/manifest.json"))}


def curated_sources() -> dict[str, dict]:
    return {s["id"]: s for s in load_json(CURATED_DIR / "sources.json")}


def test_every_expected_source_has_manifest() -> None:
    assert set(manifests()) == EXPECTED_SOURCES


@pytest.mark.parametrize("source_id", sorted(EXPECTED_SOURCES))
def test_stored_files_match_manifest_sha256(source_id: str) -> None:
    manifest = manifests()[source_id]
    assert manifest["id"] == source_id
    assert manifest["retrieved"]
    for entry in manifest["files"]:
        path = SOURCES_DIR / source_id / entry["name"]
        assert entry["url"].startswith("https://")
        if entry["stored"]:
            data = path.read_bytes()
            assert hashlib.sha256(data).hexdigest() == entry["sha256"], path
            assert len(data) == entry["bytes"]
        else:
            assert not path.exists(), f"{path} depoya alınmamalı"


def test_curated_records_cover_manifests() -> None:
    assert set(curated_sources()) == set(manifests())


@pytest.mark.parametrize("source_id", sorted(EXPECTED_SOURCES))
def test_curated_record_is_complete(source_id: str) -> None:
    record = curated_sources()[source_id]
    for key in ("name", "url", "license", "license_url", "citation", "verified_by", "verified_on"):
        assert record.get(key), f"{source_id}: {key} boş"
    assert record.get("version") or record.get("retrieved")
    assert "kontrol edilecek" not in record["license"].lower()
    assert isinstance(record["attribution_required"], bool)


def test_iupac_group3_record_matches_manifest() -> None:
    record = load_json(CURATED_DIR / "iupac_group3.json")
    pdf = manifests()["iupac-pt"]["files"][0]
    assert record["pdf_sha256"] == pdf["sha256"]
    assert record["pdf_url"] == pdf["url"]
    assert record["group3"]["main_table"] == ["Sc", "Y"]
    assert record["group3"]["period6_label"] == "57-71"
    assert record["group3"]["period7_label"] == "89-103"
    assert record["verified_on"] and record["still_current_checked_on"]


def test_kaynaklar_md_marks_every_source_verified() -> None:
    text = (PIPELINE_DIR.parent / "docs" / "KAYNAKLAR.md").read_text(encoding="utf-8")
    for source_id in EXPECTED_SOURCES:
        row = next(line for line in text.splitlines() if line.startswith("|") and f"`{source_id}`" in line)
        assert "Kontrol edilecek" not in row
        assert re.search(r"\d{4}-\d{2}-\d{2}", row), f"{source_id}: doğrulama tarihi yok"
