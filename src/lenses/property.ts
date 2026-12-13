import { tr } from '../i18n/tr.ts'
import { ELEMENTS, PROPERTIES, absentReasonLabel, type DepthMode, type PropertyId, type ScientificValue } from '../lib/data.ts'
import { formatNumber, trSentence } from '../lib/tr.ts'
import type { SceneSpec } from '../stage/scene.ts'
import { buildScatterScene, niceTicks, resolveCollisions, scaleNormalize, type Scale, type ScatterAxis } from './scatter.ts'

/**
 * Özellik uzayı (2. mercek; docs/plan/ASAMA-4.md M3–M6): seçilen iki özelliğe göre dağılım.
 */

export interface PropertyLensOptions {
  x: PropertyId
  y: PropertyId
  xLog: boolean
  yLog: boolean
  showEstimates: boolean
  depth: DepthMode
}

export interface PropertyScene {
  scene: SceneSpec
  /** Dağılıma tahmini değerle katılan elementler (kesikli çerçeve) */
  estimatedIds: ReadonlySet<number>
  /** Şeritteki elementlerin eksen başına "veri yok" nedeni (Teknik mod ipucu) */
  notes: ReadonlyMap<number, string>
}

/** Dağılıma katılabilen değer: ölçüm ya da hesap; tahmini yalnızca istenirse; log eksende pozitif. */
export function usable(val: ScientificValue, log: boolean, showEstimates: boolean): number | null {
  if (val.value === null) return null
  const ok = val.status === 'measured' || val.status === 'calculated' || (showEstimates && val.status === 'estimated')
  if (!ok || (log && val.value <= 0)) return null
  return val.value
}

function reason(val: ScientificValue, log: boolean): string {
  if (val.status === 'estimated') return tr.propertySpace.hiddenEstimate
  if (val.value !== null && log && val.value <= 0) return tr.status.absent
  return absentReasonLabel(val)
}

/** Öğrenci modunda sıcaklıklar °C gösterilir (TERIMLER.md §5); tikler gösterilen birimde seçilir. */
function axisFor(prop: PropertyId, scale: Scale, depth: DepthMode): ScatterAxis {
  const unit = PROPERTIES.find((p) => p.id === prop)?.unit ?? null
  const celsius = unit === 'K' && depth === 'student'
  const toShown = (v: number) => (celsius ? v - 273.15 : v)
  const toData = (v: number) => (celsius ? v + 273.15 : v)
  const shownUnit = celsius ? '°C' : unit
  const lo = toShown(scale.min)
  const hi = toShown(scale.max)
  const values = scale.log && !celsius ? niceTicks(lo, hi, true) : niceTicks(lo, hi, false)
  const step = values.length > 1 ? Math.abs(values[1]! - values[0]!) : 1
  const digits = scale.log ? 3 : Math.max(0, -Math.floor(Math.log10(step)))
  const ticks = values
    .map((v) => ({ at: scaleNormalize(toData(v), scale), label: formatNumber(v, { maximumFractionDigits: digits }) }))
    .filter((t) => t.at >= -1e-9 && t.at <= 1 + 1e-9)
  const parts = [shownUnit, scale.log ? tr.propertySpace.logSuffix : null].filter(Boolean)
  const label = trSentence(tr.properties[prop])
  return { title: parts.length ? `${label} (${parts.join(', ')})` : label, ticks }
}

// Aynı eksen seçimi için konumlar aynı nesne olsun: derinlik değişince (yalnız etiketler) geçiş başlamaz.
let cache: {
  key: string
  points: Map<number, { nx: number; ny: number } | null>
  estimated: Set<number>
  xs: Scale
  ys: Scale
  positions?: SceneSpec['positions']
} | null = null

export function getPropertyScene(o: PropertyLensOptions): PropertyScene {
  const key = `${o.x}|${o.y}|${o.xLog}|${o.yLog}|${o.showEstimates}`
  if (cache?.key !== key) {
    const raw = new Map<number, { x: number; y: number } | null>()
    const estimated = new Set<number>()
    for (const e of ELEMENTS) {
      const vx = e.properties[o.x]
      const vy = e.properties[o.y]
      const x = usable(vx, o.xLog, o.showEstimates)
      const y = usable(vy, o.yLog, o.showEstimates)
      raw.set(e.z, x === null || y === null ? null : { x, y })
      if (x !== null && y !== null && (vx.status === 'estimated' || vy.status === 'estimated')) estimated.add(e.z)
    }
    const present = [...raw.values()].filter((p): p is { x: number; y: number } => p !== null)
    const xs: Scale = { min: Math.min(...present.map((p) => p.x)), max: Math.max(...present.map((p) => p.x)), log: o.xLog }
    const ys: Scale = { min: Math.min(...present.map((p) => p.y)), max: Math.max(...present.map((p) => p.y)), log: o.yLog }
    const norm = new Map<number, { nx: number; ny: number }>()
    for (const [z, p] of raw) if (p) norm.set(z, { nx: scaleNormalize(p.x, xs), ny: scaleNormalize(p.y, ys) })
    const resolved = resolveCollisions(norm)
    const points = new Map<number, { nx: number; ny: number } | null>()
    for (const z of raw.keys()) points.set(z, resolved.get(z) ?? null)
    cache = { key, points, estimated, xs, ys }
  }
  const c = cache
  const built = buildScatterScene({
    id: `property-${key}`,
    points: c.points,
    xAxis: axisFor(o.x, c.xs, o.depth),
    yAxis: axisFor(o.y, c.ys, o.depth),
    stripLabel: tr.propertySpace.strip,
  })
  c.positions ??= built.positions
  const scene: SceneSpec = { ...built, positions: c.positions }
  const notes = new Map<number, string>()
  for (const e of ELEMENTS) {
    if (c.points.get(e.z)) continue
    const parts: string[] = []
    const vx = e.properties[o.x]
    const vy = e.properties[o.y]
    if (usable(vx, o.xLog, o.showEstimates) === null) parts.push(`${tr.properties[o.x]}: ${reason(vx, o.xLog)}`)
    if (usable(vy, o.yLog, o.showEstimates) === null) parts.push(`${tr.properties[o.y]}: ${reason(vy, o.yLog)}`)
    notes.set(e.z, parts.join('; '))
  }
  return { scene, estimatedIds: c.estimated, notes }
}
