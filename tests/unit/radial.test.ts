import { describe, expect, it } from 'vitest'
import {
  coverageRadius,
  laguerre,
  meanRadius,
  radialCurve,
  radialNodeCount,
  radialProbability,
  radialWave,
} from '../../src/lib/radial.ts'

/** Yamuk kuralıyla ∫₀^rMax f(r) dr */
function integrate(f: (r: number) => number, rMax: number, step = 0.01): number {
  let sum = 0
  let prev = f(0)
  for (let r = step; r <= rMax; r += step) {
    const cur = f(r)
    sum += ((prev + cur) / 2) * step
    prev = cur
  }
  return sum
}

/** P(r)'nin işaret değiştirmeden sıfıra indiği iç noktalar (R'nin işaret değişimleri). */
function countNodes(n: number, l: number): number {
  let nodes = 0
  let prev = radialWave(n, l, 1e-3)
  const rMax = coverageRadius(n, l, 0.99999)
  for (let r = 0.01; r < rMax; r += 0.01) {
    const cur = radialWave(n, l, r)
    if (Math.sign(cur) !== Math.sign(prev) && cur !== 0) nodes += 1
    prev = cur
  }
  return nodes
}

const CASES: Array<[number, number]> = []
for (let n = 1; n <= 7; n += 1) for (let l = 0; l < Math.min(n, 4); l += 1) CASES.push([n, l])

describe('hidrojen benzeri radyal dağılım', () => {
  it('Laguerre polinomları kapalı biçimlerle aynı', () => {
    for (const x of [0, 0.7, 2.5, 9]) {
      expect(laguerre(1, 1, x)).toBeCloseTo(2 - x, 12)
      expect(laguerre(2, 1, x)).toBeCloseTo((x * x) / 2 - 3 * x + 3, 12)
      expect(laguerre(2, 3, x)).toBeCloseTo((x * x) / 2 - 5 * x + 10, 12)
    }
  })

  it('1s ve 2p kapalı biçimleri (Z = 1, a₀)', () => {
    for (const r of [0.3, 1, 4]) {
      expect(radialWave(1, 0, r)).toBeCloseTo(2 * Math.exp(-r), 12)
      expect(radialWave(2, 1, r)).toBeCloseTo((1 / Math.sqrt(24)) * r * Math.exp(-r / 2), 12)
    }
  })

  it.each(CASES)('n=%i, ℓ=%i: ∫P dr = 1 ve ⟨r⟩ kapalı biçimle aynı', (n, l) => {
    const rMax = coverageRadius(n, l, 0.999999)
    expect(integrate((r) => radialProbability(n, l, r), rMax)).toBeCloseTo(1, 4)
    const mean = integrate((r) => r * radialProbability(n, l, r), rMax)
    expect(mean).toBeCloseTo(meanRadius(n, l), 1)
  })

  it.each(CASES)('n=%i, ℓ=%i: radyal düğüm sayısı n − ℓ − 1', (n, l) => {
    expect(countNodes(n, l)).toBe(radialNodeCount(n, l))
  })

  it('ℓ = n − 1 için en olası uzaklık n² a₀', () => {
    for (const [n, l] of [
      [1, 0],
      [2, 1],
      [3, 2],
      [4, 3],
    ] as const) {
      const curve = radialCurve(n, l, 2 * n * n, 4000)
      const i = curve.p.indexOf(Math.max(...curve.p))
      expect(curve.r[i]).toBeCloseTo(n * n, 1)
    }
  })

  it('geçersiz kuantum sayılarını reddeder', () => {
    expect(() => radialWave(2, 2, 1)).toThrow(RangeError)
    expect(() => radialWave(0, 0, 1)).toThrow(RangeError)
  })
})
