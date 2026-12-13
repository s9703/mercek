import { ELEMENTS, ELEMENTS_BY_Z, PROPERTIES, type PropertyId, type ValueStatus } from './data.ts'
import { usable } from '../lenses/property.ts'
import { scaleNormalize, type Scale } from '../lenses/scatter.ts'

/**
 * Eş-değer köprüleri:
 * Seçili elementin farklı kimyasal ailelerdeki, aynı sayısal özellikte ölçek aralığının
 * ±%3 bandına giren en yakın elementlerini hesaplar.
 */

export interface IsoBridgeMatch {
  z: number
  value: number
  unit: string | null
  status: ValueStatus
  /** Hedef değer − seçili elementin değeri */
  delta: number
  /** [0, 1] normalize ölçek uzaklığı */
  normalizedDist: number
}

export interface IsoBridgeResult {
  property: PropertyId
  sourceValue: number | null
  unit: string | null
  matches: readonly IsoBridgeMatch[]
}

export function computeIsoBridges(
  selectedZ: number,
  propertyId: PropertyId,
  log: boolean,
  showEstimates: boolean,
  tolerance = 0.03,
  maxCount = 5,
): IsoBridgeResult {
  const selected = ELEMENTS_BY_Z.get(selectedZ)
  const unit = PROPERTIES.find((p) => p.id === propertyId)?.unit ?? null
  if (!selected) {
    return { property: propertyId, sourceValue: null, unit, matches: [] }
  }

  const sourceVal = usable(selected.properties[propertyId], log, showEstimates)
  if (sourceVal === null) {
    return { property: propertyId, sourceValue: null, unit, matches: [] }
  }

  const valid: Array<{ z: number; value: number; status: ValueStatus; family: string }> = []
  let min = Infinity
  let max = -Infinity

  for (const el of ELEMENTS) {
    const sv = el.properties[propertyId]
    const v = usable(sv, log, showEstimates)
    if (v === null) continue
    if (v < min) min = v
    if (v > max) max = v
    valid.push({ z: el.z, value: v, status: sv.status, family: el.category.code })
  }

  if (valid.length < 2 || min === max) {
    return { property: propertyId, sourceValue: sourceVal, unit, matches: [] }
  }

  const scale: Scale = { min, max, log }
  const sourceNorm = scaleNormalize(sourceVal, scale)
  const sourceFamily = selected.category.code

  const candidates: IsoBridgeMatch[] = []
  for (const item of valid) {
    if (item.z === selected.z || item.family === sourceFamily) continue
    const dist = Math.abs(scaleNormalize(item.value, scale) - sourceNorm)
    if (dist <= tolerance) {
      candidates.push({
        z: item.z,
        value: item.value,
        unit,
        status: item.status,
        delta: item.value - sourceVal,
        normalizedDist: dist,
      })
    }
  }

  candidates.sort((a, b) => a.normalizedDist - b.normalizedDist || Math.abs(a.delta) - Math.abs(b.delta) || a.z - b.z)

  return {
    property: propertyId,
    sourceValue: sourceVal,
    unit,
    matches: candidates.slice(0, maxCount),
  }
}
