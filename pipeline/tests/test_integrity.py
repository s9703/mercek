"""G11: veri hattının bütünlüğü (AGENTS.md §4.1; docs/plan/ASAMA-1.md kabul kriterleri 1 ve 3)."""

from __future__ import annotations

import ast
import re

from mercek_pipeline.paths import DATA_DIR, PIPELINE_DIR, REPO_DIR

EXPECTED_DATA = {
    "sources.json", "elements.json", "properties.json", "layouts.json",
    "similarity.json", "neighbors.json", "relativity_cards.json", "isotopes.json",
    "diagonals.json", "spectra.json", "types.generated.ts",
}
NETWORK_MODULES = {"urllib", "http", "requests", "socket", "httpx", "aiohttp"}


def build_scripts() -> list:
    return sorted(PIPELINE_DIR.glob("build_*.py"))


def test_data_directory_has_exactly_the_generated_files() -> None:
    assert {p.name for p in DATA_DIR.iterdir() if p.is_file()} == EXPECTED_DATA


def test_every_data_file_is_written_by_a_build_script() -> None:
    sources = "\n".join(p.read_text(encoding="utf-8") for p in build_scripts())
    for name in EXPECTED_DATA:
        assert re.search(rf'DATA_DIR / "{re.escape(name)}"', sources), name
    assert 'REPO_DIR / "docs" / "veri-raporu.md"' in sources


def imported_modules(path) -> set[str]:
    tree = ast.parse(path.read_text(encoding="utf-8"))
    mods = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            mods |= {a.name.split(".")[0] for a in node.names}
        elif isinstance(node, ast.ImportFrom) and node.module:
            mods.add(node.module.split(".")[0])
    return mods


def test_pipeline_does_not_use_network() -> None:
    """`npm run data` ağsız çalışır; ağ yalnızca elle çalıştırılan fetch_sources.py'de."""
    files = build_scripts() + sorted((PIPELINE_DIR / "mercek_pipeline").glob("*.py")) + [PIPELINE_DIR / "run_all.py"]
    for path in files:
        assert not imported_modules(path) & NETWORK_MODULES, path.name
    assert "urllib" in imported_modules(PIPELINE_DIR / "fetch_sources.py")


def test_outputs_have_no_timestamps() -> None:
    for name in EXPECTED_DATA:
        text = (DATA_DIR / name).read_text(encoding="utf-8")
        assert not re.search(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}", text), name


def test_report_exists() -> None:
    assert (REPO_DIR / "docs" / "veri-raporu.md").stat().st_size > 1000


def test_run_all_runs_every_build_script_in_order() -> None:
    text = (PIPELINE_DIR / "run_all.py").read_text(encoding="utf-8")
    assert 'sorted(PIPELINE_DIR.glob("build_*.py"))' in text
    assert "SystemExit" in text  # sys.exit(main()) hattı durdurmaz
