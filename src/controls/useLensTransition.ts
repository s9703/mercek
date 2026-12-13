import { useState } from 'react'
import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import { formatPercent } from '../lib/tr.ts'
import { neighborSpecKey, summarizeTransition, type NeighborSpec, type TransitionSummary } from '../lib/neighbors.ts'

export interface LensTransition {
  from: LensId
  to: LensId
  summary: TransitionSummary
}

interface Tracked {
  lens: LensId
  key: string
  spec: NeighborSpec
  transition: LensTransition | null
}

/**
 * Mercek değişince önceki ve yeni komşuluk tanımı arasındaki bütün-tablo özetini tutar.
 * Aynı mercekte seçenek değişirse (ör. eksen) özet yenilenmez; son mercek geçişi gösterilmeye devam eder.
 */
export function useLensTransition(lens: LensId, spec: NeighborSpec): LensTransition | null {
  const key = neighborSpecKey(spec)
  const [tracked, setTracked] = useState<Tracked>({ lens, key, spec, transition: null })
  if (tracked.lens !== lens) {
    const next: Tracked = {
      lens,
      key,
      spec,
      transition: { from: tracked.lens, to: lens, summary: summarizeTransition(tracked.spec, spec) },
    }
    // Render sırasında durum düzeltmesi (React'in önerdiği kalıp; bkz. useNeighbors).
    setTracked(next)
    return next.transition
  }
  if (tracked.key !== key) {
    setTracked({ ...tracked, key, spec })
  }
  return tracked.transition
}

/** Geçiş özetinin ilk satırı (ekranda ve ekran okuyucuda aynı metin). */
export function transitionText(t: LensTransition, total: number): string {
  const { summary } = t
  const pct = summary.previous > 0 ? Math.round((100 * summary.kept) / summary.previous) : 0
  const compared =
    summary.compared < total ? ` (${tr.transition.comparedPrefix} ${summary.compared} ${tr.transition.comparedSuffix})` : ''
  return `${tr.lenses[t.from]} ${tr.transition.arrow} ${tr.lenses[t.to]}: ${tr.transition.keptLabel} ${formatPercent(pct)}${compared}.`
}
