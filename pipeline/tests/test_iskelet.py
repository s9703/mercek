"""Aşama 0: veri hattı iskeleti. Gerçek veri testleri Aşama 1'de eklenir."""

from pathlib import Path

PIPELINE_DIR = Path(__file__).resolve().parents[1]


def test_iskelet_klasorleri_var() -> None:
    for name in ("sources", "curated", "tests"):
        assert (PIPELINE_DIR / name).is_dir()
