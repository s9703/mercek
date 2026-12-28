"""NIST Handbook çizgi ayrıştırıcısı (R2 bilim denetimi, 2026-12-28)."""

from __future__ import annotations

from mercek_pipeline.nist_spectra import visible_lines


def page(rows: str) -> bytes:
    return f"<html><pre>\nIntensity     Wavelength (&Aring;)     Spectrum   Ref.\n{rows}\n</pre></html>".encode("latin-1")


def test_reads_intensity_flags_and_shared_marker() -> None:
    rows = "\n".join(
        [
            "   15*   P,c    4685.7038         He II      MK00b",
            "  400    P     2343.4951         Fe II      NLTH91",
            " 1000    P     5889.950          Na I       JUS99",
        ]
    )
    assert visible_lines(page(rows)) == [
        {"wavelength_a": 4685.7038, "intensity": 15.0, "stage": "II"},
        {"wavelength_a": 5889.95, "intensity": 1000.0, "stage": "I"},
    ]


def test_keeps_lines_without_intensity() -> None:
    # Fransiyum sayfasında şiddet sütunu boştur; çizgiler yine de NIST'in ölçülmüş çizgileridir.
    rows = "\n".join(
        [
            "               4225.655          Fr I       ABDJ90",
            "               8169.418          Fr I       ABDJ90",
        ]
    )
    assert visible_lines(page(rows)) == [{"wavelength_a": 4225.655, "intensity": None, "stage": "I"}]
