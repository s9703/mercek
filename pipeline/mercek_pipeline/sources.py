"""Ham kaynak anlık görüntülerinin doğrulanması.

Veri hattı ağ kullanmaz; yalnızca `pipeline/sources/<id>/` altındaki dosyaları
okur. Her dosya okunmadan önce `manifest.json` içindeki sha256 ile karşılaştırılır.
"""

from __future__ import annotations

import hashlib
import html
import re
from decimal import Decimal
from pathlib import Path
from typing import Any

from .jsonio import load_json
from .paths import CURATED_DIR, SOURCES_DIR


class SourceError(RuntimeError):
    """Kaynak anlık görüntüsü eksik veya bozuk."""


def load_manifest(source_id: str) -> dict[str, Any]:
    path = SOURCES_DIR / source_id / "manifest.json"
    if not path.exists():
        raise SourceError(f"{source_id}: manifest.json yok. Önce `npm run data:fetch` çalıştırın.")
    manifest = load_json(path)
    if manifest.get("id") != source_id:
        raise SourceError(f"{path}: id alanı {source_id!r} değil.")
    return manifest


def all_manifests() -> dict[str, dict[str, Any]]:
    return {p.parent.name: load_manifest(p.parent.name) for p in sorted(SOURCES_DIR.glob("*/manifest.json"))}


def verify_source(source_id: str) -> dict[str, Any]:
    """Depodaki her dosyanın sha256'sını manifestle karşılaştırır; manifesti döndürür."""
    manifest = load_manifest(source_id)
    for entry in manifest["files"]:
        path = SOURCES_DIR / source_id / entry["name"]
        if not entry["stored"]:
            if path.exists():
                raise SourceError(f"{path} depoya alınmamalı (stored: false).")
            continue
        if not path.exists():
            raise SourceError(f"{path} yok.")
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if digest != entry["sha256"]:
            raise SourceError(f"{path}: sha256 manifestle eşleşmiyor.")
    return manifest


def source_path(source_id: str, name: str) -> Path:
    """Doğrulanmış bir ham dosyanın yolu."""
    manifest = verify_source(source_id)
    if not any(f["name"] == name and f["stored"] for f in manifest["files"]):
        raise SourceError(f"{source_id}/{name} manifestte kayıtlı değil.")
    return SOURCES_DIR / source_id / name


def curated_sources() -> list[dict[str, Any]]:
    return load_json(CURATED_DIR / "sources.json")


def article_text(source_id: str) -> str:
    """Depodaki tek dosyalık açık erişimli makalenin düz metni (etiketsiz, tek boşluklu).

    Görelilik kartları ve literatür değerleri, alıntılarının bu metinde birebir
    geçtiğini bununla denetler.
    """
    (entry,) = load_manifest(source_id)["files"]
    raw = source_path(source_id, entry["name"]).read_text(encoding="utf-8")
    text = html.unescape(re.sub(r"<[^>]+>", "", raw))
    return re.sub(r"\s+", " ", text)


def article_in_repo(source_id: str) -> bool:
    """Makalenin tam metni depoda mı? Değilse alıntı otomatik denetlenemez (AGENTS.md §4.3, R2'de elle denetlenir)."""
    return all(f["stored"] for f in load_manifest(source_id)["files"])


def ungroup_digits(text: str) -> str:
    """Yayıncıların basamak gruplama boşluklarını kaldırır: "0.109 23(46)" → "0.10923(46)"."""
    return re.sub(r"(?<=\d)[   ](?=\d)", "", text)


def value_in_quote(value: str, match: str) -> bool:
    """eV cinsinden değer alıntıda geçer mi? Alıntı değeri meV ile verebilir: 0.31497 → "314.97(9) meV"."""
    quote = ungroup_digits(match)
    if value in quote:
        return True
    mev = format((Decimal(value) * 1000).normalize(), "f")
    return re.search(rf"(?<![\d.]){re.escape(mev)}(?:\(\d+\))?\s*meV", quote) is not None
