import { describe, expect, it } from 'vitest'
import { ELEMENTS_BY_Z } from '../../src/lib/data.ts'
import { ROOM_TEMP_K, classifyPhase } from '../../src/lib/phase.ts'

const el = (z: number) => ELEMENTS_BY_Z.get(z)!

describe('faz sınıflaması (1 atm)', () => {
  it('oda sıcaklığında (298,15 K) katı, sıvı ve gazlar doğru ayrılır', () => {
    expect(classifyPhase(el(80), ROOM_TEMP_K)).toBe('liquid') // Hg
    expect(classifyPhase(el(35), ROOM_TEMP_K)).toBe('liquid') // Br
    for (const gasZ of [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86]) {
      expect(classifyPhase(el(gasZ), ROOM_TEMP_K)).toBe('gas')
    }
    expect(classifyPhase(el(26), ROOM_TEMP_K)).toBe('solid') // Fe
    expect(classifyPhase(el(79), ROOM_TEMP_K)).toBe('solid') // Au
  })

  it('1 atm basıncında süblimleşen karbon ve arsenik sıvı faza geçmez', () => {
    expect(classifyPhase(el(6), ROOM_TEMP_K)).toBe('solid')
    expect(classifyPhase(el(6), 4000)).toBe('solid')
    expect(classifyPhase(el(6), 4200)).toBe('gas')

    expect(classifyPhase(el(33), ROOM_TEMP_K)).toBe('solid')
    expect(classifyPhase(el(33), 900)).toBe('gas')
  })

  it('helyum 1 atm basıncında 0 K sıcaklığına kadar sıvı kalır', () => {
    expect(classifyPhase(el(2), 0)).toBe('liquid')
    expect(classifyPhase(el(2), 1)).toBe('liquid')
    expect(classifyPhase(el(2), 5)).toBe('gas')
  })

  it('yalnızca erime noktası bilinen elementler erime altında katı, üstünde veri yok döner', () => {
    // Prometyum (Z=61): erime noktası var, kaynama noktası ölçülmemiş
    expect(classifyPhase(el(61), ROOM_TEMP_K)).toBe('solid')
    expect(classifyPhase(el(61), 2000)).toBeNull()
  })

  it('erime ve kaynama noktası olmayan süper ağır elementler null döner', () => {
    expect(classifyPhase(el(118), ROOM_TEMP_K)).toBeNull()
    expect(classifyPhase(el(112), ROOM_TEMP_K)).toBeNull()
  })
})
