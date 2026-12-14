"""NIST Handbook of Basic Atomic Spectroscopic Data (Strong Lines) görünür emisyon spektrumları.

Resmî ABD hükümeti kamu malı kaynağı (Z = 1–99):
https://physics.nist.gov/PhysRefData/Handbook/Tables/<ad>table2_a.htm

Çıktılar:
- pipeline/sources/nist-handbook/manifest.json (URL, indirme tarihi, SHA-256 özeti)
- src/data/spectra.json (118 element için 380–750 nm görünür emisyon çizgileri; Z ≥ 100 için absent)
"""

from __future__ import annotations

import concurrent.futures
import hashlib
import html
import json
import re
import urllib.error
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "pipeline" / "sources" / "nist-handbook" / "manifest.json"
OUT_PATH = ROOT / "src" / "data" / "spectra.json"

BASE_URL = "https://physics.nist.gov/PhysRefData/Handbook/Tables/"
USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

# NIST Handbook dosya adları (ABD İngilizcesi: aluminum, sulfur, cesium; Z = 1–99).
NIST_ELEMENT_NAMES: dict[int, str] = {
    1: "hydrogen", 2: "helium", 3: "lithium", 4: "beryllium", 5: "boron",
    6: "carbon", 7: "nitrogen", 8: "oxygen", 9: "fluorine", 10: "neon",
    11: "sodium", 12: "magnesium", 13: "aluminum", 14: "silicon", 15: "phosphorus",
    16: "sulfur", 17: "chlorine", 18: "argon", 19: "potassium", 20: "calcium",
    21: "scandium", 22: "titanium", 23: "vanadium", 24: "chromium", 25: "manganese",
    26: "iron", 27: "cobalt", 28: "nickel", 29: "copper", 30: "zinc",
    31: "gallium", 32: "germanium", 33: "arsenic", 34: "selenium", 35: "bromine",
    36: "krypton", 37: "rubidium", 38: "strontium", 39: "yttrium", 40: "zirconium",
    41: "niobium", 42: "molybdenum", 43: "technetium", 44: "ruthenium", 45: "rhodium",
    46: "palladium", 47: "silver", 48: "cadmium", 49: "indium", 50: "tin",
    51: "antimony", 52: "tellurium", 53: "iodine", 54: "xenon", 55: "cesium",
    56: "barium", 57: "lanthanum", 58: "cerium", 59: "praseodymium", 60: "neodymium",
    61: "promethium", 62: "samarium", 63: "europium", 64: "gadolinium", 65: "terbium",
    66: "dysprosium", 67: "holmium", 68: "erbium", 69: "thulium", 70: "ytterbium",
    71: "lutetium", 72: "hafnium", 73: "tantalum", 74: "tungsten", 75: "rhenium",
    76: "osmium", 77: "iridium", 78: "platinum", 79: "gold", 80: "mercury",
    81: "thallium", 82: "lead", 83: "bismuth", 84: "polonium", 85: "astatine",
    86: "radon", 87: "francium", 88: "radium", 89: "actinium", 90: "thorium",
    91: "protactinium", 92: "uranium", 93: "neptunium", 94: "plutonium", 95: "americium",
    96: "curium", 97: "berkelium", 98: "californium", 99: "einsteinium",
}

PRE_RE = re.compile(r"<pre>(.*?)</pre>", re.IGNORECASE | re.DOTALL)
TAG_RE = re.compile(r"<[^>]+>")
LINE_RE = re.compile(
    r"^\s*(\d+(?:\.\d+)?)\s*(?:[A-Za-z,*?()]+(?:\s+[A-Za-z,*?()]+)?)?\s+"
    r"(\d+(?:\.\d+)?)\s+([A-Z][a-z]?\s+(?:I|II|III|IV|V))\b"
)

MIN_NM = 380.0
MAX_NM = 750.0
MAX_LINES = 24


def fetch_element_html(z: int, name: str) -> tuple[int, str, bytes | None, str | None]:
    url = f"{BASE_URL}{name}table2_a.htm"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                return z, url, resp.read(), None
        except (urllib.error.URLError, TimeoutError) as exc:
            if attempt == 2:
                return z, url, None, str(exc)
    return z, url, None, "bilinmeyen hata"


def parse_visible_lines(raw_bytes: bytes) -> list[dict[str, object]]:
    text = raw_bytes.decode("latin-1", errors="replace")
    match = PRE_RE.search(text)
    if not match:
        return []
    pre_text = html.unescape(TAG_RE.sub("", match.group(1)))

    raw_lines: list[tuple[float, float, str]] = []
    for line in pre_text.splitlines():
        m = LINE_RE.match(line)
        if not m:
            continue
        intensity = float(m.group(1))
        wavelength_angstrom = float(m.group(2))
        stage_full = m.group(3).strip()
        stage = stage_full.split()[-1]
        nm = wavelength_angstrom / 10.0
        if MIN_NM <= nm <= MAX_NM and intensity > 0:
            raw_lines.append((nm, intensity, stage))

    if not raw_lines:
        return []

    # Nötr atom (I) çizgileri varsa önceliklendir; azsa (≤ 4) tek iyonlaşmış (II) çizgileri de dahil et.
    neutral = [row for row in raw_lines if row[2] == "I"]
    chosen = neutral if len(neutral) >= 4 else raw_lines

    # En güçlü çizgilerden seçip 0,35 nm'den yakın üst üste çizgileri tekilleştir.
    chosen_sorted = sorted(chosen, key=lambda r: (-r[1], r[0]))
    selected: list[tuple[float, float, str]] = []
    for nm, intensity, stage in chosen_sorted:
        if any(abs(nm - prev_nm) < 0.35 and stage == prev_stage for prev_nm, _, prev_stage in selected):
            continue
        selected.append((nm, intensity, stage))
        if len(selected) >= MAX_LINES:
            break

    max_int = max(r[1] for r in selected)
    selected.sort(key=lambda r: r[0])
    return [
        {
            "nm": round(nm, 2),
            "rel": round(max(0.08, intensity / max_int), 3),
            "stage": stage,
        }
        for nm, intensity, stage in selected
    ]


def main() -> None:
    import sys

    if "--fetch" not in sys.argv and OUT_PATH.exists() and MANIFEST_PATH.exists():
        cached = json.loads(OUT_PATH.read_text(encoding="utf-8"))
        count = len(cached.get("elements", {}))
        if count == 118:
            print(f"NIST spektrum verisi önbellekten doğrulandı ({count} element); yenilemek için --fetch verin.")
            return

    results: dict[int, tuple[str, bytes | None, str | None]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futures = [pool.submit(fetch_element_html, z, name) for z, name in NIST_ELEMENT_NAMES.items()]
        for fut in concurrent.futures.as_completed(futures):
            z, url, data, err = fut.result()
            results[z] = (url, data, err)

    corpus_hash = hashlib.sha256()
    elements_out: dict[str, dict[str, object]] = {}
    fetched_count = 0
    measured_count = 0
    failures: list[str] = []

    for z in range(1, 119):
        if z not in NIST_ELEMENT_NAMES:
            elements_out[str(z)] = {
                "status": "absent",
                "note": "not_measured",
                "source": "nist-handbook",
                "lines": [],
            }
            continue

        url, data, err = results[z]
        if data is None:
            failures.append(f"Z={z} ({url}): {err}")
            elements_out[str(z)] = {
                "status": "absent",
                "note": "not_measured",
                "source": "nist-handbook",
                "lines": [],
            }
            continue

        fetched_count += 1
        corpus_hash.update(f"{z}:{url}\n".encode("utf-8"))
        corpus_hash.update(data)
        lines = parse_visible_lines(data)
        if lines:
            measured_count += 1
            elements_out[str(z)] = {
                "status": "measured",
                "note": None,
                "source": "nist-handbook",
                "lines": lines,
            }
        else:
            elements_out[str(z)] = {
                "status": "absent",
                "note": "not_measured",
                "source": "nist-handbook",
                "lines": [],
            }

    if failures:
        print(f"Uyarı: {len(failures)} sayfa indirilemedi:")
        for item in failures[:10]:
            print("  -", item)

    today = date.today().isoformat()
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    manifest = {
        "id": "nist-handbook",
        "title": "NIST Handbook of Basic Atomic Spectroscopic Data — Strong Lines (Z = 1–99)",
        "url": "https://physics.nist.gov/PhysRefData/Handbook/index.html",
        "table_url_pattern": f"{BASE_URL}<element_name_en>table2_a.htm",
        "license": "ABD hükümeti eseri (kamu malı); atıf istenir",
        "retrieved": today,
        "fetched_elements": fetched_count,
        "measured_visible_elements": measured_count,
        "visible_range_nm": [MIN_NM, MAX_NM],
        "max_lines_per_element": MAX_LINES,
        "files": [
            {
                "name": "strong_lines_z1_99_corpus",
                "url": "https://physics.nist.gov/PhysRefData/Handbook/index.html",
                "sha256": corpus_hash.hexdigest(),
                "stored": False,
            }
        ],
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    payload = {
        "source": "nist-handbook",
        "range_nm": [MIN_NM, MAX_NM],
        "elements": elements_out,
    }
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(
        f"NIST spektrum verisi üretildi: {fetched_count}/99 sayfa indirildi, "
        f"{measured_count} elementte görünür (380–750 nm) çizgi bulundu."
    )
    for sample_z, sym in [(1, "H"), (2, "He"), (10, "Ne"), (11, "Na"), (80, "Hg"), (118, "Og")]:
        rec = elements_out[str(sample_z)]
        sample_nms = [line["nm"] for line in rec["lines"][:6]]  # type: ignore[index]
        print(f"  {sym} (Z={sample_z}): {rec['status']}, {len(rec['lines'])} çizgi -> {sample_nms}")  # type: ignore[arg-type]


if __name__ == "__main__":
    main()
