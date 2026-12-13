import { ELEMENTS, LAYOUTS, type ElementRecord } from '../lib/data.ts'
import type { Camera, WorldPoint } from '../stage/projection.ts'
import type { Guide, SceneSpec } from '../stage/scene.ts'

/**
 * Kuantum kulesi (varsayılan mercek; PRODUCT.md, docs/plan/DENEME-3B.md).
 *
 * Janet sol basamak düzeninden (layouts.json → janet) türetilir; yeni konum verisi uydurulmaz.
 * Dikey eksen satır (n + ℓ), yatay eksen Janet sütunu (soldan sağa f, d, p, s; bloklar
 * arasında küçük aralık), derinlik ekseni blok (ℓ: s önde, f arkada). Önden bakınca Janet
 * tablosu görünür; döndürünce blokların ayrı düzlemlerde olduğu ve genişliklerinin
 * 2, 6, 10, 14 (= 2(2ℓ + 1)) olduğu görülür.
 *
 * Not: Veride `z` atom numarasıdır; 3B derinlik koordinatının adı `depth`tir.
 */

export type BlockLetter = 's' | 'p' | 'd' | 'f'

export const BLOCK_L: Readonly<Record<BlockLetter, number>> = { s: 0, p: 1, d: 2, f: 3 }
export const BLOCK_ORDER: readonly BlockLetter[] = ['s', 'p', 'd', 'f']

/** Janet düzeninde (32 sütun) blokların ilk sütunu: soldan sağa f, d, p, s. */
const JANET_BLOCK_START: Readonly<Record<BlockLetter, number>> = { f: 0, d: 14, p: 24, s: 30 }

/** Bloklar arasındaki derinlik aralığı (dünya birimi; 1 birim = bir kutu adımı). */
export const TOWER_LAYER_GAP = 3
/** Bloklar arasındaki yatay aralık (dünya birimi). */
export const TOWER_BLOCK_SPACING = 1.2
/** Blok tepsisinin kalınlığı (dünya birimi; DESIGN.md §6.4) */
export const TOWER_SLAB_THICKNESS = 0.35

export interface TowerPoint extends WorldPoint {
  z: number
  /** n + ℓ (1–8) */
  row: number
  block: BlockLetter
  /** Alt kabuktaki sıra, 1 … 2(2ℓ + 1) */
  k: number
}

export interface TowerBlockExtent {
  block: BlockLetter
  l: number
  width: number
  firstRow: number
  lastRow: number
  depth: number
  /** Bloğun yatay sınırları (kutu kenarları dahil) */
  xMin: number
  xMax: number
}

export function blockWidth(block: BlockLetter): number {
  return 2 * (2 * BLOCK_L[block] + 1)
}

function blockFromJanetCol(col: number): BlockLetter {
  if (col >= JANET_BLOCK_START.s) return 's'
  if (col >= JANET_BLOCK_START.p) return 'p'
  if (col >= JANET_BLOCK_START.d) return 'd'
  return 'f'
}

/** Dikey merkez: satırlar 1–8 → y = −3,5 … 3,5 */
const ROW_CENTER = 4.5
/** Yatay merkez: 32 sütun + 3 blok aralığı */
const X_CENTER = (31 + 3 * TOWER_BLOCK_SPACING) / 2

function blockXOffset(block: BlockLetter): number {
  // f: 0, d: 1, p: 2, s: 3 aralık
  return (3 - BLOCK_L[block]) * TOWER_BLOCK_SPACING
}
/** Derinlik merkezi: s ile f arasının ortası */
const DEPTH_CENTER = 1.5 * TOWER_LAYER_GAP

/**
 * Bloklar Janet sütunlarında yan yana (önden bakınca Janet tablosu, örtüşme yok).
 * Ortalanmış (ADOMAH benzeri) yerleşim denendi ve reddedildi (docs/plan/DENEME-3B.md).
 */
export function getTowerPositions(): ReadonlyMap<number, TowerPoint> {
  const janet = LAYOUTS.janet
  if (!janet) throw new Error('Düzen bulunamadı: janet')
  const out = new Map<number, TowerPoint>()
  for (const p of janet.positions) {
    const row = p.n_plus_l
    if (row === undefined) throw new Error(`Z=${p.z}: janet konumunda n_plus_l yok`)
    const block = blockFromJanetCol(p.col)
    const k = p.col - JANET_BLOCK_START[block] + 1
    out.set(p.z, {
      z: p.z,
      row,
      block,
      k,
      x: p.col + blockXOffset(block) - X_CENTER,
      y: row - ROW_CENTER,
      depth: BLOCK_L[block] * TOWER_LAYER_GAP - DEPTH_CENTER,
    })
  }
  return out
}

/** Her bloğun kapladığı satır aralığı (kılavuz çerçeveleri için). */
export function getTowerBlockExtents(positions: ReadonlyMap<number, TowerPoint>): TowerBlockExtent[] {
  return BLOCK_ORDER.map((block) => {
    const members = [...positions.values()].filter((p) => p.block === block)
    const rows = members.map((p) => p.row)
    const xs = members.map((p) => p.x)
    return {
      block,
      l: BLOCK_L[block],
      width: blockWidth(block),
      firstRow: Math.min(...rows),
      lastRow: Math.max(...rows),
      depth: BLOCK_L[block] * TOWER_LAYER_GAP - DEPTH_CENTER,
      xMin: Math.min(...xs) - 0.5,
      xMax: Math.max(...xs) + 0.5,
    }
  })
}

export function rowToY(row: number): number {
  return row - ROW_CENTER
}

/** Madelung (n + ℓ, eşitlikte küçük n) doldurma sırası. */
export function madelungOrder(maxNPlusL = 8): Array<{ n: number; l: number }> {
  const order: Array<{ n: number; l: number }> = []
  for (let s = 1; s <= maxNPlusL; s += 1) {
    for (let l = Math.min(s - 1, 3); l >= 0; l -= 1) {
      const n = s - l
      if (n > l) order.push({ n, l })
    }
  }
  return order
}

/** Z elektronlu atomun ideal Madelung dizilimi: "n,l" → elektron sayısı. */
export function idealOccupancy(z: number): Map<string, number> {
  const occ = new Map<string, number>()
  let left = z
  for (const { n, l } of madelungOrder()) {
    if (left <= 0) break
    const take = Math.min(2 * (2 * l + 1), left)
    occ.set(`${n},${l}`, take)
    left -= take
  }
  return occ
}

/** Gerçek temel durum dizilimi ideal Madelung sırasından sapan elementler. */
export function madelungAnomalies(elements: readonly ElementRecord[] = ELEMENTS): ReadonlySet<number> {
  const out = new Set<number>()
  for (const e of elements) {
    const ideal = idealOccupancy(e.z)
    const real = new Map(e.electron_configuration.subshells.map((s) => [`${s.n},${s.l}`, s.electrons]))
    const keys = new Set([...ideal.keys(), ...real.keys()])
    for (const key of keys) {
      if ((ideal.get(key) ?? 0) !== (real.get(key) ?? 0)) {
        out.add(e.z)
        break
      }
    }
  }
  return out
}

// ---------------------------------------------------------------- sahne

export type TowerView = 'front' | 'oblique' | 'side'

/** Hazır bakışlar (docs/plan/DENEME-3B.md; DESIGN.md §6.4). */
export const TOWER_CAMERAS: Readonly<Record<TowerView, Camera>> = {
  front: { yaw: 0, pitch: 0, distance: 48 },
  oblique: { yaw: -0.35, pitch: 0.5, distance: 36 },
  // Daha büyük açıda veya yakın kamerada (güçlü perspektif) s-bloğu sütunları birbirini kapatıyor (2026-12-04 taraması)
  side: { yaw: 0.72, pitch: 0.2, distance: 80 },
}

export interface TowerLabels {
  blockSuffix: string
  lPrefix: string
  rowPrefix: string
}

let cachedPositions: ReadonlyMap<number, TowerPoint> | null = null

/**
 * Kuantum kulesi → sahne. Konumlar her çağrıda aynı nesnedir (sahne yalnızca kamera
 * veya kılavuz değişince geçiş başlatmaz).
 */
export function getTowerScene(camera: Camera, technical: boolean, labels: TowerLabels): SceneSpec {
  cachedPositions ??= getTowerPositions()
  const positions = cachedPositions
  const guides: Guide[] = []
  for (const ext of getTowerBlockExtents(positions)) {
    const top = rowToY(ext.firstRow) - 0.5
    const bottom = rowToY(ext.lastRow) + 0.5
    // Tepsinin kalınlığı: düzlemin arkasındaki ikinci yüz; ikisinin örtüsü kutu gibi görünür.
    const back = ext.depth + TOWER_SLAB_THICKNESS
    guides.push({
      kind: 'shape',
      key: `slab-${ext.block}`,
      tone: 'slab',
      hull: true,
      points: [
        { x: ext.xMin, y: top, depth: ext.depth },
        { x: ext.xMax, y: top, depth: ext.depth },
        { x: ext.xMax, y: bottom, depth: ext.depth },
        { x: ext.xMin, y: bottom, depth: ext.depth },
        { x: ext.xMin, y: top, depth: back },
        { x: ext.xMax, y: top, depth: back },
        { x: ext.xMax, y: bottom, depth: back },
        { x: ext.xMin, y: bottom, depth: back },
      ],
    })
    guides.push({
      kind: 'shape',
      key: `plane-${ext.block}`,
      tone: 'plane',
      points: [
        { x: ext.xMin, y: top, depth: ext.depth },
        { x: ext.xMax, y: top, depth: ext.depth },
        { x: ext.xMax, y: bottom, depth: ext.depth },
        { x: ext.xMin, y: bottom, depth: ext.depth },
      ],
    })
    guides.push({
      kind: 'text',
      key: `block-${ext.block}`,
      // Eğik bakışta düzlemin üst kenarı sağa doğru yükselir; etiket kutulara binmesin.
      at: { x: ext.xMin, y: top - 1.1, depth: ext.depth },
      text: `${ext.block}${labels.blockSuffix}${technical ? ` (${labels.lPrefix}${ext.l})` : ''}`,
      anchor: 'start',
      tone: 'blockLabel',
    })
  }
  for (let row = 1; row <= 8; row += 1) {
    let right: TowerPoint | null = null
    for (const p of positions.values()) {
      if (p.row === row && (right === null || p.x > right.x)) right = p
    }
    if (!right) continue
    guides.push({
      kind: 'text',
      key: `row-${row}`,
      at: { x: right.x + 0.62, y: rowToY(row), depth: right.depth },
      text: technical ? `${labels.rowPrefix}${row}` : String(row),
      anchor: 'start',
      tone: 'axis',
    })
  }
  return { id: 'tower', positions, camera, cellAspect: 1, rotatable: true, guides }
}
