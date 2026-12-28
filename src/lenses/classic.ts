import {
  ELEMENTS_BY_Z,
  LAYOUTS,
  type ClassicColumns,
  type Group3Option,
  type LayoutPlaceholder,
  type LayoutPosition,
} from '../lib/data.ts'
import { tr } from '../i18n/tr.ts'
import type { Camera, WorldPoint } from '../stage/projection.ts'
import type { Guide, SceneSpec } from '../stage/scene.ts'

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

/** Klasik kamera: önden ve uzaktan (neredeyse dik izdüşüm). */
export const CLASSIC_CAMERA: Camera = { yaw: 0, pitch: 0, distance: 400 }

/** 18 sütunda boş ara satırın (7) dünya yüksekliği */
const SPACER_HEIGHT = 0.45
/** 32 sütunda kutu yüksekliği / genişliği */
const CLASSIC32_ASPECT = 1.4

export interface ClassicScene extends SceneSpec {
  iupacFallbackToLuLr: boolean
}

/**
 * Klasik mercek → sahne (docs/plan/ASAMA-3.md M3). Konumlar layouts.json sütun/satırından
 * türetilir; eksen etiketleri ve 3. grup yer tutucuları kılavuz olarak verilir.
 */
export function getClassicScene(columns: ClassicColumns, group3: Group3Option, portrait = false): ClassicScene {
  const spec = getClassicLayout(columns, group3)
  if (portrait) return getClassicPortraitScene(spec, columns)
  const aspect = columns === 32 ? CLASSIC32_ASPECT : 1
  const rowWorld = (row: number) =>
    spec.spacerRow !== null && row > spec.spacerRow ? (row - 1 + SPACER_HEIGHT) * aspect : row * aspect
  const maxRow = Math.max(...[...spec.positions.values()].map((p) => p.row))
  const cx = (spec.cols - 1) / 2
  const cy = rowWorld(maxRow) / 2
  const at = (col: number, row: number): WorldPoint => ({ x: col - cx, y: rowWorld(row) - cy, depth: 0 })

  const positions = new Map<number, WorldPoint>()
  for (const [z, p] of spec.positions) positions.set(z, at(p.col, p.row))

  const guides: Guide[] = []
  for (const lbl of spec.colLabels) {
    if (lbl.col === undefined) continue
    const top = at(lbl.col, lbl.topRow ?? 0)
    guides.push({ kind: 'text', key: `col-${lbl.col}`, at: { ...top, y: top.y - 0.5 * aspect - 0.25 }, text: lbl.text, anchor: 'middle', tone: 'axis' })
  }
  const fStartCol = spec.effectiveGroup3 === 'iupac' ? 2 : 3
  for (const lbl of spec.rowLabels) {
    if (lbl.row === undefined) continue
    const series = lbl.row >= 8
    const p = at(series ? fStartCol : 0, lbl.row)
    guides.push({
      kind: 'text',
      key: `row-${lbl.row}`,
      at: { ...p, x: p.x - 0.62 },
      text: lbl.text,
      anchor: 'end',
      tone: series ? 'series' : 'axis',
    })
  }
  for (const ph of spec.placeholders) {
    const c = at(ph.col, ph.row)
    const hw = 0.45
    const hh = 0.45 * aspect
    guides.push({
      kind: 'shape',
      key: `ph-${ph.label}`,
      tone: 'placeholder',
      points: [
        { x: c.x - hw, y: c.y - hh, depth: 0 },
        { x: c.x + hw, y: c.y - hh, depth: 0 },
        { x: c.x + hw, y: c.y + hh, depth: 0 },
        { x: c.x - hw, y: c.y + hh, depth: 0 },
      ],
    })
    guides.push({ kind: 'text', key: `pht-${ph.label}`, at: c, text: ph.label, anchor: 'middle', tone: 'placeholderText' })
  }
  if (spec.spacerRow !== null) {
    const from = at(2, 6)
    const to = at(2, 8)
    guides.push({
      kind: 'shape',
      key: 'f-guide',
      tone: 'line',
      points: [
        { ...from, y: from.y + 0.5 },
        { ...to, y: to.y - 0.5 },
      ],
    })
  }

  return {
    id: spec.id,
    positions,
    camera: CLASSIC_CAMERA,
    cellAspect: aspect,
    rotatable: false,
    guides,
    iupacFallbackToLuLr: spec.iupacFallbackToLuLr,
  }
}

/**
 * Dik telefonda Klasik tablo çevrilir (kullanıcı kararı 2026-12-28, DESIGN.md §6.0): sütunlar periyot
 * (soldan sağa 1–7), satırlar grup (yukarıdan aşağı); 18 sütunlu düzende lantanit ve aktinit dizileri
 * sağda iki ayrı sütundur. Komşuluklar ve yer tutucular aynıdır, yalnızca izdüşüm değişir.
 */
function getClassicPortraitScene(spec: StageGridSpec, columns: ClassicColumns): ClassicScene {
  // 32 sütunlu düzende kutular yatıktır (yatay düzende 1,4 olan oranın tersi).
  const aspect = columns === 32 ? 1 / CLASSIC32_ASPECT : 1
  const colWorld = (row: number) => (spec.spacerRow !== null && row > spec.spacerRow ? row - 1 + SPACER_HEIGHT : row)
  const maxRow = Math.max(...[...spec.positions.values()].map((p) => p.row))
  const cx = colWorld(maxRow) / 2
  const cy = ((spec.cols - 1) * aspect) / 2
  const at = (col: number, row: number): WorldPoint => ({ x: colWorld(row) - cx, y: col * aspect - cy, depth: 0 })

  const positions = new Map<number, WorldPoint>()
  for (const [z, p] of spec.positions) positions.set(z, at(p.col, p.row))

  const guides: Guide[] = []
  // Grup numaraları her satırın en soldaki kutusunun solunda.
  const leftRowByCol = new Map<number, number>()
  for (const p of spec.positions.values()) {
    if (spec.spacerRow !== null && p.row > spec.spacerRow) continue
    const prev = leftRowByCol.get(p.col)
    if (prev === undefined || p.row < prev) leftRowByCol.set(p.col, p.row)
  }
  for (const lbl of spec.colLabels) {
    if (lbl.col === undefined) continue
    const c = at(lbl.col, leftRowByCol.get(lbl.col) ?? 0)
    guides.push({ kind: 'text', key: `col-${lbl.col}`, at: { ...c, x: c.x - 0.62 }, text: lbl.text, anchor: 'end', tone: 'axis' })
  }
  // Periyot numaraları sütunların üstünde; dizi sütunlarının üstüne atom numarası aralığı yazılır.
  const fStartCol = spec.effectiveGroup3 === 'iupac' ? 2 : 3
  for (const lbl of spec.rowLabels) {
    if (lbl.row === undefined) continue
    const series = lbl.row >= 8
    let text = lbl.text
    let topCol = 0
    if (series) {
      // Dizi sütunu dardır: başlık dizinin ilk elementinin sembolüdür (La, Ac).
      const zs = [...spec.positions].filter(([, p]) => p.row === lbl.row).map(([z]) => z)
      text = ELEMENTS_BY_Z.get(Math.min(...zs))?.symbol ?? lbl.text
      topCol = fStartCol
    }
    const c = at(topCol, lbl.row)
    guides.push({
      kind: 'text',
      key: `row-${lbl.row}`,
      at: { ...c, y: c.y - 0.5 * aspect - 0.3 },
      text,
      anchor: 'middle',
      tone: series ? 'series' : 'axis',
    })
  }
  for (const ph of spec.placeholders) {
    const c = at(ph.col, ph.row)
    const hw = 0.45
    const hh = 0.45 * aspect
    guides.push({
      kind: 'shape',
      key: `ph-${ph.label}`,
      tone: 'placeholder',
      points: [
        { x: c.x - hw, y: c.y - hh, depth: 0 },
        { x: c.x + hw, y: c.y - hh, depth: 0 },
        { x: c.x + hw, y: c.y + hh, depth: 0 },
        { x: c.x - hw, y: c.y + hh, depth: 0 },
      ],
    })
    guides.push({ kind: 'text', key: `pht-${ph.label}`, at: c, text: ph.label, anchor: 'middle', tone: 'placeholderText' })
  }
  if (spec.spacerRow !== null) {
    const from = at(2, 6)
    const to = at(2, 8)
    guides.push({
      kind: 'shape',
      key: 'f-guide',
      tone: 'line',
      points: [
        { ...from, x: from.x + 0.5 },
        { ...to, x: to.x - 0.5 },
      ],
    })
  }

  return {
    id: `${spec.id}-dik`,
    positions,
    camera: CLASSIC_CAMERA,
    cellAspect: aspect,
    rotatable: false,
    guides,
    iupacFallbackToLuLr: spec.iupacFallbackToLuLr,
  }
}
