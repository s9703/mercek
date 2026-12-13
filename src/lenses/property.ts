import { tr } from '../i18n/tr.ts'
import { ELEMENTS, PROPERTIES, absentReasonLabel, type PropertyId, type ScientificValue } from '../lib/data.ts'
import { formatNumber, trSentence } from '../lib/tr.ts'
import type { Camera } from '../stage/projection.ts'
import type { SceneSpec } from '../stage/scene.ts'
import {
  SCATTER_3D_CAMERA,
  buildScatterScene,
  niceTicks,
  resolveCollisions,
  resolveCollisions3D,
  scaleNormalize,
  type Scale,
  type ScatterAxis,
  type ScatterPoint,
} from './scatter.ts'

/**
 * Özellik uzayı (2. mercek): 2B (X–Y) ve 3B (X–Y–Z) dağılım.
 */

export interface Property3DPreset {
  id: string
  label: string
  x: PropertyId
  y: PropertyId
  z: PropertyId
  xLog?: boolean
  yLog?: boolean
  zLog?: boolean
}

export const PROPERTY_3D_PRESETS: readonly Property3DPreset[] = [
  {
    id: 'periodic',
    label: tr.propertySpace.presets.periodic,
    x: 'atomic_radius',
    y: 'ionization_energy_1',
    z: 'en_pauling',
  },
  {
    id: 'thermal',
    label: tr.propertySpace.presets.thermal,
    x: 'melting_point',
    y: 'boiling_point',
    z: 'density',
    zLog: true,
  },
  {
    id: 'bonding',
    label: tr.propertySpace.presets.bonding,
    x: 'covalent_radius',
    y: 'en_allen',
    z: 'electron_affinity',
  },
  {
    id: 'mass_mendeleev',
    label: tr.propertySpace.presets.massMendeleev,
    x: 'mendeleev_number',
    y: 'atomic_mass',
    z: 'density',
    zLog: true,
  },
]

export interface PropertyLensOptions {
  is3d?: boolean
  x: PropertyId
  y: PropertyId
  z?: PropertyId
  xLog: boolean
  yLog: boolean
  zLog?: boolean
  showEstimates: boolean
  camera?: Camera
  selectedZ?: number | null
}

export interface PropertyScene {
  scene: SceneSpec
  /** Dağılıma tahmini değerle katılan elementler (kesikli çerçeve) */
  estimatedIds: ReadonlySet<number>
  /** Şeritteki elementlerin eksen başına "veri yok" nedeni */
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

function axisFor(prop: PropertyId, scale: Scale, tickTarget = 6): ScatterAxis {
  const unit = PROPERTIES.find((p) => p.id === prop)?.unit ?? null
  const values = scale.log ? niceTicks(scale.min, scale.max, true) : niceTicks(scale.min, scale.max, false, tickTarget)
  const step = values.length > 1 ? Math.abs(values[1]! - values[0]!) : 1
  const digits = scale.log ? 3 : Math.max(0, -Math.floor(Math.log10(step)))
  const ticks = values
    .map((v) => ({ at: scaleNormalize(v, scale), label: formatNumber(v, { maximumFractionDigits: digits }) }))
    .filter((t) => t.at >= -1e-9 && t.at <= 1 + 1e-9)
  const parts = [unit, scale.log ? tr.propertySpace.logSuffix : null].filter(Boolean)
  const label = trSentence(tr.properties[prop])
  return { title: parts.length ? `${label} (${parts.join(', ')})` : label, ticks }
}

let cache: {
  key: string
  points: Map<number, ScatterPoint | null>
  estimated: Set<number>
  xs: Scale
  ys: Scale
  zs: Scale | null
  positions?: SceneSpec['positions']
} | null = null

export function getPropertyScene(o: PropertyLensOptions): PropertyScene {
  const is3d = Boolean(o.is3d && o.z)
  const zProp = o.z ?? 'en_pauling'
  const zLog = Boolean(o.zLog)
  const key = is3d
    ? `3d|${o.x}|${o.y}|${zProp}|${o.xLog}|${o.yLog}|${zLog}|${o.showEstimates}`
    : `2d|${o.x}|${o.y}|${o.xLog}|${o.yLog}|${o.showEstimates}`

  if (cache?.key !== key) {
    const estimated = new Set<number>()
    if (is3d) {
      const raw = new Map<number, { x: number; y: number; z: number } | null>()
      for (const e of ELEMENTS) {
        const vx = e.properties[o.x]
        const vy = e.properties[o.y]
        const vz = e.properties[zProp]
        const x = usable(vx, o.xLog, o.showEstimates)
        const y = usable(vy, o.yLog, o.showEstimates)
        const z = usable(vz, zLog, o.showEstimates)
        raw.set(e.z, x === null || y === null || z === null ? null : { x, y, z })
        if (
          x !== null &&
          y !== null &&
          z !== null &&
          (vx.status === 'estimated' || vy.status === 'estimated' || vz.status === 'estimated')
        ) {
          estimated.add(e.z)
        }
      }
      const present = [...raw.values()].filter((p): p is { x: number; y: number; z: number } => p !== null)
      const xs: Scale = { min: Math.min(...present.map((p) => p.x)), max: Math.max(...present.map((p) => p.x)), log: o.xLog }
      const ys: Scale = { min: Math.min(...present.map((p) => p.y)), max: Math.max(...present.map((p) => p.y)), log: o.yLog }
      const zs: Scale = { min: Math.min(...present.map((p) => p.z)), max: Math.max(...present.map((p) => p.z)), log: zLog }
      const norm = new Map<number, { nx: number; ny: number; nz: number }>()
      for (const [elZ, p] of raw) {
        if (p) norm.set(elZ, { nx: scaleNormalize(p.x, xs), ny: scaleNormalize(p.y, ys), nz: scaleNormalize(p.z, zs) })
      }
      const resolved = resolveCollisions3D(norm)
      const points = new Map<number, ScatterPoint | null>()
      for (const elZ of raw.keys()) points.set(elZ, resolved.get(elZ) ?? null)
      cache = { key, points, estimated, xs, ys, zs }
    } else {
      const raw = new Map<number, { x: number; y: number } | null>()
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
      for (const [elZ, p] of raw) if (p) norm.set(elZ, { nx: scaleNormalize(p.x, xs), ny: scaleNormalize(p.y, ys) })
      const resolved = resolveCollisions(norm)
      const points = new Map<number, ScatterPoint | null>()
      for (const elZ of raw.keys()) points.set(elZ, resolved.get(elZ) ?? null)
      cache = { key, points, estimated, xs, ys, zs: null }
    }
  }

  const c = cache
  const built = buildScatterScene({
    id: `property-${key}`,
    points: c.points,
    xAxis: axisFor(o.x, c.xs, is3d ? 4 : 6),
    yAxis: axisFor(o.y, c.ys, is3d ? 4 : 6),
    zAxis: is3d && c.zs ? axisFor(zProp, c.zs, 4) : undefined,
    camera: is3d ? (o.camera ?? SCATTER_3D_CAMERA) : undefined,
    selectedZ: o.selectedZ,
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
    if (is3d) {
      const vz = e.properties[zProp]
      if (usable(vz, zLog, o.showEstimates) === null) parts.push(`${tr.properties[zProp]}: ${reason(vz, zLog)}`)
    }
    notes.set(e.z, parts.join('; '))
  }
  return { scene, estimatedIds: c.estimated, notes }
}
