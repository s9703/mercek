import type { ElementRecord, ScientificValue } from './data.ts'

/**
 * 1 atm basınçta fiziksel faz sınıflaması (PRODUCT.md "Her mercekte çalışan katmanlar").
 * Karar yalnızca elements.json içindeki ölçüm/hesap verisinden üretilir; değer uydurulmaz.
 */

export type Phase = 'solid' | 'liquid' | 'gas'

/** Standart oda sıcaklığı (25 °C = 298,15 K). */
export const ROOM_TEMP_K = 298.15
export const PHASE_MIN_K = 0
export const PHASE_MAX_K = 6000

function usableTemp(val: ScientificValue, showEstimates: boolean): number | null {
  if (val.value === null || val.status === 'absent') return null
  if (val.status === 'estimated' && !showEstimates) return null
  return val.value
}

/**
 * Verilen sıcaklıkta (K, 1 atm) elementin fazını döndürür; karar verilemezse null.
 * - 1 atm'de süblimleşen elementler (C, As): T < T_sub → katı, T ≥ T_sub → gaz.
 * - 1 atm'de katılaşmayan helyum (erime noktası tanımsız, kaynama noktası 4,222 K): T < T_k → sıvı, T ≥ T_k → gaz.
 * - Yalnızca erime noktası bilinen elementler: T < T_e → katı, T ≥ T_e → bilinmiyor (null).
 */
export function classifyPhase(
  element: ElementRecord,
  tempK: number,
  showEstimates = false,
): Phase | null {
  if (element.sublimes.value && element.sublimes.temperature_k !== null) {
    return tempK < element.sublimes.temperature_k ? 'solid' : 'gas'
  }

  const mp = usableTemp(element.properties.melting_point, showEstimates)
  const bp = usableTemp(element.properties.boiling_point, showEstimates)

  if (mp === null && element.properties.melting_point.note === 'undefined' && bp !== null) {
    return tempK < bp ? 'liquid' : 'gas'
  }

  if (mp !== null && bp !== null) {
    if (tempK < mp) return 'solid'
    if (tempK < bp) return 'liquid'
    return 'gas'
  }

  if (mp !== null) {
    return tempK < mp ? 'solid' : null
  }

  if (bp !== null) {
    return tempK >= bp ? 'gas' : null
  }

  return null
}
