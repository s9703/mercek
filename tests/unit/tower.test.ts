import { describe, expect, it } from 'vitest'
import {
  BLOCK_L,
  blockWidth,
  getTowerBlockExtents,
  getTowerPositions,
  idealOccupancy,
  madelungAnomalies,
} from '../../src/lenses/tower.ts'
import { ELEMENTS, ELEMENTS_BY_Z } from '../../src/lib/data.ts'
import { criticalSpringProgress } from '../../src/lib/spring.ts'
import { projectPoint } from '../../src/stage/projection.ts'

const bySymbol = (s: string) => {
  const e = ELEMENTS.find((x) => x.symbol === s)
  if (!e) throw new Error(s)
  return e.z
}

describe('Kuantum kulesi konumları', () => {
  const pos = getTowerPositions()

  it('118 elementin hepsi yer alır ve konumlar çakışmaz', () => {
    expect(pos.size).toBe(118)
    const keys = new Set([...pos.values()].map((p) => `${p.x},${p.y},${p.depth}`))
    expect(keys.size).toBe(118)
  })

  it('blok genişlikleri 2, 6, 10, 14 ve satır aralıkları Janet ile uyumlu', () => {
    expect(['s', 'p', 'd', 'f'].map((b) => blockWidth(b as 's'))).toEqual([2, 6, 10, 14])
    const ext = getTowerBlockExtents(pos)
    expect(ext.map((e) => [e.block, e.firstRow, e.lastRow])).toEqual([
      // 8. satırın s-bloğu 119–120. elementlere düşer; henüz keşfedilmediler.
      ['s', 1, 7],
      ['p', 3, 8],
      ['d', 5, 8],
      ['f', 7, 8],
    ])
  })

  it('blok, ayırt edici elektronun ideal alt kabuğuyla aynıdır', () => {
    for (const p of pos.values()) {
      const prev = idealOccupancy(p.z - 1)
      const cur = idealOccupancy(p.z)
      const changed = [...cur.entries()].find(([k, v]) => (prev.get(k) ?? 0) !== v)
      expect(changed).toBeDefined()
      const [n, l] = changed![0].split(',').map(Number)
      expect(BLOCK_L[p.block]).toBe(l)
      expect((n ?? 0) + (l ?? 0)).toBe(p.row)
    }
  })

  it('bilinen kontrol noktaları: He s-bloğunda Be ile aynı sütunda, La f-bloğunun başında', () => {
    const he = pos.get(bySymbol('He'))!
    const be = pos.get(bySymbol('Be'))!
    expect(he.block).toBe('s')
    expect(he.x).toBe(be.x)
    expect(he.depth).toBe(be.depth)
    expect(he.row).toBe(1)
    const la = pos.get(bySymbol('La'))!
    expect([la.block, la.k, la.row]).toEqual(['f', 1, 7])
    const lu = pos.get(bySymbol('Lu'))!
    expect([lu.block, lu.k]).toEqual(['d', 1])
  })

  it('dar ekran sıkışık kule düzeninde 118 benzersiz konum ve alt bölümde f-bloğu yer alır', () => {
    const compact = getTowerPositions(true)
    expect(compact.size).toBe(118)
    const keys = new Set([...compact.values()].map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.depth}`))
    expect(keys.size).toBe(118)
    const xs = [...compact.values()].map((p) => p.x)
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(21)
    const fYs = [...compact.values()].filter((p) => p.block === 'f').map((p) => p.y)
    const upperYs = [...compact.values()].filter((p) => p.block !== 'f').map((p) => p.y)
    expect(Math.min(...fYs)).toBeGreaterThan(Math.max(...upperYs))
  })
})

describe('İdeal dolum sırasından sapan elementler', () => {
  it('veriden hesaplanan liste 20 elementtir', () => {
    const symbols = [...madelungAnomalies()].map((z) => ELEMENTS_BY_Z.get(z)!.symbol)
    expect(symbols).toEqual([
      'Cr', 'Cu', 'Nb', 'Mo', 'Ru', 'Rh', 'Pd', 'Ag', 'La', 'Ce',
      'Gd', 'Pt', 'Au', 'Ac', 'Th', 'Pa', 'U', 'Np', 'Cm', 'Lr',
    ])
  })
})

describe('Kritik sönümlü yay', () => {
  it('monoton artar, hedefi geçmez ve ~550 ms içinde %99a ulaşır', () => {
    let prev = 0
    for (let ms = 0; ms <= 2000; ms += 5) {
      const v = criticalSpringProgress(ms / 1000)
      expect(v).toBeGreaterThanOrEqual(prev)
      expect(v).toBeLessThanOrEqual(1)
      prev = v
    }
    expect(criticalSpringProgress(0.45)).toBeLessThan(0.99)
    expect(criticalSpringProgress(0.6)).toBeGreaterThan(0.99)
  })
})

describe('İzdüşüm', () => {
  it('önden bakışta (dönüşsüz) uzak nokta küçülür ve aynı yönde kalır', () => {
    const cam = { yaw: 0, pitch: 0, distance: 30 }
    const near = projectPoint({ x: 2, y: 1, depth: 0 }, cam)
    const far = projectPoint({ x: 2, y: 1, depth: 10 }, cam)
    expect(near.scale).toBeCloseTo(1)
    expect(far.scale).toBeLessThan(near.scale)
    expect(far.x).toBeGreaterThan(0)
    expect(far.viewDepth).toBeGreaterThan(near.viewDepth)
  })

  it('yukarıdan bakışta uzaktaki nokta ekranda daha yukarıda görünür', () => {
    const cam = { yaw: 0, pitch: 0.4, distance: 30 }
    const near = projectPoint({ x: 0, y: 0, depth: 0 }, cam)
    const far = projectPoint({ x: 0, y: 0, depth: 5 }, cam)
    expect(far.y).toBeLessThan(near.y)
  })
})
