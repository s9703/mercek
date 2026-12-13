import type { ElementRecord } from './data.ts'
import { symbolKey, symbolQueryKey, trCompare, trLower } from './tr.ts'

export interface SearchResult {
  matchedIds: ReadonlySet<number>
  orderedIds: readonly number[]
}

const DIGITS_ONLY = /^\d+$/

/**
 * Türkçe duyarlı element araması (AGENTS.md §3.5, §5).
 * Ad, sembol ve arama açıkken atom numarasıyla eşleştirir.
 * Sorgu boşsa null döner (bütün elementler normal görünür).
 */
export function searchElements(
  elements: readonly ElementRecord[],
  rawQuery: string,
): SearchResult | null {
  const trimmed = rawQuery.trim()
  if (!trimmed) return null

  if (DIGITS_ONLY.test(trimmed)) {
    const exact: ElementRecord[] = []
    const prefix: ElementRecord[] = []
    for (const el of elements) {
      const zStr = String(el.z)
      if (zStr === trimmed) {
        exact.push(el)
      } else if (zStr.startsWith(trimmed)) {
        prefix.push(el)
      }
    }
    const ordered = [...exact, ...prefix].map((e) => e.z)
    return { matchedIds: new Set(ordered), orderedIds: ordered }
  }

  // Adlar Türkçe kuralla, Latin harfli semboller ayrı anahtarla karşılaştırılır (AGENTS.md §5):
  // "i" yazınca iyot (I) indiyumdan (In) önce gelir.
  const q = trLower(trimmed)
  const qSym = symbolQueryKey(trimmed)
  const exactSymbol: ElementRecord[] = []
  const exactName: ElementRecord[] = []
  const prefixMatch: ElementRecord[] = []
  const containsMatch: ElementRecord[] = []

  for (const el of elements) {
    const sym = symbolKey(el.symbol)
    const name = trLower(el.name_tr)
    if (sym === qSym) {
      exactSymbol.push(el)
    } else if (name === q) {
      exactName.push(el)
    } else if (name.startsWith(q) || sym.startsWith(qSym)) {
      prefixMatch.push(el)
    } else if (name.includes(q)) {
      containsMatch.push(el)
    }
  }

  const byTrName = (a: ElementRecord, b: ElementRecord) => trCompare(a.name_tr, b.name_tr)
  prefixMatch.sort(byTrName)
  containsMatch.sort(byTrName)

  const ordered = [...exactSymbol, ...exactName, ...prefixMatch, ...containsMatch].map((e) => e.z)
  return { matchedIds: new Set(ordered), orderedIds: ordered }
}
