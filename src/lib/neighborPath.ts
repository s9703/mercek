import { ELEMENTS } from './data.ts'
import { neighborSpecKey, neighborsOf, type NeighborSpec } from './neighbors.ts'

/**
 * Komşuluk yolu (docs/plan/ASAMA-10.md G6; DESIGN.md §6.10).
 *
 * Bir mercekteki komşuluk tanımı bir ağ kurar: iki element, birinin komşu listesinde öteki
 * varsa bağlıdır (benzerlik haritasında en yakın k listesi tek yönlü olabildiği için ağ
 * yönsüzleştirilir). İki element arasındaki en kısa yol, bu ağda genişlik öncelikli aramayla
 * bulunur. Yeni veri üretilmez: yalnızca `neighbors.json` ve tarayıcıdaki komşuluk hesabı kullanılır.
 */

type Graph = ReadonlyMap<number, readonly number[]>

const graphCache = new Map<string, Graph>()

/** Merceğin yönsüz komşuluk ağı; komşular atom numarasına göre sıralı (sonuç her çalıştırmada aynı). */
export function neighborGraph(spec: NeighborSpec): Graph {
  const key = neighborSpecKey(spec)
  const cached = graphCache.get(key)
  if (cached) return cached
  const sets = new Map<number, Set<number>>(ELEMENTS.map((e) => [e.z, new Set<number>()]))
  for (const e of ELEMENTS) {
    for (const n of neighborsOf(spec, e.z)) {
      if (n === e.z || !sets.has(n)) continue
      sets.get(e.z)!.add(n)
      sets.get(n)!.add(e.z)
    }
  }
  const graph: Graph = new Map([...sets].map(([z, set]) => [z, [...set].sort((a, b) => a - b)]))
  graphCache.set(key, graph)
  return graph
}

/**
 * İki element arasındaki en kısa komşuluk yolu (uçlar dahil, `from` ile başlar). Yol yoksa
 * `null` (ör. Kimyasal hatlarda farklı aileler; verisi olmadığı için ağda yalnız kalan element).
 * Eşit uzunlukta birden çok yol varsa her adımda atom numarası küçük olan komşu seçilir.
 */
export function shortestNeighborPath(spec: NeighborSpec, from: number, to: number): number[] | null {
  if (from === to) return [from]
  const graph = neighborGraph(spec)
  if (!graph.has(from) || !graph.has(to)) return null
  const prev = new Map<number, number>([[from, from]])
  let frontier = [from]
  while (frontier.length > 0) {
    const next: number[] = []
    for (const z of frontier) {
      for (const n of graph.get(z) ?? []) {
        if (prev.has(n)) continue
        prev.set(n, z)
        if (n === to) {
          const path = [to]
          let cur = to
          while (cur !== from) {
            cur = prev.get(cur)!
            path.push(cur)
          }
          return path.reverse()
        }
        next.push(n)
      }
    }
    frontier = next
  }
  return null
}

/** Karşılaştırma panelindeki mercek satırı: o merceğin komşuluk ağında kaç adım. */
export interface LensPathRow<L extends string = string> {
  lens: L
  steps: number | null
  /** Sahnedeki mercek */
  current: boolean
}

export interface NeighborPathView<L extends string = string> {
  /** Sahnedeki mercekte en kısa yol (uçlar dahil); yoksa null */
  path: readonly number[] | null
  rows: readonly LensPathRow<L>[]
}

/** Yolun adım sayısı (bağ sayısı); yol yoksa null. */
export function pathSteps(path: readonly number[] | null): number | null {
  return path === null ? null : path.length - 1
}
