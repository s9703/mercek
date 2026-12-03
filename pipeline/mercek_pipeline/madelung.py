"""İdealleştirilmiş Madelung (n + l) dolumu: alt kabuk sırası, blok ve Janet konumu.

Gerçek dizilimdeki istisnalar (Cr, Cu, Pd, La vb.) konumu değiştirmez
(docs/plan/ASAMA-1.md, K4). Hiçbir konum elle yazılmaz.
"""

from __future__ import annotations

from dataclasses import dataclass
from functools import cache

L_LETTERS = "spdfg"
BLOCK_ORDER = ("f", "d", "p", "s")  # Janet'te soldan sağa
BLOCK_START = {"f": 0, "d": 14, "p": 24, "s": 30}
JANET_COLS = 32
JANET_ROWS = 8
MAX_Z = 118


@dataclass(frozen=True)
class Slot:
    """Z'nci elektronun düştüğü alt kabuk ve o alt kabuk içindeki sırası (0 tabanlı)."""

    n: int
    l: int
    index: int

    @property
    def block(self) -> str:
        return L_LETTERS[self.l]

    @property
    def n_plus_l(self) -> int:
        return self.n + self.l


def capacity(l: int) -> int:
    return 2 * (2 * l + 1)


@cache
def subshell_order(max_n_plus_l: int = 8) -> tuple[tuple[int, int], ...]:
    """(n, l) çiftleri: önce n + l artan, eşitlikte n artan."""
    pairs = [(n, l) for n in range(1, max_n_plus_l + 1) for l in range(0, n) if n + l <= max_n_plus_l]
    return tuple(sorted(pairs, key=lambda nl: (nl[0] + nl[1], nl[0])))


@cache
def slots() -> tuple[Slot, ...]:
    """1'den 118'e her elementin Madelung yuvası (indeks 0 → Z = 1)."""
    out: list[Slot] = []
    for n, l in subshell_order():
        for i in range(capacity(l)):
            if len(out) == MAX_Z:
                return tuple(out)
            out.append(Slot(n, l, i))
    return tuple(out)


def slot(z: int) -> Slot:
    if not 1 <= z <= MAX_Z:
        raise ValueError(f"Z 1–{MAX_Z} aralığında olmalı: {z}")
    return slots()[z - 1]


def block(z: int) -> str:
    return slot(z).block


def janet_position(z: int) -> tuple[int, int]:
    """Janet (sol basamak) konumu `(col, row)`, 0 tabanlı. `row = (n + l) − 1`."""
    s = slot(z)
    return BLOCK_START[s.block] + s.index, s.n_plus_l - 1
