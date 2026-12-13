import { describe, expect, it } from 'vitest'
import { orbitalLobes, realHarmonicXZ } from '../../src/lib/orbitals.ts'

function integrateAxisymmetric(letter: 's' | 'p' | 'f', steps = 2000): number {
  let sum = 0
  const dTheta = Math.PI / steps
  for (let i = 0; i < steps; i += 1) {
    const theta = (i + 0.5) * dTheta
    const y = realHarmonicXZ(letter, theta)
    sum += y * y * 2 * Math.PI * Math.sin(theta) * dTheta
  }
  return sum
}

describe('orbital açısal kesitleri (G5)', () => {
  it('m = 0 harmonikleri (s, p_z, f_z³) küre üzerinde 1 değerine normalize olur', () => {
    expect(integrateAxisymmetric('s')).toBeCloseTo(1, 3)
    expect(integrateAxisymmetric('p')).toBeCloseTo(1, 3)
    expect(integrateAxisymmetric('f')).toBeCloseTo(1, 3)
  })

  it('p_z kutuplarda zıt işaretli, ekvatorda sıfırdır', () => {
    expect(realHarmonicXZ('p', 0)).toBeGreaterThan(0)
    expect(realHarmonicXZ('p', Math.PI)).toBeLessThan(0)
    expect(Math.abs(realHarmonicXZ('p', Math.PI / 2))).toBeLessThan(1e-12)
  })

  it('f_z³ düğüm açısı cos²(θ) = 3/5 noktasında sıfırlanır', () => {
    const nodeTheta = Math.acos(Math.sqrt(3 / 5))
    expect(Math.abs(realHarmonicXZ('f', nodeTheta))).toBeLessThan(1e-12)
  })

  it('lop sayıları ve işaret dağılımları doğrudur (s: 1, p: 2, d: 4, f: 6)', () => {
    expect(orbitalLobes('s')).toHaveLength(1)
    expect(orbitalLobes('s')[0]?.sign).toBe(1)

    const p = orbitalLobes('p')
    expect(p).toHaveLength(2)
    expect(p.filter((l) => l.sign === 1)).toHaveLength(1)
    expect(p.filter((l) => l.sign === -1)).toHaveLength(1)

    const d = orbitalLobes('d')
    expect(d).toHaveLength(4)
    expect(d.filter((l) => l.sign === 1)).toHaveLength(2)
    expect(d.filter((l) => l.sign === -1)).toHaveLength(2)

    const f = orbitalLobes('f')
    expect(f).toHaveLength(6)
    expect(f.filter((l) => l.sign === 1)).toHaveLength(3)
    expect(f.filter((l) => l.sign === -1)).toHaveLength(3)
  })
})
