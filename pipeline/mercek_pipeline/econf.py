"""Elektron dizilimi ayrıştırma ve biçimleme.

PubChem dizeleri ("[Ar]4s2 3d6", "[Rn]7s2 ... (predicted)") ve mendeleev dizeleri
("[Ar] 3d6 4s2", "1s" = 1s1) aynı yapıya çevrilir: {(n, l): elektron sayısı}.
"""

from __future__ import annotations

import re
from collections.abc import Callable, Mapping

from .madelung import L_LETTERS

TOKEN = re.compile(r"(\d+)([spdfg])(\d*)")
CORE = re.compile(r"^\s*\[([A-Z][a-z]?)\]")
NOBLE_CORES = ("He", "Ne", "Ar", "Kr", "Xe", "Rn")
PREDICTED = "(predicted)"
CALCULATED = "(calculated)"
ANNOTATIONS = (PREDICTED, CALCULATED)

Occupancy = dict[tuple[int, int], int]


def parse_tokens(text: str, implicit_one: bool) -> Occupancy:
    out: Occupancy = {}
    for n, letter, count in TOKEN.findall(text):
        if not count and not implicit_one:
            raise ValueError(f"Elektron sayısı eksik: {text!r}")
        key = (int(n), L_LETTERS.index(letter))
        if key in out:
            raise ValueError(f"Alt kabuk iki kez geçiyor: {text!r}")
        out[key] = int(count) if count else 1
    return out


def parse(text: str, core_lookup: Callable[[str], Occupancy], implicit_one: bool = False) -> tuple[str | None, Occupancy]:
    """Dizeyi (çekirdek sembolü, değerlik alt kabukları) olarak ayrıştırır; '(predicted)' ve '(calculated)' yok sayılır."""
    body = text
    for mark in ANNOTATIONS:
        body = body.replace(mark, "")
    body = body.strip()
    core = None
    m = CORE.match(body)
    if m:
        core = m.group(1)
        if core not in NOBLE_CORES:
            raise ValueError(f"Beklenmeyen çekirdek: {core}")
        body = body[m.end():]
    leftover = TOKEN.sub("", body).strip()
    if leftover:
        raise ValueError(f"Ayrıştırılamayan metin: {leftover!r} ({text!r})")
    valence = parse_tokens(body, implicit_one)
    if core:
        overlap = set(valence) & set(core_lookup(core))
        if overlap:
            raise ValueError(f"Değerlik alt kabukları çekirdekle çakışıyor: {text!r}")
    return core, valence


def expand(core: str | None, valence: Occupancy, core_lookup: Callable[[str], Occupancy]) -> Occupancy:
    full: Occupancy = dict(core_lookup(core)) if core else {}
    full.update(valence)
    return full


def ordered(occ: Mapping[tuple[int, int], int]) -> list[tuple[int, int]]:
    """Gösterim sırası: n artan, eşitlikte l artan (1s 2s 2p 3s 3p 3d 4s …)."""
    return sorted(occ)


def format_occ(occ: Mapping[tuple[int, int], int]) -> str:
    return " ".join(f"{n}{L_LETTERS[l]}{occ[(n, l)]}" for n, l in ordered(occ))


def electron_count(occ: Mapping[tuple[int, int], int]) -> int:
    return sum(occ.values())
