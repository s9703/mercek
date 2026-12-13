import { describe, expect, it } from 'vitest'
import { ELEMENTS, ELEMENTS_BY_Z } from '../../src/lib/data.ts'
import { timeRange, undiscoveredAt } from '../../src/lib/time.ts'

describe('zaman katmanı', () => {
  it('antik çağ diliminde yalnızca antik elementler bilinir', () => {
    const r = timeRange(ELEMENTS)
    const unknown = undiscoveredAt(ELEMENTS, r.ancient)
    expect(118 - unknown.size).toBe(ELEMENTS.filter((e) => e.discovery.ancient).length)
    expect(unknown.has(79)).toBe(false) // altın antik
  })

  it('1869 yılında galyum ve germanyum henüz keşfedilmemiş, fosfor bilinir', () => {
    const unknown = undiscoveredAt(ELEMENTS, 1869)
    expect(unknown.has(31)).toBe(true)
    expect(unknown.has(32)).toBe(true)
    expect(unknown.has(15)).toBe(false)
    expect(ELEMENTS_BY_Z.get(15)!.discovery.year).toBe(1669)
  })

  it('son yılda hiçbir element dışarıda kalmaz', () => {
    expect(undiscoveredAt(ELEMENTS, timeRange(ELEMENTS).max).size).toBe(0)
  })

  it('ilk gözlem standardı: He 1868 (1869\'da bilinir), Nh 2004 ve Og 2002 sınır notlarıyla gelir', () => {
    const he = ELEMENTS_BY_Z.get(2)!
    const nh = ELEMENTS_BY_Z.get(113)!
    const og = ELEMENTS_BY_Z.get(118)!
    expect(he.discovery.year).toBe(1868)
    expect(he.discovery.note_tr).toContain('1895')
    expect(undiscoveredAt(ELEMENTS, 1869).has(2)).toBe(false)
    expect(nh.discovery.year).toBe(2004)
    expect(nh.discovery.source).toBe('iupac-jwp-2016')
    expect(og.discovery.year).toBe(2002)
    expect(og.discovery.source).toBe('iupac-jwp-2016')
  })
})
