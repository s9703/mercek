import { describe, expect, it } from 'vitest'
import { DIAGONAL_BY_Z, DIAGONAL_PAIRS, ELEMENTS_BY_Z } from '../../src/lib/data.ts'
import { tr } from '../../src/i18n/tr.ts'

describe('çapraz ilişkiler (Li–Mg, Be–Al, B–Si)', () => {
  it('tam olarak üç klasik çifti iki yönlü eşler', () => {
    expect(DIAGONAL_PAIRS).toHaveLength(3)
    expect(DIAGONAL_BY_Z.size).toBe(6)
    expect(DIAGONAL_BY_Z.get(3)?.partnerZ).toBe(12)
    expect(DIAGONAL_BY_Z.get(12)?.partnerZ).toBe(3)
    expect(DIAGONAL_BY_Z.get(4)?.partnerZ).toBe(13)
    expect(DIAGONAL_BY_Z.get(13)?.partnerZ).toBe(4)
    expect(DIAGONAL_BY_Z.get(5)?.partnerZ).toBe(14)
    expect(DIAGONAL_BY_Z.get(14)?.partnerZ).toBe(5)
    expect(DIAGONAL_BY_Z.get(26)).toBeUndefined()
  })

  it('sayısal ölçütler element verisi ve tr.ts etiketleriyle tutarlıdır', () => {
    for (const pair of DIAGONAL_PAIRS) {
      const e1 = ELEMENTS_BY_Z.get(pair.z1)!
      const e2 = ELEMENTS_BY_Z.get(pair.z2)!
      expect(pair.summary_student_tr.length).toBeGreaterThan(20)
      expect(pair.summary_technical_tr.length).toBeGreaterThan(20)
      for (const m of pair.metrics) {
        expect(tr.inspector.diagonalMetrics).toHaveProperty(m.id)
        if (m.id === 'en_pauling') {
          expect(m.v1).toBeCloseTo(e1.properties.en_pauling.value!, 3)
          expect(m.v2).toBeCloseTo(e2.properties.en_pauling.value!, 3)
        }
        if (m.id === 'covalent_radius') {
          expect(m.v1).toBeCloseTo(e1.properties.covalent_radius.value!, 3)
          expect(m.v2).toBeCloseTo(e2.properties.covalent_radius.value!, 3)
        }
      }
    }
  })

  it('Be²⁺ ve Al³⁺ yük/yarıçap oranları birbirine çok yakındır', () => {
    const be = DIAGONAL_BY_Z.get(4)!.pair
    const qr = be.metrics.find((m) => m.id === 'charge_radius_ratio')!
    expect(Math.abs(qr.v1 - qr.v2)).toBeLessThan(0.01)
  })
})
