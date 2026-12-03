"""Düzenler: src/data/layouts.json (docs/plan/ASAMA-1.md, K4 ve K5).

Konumlar grup, periyot ve Z'den (Klasik) ya da Madelung dolumundan (Janet)
hesaplanır; hiçbir konum elle yazılmaz. Koordinatlar 0 tabanlı `(col, row)`;
normalleştirilmiş hücre merkezi x = (col + 0,5) / cols, y = (row + 0,5) / rows.
"""

from __future__ import annotations

import sys
from collections.abc import Callable
from typing import Any

from mercek_pipeline.inputs import mendeleev_elements
from mercek_pipeline.jsonio import write_json
from mercek_pipeline.madelung import JANET_COLS, JANET_ROWS, janet_position, slot
from mercek_pipeline.paths import DATA_DIR

LANTHANOIDS = range(57, 72)  # La–Lu
ACTINOIDS = range(89, 104)  # Ac–Lr
F_ROW = {6: 8, 7: 9}  # 18 sütunda f-satırları (satır 7 boş ayraç)

Cell = tuple[int, int]


def period_group() -> dict[int, tuple[int, int | None]]:
    md = mendeleev_elements()
    return {z: (md[z]["period"], md[z]["group_id"]) for z in range(1, 119)}


def main_cell(z: int, period: int, group: int) -> Cell:
    return group - 1, period - 1


def classic18(option: str) -> Callable[[int], Cell]:
    pg = period_group()
    if option == "lu_lr":
        in_group3, f_first, f_col0 = {71, 103}, {57: 0, 89: 0}, 3  # f-satırı La–Yb, Ac–No
    elif option == "la_ac":
        in_group3, f_first, f_col0 = {57, 89}, {58: 0, 90: 0}, 3  # f-satırı Ce–Lu, Th–Lr
    elif option == "iupac":
        in_group3, f_first, f_col0 = set(), {57: 0, 89: 0}, 2  # f-satırı La–Lu, Ac–Lr (15'er)
    else:
        raise ValueError(option)
    starts = {6: next(z for z in f_first if z < 89), 7: next(z for z in f_first if z >= 89)}

    def cell(z: int) -> Cell:
        period, group = pg[z]
        if z in in_group3:
            return 2, period - 1
        if z in LANTHANOIDS or z in ACTINOIDS:
            return f_col0 + z - starts[period], F_ROW[period]
        assert group is not None, z
        return main_cell(z, period, group)

    return cell


def classic32(option: str) -> Callable[[int], Cell]:
    pg = period_group()
    if option == "lu_lr":
        group3, f_start, f_col0, group3_col = {71, 103}, {6: 57, 7: 89}, 2, 16
    elif option == "la_ac":
        group3, f_start, f_col0, group3_col = {57, 89}, {6: 58, 7: 90}, 3, 2
    else:
        raise ValueError(option)

    def cell(z: int) -> Cell:
        period, group = pg[z]
        if z in group3:
            return group3_col, period - 1
        if z in LANTHANOIDS or z in ACTINOIDS:
            return f_col0 + z - f_start[period], period - 1
        if group == 3:  # Sc, Y
            return group3_col, period - 1
        assert group is not None, z
        if group <= 2:
            return group - 1, period - 1
        return group + 13, period - 1  # 4–18. gruplar → sütun 17–31

    return cell


def janet(z: int) -> Cell:
    return janet_position(z)


def layout(cell: Callable[[int], Cell], cols: int, rows: int, extra: Callable[[int], dict[str, Any]] | None = None) -> dict[str, Any]:
    positions = []
    seen: dict[Cell, int] = {}
    for z in range(1, 119):
        col, row = cell(z)
        if not (0 <= col < cols and 0 <= row < rows):
            raise ValueError(f"Z={z}: ({col}, {row}) ızgara dışında.")
        if (col, row) in seen:
            raise ValueError(f"Z={z} ve Z={seen[(col, row)]} aynı hücrede: ({col}, {row}).")
        seen[(col, row)] = z
        entry: dict[str, Any] = {"z": z, "col": col, "row": row, "x": round((col + 0.5) / cols, 6), "y": round((row + 0.5) / rows, 6)}
        if extra:
            entry.update(extra(z))
        positions.append(entry)
    return {"cols": cols, "rows": rows, "positions": positions, "placeholders": []}


def placeholder(label: str, z_from: int, z_to: int, col: int, row: int, cols: int, rows: int) -> dict[str, Any]:
    return {"label": label, "z_from": z_from, "z_to": z_to, "col": col, "row": row,
            "x": round((col + 0.5) / cols, 6), "y": round((row + 0.5) / rows, 6)}


def build() -> dict[str, Any]:
    out: dict[str, Any] = {}
    for option in ("iupac", "la_ac", "lu_lr"):
        out[f"classic18_{option}"] = layout(classic18(option), 18, 10)
    out["classic18_iupac"]["placeholders"] = [
        placeholder("57–71", 57, 71, 2, 5, 18, 10),
        placeholder("89–103", 89, 103, 2, 6, 18, 10),
    ]
    for option in ("la_ac", "lu_lr"):
        out[f"classic32_{option}"] = layout(classic32(option), 32, 7)
    out["janet"] = layout(janet, JANET_COLS, JANET_ROWS, extra=lambda z: {"n_plus_l": slot(z).n_plus_l})
    return out


def main() -> int:
    write_json(DATA_DIR / "layouts.json", build())
    return 0


if __name__ == "__main__":
    sys.exit(main())
