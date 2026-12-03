import {
  LAYOUTS,
  type ClassicColumns,
  type Group3Option,
  type LayoutPlaceholder,
  type LayoutPosition,
} from '../lib/data.ts'
import { tr } from '../i18n/tr.ts'

export interface GridLabel {
  col?: number
  row?: number
  topRow?: number
  text: string
}

export interface StageGridSpec {
  id: string
  cols: number
  rows: number
  spacerRow: number | null
  positions: ReadonlyMap<number, LayoutPosition>
  placeholders: readonly LayoutPlaceholder[]
  colLabels: readonly GridLabel[]
  rowLabels: readonly GridLabel[]
  effectiveGroup3: Group3Option
  iupacFallbackToLuLr: boolean
}

/**
 * Klasik mercek konum hesaplayıcı (AGENTS.md §3.3, docs/plan/ASAMA-1.md K5).
 * 32 sütunda IUPAC seçiliyse kullanıcı kararı gereği Lu–Lr kullanılır.
 */
export function getClassicLayout(columns: ClassicColumns, group3: Group3Option): StageGridSpec {
  const iupacFallbackToLuLr = columns === 32 && group3 === 'iupac'
  const effectiveGroup3: Group3Option = iupacFallbackToLuLr ? 'lu_lr' : group3
  const id = `classic${columns}_${effectiveGroup3}`
  const data = LAYOUTS[id]
  if (!data) {
    throw new Error(`Düzen bulunamadı: ${id}`)
  }

  const positions = new Map<number, LayoutPosition>(data.positions.map((p) => [p.z, p]))

  // Her sütunun en üstteki dolu satırını bul (grup numarası üstüne konur).
  const topRowByCol = new Map<number, number>()
  for (const p of data.positions) {
    if (columns === 18 && p.row >= 7) continue
    const prev = topRowByCol.get(p.col)
    if (prev === undefined || p.row < prev) {
      topRowByCol.set(p.col, p.row)
    }
  }

  const colLabels: GridLabel[] = []
  if (columns === 18) {
    for (let col = 0; col < 18; col += 1) {
      colLabels.push({ col, topRow: topRowByCol.get(col) ?? 0, text: String(col + 1) })
    }
  } else {
    // 32 sütunda IUPAC grup numaraları (1–2, 3 ve 4–18; f-bloğu sütunları grup numarasız).
    const group3Col = effectiveGroup3 === 'la_ac' ? 2 : 16
    for (let g = 1; g <= 18; g += 1) {
      const col = g <= 2 ? g - 1 : g === 3 ? group3Col : g + 13
      colLabels.push({ col, topRow: topRowByCol.get(col) ?? 0, text: String(g) })
    }
  }

  const rowLabels: GridLabel[] = []
  for (let row = 0; row < 7; row += 1) {
    rowLabels.push({ row, text: String(row + 1) })
  }
  if (columns === 18) {
    rowLabels.push({ row: 8, text: tr.classic.lanthanidesRow })
    rowLabels.push({ row: 9, text: tr.classic.actinidesRow })
  }

  return {
    id,
    cols: data.cols,
    rows: data.rows,
    spacerRow: columns === 18 ? 7 : null,
    positions,
    placeholders: data.placeholders,
    colLabels,
    rowLabels,
    effectiveGroup3,
    iupacFallbackToLuLr,
  }
}
