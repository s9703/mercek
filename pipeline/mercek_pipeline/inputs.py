"""Ham kaynakların okunması. Her dosya okunmadan önce sha256 ile doğrulanır."""

from __future__ import annotations

import csv
import html
import re
import sqlite3
from contextlib import closing
from functools import cache
from typing import Any

from .jsonio import load_json
from .paths import CURATED_DIR
from .sources import source_path


@cache
def pubchem_rows() -> dict[int, dict[str, str]]:
    table = load_json(source_path("pubchem", "periodictable.json"))["Table"]
    cols = table["Columns"]["Column"]
    rows = {int(r["Cell"][0]): dict(zip(cols, r["Cell"], strict=True)) for r in table["Row"]}
    if sorted(rows) != list(range(1, 119)):
        raise ValueError("PubChem tablosunda Z 1–118 eksiksiz değil.")
    return rows


def mendeleev_query(sql: str, params: tuple[Any, ...] = ()) -> list[sqlite3.Row]:
    path = source_path("mendeleev", "elements.db")
    with closing(sqlite3.connect(f"file:{path}?mode=ro", uri=True)) as conn:
        conn.row_factory = sqlite3.Row
        return conn.execute(sql, params).fetchall()


@cache
def mendeleev_elements() -> dict[int, sqlite3.Row]:
    rows = {r["atomic_number"]: r for r in mendeleev_query("SELECT * FROM elements ORDER BY atomic_number")}
    if sorted(rows) != list(range(1, 119)):
        raise ValueError("mendeleev tablosunda Z 1–118 eksiksiz değil.")
    return rows


@cache
def ciaaw_standard_weights() -> dict[int, str | None]:
    """CIAAW tablosu: Z → standart atom kütlesi metni; standart değeri yoksa (—) None."""
    text = source_path("ciaaw", "atomic-weights.htm").read_text(encoding="utf-8", errors="replace")
    out: dict[int, str | None] = {}
    for row in re.findall(r"<tr[^>]*>(.*?)</tr>", text, flags=re.S | re.I):
        cells = [html.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<td[^>]*>(.*?)</td>", row, flags=re.S | re.I)]
        if len(cells) >= 4 and cells[0].isdigit():
            value = re.sub(r"\s+", " ", cells[3]).strip()
            out[int(cells[0])] = None if value in {"—", "-", "–", ""} else value
    if sorted(out) != list(range(1, 119)):
        raise ValueError(f"CIAAW tablosu eksik ayrıştırıldı: {len(out)} satır.")
    return out


def read_curated_csv(name: str) -> list[dict[str, str]]:
    with (CURATED_DIR / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))
