import { describe, expect, it } from 'vitest'
import { ELEMENTS } from '../../src/lib/data.ts'
import { PROPERTY_K, classicLayout, diffNeighbors, neighborSpecKey, neighborsOf, type NeighborSpec } from '../../src/lib/neighbors.ts'

const janet: NeighborSpec = { kind: 'grid', layout: 'janet' }
const classic18: NeighborSpec = { kind: 'grid', layout: 'classic18_iupac' }
const space: NeighborSpec = {
  kind: 'property',
  x: 'atomic_radius',
  y: 'ionization_energy_1',
  xLog: false,
  yLog: false,
  showEstimates: false,
}

describe('komşuluk modeli', () => {
  it('Klasik seçenekleri doğru ızgaraya gider; 32 sütunda IUPAC Lu–Lr olur', () => {
    expect(classicLayout(18, 'iupac')).toBe('classic18_iupac')
    expect(classicLayout(18, 'la_ac')).toBe('classic18_la_ac')
    expect(classicLayout(32, 'iupac')).toBe('classic32_lu_lr')
    expect(classicLayout(32, 'la_ac')).toBe('classic32_la_ac')
  })

  it('ızgara komşuları: Klasik\'te demir Mn, Co ve Ru; kulede He, Be\'nin yanında', () => {
    expect([...neighborsOf(classic18, 26)].sort((a, b) => a - b)).toEqual([25, 27, 44])
    expect(neighborsOf(janet, 2)).toContain(4)
    expect(neighborsOf(classic18, 2)).not.toContain(4)
  })

  it('her elementin komşuları kendisini içermez ve tekrarsızdır (bütün mercekler)', () => {
    const specs: NeighborSpec[] = [janet, classic18, { kind: 'similarity', vectors: 'magpie' }, space]
    for (const spec of specs) {
      for (const e of ELEMENTS) {
        const n = neighborsOf(spec, e.z)
        expect(n).not.toContain(e.z)
        expect(new Set(n).size).toBe(n.length)
      }
    }
  })

  it('benzerlik haritasında vektörü olmayan elementin komşusu yoktur', () => {
    // Magpie'de 21 elementin vektörü yok (docs/plan/ASAMA-4.md, Sonuç).
    const empty = ELEMENTS.filter((e) => neighborsOf({ kind: 'similarity', vectors: 'magpie' }, e.z).length === 0)
    expect(empty).toHaveLength(21)
  })

  it('özellik uzayında değeri olan her element k komşu alır, değeri olmayan hiç almaz', () => {
    for (const e of ELEMENTS) {
      const has =
        e.properties.atomic_radius.value !== null &&
        e.properties.ionization_energy_1.value !== null &&
        ['measured', 'calculated'].includes(e.properties.atomic_radius.status) &&
        ['measured', 'calculated'].includes(e.properties.ionization_energy_1.status)
      expect(neighborsOf(space, e.z)).toHaveLength(has ? PROPERTY_K : 0)
    }
  })

  it('özellik uzayı komşuları belirlenimcidir ve standartlaştırılmış uzaklığa göredir', () => {
    // Soy gazlar yüksek iyonlaşma enerjisiyle kendi aralarında yakındır.
    expect(neighborsOf(space, 10)).toContain(2)
    expect(neighborSpecKey(space)).toBe(neighborSpecKey({ ...space }))
    expect(neighborsOf({ ...space }, 10)).toEqual(neighborsOf(space, 10))
  })

  it('kalıcı, kopan ve yeni doğru ayrılır; örtüşme önceki komşulara göre', () => {
    const d = diffNeighbors([1, 2, 3, 4], [3, 4, 5])
    expect(d.kept).toEqual([3, 4])
    expect(d.lost).toEqual([1, 2])
    expect(d.added).toEqual([5])
    expect(d.overlap).toEqual({ kept: 2, previous: 4 })
  })

  it('önceki mercek yoksa bütün komşular düz gösterilir, örtüşme yoktur', () => {
    const d = diffNeighbors(null, [3, 4])
    expect(d.kept).toEqual([3, 4])
    expect(d.overlap).toBeNull()
  })

  it('kuleden Klasik\'e geçişte sodyumun komşuluk örtüşmesi hesaplanır', () => {
    const d = diffNeighbors(neighborsOf(janet, 11), neighborsOf(classic18, 11))
    expect(d.overlap?.previous).toBe(neighborsOf(janet, 11).length)
    expect(d.kept.length + d.lost.length).toBe(neighborsOf(janet, 11).length)
  })
})
