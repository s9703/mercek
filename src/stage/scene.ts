import type { Camera, WorldPoint } from './projection.ts'

/**
 * Mercek → sahne sözleşmesi (AGENTS.md §3.3, docs/plan/ASAMA-3.md M1).
 * Sahne mercekten habersizdir: yalnızca dünya koordinatlarını, kamerayı ve kılavuzları çizer.
 */

export type GuideTone = 'axis' | 'series' | 'plane' | 'slab' | 'placeholder' | 'line' | 'blockLabel' | 'placeholderText'

export interface GuideShape {
  kind: 'shape'
  key: string
  /** Kapalı çokgen (≥ 3 nokta) veya çizgi (2 nokta) */
  points: readonly WorldPoint[]
  tone: 'plane' | 'slab' | 'placeholder' | 'line'
  /** Noktaların ekran izdüşümünün dışbükey örtüsü çizilir (ör. kalınlığı olan tepsinin silueti). */
  hull?: boolean
}

export interface GuideText {
  kind: 'text'
  key: string
  at: WorldPoint
  text: string
  anchor: 'start' | 'middle' | 'end'
  tone: 'axis' | 'series' | 'blockLabel' | 'placeholderText'
}

export type Guide = GuideShape | GuideText

/**
 * Seçili elementten bir komşuya çizgi (docs/plan/ASAMA-5.md M2). Durum çizgi biçimiyle ayrılır:
 * plain (karşılaştırılacak önceki mercek yok) ve kept düz, added kesikli, lost noktalı.
 */
export interface NeighborLink {
  z: number
  state: 'plain' | 'kept' | 'added' | 'lost' | 'diagonal'
}

export interface SceneSpec {
  /** Kimlik değişince geçiş başlar (aynı kimlik = aynı hedef). */
  id: string
  positions: ReadonlyMap<number, WorldPoint>
  camera: Camera
  /** Kutu yüksekliği / genişliği */
  cellAspect: number
  /** Kullanıcı sürükleyerek döndürebilir mi */
  rotatable: boolean
  guides: readonly Guide[]
  /** 'symbol': mini kutu, yalnızca sembol (dağılım mercekleri); varsayılan 'full' */
  tileContent?: 'full' | 'symbol'
}

export type ArrowKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight'

const ARROW_VECTORS: Readonly<Record<ArrowKey, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

export function isArrowKey(key: string): key is ArrowKey {
  return key in ARROW_VECTORS
}

/**
 * Ekrandaki izdüşüme göre ok yönündeki en yakın element (docs/plan/ASAMA-3.md M4).
 * 1. Neredeyse aynı satır/sütundaki (sapma ≤ `lineTolerance` px, yaklaşık üçte bir kutu)
 *    en yakın öğe; böylece düz ızgarada boş aralıklar atlanır (H → He).
 * 2. Yoksa ±50° koni içinde en yakın öğe (sapma cezalı).
 * `minStep` piksel cinsinden aynı konumdaki öğeleri eler.
 */
export function screenNeighbor(
  fromZ: number,
  key: ArrowKey,
  screen: ReadonlyMap<number, { x: number; y: number }>,
  lineTolerance = 12,
  minStep = 4,
): number | null {
  const dir = ARROW_VECTORS[key]
  const origin = screen.get(fromZ)
  if (!origin) return null
  let lineBest: number | null = null
  let lineAlong = Infinity
  let coneBest: number | null = null
  let coneScore = Infinity
  for (const [z, p] of screen) {
    if (z === fromZ) continue
    const dx = p.x - origin.x
    const dy = p.y - origin.y
    const along = dx * dir[0] + dy * dir[1]
    if (along <= minStep) continue
    const across = Math.abs(dx * dir[1] - dy * dir[0])
    if (across <= lineTolerance) {
      if (along < lineAlong) {
        lineAlong = along
        lineBest = z
      }
    } else if (across <= along * 1.2) {
      const score = along + across * 3
      if (score < coneScore) {
        coneScore = score
        coneBest = z
      }
    }
  }
  return lineBest ?? coneBest
}
