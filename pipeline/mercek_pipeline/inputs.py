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


@cache
def ciaaw_abridged_weight_strings() -> dict[int, str | None]:
    """CIAAW 2024 kısaltılmış atom kütlelerinin ham sayı metinleri (sondaki sıfırlar korunur)."""
    text = source_path("ciaaw", "abridged-atomic-weights.htm").read_text(encoding="utf-8", errors="replace")
    out: dict[int, str | None] = {}
    for row in re.findall(r"<tr[^>]*>(.*?)</tr>", text, flags=re.S | re.I):
        cells = [html.unescape(re.sub(r"<[^>]+>", "", c)).strip() for c in re.findall(r"<td[^>]*>(.*?)</td>", row, flags=re.S | re.I)]
        if len(cells) >= 4 and cells[0].isdigit():
            value = re.sub(r"\s+", " ", cells[3]).strip()
            if value in {"—", "-", "–", ""}:
                out[int(cells[0])] = None
            else:
                out[int(cells[0])] = value.split("±")[0].replace(" ", "").strip()
    if sorted(out) != list(range(1, 119)):
        raise ValueError(f"CIAAW kısaltılmış tablosu eksik ayrıştırıldı: {len(out)} satır.")
    return out


@cache
def ciaaw_abridged_weights() -> dict[int, float | None]:
    """CIAAW 2024 kısaltılmış (abridged) atom kütleleri: aralık biçimli 14 elementin geleneksel değerleri için."""
    return {z: (float(s) if s is not None else None) for z, s in ciaaw_abridged_weight_strings().items()}


@cache
def ciaaw_atomic_weights() -> dict[int, float | None]:
    """CIAAW 2024 standart atom kütleleri: tekil değerler tam hassasiyette, aralık biçimli 14 element kısaltılmış değerle."""
    std = ciaaw_standard_weights()
    abr = ciaaw_abridged_weights()
    out: dict[int, float | None] = {}
    for z in range(1, 119):
        raw = std[z]
        if raw is None:
            out[z] = None
        elif raw.startswith("["):
            val = abr[z]
            if val is None:
                raise ValueError(f"CIAAW Z={z}: aralık değeri için kısaltılmış değer yok.")
            out[z] = val
        else:
            out[z] = float(re.sub(r"\(.*?\)", "", raw).replace(" ", ""))
    return out


@cache
def ciaaw_atomic_weight_decimals() -> dict[int, int | None]:
    """CIAAW 2024 atom kütlesi metnindeki ondalık basamak sayısı (sondaki anlamlı sıfırlar için)."""
    std = ciaaw_standard_weights()
    abr = ciaaw_abridged_weight_strings()
    out: dict[int, int | None] = {}
    for z in range(1, 119):
        raw = std[z]
        if raw is None:
            out[z] = None
            continue
        text = abr[z] if raw.startswith("[") else re.sub(r"\(.*?\)", "", raw).replace(" ", "")
        if text is None or "." not in text:
            out[z] = 0 if text is not None else None
        else:
            out[z] = len(text.split(".", 1)[1])
    return out


@cache
def ciaaw_radioactive_isotopes() -> dict[int, list[tuple[int, str]]]:
    """CIAAW radyoaktif elementler tablosu (Nubase2026): Z → [(kütle_numarası, yarılanma_süresi_metni), ...]."""
    text = source_path("ciaaw", "radioactive-elements.htm").read_text(encoding="utf-8", errors="replace")
    tbody = re.search(r"<tbody>(.*?)</tbody>", text, flags=re.S | re.I)
    if not tbody:
        raise ValueError("CIAAW radioactive-elements.htm içinde tbody bulunamadı.")
    out: dict[int, list[tuple[int, str]]] = {}
    current_z: int | None = None
    for row in re.findall(r"<tr[^>]*>(.*?)</tr>", tbody.group(1), flags=re.S | re.I):
        cells = [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", c))).strip() for c in re.findall(r"<td[^>]*>(.*?)</td>", row, flags=re.S | re.I)]
        if len(cells) >= 5 and cells[0].isdigit():
            current_z = int(cells[0])
            out.setdefault(current_z, []).append((int(cells[3]), cells[4]))
        elif len(cells) == 2 and current_z is not None and cells[0].isdigit():
            out[current_z].append((int(cells[0]), cells[1]))
    std = ciaaw_standard_weights()
    expected = {z for z, v in std.items() if v is None}
    if set(out) != expected:
        raise ValueError(f"CIAAW radyoaktif tablosu beklenen Z kümesiyle uyuşmuyor: fark={sorted(set(out) ^ expected)}")
    return out


def read_curated_csv(name: str) -> list[dict[str, str]]:
    with (CURATED_DIR / name).open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    for i, row in enumerate(rows, start=2):
        if None in row or any(v is None for v in row.values()):
            raise ValueError(f"{name}:{i}: sütun sayısı başlıkla uyuşmuyor (tırnaksız virgül olabilir): {row!r}")
    return rows
