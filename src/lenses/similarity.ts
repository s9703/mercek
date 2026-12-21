import type { GeneratedSimilarityDataset } from '../data/types.generated.ts'
import { tr } from '../i18n/tr.ts'
import type { SceneSpec } from '../stage/scene.ts'
import { buildScatterScene } from './scatter.ts'

/**
 * Benzerlik haritası (3. mercek; docs/plan/ASAMA-4.md M7; Aşama 6 tembel yükleme):
 * similarity.json ilk kez bu mercek açıldığında dinamik import() ile yüklenir.
 */

export type VectorSet = 'magpie' | 'mat2vec'

let simData: GeneratedSimilarityDataset | null = null
let simPromise: Promise<void> | null = null
const scenes = new Map<VectorSet, SceneSpec>()

export function isSimilarityLoaded(): boolean {
  return simData !== null
}

/** Benzerlik haritası verisini bir kez yükler ve bellekte tutar. */
export function loadSimilarity(): Promise<void> {
  if (simData !== null) return Promise.resolve()
  if (!simPromise) {
    simPromise = import('../data/similarity.json').then((mod) => {
      simData = mod.default
    })
  }
  return simPromise
}

export function getSimilarityScene(vectors: VectorSet): SceneSpec | null {
  if (!simData) return null
  const known = scenes.get(vectors)
  if (known) return known
  const points = new Map<number, { nx: number; ny: number } | null>()
  for (const p of simData[vectors].points) {
    points.set(p.z, p.status === 'present' && p.x !== null && p.y !== null ? { nx: p.x, ny: p.y } : null)
  }
  const scene = buildScatterScene({ id: `similarity-${vectors}`, points, stripLabel: tr.propertySpace.strip })
  scenes.set(vectors, scene)
  return scene
}

/** Haritada en yakın görünen element sayısı; komşuluktaki k ile aynı (neighbors.json). */
export const MAP_NEAR_K = 4

const mapNearCache = new Map<VectorSet, ReadonlyMap<number, readonly number[]>>()

/**
 * İki boyutlu haritada (UMAP + karo itme sonrası) en yakın görünen k element.
 * Komşuluk bu değildir: komşular özgün çok boyutlu uzayda hesaplanır (neighbors.json). Bu liste
 * yalnızca gözün haritada gördüğü yakınlığı göstermek içindir. Eşit uzaklıkta atom numarası küçük önce.
 * Veri yüklenmemişse veya elementin vektörü yoksa boş döner.
 */
export function mapNearest(vectors: VectorSet, z: number): readonly number[] {
  if (!simData) return []
  let table = mapNearCache.get(vectors)
  if (!table) {
    const pts: { z: number; x: number; y: number }[] = []
    for (const p of simData[vectors].points) {
      if (p.status === 'present' && p.x !== null && p.y !== null) pts.push({ z: p.z, x: p.x, y: p.y })
    }
    const out = new Map<number, readonly number[]>()
    for (const p of pts) {
      out.set(
        p.z,
        pts
          .filter((q) => q.z !== p.z)
          .map((q) => ({ z: q.z, d: Math.hypot(q.x - p.x, q.y - p.y) }))
          .sort((a, b) => a.d - b.d || a.z - b.z)
          .slice(0, MAP_NEAR_K)
          .map((q) => q.z),
      )
    }
    table = out
    mapNearCache.set(vectors, table)
  }
  return table.get(z) ?? []
}

/** Vektörü olmayan elementlerin ipucu notu. */
export function similarityNotes(vectors: VectorSet): ReadonlyMap<number, string> | null {
  if (!simData) return null
  const out = new Map<number, string>()
  for (const p of simData[vectors].points) if (p.status !== 'present') out.set(p.z, tr.similarity.notInSource)
  return out
}
