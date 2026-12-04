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
})
