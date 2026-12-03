"""Görelilik vaka kartları: src/data/relativity_cards.json (docs/plan/ASAMA-1.md, G9).

Yalnızca doğrulanmış kartlar çıkar. Her sayı için karttaki `match` ifadesi, depodaki
açık erişimli tam metinde bulunmak zorundadır; bulunamazsa veri hattı durur. Kart
metni (düzyazı) burada yoktur; Aşama 5'te tr.ts'e girer.
"""

from __future__ import annotations

import html
import re
import sys
from typing import Any

from mercek_pipeline.jsonio import load_json, write_json
from mercek_pipeline.paths import CURATED_DIR, DATA_DIR
from mercek_pipeline.sources import load_manifest, source_path

NEVER_MEASURED = {112, 118}  # Og ve Cn: dökme hâlleri hiç ölçülmedi (KAYNAKLAR.md)


def article_text(source_id: str) -> str:
    (entry,) = load_manifest(source_id)["files"]
    raw = source_path(source_id, entry["name"]).read_text(encoding="utf-8")
    text = html.unescape(re.sub(r"<[^>]+>", "", raw))
    return re.sub(r"\s+", " ", text)


def check_card(card: dict[str, Any]) -> dict[str, Any]:
    text = article_text(card["source_id"])
    for claim in card["claims"]:
        if claim["match"] not in text:
            raise ValueError(f"{card['id']}/{claim['id']}: '{claim['match']}' kaynak metinde yok.")
        if str(claim["value"]) not in claim["match"]:
            raise ValueError(f"{card['id']}/{claim['id']}: değer {claim['value']} alıntıda geçmiyor.")
        if card["z"] in NEVER_MEASURED and claim["status"] == "measured":
            raise ValueError(f"{card['id']}: Og ve Cn için ölçüm etiketi olamaz.")
        if not claim["locator"]:
            raise ValueError(f"{card['id']}/{claim['id']}: yer bilgisi yok.")
    return {k: card[k] for k in ("id", "z", "source_id", "doi", "verified_on", "claims")}


def build() -> list[dict[str, Any]]:
    cards = load_json(CURATED_DIR / "relativity_cards.json")
    return [check_card(c) for c in cards if c["verified"]]


def main() -> int:
    write_json(DATA_DIR / "relativity_cards.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
