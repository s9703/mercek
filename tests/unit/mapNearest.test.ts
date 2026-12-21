import { beforeAll, describe, expect, it } from 'vitest'
import { MAP_NEAR_K, loadSimilarity, mapNearest } from '../../src/lenses/similarity.ts'
import { neighborsOf } from '../../src/lib/neighbors.ts'

describe('Benzerlik haritasında yakın görünenler (2B)', () => {
  beforeAll(async () => {
    await loadSimilarity()
  })

  it('her elemente en fazla 4 element verir, kendisini içermez ve her çalıştırmada aynıdır', () => {
    for (const z of [1, 20, 26, 84]) {
      const near = mapNearest('magpie', z)
      expect(near).toHaveLength(MAP_NEAR_K)
      expect(near).not.toContain(z)
      expect(mapNearest('magpie', z)).toEqual(near)
    }
  })

  it('vektörü olmayan elementte boştur (Magpie: Cf ve sonrası)', () => {
    expect(mapNearest('magpie', 98)).toEqual([])
  })

  it('kalsiyum: haritada K, Y, Na, Sc yanında; komşuları ise çok boyutlu uzaydan Sr, Mg, Ba, Mn', () => {
    expect([...mapNearest('magpie', 20)].sort((a, b) => a - b)).toEqual([11, 19, 21, 39])
    expect([...neighborsOf({ kind: 'similarity', vectors: 'magpie' }, 20)].sort((a, b) => a - b)).toEqual([12, 25, 38, 56])
  })
})
