"""Veri hattını çalıştırır: build_*.py betiklerini ad sırasıyla yürütür.

Her betik pipeline/sources/ ve pipeline/curated/ altındaki girdilerden
src/data/ altına JSON üretir (AGENTS.md §4.1).
"""

from __future__ import annotations

import runpy
import sys
from pathlib import Path

PIPELINE_DIR = Path(__file__).resolve().parent


def main() -> int:
    scripts = sorted(PIPELINE_DIR.glob("build_*.py"))
    if not scripts:
        print("Henüz build_*.py betiği yok; üretilecek veri yok.")
        return 0
    for script in scripts:
        print(f"Çalıştırılıyor: {script.name}")
        try:
            runpy.run_path(str(script), run_name="__main__")
        except SystemExit as exc:  # betikler sys.exit(main()) ile biter
            if exc.code not in (0, None):
                print(f"Hata: {script.name} {exc.code} koduyla durdu.")
                return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
