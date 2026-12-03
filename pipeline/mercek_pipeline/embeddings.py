"""Element vektörleri (ElementEmbeddings) ve ortak ön işlem (docs/plan/ASAMA-1.md, K6–K7).

Aynı ön işlem ve mesafe hem UMAP'te hem komşulukta kullanılır.
"""

from __future__ import annotations

import csv
from dataclasses import dataclass

import numpy as np

from .inputs import pubchem_rows
from .sources import source_path

FILES = {"magpie": "magpie.csv", "mat2vec": "mat2vec.csv"}
METRIC = {"magpie": "euclidean", "mat2vec": "cosine"}


@dataclass(frozen=True)
class Embedding:
    name: str
    zs: tuple[int, ...]  # artan Z sırasıyla
    matrix: np.ndarray  # ön işlenmiş, satır i → zs[i]
    metric: str


def load(name: str) -> Embedding:
    symbol_to_z = {r["Symbol"]: z for z, r in pubchem_rows().items()}
    with source_path("elementembeddings", FILES[name]).open(encoding="utf-8", newline="") as f:
        rows = list(csv.reader(f))
    header, body = rows[0], rows[1:]
    if header[0] != "element":
        raise ValueError(f"{name}: beklenmeyen başlık {header[0]!r}")
    by_z: dict[int, list[float]] = {}
    for r in body:
        z = symbol_to_z[r[0]]
        if z in by_z:
            raise ValueError(f"{name}: {r[0]} iki kez geçiyor")
        by_z[z] = [float(x) for x in r[1:]]
    zs = tuple(sorted(by_z))
    raw = np.array([by_z[z] for z in zs], dtype=np.float64)
    check_finite(name, raw)
    if name == "magpie":
        std = raw.std(axis=0)
        if np.any(std == 0):
            raise ValueError("magpie: sabit sütun var; z-puanı tanımsız.")
        matrix = (raw - raw.mean(axis=0)) / std
    else:
        norms = np.linalg.norm(raw, axis=1)
        if np.any(norms == 0):
            raise ValueError("mat2vec: sıfır normlu vektör var; kosinüs mesafesi tanımsız.")
        matrix = raw
    return Embedding(name, zs, matrix, METRIC[name])


def check_finite(name: str, raw: np.ndarray) -> None:
    if not np.all(np.isfinite(raw)):
        raise ValueError(f"{name}: NaN veya sonsuz değer var.")


def distances(emb: Embedding) -> np.ndarray:
    """Çok boyutlu uzayda tam mesafe matrisi (K6 ön işlemi ve mesafesiyle)."""
    x = emb.matrix
    if emb.metric == "euclidean":
        sq = np.sum(x * x, axis=1)
        d2 = np.maximum(sq[:, None] + sq[None, :] - 2.0 * (x @ x.T), 0.0)
        d = np.sqrt(d2)
    else:
        u = x / np.linalg.norm(x, axis=1, keepdims=True)
        d = np.clip(1.0 - u @ u.T, 0.0, 2.0)
    np.fill_diagonal(d, 0.0)
    return d
