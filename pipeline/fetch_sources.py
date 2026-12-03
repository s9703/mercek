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


@dataclass(frozen=True)
class RemoteFile:
    name: str
    url: str
    store: bool = True


@dataclass(frozen=True)
class Source:
    id: str
    files: tuple[RemoteFile, ...] = ()
    extra: dict[str, str] = field(default_factory=dict)


REMOTE_SOURCES: tuple[Source, ...] = (
    Source(
        "pubchem",
        (RemoteFile("periodictable.json", "https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON"),),
    ),
    Source(
        "ciaaw",
        (RemoteFile("atomic-weights.htm", "https://www.ciaaw.org/atomic-weights.htm"),),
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
)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def download(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=60) as response:  # noqa: S310 (sabit https adresleri)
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
        data = download(remote.url)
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


def main() -> int:
    print("Kaynaklar indiriliyor…")
    for source in REMOTE_SOURCES:
        fetch_remote(source)
    snapshot_mendeleev()
    print("Bitti. Değişiklikleri git diff ile inceleyin.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
