"""Bilimsel değer şeması (AGENTS.md §4.2).

Her değer şu yapıdadır: {value, unit, status, source, note}.
"""

from __future__ import annotations

import math
from collections.abc import Collection
from typing import Any, TypedDict

STATUSES = frozenset({"measured", "calculated", "estimated", "absent"})
ABSENT_NOTES = frozenset({"not_measured", "undefined", "unknown"})
VALUE_KEYS = frozenset({"value", "unit", "status", "source", "note"})


class Value(TypedDict):
    value: float | int | None
    unit: str | None
    status: str
    source: str
    note: str | None


class SchemaError(ValueError):
    """Bir değer §4.2 şemasına uymuyor."""


def present(value: float | int, unit: str | None, status: str, source: str, note: str | None = None) -> Value:
    """Kaynakta bulunan bir değer (`absent` dışındaki durumlar)."""
    if status == "absent":
        raise SchemaError("Var olan değer için absent() kullanılmalı.")
    result: Value = {"value": value, "unit": unit, "status": status, "source": source, "note": note}
    validate_value(result)
    return result


def absent(source: str, note: str, unit: str | None = None) -> Value:
    """Veri yok. `note` nedeni verir: not_measured, undefined veya unknown."""
    result: Value = {"value": None, "unit": unit, "status": "absent", "source": source, "note": note}
    validate_value(result)
    return result


def validate_value(v: Any, source_ids: Collection[str] | None = None) -> None:
    """Değer şemaya uymuyorsa SchemaError fırlatır.

    `source_ids` verilirse `source` alanının kayıtlı bir kaynak olduğu da denetlenir.
    Birimsiz büyüklüklerin birimi açıkça `None` (JSON'da `null`) olur.
    """
    if not isinstance(v, dict) or set(v) != VALUE_KEYS:
        raise SchemaError(f"Değer alanları {sorted(VALUE_KEYS)} olmalı: {v!r}")
    status = v["status"]
    if status not in STATUSES:
        raise SchemaError(f"Geçersiz status: {status!r}")
    if not isinstance(v["source"], str) or not v["source"]:
        raise SchemaError(f"source boş olamaz: {v!r}")
    if source_ids is not None and v["source"] not in source_ids:
        raise SchemaError(f"Kayıtsız kaynak: {v['source']!r}")
    if v["unit"] is not None and (not isinstance(v["unit"], str) or not v["unit"]):
        raise SchemaError(f"unit ya null ya da boş olmayan metin olmalı: {v!r}")

    if status == "absent":
        if v["value"] is not None:
            raise SchemaError(f"absent değerin value alanı null olmalı: {v!r}")
        if v["note"] not in ABSENT_NOTES:
            raise SchemaError(f"absent için note {sorted(ABSENT_NOTES)} olmalı: {v!r}")
        return

    value = v["value"]
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise SchemaError(f"value sayı olmalı: {v!r}")
    if not math.isfinite(value):
        raise SchemaError(f"value sonlu olmalı: {v!r}")
    if v["note"] is not None and not isinstance(v["note"], str):
        raise SchemaError(f"note null ya da metin olmalı: {v!r}")
