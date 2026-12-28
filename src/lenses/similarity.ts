import type { GeneratedSimilarityDataset } from '../data/types.generated.ts'
import { tr } from '../i18n/tr.ts'
import type { SceneSpec } from '../stage/scene.ts'
import {
  PORTRAIT_BOX_X,
  PORTRAIT_BOX_Y,
  PORTRAIT_PLOT_H,
  PORTRAIT_PLOT_W,
  buildScatterScene,
  resolveCollisions,
} from './scatter.ts'

/**
 * Benzerlik haritası (3. mercek; docs/plan/ASAMA-4.md M7; Aşama 6 tembel yükleme):
 * similarity.json ilk kez bu mercek açıldığında dinamik import() ile yüklenir.
 */

export type VectorSet = 'magpie' | 'mat2vec'

let simData: GeneratedSimilarityDataset | null = null
let simPromise: Promise<void> | null = null
const scenes = new Map<string, SceneSpec>()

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

/**
 * Benzerlik haritası → sahne. Dik telefonda (portrait) harita 90° döndürülür: haritanın uzun ekseni
 * ekranın boyuna yatar (UMAP haritasında yönün anlamı yoktur; uzaklıklar korunur). Dik çizim alanında
 * kutu payı değiştiği için çakışmalar yeniden ayrılır; komşuluk ve "haritada yakın" hesabı özgün
 * koordinatlarla yapılır, bu döndürmeden etkilenmez.
 */
export function getSimilarityScene(vectors: VectorSet, portrait = false): SceneSpec | null {
  if (!simData) return null
  const cacheKey = `${vectors}${portrait ? '|dik' : ''}`
  const known = scenes.get(cacheKey)
  if (known) return known
  const points = new Map<number, { nx: number; ny: number } | null>()
  const rotated = new Map<number, { nx: number; ny: number }>()
  for (const p of simData[vectors].points) {
    const ok = p.status === 'present' && p.x !== null && p.y !== null
    if (!ok) {
      points.set(p.z, null)
    } else if (portrait) {
      // Saat yönünün tersine 90°: ekranda (x, −y) → (y, x).
      rotated.set(p.z, { nx: p.y!, ny: 1 - p.x! })
    } else {
      points.set(p.z, { nx: p.x!, ny: p.y! })
    }
  }
  if (portrait) {
    // Döndürülmüş haritayı çizim alanına yay: her eksen ayrı ayrı 0,02–0,98 aralığına (masaüstünde de
    // eksenler ayrı ölçeklidir; çizim alanı 32 × 17,5 birimdir).
    const span = (vals: number[]) => [Math.min(...vals), Math.max(...vals)] as const
    const [x0, x1] = span([...rotated.values()].map((q) => q.nx))
    const [y0, y1] = span([...rotated.values()].map((q) => q.ny))
    const fit = (v: number, a: number, b: number) => (b - a < 1e-9 ? 0.5 : 0.02 + (0.96 * (v - a)) / (b - a))
    for (const [z, q] of rotated) rotated.set(z, { nx: fit(q.nx, x0, x1), ny: fit(q.ny, y0, y1) })
    for (const [z, q] of resolveCollisions(rotated, PORTRAIT_BOX_X, 300, PORTRAIT_BOX_Y)) points.set(z, q)
  }
  const scene = buildScatterScene({
    id: `similarity-${vectors}${portrait ? '-dik' : ''}`,
    points,
    stripLabel: tr.propertySpace.strip,
    plot: portrait ? { w: PORTRAIT_PLOT_W, h: PORTRAIT_PLOT_H } : undefined,
    stripBelow: portrait,
  })
  scenes.set(cacheKey, scene)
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
