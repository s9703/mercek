"""Deterministik JSON okuma ve yazma.

Bütün çıktılar UTF-8, `ensure_ascii=False`, 2 boşluk girinti, sıralı anahtarlar
ve sonda tek satır sonu ile yazılır. Böylece aynı girdi her zaman bayt bayt
aynı dosyayı üretir (docs/plan/ASAMA-1.md, "Ortak kurallar").
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any


def dumps(obj: Any) -> str:
    _reject_non_finite(obj)
    return json.dumps(obj, ensure_ascii=False, indent=2, sort_keys=True, allow_nan=False) + "\n"


def write_json(path: Path, obj: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(dumps(obj), encoding="utf-8", newline="\n")


def load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def _reject_non_finite(obj: Any) -> None:
    if isinstance(obj, float) and not math.isfinite(obj):
        raise ValueError(f"JSON'a sonlu olmayan sayı yazılamaz: {obj!r}")
    if isinstance(obj, dict):
        for value in obj.values():
            _reject_non_finite(value)
    elif isinstance(obj, (list, tuple)):
        for value in obj:
            _reject_non_finite(value)
