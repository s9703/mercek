import { describe, expect, it } from 'vitest'
import { ELEMENTS } from '../../src/lib/data.ts'
import { colorableValue, normalize, propertyDomain, sequentialColor } from '../../src/lib/palette.ts'

describe('renk katmanı paleti', () => {
  it('uçlar ilk ve son durağa düşer, ara değer iki komşu durağı karıştırır', () => {
    expect(sequentialColor(0)).toBe('color-mix(in oklab, var(--palet-1) 100%, var(--palet-2))')
    expect(sequentialColor(1)).toBe('color-mix(in oklab, var(--palet-4) 0%, var(--palet-5))')
    expect(sequentialColor(0.375)).toBe('color-mix(in oklab, var(--palet-2) 50%, var(--palet-3))')
  })

  it('tahmini ve veri yok değerleri renklendirilmez', () => {
    expect(colorableValue({ value: 1, unit: null, status: 'estimated', source: 'x', note: null }, false)).toBeNull()
    expect(colorableValue({ value: null, unit: null, status: 'absent', source: 'x', note: 'unknown' }, false)).toBeNull()
    expect(colorableValue({ value: 0, unit: 'K', status: 'measured', source: 'x', note: null }, true)).toBeNull()
  })

  it('birinci iyonlaşma enerjisi alanı H ve He ile tutarlı; normalize 0–1 içinde', () => {
    const d = propertyDomain(ELEMENTS, 'ionization_energy_1', false)
    expect(d).not.toBeNull()
    const he = ELEMENTS.find((e) => e.symbol === 'He')!.properties.ionization_energy_1.value!
    expect(d!.max).toBe(he)
    expect(normalize(he, d!)).toBe(1)
    expect(normalize(d!.min, d!)).toBe(0)
  })

  it('log ölçek monotondur', () => {
    const d = propertyDomain(ELEMENTS, 'density', true)!
    expect(normalize(1, d)).toBeLessThan(normalize(10, d))
  })
})
