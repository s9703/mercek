import { tr } from '../i18n/tr.ts'
import type { SceneSpec } from '../stage/scene.ts'
import { buildScatterScene } from './scatter.ts'

/**
 * Benzerlik haritası (3. mercek; docs/plan/ASAMA-4.md M7; Aşama 6 tembel yükleme):
 * similarity.json ilk kez bu mercek açıldığında dinamik import() ile yüklenir.
 */

export type VectorSet = 'magpie' | 'mat2vec'

interface SimPoint {
  z: number
  x: number | null
  y: number | null
  status: string
}

type SimData = Record<VectorSet, { points: SimPoint[] }>

let simData: SimData | null = null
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
      simData = mod.default as unknown as SimData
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

/** Vektörü olmayan elementlerin ipucu notu (Teknik mod). */
export function similarityNotes(vectors: VectorSet): ReadonlyMap<number, string> | null {
  if (!simData) return null
  const out = new Map<number, string>()
  for (const p of simData[vectors].points) if (p.status !== 'present') out.set(p.z, tr.similarity.notInSource)
  return out
}
