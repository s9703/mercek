"""G10: veri raporu (docs/veri-raporu.md)."""

from __future__ import annotations

import build_90_report
from mercek_pipeline.paths import REPO_DIR

REPORT = REPO_DIR / "docs" / "veri-raporu.md"

SECTIONS = [
    "## 1. Özellik başına durum sayıları",
    "## 2. Kaynaklar arası farklar",
    "## 3. İkincil kaynakta olup birincilde olmayan değerler",
    "## 4. Verisi olmayan elementler",
    "## 5. Durum istisnaları ve bastırılan değerler",
    "## 6. Başvuru izotopları",
    "## 7. Benzerlik haritası",
    "## 8. Görelilik kartları",
    "## 9. Doğrulanamayan kaynaklar ve açık noktalar",
    "## 10. Türkçe adlar",
]


def test_report_is_reproducible() -> None:
    before = REPORT.read_text(encoding="utf-8")
    build_90_report.main()
    assert REPORT.read_text(encoding="utf-8") == before


def test_report_has_all_sections_and_no_timestamp() -> None:
    text = REPORT.read_text(encoding="utf-8")
    for heading in SECTIONS:
        assert heading in text
    assert "Kararı bekleyen ad sayısı: 0." in text
    assert "2026-12-03 " not in text.split("## 9.")[0]  # tarih damgası yok; tarihler yalnızca kararlarda


def test_report_uses_turkish_decimal_comma_and_has_no_float_noise() -> None:
    text = REPORT.read_text(encoding="utf-8")
    assert "| 79 | Au | 2,4 | 2,54 | 0,14 |" in text
    assert "| 5 | B | 2,37 | 2,34 | -0,03 |" in text
    assert "| 84 | Po | 9,32 | 9,2 | -0,12 |" in text
    assert "0000000000" not in text
    assert "286,35 K gri→beyaz dönüşüm sıcaklığı" in text
