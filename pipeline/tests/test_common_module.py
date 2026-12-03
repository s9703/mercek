"""G1b: ortak modül — değer şeması ve deterministik JSON yazımı."""

from __future__ import annotations

import math

import pytest

from mercek_pipeline.jsonio import dumps
from mercek_pipeline.schema import SchemaError, absent, present, validate_value


def test_present_value_is_valid() -> None:
    v = present(2.54, None, "measured", "mendeleev")
    assert v == {"value": 2.54, "unit": None, "status": "measured", "source": "mendeleev", "note": None}


def test_absent_value_has_null_value_and_reason() -> None:
    v = absent("mendeleev", "undefined")
    assert v["value"] is None and v["status"] == "absent" and v["note"] == "undefined"


@pytest.mark.parametrize(
    "bad",
    [
        {"value": 1.0, "unit": None, "status": "guess", "source": "x", "note": None},  # geçersiz durum
        {"value": 1.0, "unit": None, "status": "measured", "source": "", "note": None},  # kaynak yok
        {"value": 0, "unit": None, "status": "absent", "source": "x", "note": "undefined"},  # tanımsız 0 olamaz
        {"value": None, "unit": None, "status": "absent", "source": "x", "note": None},  # neden yok
        {"value": None, "unit": None, "status": "measured", "source": "x", "note": None},  # değer yok
        {"value": math.nan, "unit": "K", "status": "measured", "source": "x", "note": None},
        {"value": True, "unit": None, "status": "measured", "source": "x", "note": None},
        {"value": 1.0, "unit": "", "status": "measured", "source": "x", "note": None},  # boş birim
        {"value": 1.0, "status": "measured", "source": "x", "note": None},  # unit alanı eksik
    ],
)
def test_invalid_values_are_rejected(bad: dict) -> None:
    with pytest.raises(SchemaError):
        validate_value(bad)


def test_unregistered_source_is_rejected() -> None:
    v = present(1.0, "eV", "calculated", "nowhere")
    with pytest.raises(SchemaError):
        validate_value(v, source_ids={"mendeleev"})


def test_absent_helper_rejects_present_status() -> None:
    with pytest.raises(SchemaError):
        present(1.0, None, "absent", "x")


def test_dumps_is_deterministic_and_turkish_safe() -> None:
    a = dumps({"b": 1, "a": "Oganesson ışık"})
    b = dumps({"a": "Oganesson ışık", "b": 1})
    assert a == b
    assert "ışık" in a  # ensure_ascii=False
    assert a.endswith("}\n") and not a.endswith("\n\n")


def test_dumps_rejects_non_finite() -> None:
    with pytest.raises(ValueError):
        dumps({"x": [1.0, math.inf]})
