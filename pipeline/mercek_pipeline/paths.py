"""Veri hattının kullandığı sabit klasörler."""

from __future__ import annotations

from pathlib import Path

PIPELINE_DIR = Path(__file__).resolve().parents[1]
REPO_DIR = PIPELINE_DIR.parent
SOURCES_DIR = PIPELINE_DIR / "sources"
CURATED_DIR = PIPELINE_DIR / "curated"
DATA_DIR = REPO_DIR / "src" / "data"
