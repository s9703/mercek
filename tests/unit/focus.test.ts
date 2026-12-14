import { describe, expect, it } from 'vitest'
import { computeFocusSet } from '../../src/lib/focus.ts'

const BASE = { enabled: true, selectedZ: 26, linkedZ: [25, 27, 44, 8], compareZ: null, bridgeZ: [], pathZ: [] }

describe('odak görünümü kümesi', () => {
  it('seçim yoksa ya da anahtar kapalıysa hiçbir kutu solmaz', () => {
    expect(computeFocusSet({ ...BASE, selectedZ: null })).toBeNull()
    expect(computeFocusSet({ ...BASE, enabled: false })).toBeNull()
  })

  it('seçili element, çizgiyle bağlı komşular, köprüler, karşılaştırma ve yol görünür kalır', () => {
    const set = computeFocusSet({ ...BASE, compareZ: 79, bridgeZ: [50], pathZ: [26, 45, 79] })
    expect([...set!].sort((a, b) => a - b)).toEqual([8, 25, 26, 27, 44, 45, 50, 79])
  })

  it('komşusu olmayan seçimde yalnızca seçili element kalır', () => {
    expect([...computeFocusSet({ ...BASE, linkedZ: [] })!]).toEqual([26])
  })
})
