"""Ham kaynak anlık görüntülerini indirir (yalnızca elle çalıştırılır, ağ kullanır).

Kullanım: `npm run data:fetch`

Her kaynak `pipeline/sources/<id>/` altına yazılır ve yanına `manifest.json`
konur: dosya adı, URL, sha256, bayt sayısı ve alınma tarihi. Veri hattının
kendisi (`npm run data`) ağ kullanmaz; yalnızca bu anlık görüntüleri okur.

`store=False` olan dosyalar (lisansı yeniden dağıtıma izin vermeyenler) depoya
yazılmaz; yalnızca sağlama toplamı manifeste kaydedilir.
"""

from __future__ import annotations

import datetime as dt
import hashlib
import json
import shutil
import sys
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from importlib.metadata import version
from pathlib import Path

PIPELINE_DIR = Path(__file__).resolve().parent
SOURCES_DIR = PIPELINE_DIR / "sources"
USER_AGENT = "Mozilla/5.0 (compatible; mercek-pipeline)"

ELEMENTEMBEDDINGS_COMMIT = "5ebc15430ef1ed013b82046bf96ef5e7a133dcd7"
_EE_RAW = f"https://raw.githubusercontent.com/WMD-group/ElementEmbeddings/{ELEMENTEMBEDDINGS_COMMIT}"
MENDELEEV_VERSION = "1.4.0"

# TÜBİTAK posteri ile MEB kitabı arasındaki ad farklarında TDK Güncel Türkçe Sözlük'e bakılan biçimler.
TDK_WORDS = (
    "neon", "neo", "niyobyum", "nibobyum", "teknetyum", "teknesyum", "neodim", "neodimyum",
    "disprosyum", "disprozyum", "lütesyum", "lutesyum", "rutherfordyum", "rutherfordiyum",
    "siborgiyum", "seaborgiyum", "metneryum", "meitneriyum", "nihonyum", "nihoniyum",
    "flerovyum", "fleroviyum", "moskovyum", "moskoviyum", "livermoryum", "livermoriyum",
    "tenesin", "tennesin",
)


@dataclass(frozen=True)
class RemoteFile:
    name: str
    url: str
    store: bool = True
    referer: str | None = None


@dataclass(frozen=True)
class Source:
    id: str
    files: tuple[RemoteFile, ...] = ()
    extra: dict[str, str] = field(default_factory=dict)


# NIST Handbook of Basic Atomic Spectroscopic Data, "Strong Lines" tabloları (Z = 1–99).
# NIST Standart Referans Verisi (SRD 108): telif ABD Ticaret Bakanlığı'nda (15 U.S.C. §290e). Sayfalar depoya
# alınmaz; yalnızca sağlama toplamları ve görünür bölgedeki çizgilerin olgusal değerleri
# (pipeline/curated/nist_handbook_lines.json) saklanır. build_85_spectra.py bu dosyayı okur.
NIST_HANDBOOK_TABLES = "https://physics.nist.gov/PhysRefData/Handbook/Tables/"
NIST_HANDBOOK_NAMES: tuple[str, ...] = (
    "hydrogen", "helium", "lithium", "beryllium", "boron", "carbon", "nitrogen", "oxygen", "fluorine", "neon",
    "sodium", "magnesium", "aluminum", "silicon", "phosphorus", "sulfur", "chlorine", "argon", "potassium",
    "calcium", "scandium", "titanium", "vanadium", "chromium", "manganese", "iron", "cobalt", "nickel", "copper",
    "zinc", "gallium", "germanium", "arsenic", "selenium", "bromine", "krypton", "rubidium", "strontium",
    "yttrium", "zirconium", "niobium", "molybdenum", "technetium", "ruthenium", "rhodium", "palladium", "silver",
    "cadmium", "indium", "tin", "antimony", "tellurium", "iodine", "xenon", "cesium", "barium", "lanthanum",
    "cerium", "praseodymium", "neodymium", "promethium", "samarium", "europium", "gadolinium", "terbium",
    "dysprosium", "holmium", "erbium", "thulium", "ytterbium", "lutetium", "hafnium", "tantalum", "tungsten",
    "rhenium", "osmium", "iridium", "platinum", "gold", "mercury", "thallium", "lead", "bismuth", "polonium",
    "astatine", "radon", "francium", "radium", "actinium", "thorium", "protactinium", "uranium", "neptunium",
    "plutonium", "americium", "curium", "berkelium", "californium", "einsteinium",
)


def nist_handbook_file_name(z: int) -> str:
    """Depodaki dosya adı: atom numarası + NIST'in (ABD İngilizcesi) element adı, ör. 001-hydrogen.htm."""
    return f"{z:03d}-{NIST_HANDBOOK_NAMES[z - 1]}.htm"


REMOTE_SOURCES: tuple[Source, ...] = (
    Source(
        "pubchem",
        (RemoteFile("periodictable.json", "https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON"),),
    ),
    Source(
        "ciaaw",
        (
            RemoteFile("atomic-weights.htm", "https://www.ciaaw.org/atomic-weights.htm"),
            RemoteFile("abridged-atomic-weights.htm", "https://www.ciaaw.org/abridged-atomic-weights.htm"),
            RemoteFile("radioactive-elements.htm", "https://www.ciaaw.org/radioactive-elements.htm"),
        ),
    ),
    Source(
        "elementembeddings",
        (
            RemoteFile("magpie.csv", f"{_EE_RAW}/src/elementembeddings/data/element_representations/magpie.csv"),
            RemoteFile("mat2vec.csv", f"{_EE_RAW}/src/elementembeddings/data/element_representations/mat2vec.csv"),
            RemoteFile("README.md", f"{_EE_RAW}/src/elementembeddings/data/element_representations/README.md"),
            RemoteFile("LICENSE.md", f"{_EE_RAW}/LICENSE.md"),
        ),
        {"commit": ELEMENTEMBEDDINGS_COMMIT},
    ),
    Source(
        "iupac-pt",
        (
            RemoteFile(
                "IUPAC_Periodic_Table-04May22_CRA.pdf",
                "https://iupac.org/wp-content/uploads/2022/07/IUPAC_Periodic_Table-04May22_CRA.pdf",
                store=False,
            ),
        ),
        {"version": "2022-05-04"},
    ),
    Source(
        "iupac-redbook-2005",
        (
            RemoteFile(
                "Red_Book_2005.pdf",
                "https://iupac.org/wp-content/uploads/2016/07/Red_Book_2005.pdf",
                store=False,
            ),
        ),
        {"version": "2005"},
    ),
    # Görelilik kartları (G9): açık erişimli (CC BY) tam metinler, Europe PMC.
    Source(
        "smits2020-og",
        (RemoteFile("PMC7814676.xml", "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7814676/fullTextXML"),),
        {"pmcid": "PMC7814676"},
    ),
    Source(
        "mewes2019-og",
        (RemoteFile("PMC6790653.xml", "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6790653/fullTextXML"),),
        {"pmcid": "PMC6790653"},
    ),
    Source(
        "mewes2019-cn",
        (RemoteFile("PMC6916354.xml", "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC6916354/fullTextXML"),),
        {"pmcid": "PMC6916354"},
    ),
    # 12. grup erime noktaları (cıva kartı) ve astatinin elektron ilgisi (2026-12-13), Europe PMC, CC BY.
    Source(
        "mewes2021-g12",
        (RemoteFile("PMC8048430.xml", "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC8048430/fullTextXML"),),
        {"pmcid": "PMC8048430"},
    ),
    Source(
        "leimbach2020-at",
        (RemoteFile("PMC7393155.xml", "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7393155/fullTextXML"),),
        {"pmcid": "PMC7393155"},
    ),
    # Evropiyumun elektron ilgisi (2026-12-14), Europe PMC, CC BY. Açık lisansı olmayan diğer elektron
    # ilgisi makalelerinin (tang2019-th, tang2021-u, fu2020-*, fu2019-lu, blondel2020-la) manifestleri elle yazıldı;
    # metinleri depoya alınmaz (AGENTS.md §4.3).
    Source(
        "cheng2015-eu",
        (RemoteFile("PMC4510523.xml", "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC4510523/fullTextXML"),),
        {"pmcid": "PMC4510523"},
    ),
    # Türkçe element adları (G2). Telifli yayınlar: yalnızca adlar alınır, dosyalar depoya girmez.
    Source(
        "tubitak-bt-poster",
        (
            RemoteFile(
                "Elementlerin-Bilimsel-Verileri.pdf",
                "https://bilimteknik.tubitak.gov.tr/wp-content/uploads/sites/154/2025/07/Elementlerin-Bilimsel-Verileri.pdf",
                store=False,
            ),
        ),
    ),
    Source(
        "meb-kimya10",
        (
            RemoteFile(
                "kimya-10sinif-ders-kitabi_20261004_173619_390.pdf",
                "https://tymm.meb.gov.tr/assets/pdf/kimya-10sinif-ders-kitabi_20261004_173619_390.pdf",
                store=False,
                referer="https://tymm.meb.gov.tr/kitap/75/kimya-10sinif-ders-kitabi",
            ),
        ),
    ),
    Source(
        "tdk-gts",
        tuple(
            RemoteFile(f"gts-{word}.json", "https://sozluk.gov.tr/gts?ara=" + urllib.parse.quote(word), store=False)
            for word in TDK_WORDS
        ),
    ),
)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def download(url: str, referer: str | None = None) -> bytes:
    headers = {"User-Agent": USER_AGENT}
    if referer:
        headers["Referer"] = referer
    request = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(request, timeout=300) as response:  # noqa: S310 (sabit https adresleri)
        return response.read()


def write_manifest(source_dir: Path, source_id: str, files: list[dict], extra: dict[str, str]) -> None:
    manifest = {
        "id": source_id,
        "retrieved": dt.date.today().isoformat(),
        **extra,
        "files": sorted(files, key=lambda f: f["name"]),
    }
    text = json.dumps(manifest, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
    (source_dir / "manifest.json").write_text(text, encoding="utf-8")


def fetch_remote(source: Source) -> None:
    source_dir = SOURCES_DIR / source.id
    source_dir.mkdir(parents=True, exist_ok=True)
    records = []
    for remote in source.files:
        data = download(remote.url, remote.referer)
        if remote.store:
            (source_dir / remote.name).write_bytes(data)
        records.append(
            {
                "name": remote.name,
                "url": remote.url,
                "sha256": sha256_bytes(data),
                "bytes": len(data),
                "stored": remote.store,
            }
        )
        print(f"  {source.id}/{remote.name}: {len(data)} bayt")
    write_manifest(source_dir, source.id, records, source.extra)


def fetch_nist_handbook() -> None:
    """NIST Handbook sayfalarını indirir, depoya yazmaz; görünür çizgileri curated dosyasına çıkarır."""
    from mercek_pipeline.nist_spectra import VISIBLE_NM, visible_lines

    source_dir = SOURCES_DIR / "nist-handbook"
    source_dir.mkdir(parents=True, exist_ok=True)
    records = []
    lines_by_z: dict[str, list[dict[str, object]]] = {}
    for z, name in enumerate(NIST_HANDBOOK_NAMES, start=1):
        url = f"{NIST_HANDBOOK_TABLES}{name}table2_a.htm"
        data = download(url)
        records.append(
            {"name": nist_handbook_file_name(z), "url": url, "sha256": sha256_bytes(data), "bytes": len(data), "stored": False}
        )
        lines_by_z[str(z)] = visible_lines(data)
        print(f"  nist-handbook/{nist_handbook_file_name(z)}: {len(data)} bayt, {len(lines_by_z[str(z)])} görünür çizgi")
    # Manifest tek bir toplu kayıt taşır (src/data/sources.json'a girer, ana pakette yer kaplamasın);
    # sayfa başına sağlama toplamları curated dosyasındadır.
    corpus = hashlib.sha256("".join(r["sha256"] for r in records).encode("ascii")).hexdigest()
    corpus_record = {
        "name": "strong_lines_z1_99",
        "url": f"{NIST_HANDBOOK_TABLES}<ad>table2_a.htm",
        "sha256": corpus,
        "bytes": sum(r["bytes"] for r in records),
        "stored": False,
    }
    write_manifest(source_dir, "nist-handbook", [corpus_record], {"version": "NIST Standard Reference Database 108 (Strong Lines, Z = 1–99)"})
    curated = {
        "source": "nist-handbook",
        "note": "Her sayfanın 380–750 nm arasındaki çizgileri; dalga boyu havada, Å. manifest.json'daki sha256, sayfa özetlerinin (pages, Z sırasıyla) birleşiminin özetidir.",
        "range_nm": list(VISIBLE_NM),
        "pages": {str(z): r for z, r in enumerate(records, start=1)},
        "elements": lines_by_z,
    }
    text = json.dumps(curated, ensure_ascii=False, indent=1, sort_keys=True) + "\n"
    (PIPELINE_DIR / "curated" / "nist_handbook_lines.json").write_text(text, encoding="utf-8")


def snapshot_mendeleev() -> None:
    """mendeleev paketindeki elements.db dosyasını kopyalar (ağ gerekmez)."""
    installed = version("mendeleev")
    if installed != MENDELEEV_VERSION:
        sys.exit(f"mendeleev {MENDELEEV_VERSION} bekleniyordu, kurulu sürüm {installed}.")
    import mendeleev

    db_path = Path(mendeleev.__file__).resolve().parent / "elements.db"
    source_dir = SOURCES_DIR / "mendeleev"
    source_dir.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(db_path, source_dir / "elements.db")
    data = db_path.read_bytes()
    record = {
        "name": "elements.db",
        "url": f"https://pypi.org/project/mendeleev/{MENDELEEV_VERSION}/",
        "sha256": sha256_bytes(data),
        "bytes": len(data),
        "stored": True,
    }
    write_manifest(source_dir, "mendeleev", [record], {"version": MENDELEEV_VERSION})
    print(f"  mendeleev/elements.db: {len(data)} bayt")


def main(argv: list[str]) -> int:
    """Kaynak kimlikleri verilirse yalnızca onları indirir (ör. `fetch_sources.py pubchem`)."""
    wanted = set(argv)
    known = {s.id for s in REMOTE_SOURCES} | {"mendeleev", "nist-handbook"}
    if wanted - known:
        sys.exit(f"Bilinmeyen kaynak: {sorted(wanted - known)}")
    print("Kaynaklar indiriliyor…")
    for source in REMOTE_SOURCES:
        if not wanted or source.id in wanted:
            fetch_remote(source)
    if not wanted or "mendeleev" in wanted:
        snapshot_mendeleev()
    if not wanted or "nist-handbook" in wanted:
        fetch_nist_handbook()
    print("Bitti. Değişiklikleri git diff ile inceleyin.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
