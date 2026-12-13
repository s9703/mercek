import type { ElementRecord, PropertyId, ScientificValue } from './data.ts'

/**
 * Renk katmanı (PRODUCT.md "Her mercekte çalışan katmanlar"; DESIGN.md §3.2).
 * Renk değerleri yalnızca tokens.css'te yaşar; burada yalnızca token adı ve karışım oranı seçilir.
 */

export type ColorMode = 'category' | 'block' | 'property' | 'phase'

/** Sıralı palet durak sayısı (`--palet-1` … `--palet-5`). */
export const PALETTE_STOPS = 5

export interface Domain {
  min: number
  max: number
  log: boolean
}

/** Renklendirilebilir değer: ölçüm veya hesap; tahmini değerler yalnızca anahtar açıkken dahil edilir. */
export function colorableValue(val: ScientificValue, log: boolean, showEstimates = false): number | null {
  if (val.value === null) return null
  if (val.status === 'absent') return null
  if (val.status === 'estimated' && !showEstimates) return null
  if (log && val.value <= 0) return null
  return val.value
}

export function propertyDomain(
  elements: readonly ElementRecord[],
  prop: PropertyId,
  log: boolean,
  showEstimates = false,
): Domain | null {
  let min = Infinity
  let max = -Infinity
  for (const e of elements) {
    const v = colorableValue(e.properties[prop], log, showEstimates)
    if (v === null) continue
    min = Math.min(min, v)
    max = Math.max(max, v)
  }
  return Number.isFinite(min) && max > min ? { min, max, log } : null
}

/** Değeri 0–1 aralığına taşır (log ölçekte log10). */
export function normalize(value: number, d: Domain): number {
  const f = d.log ? Math.log10 : (x: number) => x
  const t = (f(value) - f(d.min)) / (f(d.max) - f(d.min))
  return Math.min(1, Math.max(0, t))
}

/** 0–1 → iki komşu durağın OKLab karışımı (CSS ifadesi). */
export function sequentialColor(t: number): string {
  const pos = Math.min(1, Math.max(0, t)) * (PALETTE_STOPS - 1)
  const i = Math.min(PALETTE_STOPS - 2, Math.floor(pos))
  const frac = pos - i
  const pct = Math.round((1 - frac) * 100)
  return `color-mix(in oklab, var(--palet-${i + 1}) ${pct}%, var(--palet-${i + 2}))`
}

/** Lejant için durakların CSS gradyanı. */
export function sequentialGradient(): string {
  const stops = Array.from({ length: PALETTE_STOPS }, (_, i) => `var(--palet-${i + 1})`)
  return `linear-gradient(to right, ${stops.join(', ')})`
}
