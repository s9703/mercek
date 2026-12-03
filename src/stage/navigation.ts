import type { LayoutPosition } from '../lib/data.ts'

export type ArrowDirection = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight'

/**
 * Izgara merceğinde ok tuşlarıyla bir sonraki elemente taşır.
 * Önce aynı satır/sütundaki en yakın dolu hücreye gider (boş grup aralıklarını
 * ve f-bloğu boşluğunu atlar); o eksende komşu yoksa yön yarı düzlemindeki
 * en yakın hücreye geçer.
 */
export function findGridNeighbor(
  currentZ: number,
  direction: ArrowDirection,
  positions: ReadonlyMap<number, LayoutPosition>,
): number | null {
  const cur = positions.get(currentZ)
  if (!cur) return null

  const horizontal = direction === 'ArrowLeft' || direction === 'ArrowRight'
  const sign = direction === 'ArrowRight' || direction === 'ArrowDown' ? 1 : -1

  let sameAxisBest: { z: number; dist: number } | null = null
  let fallbackBest: { z: number; score: number } | null = null

  for (const pos of positions.values()) {
    if (pos.z === currentZ) continue
    const primary = horizontal ? (pos.col - cur.col) * sign : (pos.row - cur.row) * sign
    const secondary = horizontal ? Math.abs(pos.row - cur.row) : Math.abs(pos.col - cur.col)
    if (primary <= 0) continue

    if (secondary === 0) {
      if (!sameAxisBest || primary < sameAxisBest.dist) {
        sameAxisBest = { z: pos.z, dist: primary }
      }
    } else if (!horizontal) {
      // Dikeyde aynı sütunda öğe yoksa (ör. ana tablodan f-bloğuna inerken) en yakın hücre.
      const score = primary * 10 + secondary
      if (!fallbackBest || score < fallbackBest.score) {
        fallbackBest = { z: pos.z, score }
      }
    }
  }

  return sameAxisBest?.z ?? fallbackBest?.z ?? null
}
