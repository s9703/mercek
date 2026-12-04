import type { ElementRecord } from './data.ts'

/**
 * Zaman katmanı (PRODUCT.md): keşif yılı kaydırıcısı. Antik çağdan bilinenler ayrı ilk
 * dilimdir; seçilen yıldan sonra keşfedilen elementler silinmez, dış çizgiyle gösterilir.
 */

export interface TimeRange {
  /** Kaydırıcının "Antik çağ" konumu (ilk yıldan bir eksik) */
  ancient: number
  min: number
  max: number
}

export function timeRange(elements: readonly ElementRecord[]): TimeRange {
  const years = elements.flatMap((e) => (e.discovery.ancient || e.discovery.year === null ? [] : [e.discovery.year]))
  const min = Math.min(...years)
  return { ancient: min - 1, min, max: Math.max(...years) }
}

/** Seçilen yılda henüz keşfedilmemiş elementler. */
export function undiscoveredAt(elements: readonly ElementRecord[], year: number): ReadonlySet<number> {
  const out = new Set<number>()
  for (const e of elements) {
    if (e.discovery.ancient) continue
    if (e.discovery.year === null || e.discovery.year > year) out.add(e.z)
  }
  return out
}
