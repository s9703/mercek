import { describe, expect, it } from 'vitest'
import { summarizeTransition, type NeighborSpec } from '../../src/lib/neighbors.ts'

const KULE: NeighborSpec = { kind: 'grid', layout: 'janet' }
const KLASIK: NeighborSpec = { kind: 'grid', layout: 'classic18_iupac' }
const MAGPIE: NeighborSpec = { kind: 'similarity', vectors: 'magpie' }

describe('mercek geçiş özeti (bütün tablo için komşuluk kalıcılığı)', () => {
  it('aynı tanımda bütün komşuluklar korunur, değişen element yoktur', () => {
    const s = summarizeTransition(KLASIK, KLASIK)
    expect(s.kept).toBe(s.previous)
    expect(s.rewired).toEqual([])
    expect(s.intact).toHaveLength(118)
  })

  it('Klasik ↔ Kuantum kulesi: ızgaralar çoğunlukla uyuşur, helyum bütün komşularını değiştirir', () => {
    const toTower = summarizeTransition(KLASIK, KULE)
    expect(toTower.compared).toBe(118)
    expect(toTower.kept / toTower.previous).toBeGreaterThan(0.9)
    // Klasik'te tek komşusu neon; kulede s-bloğunda H ve Be'nin yanına gider.
    expect(toTower.rewired).toContain(2)

    const toClassic = summarizeTransition(KULE, KLASIK)
    expect(toClassic.rewired).toContain(2)
  })

  it('verisi olmayan elementler karşılaştırmaya girmez (Magpie: Cf–Og yok)', () => {
    const s = summarizeTransition(KULE, MAGPIE)
    expect(s.compared).toBe(97)
    expect(s.kept).toBeLessThan(s.previous)
  })
})
