"""Görelilik vaka kartları: src/data/relativity_cards.json (docs/plan/ASAMA-1.md, G9).

Yalnızca doğrulanmış kartlar çıkar. Her sayı için karttaki `match` ifadesi, depodaki
açık erişimli tam metinde bulunmak zorundadır; bulunamazsa veri hattı durur. Kart
metni (düzyazı) burada yoktur; Aşama 5'te tr.ts'e girer.
"""

from __future__ import annotations

import sys
from typing import Any

from mercek_pipeline.jsonio import load_json, write_json
from mercek_pipeline.paths import CURATED_DIR, DATA_DIR
from mercek_pipeline.sources import article_text, curated_sources

NEVER_MEASURED = {112, 118}  # Og ve Cn: dökme hâlleri hiç ölçülmedi (KAYNAKLAR.md)


def check_card(card: dict[str, Any], sources: dict[str, dict[str, Any]]) -> dict[str, Any]:
    src = sources.get(card["source_id"])
    if src is None:
        raise ValueError(f"{card['id']}: kayıtsız kaynak {card['source_id']!r}.")
    if not card.get("doi") or not card.get("verified_on"):
        raise ValueError(f"{card['id']}: doi veya verified_on eksik.")
    stored = bool(src.get("stored_in_repo"))
    text = article_text(card["source_id"]) if stored else None
    if not card["claims"]:
        raise ValueError(f"{card['id']}: doğrulanmış kartta hiç iddia yok.")
    for claim in card["claims"]:
        if not claim.get("match"):
            raise ValueError(f"{card['id']}/{claim['id']}: alıntı (match) boş.")
        if text is not None and claim["match"] not in text:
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
    sources = {s["id"]: s for s in curated_sources()}
    return [check_card(c, sources) for c in cards if c["verified"]]


def main() -> int:
    write_json(DATA_DIR / "relativity_cards.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
