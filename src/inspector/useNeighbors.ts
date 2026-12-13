import { useMemo, useState } from 'react'
import { diffNeighbors, neighborSpecKey, neighborsOf, type NeighborDiff, type NeighborSpec } from '../lib/neighbors.ts'
import type { NeighborLink } from '../stage/scene.ts'

interface Tracked {
  key: string
  spec: NeighborSpec
  z: number | null
  /** Seçim açıkken bir önceki komşuluk (mercek veya seçenek değişmeden önceki) */
  previous: NeighborSpec | null
}

export interface NeighborView {
  diff: NeighborDiff
  links: readonly NeighborLink[]
}

/**
 * Seçili elementin komşuları ve kalıcılığı (docs/plan/ASAMA-5.md M1–M2). Seçim aynı kalırken
 * komşuluk tanımı değişirse önceki tanım saklanır; seçim değişince karşılaştırma sıfırlanır.
 */
export function useNeighbors(spec: NeighborSpec, selectedZ: number | null): NeighborView | null {
  const key = neighborSpecKey(spec)
  const [tracked, setTracked] = useState<Tracked>({ key, spec, z: selectedZ, previous: null })
  let current = tracked
  if (tracked.key !== key || tracked.z !== selectedZ) {
    const sameSelection = selectedZ !== null && tracked.z === selectedZ
    current = { key, spec, z: selectedZ, previous: sameSelection ? tracked.spec : null }
    // Render sırasında durum düzeltmesi (React'in önerdiği kalıp): önceki tanım kaybolmasın.
    setTracked(current)
  }
  const previous = current.previous
  return useMemo(() => {
    if (selectedZ === null) return null
    const diff = diffNeighbors(previous ? neighborsOf(previous, selectedZ) : null, neighborsOf(spec, selectedZ))
    const links: NeighborLink[] = [
      ...diff.kept.map((z) => ({ z, state: diff.overlap ? ('kept' as const) : ('plain' as const) })),
      ...diff.added.map((z) => ({ z, state: 'added' as const })),
      ...diff.lost.map((z) => ({ z, state: 'lost' as const })),
    ]
    return { diff, links }
    // spec nesnesi her çizimde yeni olabilir; anahtarı aynı tanımı belirler.
  }, [key, selectedZ, previous])
}
