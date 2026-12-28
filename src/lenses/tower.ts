import { ELEMENTS, LAYOUTS, type ElementRecord } from '../lib/data.ts'
import type { Camera, WorldPoint } from '../stage/projection.ts'
import type { Guide, SceneSpec } from '../stage/scene.ts'
import { tr } from '../i18n/tr.ts'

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
  /** Bloğun yatay ve dikey sınırları (kutu kenarları dahil) */
  xMin: number
  xMax: number
  yMin: number
  yMax: number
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
/** Dar ekran (≤ 1100 px): üstte d, p, s (18 sütun + 2 aralık), altta f (14 sütun) */
const COMPACT_UPPER_WIDTH = 17 + 2 * TOWER_BLOCK_SPACING
const COMPACT_X_CENTER = COMPACT_UPPER_WIDTH / 2
const COMPACT_ROW_CENTER = 5.75
/** f-bloğu en arka düzlemdedir (ℓ = 3): üstten bakışta yukarı, eğik (alttan) bakışta aşağı kayar. Telefonda sahne genişliğe takılır, yükseklik boştur; on satırlık aralık üstten bakışta f-bloğunun büyük kısmını d ve p bloklarının arkasından çıkarır. */
const COMPACT_F_ROW_OFFSET = 10

/**
 * Dik telefon düzeni (kullanıcı kararı 2026-12-28, DESIGN.md §6.0): Janet tablosu çevrilir.
 * Yatay eksen satır (n + ℓ, soldan sağa 1–8), dikey eksen Janet sütunu (yukarıdan aşağı f, d, p, s);
 * her sütunda atom numarası aşağı doğru artar. Derinlik yine ℓ'dir. Kutular yatık dikdörtgendir.
 */
export const TOWER_PORTRAIT_ASPECT = 0.52
/** Dik düzende iki Janet sütunu arasındaki dikey adım (dünya birimi) */
const PORTRAIT_COL_STEP = 0.52
/** Dik düzende bloklar arasındaki ek dikey aralık */
const PORTRAIT_BLOCK_GAP = 0.45
const PORTRAIT_BLOCK_INDEX: Readonly<Record<BlockLetter, number>> = { f: 0, d: 1, p: 2, s: 3 }
const PORTRAIT_Y_CENTER = (31 * PORTRAIT_COL_STEP + 3 * PORTRAIT_BLOCK_GAP) / 2

export type TowerLayout = 'wide' | 'compact' | 'portrait'

function blockXOffset(block: BlockLetter): number {
  // f: 0, d: 1, p: 2, s: 3 aralık
  return (3 - BLOCK_L[block]) * TOWER_BLOCK_SPACING
}
/** Derinlik merkezi: s ile f arasının ortası */
const DEPTH_CENTER = 1.5 * TOWER_LAYER_GAP

/**
 * Bloklar Janet sütunlarında yan yana (önden bakınca Janet tablosu, örtüşme yok).
 * Dar ekranlarda (compact = true) f-bloğu okunabilirlik için alt bölüme iner; derinlik ℓ korunur.
 */
export function getTowerPositions(layoutOrCompact: TowerLayout | boolean = 'wide'): ReadonlyMap<number, TowerPoint> {
  const layout: TowerLayout =
    typeof layoutOrCompact === 'boolean' ? (layoutOrCompact ? 'compact' : 'wide') : layoutOrCompact
  const compact = layout === 'compact'
  const janet = LAYOUTS.janet
  if (!janet) throw new Error('Düzen bulunamadı: janet')
  const out = new Map<number, TowerPoint>()
  for (const p of janet.positions) {
    const row = p.n_plus_l
    if (row === undefined) throw new Error(`Z=${p.z}: janet konumunda n_plus_l yok`)
    const block = blockFromJanetCol(p.col)
    const k = p.col - JANET_BLOCK_START[block] + 1
    let x: number
    let y: number
    if (layout === 'portrait') {
      x = row - ROW_CENTER
      y = p.col * PORTRAIT_COL_STEP + PORTRAIT_BLOCK_INDEX[block] * PORTRAIT_BLOCK_GAP - PORTRAIT_Y_CENTER
    } else if (compact) {
      if (block === 'f') {
        x = (k - 1) - 6.5
        y = row + COMPACT_F_ROW_OFFSET - COMPACT_ROW_CENTER
      } else {
        // d (0..9), p (10..15), s (16..17)
        const upperCol = p.col - JANET_BLOCK_START.d
        const upperOffset = (2 - BLOCK_L[block]) * TOWER_BLOCK_SPACING
        x = upperCol + upperOffset - COMPACT_X_CENTER
        y = row - COMPACT_ROW_CENTER
      }
    } else {
      x = p.col + blockXOffset(block) - X_CENTER
      y = row - ROW_CENTER
    }
    out.set(p.z, {
      z: p.z,
      row,
      block,
      k,
      x,
      y,
      depth: BLOCK_L[block] * TOWER_LAYER_GAP - DEPTH_CENTER,
    })
  }
  return out
}

/** Her bloğun kapladığı satır ve koordinat aralığı (kılavuz çerçeveleri için). */
export function getTowerBlockExtents(
  positions: ReadonlyMap<number, TowerPoint>,
  halfH = 0.5,
): TowerBlockExtent[] {
  return BLOCK_ORDER.map((block) => {
    const members = [...positions.values()].filter((p) => p.block === block)
    const rows = members.map((p) => p.row)
    const xs = members.map((p) => p.x)
    const ys = members.map((p) => p.y)
    return {
      block,
      l: BLOCK_L[block],
      width: blockWidth(block),
      firstRow: Math.min(...rows),
      lastRow: Math.max(...rows),
      depth: BLOCK_L[block] * TOWER_LAYER_GAP - DEPTH_CENTER,
      xMin: Math.min(...xs) - 0.5,
      xMax: Math.max(...xs) + 0.5,
      yMin: Math.min(...ys) - halfH,
      yMax: Math.max(...ys) + halfH,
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

export type TowerView = 'front' | 'oblique' | 'side' | 'top'

/** Hazır bakışlar (docs/plan/DENEME-3B.md; DESIGN.md §6.4). */
export const TOWER_CAMERAS: Readonly<Record<TowerView, Camera>> = {
  front: { yaw: 0, pitch: 0, distance: 48 },
  oblique: { yaw: -0.32, pitch: -0.5, distance: 46 },
  // Daha büyük açıda veya yakın kamerada (güçlü perspektif) s-bloğu sütunları birbirini kapatıyor (2026-12-04 taraması)
  side: { yaw: 0.72, pitch: 0.2, distance: 78 },
  // Üstten eğik kat planı: dört ℓ bloğu (s, p, d, f) paralel basamaklar hâlinde ayrılır.
  top: { yaw: 0, pitch: 1.0, distance: 44 },
}

/**
 * Dar düzende (telefon) eğik bakış biraz daha döner: yatay izdüşüm daralır, sahne genişliğe
 * daha az takılır ve kutular ≈%17 büyür (390 px ölçümü, 2026-12-14). Yalnızca hazır eğik bakış
 * yerine geçer; sürüklenmiş kamera olduğu gibi kalır.
 */
export const TOWER_COMPACT_OBLIQUE: Camera = { yaw: -0.45, pitch: -0.5, distance: 46 }

/**
 * Dik telefon düzeninde hazır bakışlar. Kule çevrildiği için eğik bakış blok düzlemlerini yana ayırır
 * (yaw); üstten bakış düzlemleri dikeyde ayırır. Sürüklenmiş kamera olduğu gibi kalır.
 */
export const TOWER_PORTRAIT_CAMERAS: Readonly<Record<TowerView, Camera>> = {
  front: { yaw: 0, pitch: 0, distance: 48 },
  oblique: { yaw: 0.42, pitch: 0, distance: 70 },
  side: { yaw: 0.62, pitch: 0, distance: 70 },
  top: { yaw: 0, pitch: 0.5, distance: 60 },
}

function portraitCamera(camera: Camera): Camera {
  for (const view of Object.keys(TOWER_CAMERAS) as TowerView[]) {
    if (camera === TOWER_CAMERAS[view]) return TOWER_PORTRAIT_CAMERAS[view]
  }
  return camera
}

export interface TowerLabels {
  blockSuffix: string
  lPrefix: string
  rowPrefix: string
}

let cachedWidePositions: ReadonlyMap<number, TowerPoint> | null = null
let cachedCompactPositions: ReadonlyMap<number, TowerPoint> | null = null
let cachedPortraitPositions: ReadonlyMap<number, TowerPoint> | null = null

/**
 * Kuantum kulesi → sahne. Konumlar her çağrıda aynı nesnedir (sahne yalnızca kamera
 * veya kılavuz değişince geçiş başlatmaz).
 */
export function getTowerScene(
  camera: Camera,
  labels: TowerLabels,
  layoutOrCompact: TowerLayout | boolean = 'wide',
): SceneSpec {
  const layout: TowerLayout =
    typeof layoutOrCompact === 'boolean' ? (layoutOrCompact ? 'compact' : 'wide') : layoutOrCompact
  if (layout === 'portrait') return getTowerPortraitScene(camera, labels)
  const compact = layout === 'compact'
  const positions = compact
    ? (cachedCompactPositions ??= getTowerPositions('compact'))
    : (cachedWidePositions ??= getTowerPositions('wide'))
  const guides: Guide[] = []
  const depthGroups: Array<{ id: string; center: WorldPoint }> = []
  const extents = getTowerBlockExtents(positions)
  for (const ext of extents) {
    const top = ext.yMin
    const bottom = ext.yMax
    const groupId = `block-${ext.block}`
    depthGroups.push({
      id: groupId,
      center: {
        x: (ext.xMin + ext.xMax) / 2,
        y: (top + bottom) / 2,
        depth: ext.depth + TOWER_SLAB_THICKNESS / 2,
      },
    })
    // Tepsinin kalınlığı: düzlemin arkasındaki ikinci yüz; ikisinin örtüsü kutu gibi görünür.
    const back = ext.depth + TOWER_SLAB_THICKNESS
    guides.push({
      kind: 'shape',
      key: `slab-${ext.block}`,
      tone: 'slab',
      hull: true,
      depthGroup: groupId,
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
      depthGroup: groupId,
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
      depthGroup: groupId,
      // Eğik bakışta düzlemin üst kenarı sağa doğru yükselir; etiket kutulara binmesin.
      // Dar düzende f-bloğunun üstü p- ve d-bloğunun altına denk gelir: ad bloğun altına yazılır.
      // Sağ uca hizalanır: eğik bakışta blok sağa doğru alçalır, sola uzanan yazı kutulara binmez.
      at:
        compact && ext.block === 'f'
          ? { x: ext.xMax, y: bottom + 0.95, depth: ext.depth }
          : { x: ext.xMin, y: top - 1.05, depth: ext.depth },
      // Dar düzende blok genişliği tam adı taşımaz (s-bloğu iki sütundur): yalnızca blok harfi yazılır.
      text: compact ? ext.block : `${ext.block}${labels.blockSuffix} (${labels.lPrefix}${ext.l})`,
      anchor: compact && ext.block === 'f' ? 'end' : 'start',
      tone: 'blockLabel',
    })
  }
  // Satır etiketleri s-bloğunun sağ kenarında tek sütundur (satır n + ℓ bütün bloklarda aynıdır).
  // 8. satırın s-bloğunda elementi yoktur; etiket boşlukta asılı kalmasın diye p-bloğu sağ kenarından
  // etikete ince kılavuz çizgisi bağlanır.
  const sExt = extents.find((e) => e.block === 's')!
  const pExt = extents.find((e) => e.block === 'p')!
  const rowY = (row: number) => {
    for (const p of positions.values()) {
      if (p.row === row && p.block !== 'f') return p.y
    }
    return null
  }
  for (let row = 1; row <= 8; row += 1) {
    const y = rowY(row)
    if (y === null) continue
    if (row === 8) {
      guides.push({
        kind: 'shape',
        key: 'row-8-leader',
        tone: 'placeholder',
        points: [
          { x: pExt.xMax + 0.08, y, depth: pExt.depth },
          { x: sExt.xMax, y, depth: sExt.depth },
        ],
      })
    }
    guides.push({
      kind: 'text',
      key: `row-${row}`,
      at: { x: sExt.xMax + 0.12, y, depth: sExt.depth },
      // Dar düzende satırlar sıkışıktır: önek yalnızca ilk satırda, diğerlerinde eksen işareti gibi sayı.
      text: compact && row > 1 ? String(row) : `${labels.rowPrefix}${row}`,
      anchor: 'start',
      tone: 'axis',
    })
  }
  return {
    id: compact ? 'tower-compact' : 'tower',
    positions,
    camera: compact && camera === TOWER_CAMERAS.oblique ? TOWER_COMPACT_OBLIQUE : camera,
    cellAspect: 1,
    rotatable: true,
    guides,
    foreshortenMode: 'grid',
    depthGroups,
    compassLabels: tr.compass.tower,
  }
}

/**
 * Dik telefon düzeni → sahne. Bloklar üst üste (f üstte, s altta), satır numaraları (n + ℓ) altta,
 * blok harfleri bloğun solunda.
 */
function getTowerPortraitScene(camera: Camera, labels: TowerLabels): SceneSpec {
  const positions = (cachedPortraitPositions ??= getTowerPositions('portrait'))
  const halfH = TOWER_PORTRAIT_ASPECT / 2
  const guides: Guide[] = []
  const depthGroups: Array<{ id: string; center: WorldPoint }> = []
  const extents = getTowerBlockExtents(positions, halfH)
  for (const ext of extents) {
    const groupId = `block-${ext.block}`
    const pad = 0.12
    const x0 = ext.xMin - pad
    const x1 = ext.xMax + pad
    const y0 = ext.yMin - pad
    const y1 = ext.yMax + pad
    depthGroups.push({
      id: groupId,
      center: { x: (x0 + x1) / 2, y: (y0 + y1) / 2, depth: ext.depth + TOWER_SLAB_THICKNESS / 2 },
    })
    const back = ext.depth + TOWER_SLAB_THICKNESS
    guides.push({
      kind: 'shape',
      key: `slab-${ext.block}`,
      tone: 'slab',
      hull: true,
      depthGroup: groupId,
      points: [
        { x: x0, y: y0, depth: ext.depth },
        { x: x1, y: y0, depth: ext.depth },
        { x: x1, y: y1, depth: ext.depth },
        { x: x0, y: y1, depth: ext.depth },
        { x: x0, y: y0, depth: back },
        { x: x1, y: y0, depth: back },
        { x: x1, y: y1, depth: back },
        { x: x0, y: y1, depth: back },
      ],
    })
    guides.push({
      kind: 'shape',
      key: `plane-${ext.block}`,
      tone: 'plane',
      depthGroup: groupId,
      points: [
        { x: x0, y: y0, depth: ext.depth },
        { x: x1, y: y0, depth: ext.depth },
        { x: x1, y: y1, depth: ext.depth },
        { x: x0, y: y1, depth: ext.depth },
      ],
    })
    guides.push({
      kind: 'text',
      key: `block-${ext.block}`,
      depthGroup: groupId,
      at: { x: x0 - 0.2, y: (y0 + y1) / 2, depth: ext.depth },
      text: ext.block,
      anchor: 'end',
      tone: 'blockLabel',
    })
  }
  // Satır (n + ℓ) numaraları en alttaki bloğun (s) altında tek satırdır. 8. sütunda s-bloğu elementi
  // yoktur; numaraya p-bloğunun alt kenarından ince kılavuz çizgisi iner.
  const sExt = extents.find((e) => e.block === 's')!
  const pExt = extents.find((e) => e.block === 'p')!
  const labelY = sExt.yMax + 0.55
  for (let row = 1; row <= 8; row += 1) {
    const x = row - ROW_CENTER
    if (row === 8) {
      guides.push({
        kind: 'shape',
        key: 'row-8-leader',
        tone: 'placeholder',
        points: [
          { x, y: pExt.yMax + 0.08, depth: pExt.depth },
          { x, y: sExt.yMax, depth: sExt.depth },
        ],
      })
    }
    guides.push({
      kind: 'text',
      key: `row-${row}`,
      at: { x, y: labelY, depth: sExt.depth },
      text: String(row),
      anchor: 'middle',
      tone: 'axis',
    })
  }
  guides.push({
    kind: 'text',
    key: 'row-axis',
    at: { x: 1 - ROW_CENTER - 0.45, y: labelY, depth: sExt.depth },
    text: labels.rowPrefix.replace(/=\s*$/, '').trim(),
    anchor: 'end',
    tone: 'axis',
  })
  return {
    id: 'tower-portrait',
    positions,
    camera: portraitCamera(camera),
    cellAspect: TOWER_PORTRAIT_ASPECT,
    rotatable: true,
    guides,
    foreshortenMode: 'grid',
    depthGroups,
    compassLabels: tr.compass.tower,
  }
}
