import { describe, expect, it } from 'vitest'
import rawSimilarity from '../../src/data/similarity.json'
import {
  PLOT_H,
  PLOT_W,
  SCATTER_ASPECT,
  SCATTER_BOX,
  buildScatterScene,
  niceTicks,
  resolveCollisions,
} from '../../src/lenses/scatter.ts'

type SimPoint = { z: number; x: number | null; y: number | null; status: string }
const sim = rawSimilarity as unknown as Record<string, { box: number; points: SimPoint[] }>

describe('dağılım motoru', () => {
  it('tikler 1–2–5 adımlı ve alan içinde; log tikler on\'un kuvvetleri', () => {
    expect(niceTicks(0, 25, false)).toEqual([0, 5, 10, 15, 20, 25])
    expect(niceTicks(3.89, 24.6, false)).toEqual([5, 10, 15, 20])
    expect(niceTicks(0.0899, 22.59, true)).toEqual([0.1, 1, 10])
  })

  it('kutu boyutu benzerlik verisinin çakışma payının içinde kalır', () => {
    expect(SCATTER_BOX * PLOT_W).toBeGreaterThanOrEqual(1)
    expect(SCATTER_BOX * PLOT_H).toBeGreaterThanOrEqual(SCATTER_ASPECT * 0.9)
    for (const key of ['magpie', 'mat2vec']) expect(sim[key]!.box).toBe(SCATTER_BOX)
  })

  it('benzerlik koordinatlarında hiçbir kutu çifti çakışmaz (Magpie ve Mat2Vec)', () => {
    for (const key of ['magpie', 'mat2vec']) {
      const pts = sim[key]!.points.filter((p) => p.x !== null && p.y !== null)
      for (let i = 0; i < pts.length; i += 1) {
        for (let j = i + 1; j < pts.length; j += 1) {
          const dx = Math.abs(pts[i]!.x! - pts[j]!.x!)
          const dy = Math.abs(pts[i]!.y! - pts[j]!.y!)
          expect(dx >= SCATTER_BOX - 1e-4 || dy >= SCATTER_BOX - 1e-4, `${key} ${pts[i]!.z}-${pts[j]!.z}`).toBe(true)
        }
      }
    }
  })

  it('çakışma önleme deterministik, çakışmasız ve yer değiştirmesi sınırlı', () => {
    const input = new Map<number, { nx: number; ny: number }>()
    for (let z = 1; z <= 30; z += 1) input.set(z, { nx: 0.5 + (z % 3) * 0.001, ny: 0.5 + (z % 5) * 0.001 })
    const a = resolveCollisions(input)
    const b = resolveCollisions(input)
    expect([...a]).toEqual([...b])
    const pts = [...a.values()]
    let overlaps = 0
    for (let i = 0; i < pts.length; i += 1)
      for (let j = i + 1; j < pts.length; j += 1)
        if (Math.abs(pts[i]!.nx - pts[j]!.nx) < SCATTER_BOX - 1e-6 && Math.abs(pts[i]!.ny - pts[j]!.ny) < SCATTER_BOX - 1e-6) overlaps += 1
    expect(overlaps).toBe(0)
    for (const [z, p] of a) expect(Math.hypot(p.nx - input.get(z)!.nx, p.ny - input.get(z)!.ny)).toBeLessThan(0.25)
  })

  it('118 elementin hepsi yer alır: değeri olmayanlar şeritte, atom numarası sırasıyla', () => {
    const points = new Map<number, { nx: number; ny: number } | null>()
    for (let z = 1; z <= 118; z += 1) points.set(z, z > 100 ? null : { nx: (z % 10) / 10, ny: Math.floor(z / 10) / 10 })
    const scene = buildScatterScene({ id: 't', points, stripLabel: 'Veri yok' })
    expect(scene.positions.size).toBe(118)
    const strip = [...scene.positions].filter(([z]) => z > 100).sort((a, b) => a[0] - b[0])
    // Şerit çizim alanının sağında; sütun içinde atom numarası sırasıyla yukarıdan aşağı
    for (let i = 1; i < strip.length; i += 1) {
      const [a, b] = [strip[i - 1]![1], strip[i]![1]]
      expect(b.x > a.x || (b.x === a.x && b.y > a.y)).toBe(true)
    }
    expect(Math.min(...strip.map(([, p]) => p.x))).toBeGreaterThan(PLOT_W / 2)
    expect(scene.guides.some((g) => g.key === 'strip-label')).toBe(true)
  })
})
