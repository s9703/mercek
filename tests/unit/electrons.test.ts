import { describe, expect, it } from 'vitest'
import { ELEMENTS, ELEMENTS_BY_Z } from '../../src/lib/data.ts'
import { hundBoxes, shellCounts, valenceSubshells } from '../../src/lib/electrons.ts'

describe('elektron yapısı', () => {
  it('kabuklardaki elektronların toplamı her elementte atom numarasına eşittir', () => {
    for (const e of ELEMENTS) {
      expect(shellCounts(e).reduce((a, b) => a + b, 0)).toBe(e.z)
    }
  })

  it('bilinen kabuk dağılımları', () => {
    expect(shellCounts(ELEMENTS_BY_Z.get(11)!)).toEqual([2, 8, 1])
    expect(shellCounts(ELEMENTS_BY_Z.get(26)!)).toEqual([2, 8, 14, 2])
  })

  it('Hund kuralı: önce tek tek, sonra çift', () => {
    expect(hundBoxes(1, 3)).toEqual(['up', 'up', 'up']) // N 2p³
    expect(hundBoxes(1, 4)).toEqual(['pair', 'up', 'up']) // O 2p⁴
    expect(hundBoxes(2, 6)).toEqual(['pair', 'up', 'up', 'up', 'up']) // Fe 3d⁶
    expect(hundBoxes(0, 0)).toEqual(['empty'])
    expect(hundBoxes(3, 14)).toEqual(Array(7).fill('pair'))
    expect(() => hundBoxes(1, 7)).toThrow()
  })

  it('değerlik alt kabukları gerçek dizilimden gelir (Cr ve Cu sapmaları)', () => {
    const cr = valenceSubshells(ELEMENTS_BY_Z.get(24)!)
    expect(cr.map((s) => `${s.n}${s.letter}${s.electrons}`)).toEqual(['3d5', '4s1'])
    expect(cr[0]!.boxes).toEqual(Array(5).fill('up'))
    const cu = valenceSubshells(ELEMENTS_BY_Z.get(29)!)
    expect(cu.map((s) => `${s.n}${s.letter}${s.electrons}`)).toEqual(['3d10', '4s1'])
    expect(valenceSubshells(ELEMENTS_BY_Z.get(1)!).map((s) => s.boxes)).toEqual([['up']])
  })

  it('her elementin değerlik kutuları geçerli (elektron sayısı sığar)', () => {
    for (const e of ELEMENTS) expect(() => valenceSubshells(e)).not.toThrow()
  })
})
