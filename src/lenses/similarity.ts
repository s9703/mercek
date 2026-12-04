import rawSimilarity from '../data/similarity.json'
import { tr } from '../i18n/tr.ts'
import type { SceneSpec } from '../stage/scene.ts'
import { buildScatterScene } from './scatter.ts'

/**
 * Benzerlik haritası (3. mercek; docs/plan/ASAMA-4.md M7): similarity.json'daki deterministik
 * UMAP koordinatları. Eksen yoktur; izdüşüm eksenlerinin fiziksel anlamı yoktur.
 */

export type VectorSet = 'magpie' | 'mat2vec'

interface SimPoint {
  z: number
  x: number | null
  y: number | null
  status: string
}

const SIM = rawSimilarity as unknown as Record<VectorSet, { points: SimPoint[] }>
const scenes = new Map<VectorSet, SceneSpec>()

export function getSimilarityScene(vectors: VectorSet): SceneSpec {
  const known = scenes.get(vectors)
  if (known) return known
  const points = new Map<number, { nx: number; ny: number } | null>()
  for (const p of SIM[vectors].points) {
    points.set(p.z, p.status === 'present' && p.x !== null && p.y !== null ? { nx: p.x, ny: p.y } : null)
  }
  const scene = buildScatterScene({ id: `similarity-${vectors}`, points, stripLabel: tr.propertySpace.strip })
  scenes.set(vectors, scene)
  return scene
}

/** Vektörü olmayan elementlerin ipucu notu (Teknik mod). */
export function similarityNotes(vectors: VectorSet): ReadonlyMap<number, string> {
  const out = new Map<number, string>()
  for (const p of SIM[vectors].points) if (p.status !== 'present') out.set(p.z, tr.similarity.notInSource)
  return out
}
