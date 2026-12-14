import rawNeighbors from '../data/neighbors.json'
import type { GeneratedNeighborEntry, GeneratedNeighborsDataset } from '../data/types.generated.ts'
import { MENDELEEV_SEQUENCE } from '../lenses/lines.ts'
import { usable } from '../lenses/property.ts'
import type { VectorSet } from '../lenses/similarity.ts'
import { ELEMENTS, type ClassicColumns, type Group3Option, type PropertyId } from './data.ts'
import type { LinesOrderMode } from './urlState.ts'

/**
 * Komşuluk modeli (docs/plan/ASAMA-5.md M1; AGENTS.md §4.4).
 * Kule ve Klasik'te komşu ızgara bitişiğidir, Benzerlik haritasında özgün vektör uzayındaki
 * en yakın k element, Özellik uzayında seçili eksenlerin standartlaştırılmış değerleriyle
 * hesaplanan en yakın k element.
 */

export type GridLayout =
  | 'janet'
  | 'classic18_iupac'
  | 'classic18_la_ac'
  | 'classic18_lu_lr'
  | 'classic32_la_ac'
  | 'classic32_lu_lr'

export type NeighborSpec =
  | { kind: 'grid'; layout: GridLayout }
  | { kind: 'similarity'; vectors: VectorSet }
  | {
      kind: 'property'
      x: PropertyId
      y: PropertyId
      z?: PropertyId
      xLog: boolean
      yLog: boolean
      zLog?: boolean
      showEstimates: boolean
    }
  | { kind: 'lines'; order?: LinesOrderMode }

/** Özellik uzayında komşu sayısı; benzerlik verisindeki k ile aynı. */
export const PROPERTY_K = 4

type NeighborEntry = GeneratedNeighborEntry

const DATA: GeneratedNeighborsDataset = rawNeighbors

/** Klasik merceğin seçenekleri komşuluk ızgarasına çevrilir; 32 sütunda IUPAC gösterimi Lu–Lr'ye düşer. */
export function classicLayout(columns: ClassicColumns, group3: Group3Option): GridLayout {
  if (columns === 32) return group3 === 'la_ac' ? 'classic32_la_ac' : 'classic32_lu_lr'
  return `classic18_${group3}`
}

export function neighborSpecKey(spec: NeighborSpec): string {
  switch (spec.kind) {
    case 'grid':
      return `grid:${spec.layout}`
    case 'similarity':
      return `similarity:${spec.vectors}`
    case 'property':
      return `property:${spec.x}|${spec.y}|${spec.z ?? ''}|${spec.xLog}|${spec.yLog}|${spec.zLog ?? false}|${spec.showEstimates}`
    case 'lines':
      return spec.order === 'mendeleev' ? 'lines:mendeleev' : 'lines'
  }
}

const tableCache = new Map<string, ReadonlyMap<number, readonly number[]>>()

function fromEntries(entries: readonly NeighborEntry[]): ReadonlyMap<number, readonly number[]> {
  return new Map(entries.map((e) => [e.z, e.status && e.status !== 'present' ? [] : (e.neighbors ?? [])]))
}

function propertyTable(spec: Extract<NeighborSpec, { kind: 'property' }>): ReadonlyMap<number, readonly number[]> {
  const hasZ = spec.z !== undefined
  const points: { z: number; x: number; y: number; zv: number }[] = []
  for (const e of ELEMENTS) {
    const x = usable(e.properties[spec.x], spec.xLog, spec.showEstimates)
    const y = usable(e.properties[spec.y], spec.yLog, spec.showEstimates)
    const zv = hasZ ? usable(e.properties[spec.z!], Boolean(spec.zLog), spec.showEstimates) : 0
    if (x === null || y === null || zv === null) continue
    points.push({
      z: e.z,
      x: spec.xLog ? Math.log10(x) : x,
      y: spec.yLog ? Math.log10(y) : y,
      zv: hasZ && spec.zLog ? Math.log10(zv) : zv,
    })
  }
  const standardize = (vals: number[]) => {
    const mean = vals.reduce((a, b) => a + b, 0) / (vals.length || 1)
    const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / (vals.length || 1)) || 1
    return vals.map((v) => (v - mean) / sd)
  }
  const sx = standardize(points.map((p) => p.x))
  const sy = standardize(points.map((p) => p.y))
  const sz = hasZ ? standardize(points.map((p) => p.zv)) : null
  const out = new Map<number, readonly number[]>()
  for (const e of ELEMENTS) out.set(e.z, [])
  points.forEach((p, i) => {
    const ranked = points
      .map((q, j) => ({
        z: q.z,
        d: sz ? Math.hypot(sx[j]! - sx[i]!, sy[j]! - sy[i]!, sz[j]! - sz[i]!) : Math.hypot(sx[j]! - sx[i]!, sy[j]! - sy[i]!),
      }))
      .filter((q) => q.z !== p.z)
      // Eşit uzaklıkta atom numarası küçük olan önce: sonuç her çalıştırmada aynı.
      .sort((a, b) => a.d - b.d || a.z - b.z)
    out.set(
      p.z,
      ranked.slice(0, PROPERTY_K).map((q) => q.z),
    )
  })
  return out
}

function linesTable(order: LinesOrderMode = 'category'): ReadonlyMap<number, readonly number[]> {
  const out = new Map<number, readonly number[]>()
  if (order === 'mendeleev') {
    const seq = MENDELEEV_SEQUENCE
    seq.forEach((el, idx) => {
      const nb: number[] = []
      if (idx > 0) nb.push(seq[idx - 1]!.z)
      if (idx < seq.length - 1) nb.push(seq[idx + 1]!.z)
      out.set(el.z, nb)
    })
    return out
  }
  const byCat = new Map<string, number[]>()
  for (const e of [...ELEMENTS].sort((a, b) => a.z - b.z)) {
    const list = byCat.get(e.category.code)
    if (list) list.push(e.z)
    else byCat.set(e.category.code, [e.z])
  }
  for (const list of byCat.values()) {
    list.forEach((z, idx) => {
      const nb: number[] = []
      if (idx > 0) nb.push(list[idx - 1]!)
      if (idx < list.length - 1) nb.push(list[idx + 1]!)
      out.set(z, nb)
    })
  }
  return out
}

function table(spec: NeighborSpec): ReadonlyMap<number, readonly number[]> {
  const key = neighborSpecKey(spec)
  let t = tableCache.get(key)
  if (!t) {
    t =
      spec.kind === 'grid'
        ? fromEntries(DATA.grid[spec.layout])
        : spec.kind === 'similarity'
          ? fromEntries(DATA.similarity[spec.vectors].neighbors)
          : spec.kind === 'lines'
            ? linesTable(spec.order)
            : propertyTable(spec)
    tableCache.set(key, t)
  }
  return t
}

/** Elementin bu mercekteki komşuları (yakından uzağa ya da veri hattındaki sırayla). */
export function neighborsOf(spec: NeighborSpec, z: number): readonly number[] {
  return table(spec).get(z) ?? []
}

export interface NeighborDiff {
  /** İki mercekte de komşu */
  kept: readonly number[]
  /** Yalnızca önceki mercekte komşu */
  lost: readonly number[]
  /** Yalnızca şimdiki mercekte komşu */
  added: readonly number[]
  /** Komşuluk örtüşmesi: önceki komşulardan kaçı kaldı; önceki mercek yoksa null */
  overlap: { kept: number; previous: number } | null
}

/**
 * Mercek değişince komşu kümelerini karşılaştırır (kalıcı / kopan / yeni).
 * Karşılaştırılacak önceki mercek yoksa bütün komşular `kept` içinde döner ve `overlap` null
 * olur: arayüz onları durum etiketi olmadan, düz çizgiyle gösterir.
 */
export function diffNeighbors(previous: readonly number[] | null, current: readonly number[]): NeighborDiff {
  if (previous === null) return { kept: current, lost: [], added: [], overlap: null }
  const prev = new Set(previous)
  const cur = new Set(current)
  const kept = current.filter((z) => prev.has(z))
  return {
    kept,
    lost: previous.filter((z) => !cur.has(z)),
    added: current.filter((z) => !prev.has(z)),
    overlap: { kept: kept.length, previous: previous.length },
  }
}

export interface TransitionSummary {
  /** Önceki mercekte komşusu olup yeni mercekte de komşu kalan bağların sayısı */
  kept: number
  /** Önceki mercekteki toplam komşu bağı (yalnızca iki mercekte de karşılaştırılabilen elementler) */
  previous: number
  /** İki mercekte de komşu listesi olan element sayısı */
  compared: number
  /** Önceki komşularından hiçbiri yeni mercekte komşu kalmayan elementler (Z sırasıyla) */
  rewired: readonly number[]
  /** Bütün komşularını koruyan elementler (Z sırasıyla) */
  intact: readonly number[]
}

/**
 * Mercek geçişinin bütün tablo için komşuluk özeti (imza özelliğin genellemesi).
 * Tanım inceleme panelindeki örtüşmeyle aynıdır: her element için önceki komşulardan kaçı kaldı.
 * Verisi olmayan (komşu listesi boş) elementler karşılaştırmaya girmez; sahte sıfır sayılmaz.
 */
export function summarizeTransition(previous: NeighborSpec, current: NeighborSpec): TransitionSummary {
  let kept = 0
  let prevTotal = 0
  let compared = 0
  const rewired: number[] = []
  const intact: number[] = []
  for (const e of ELEMENTS) {
    const before = neighborsOf(previous, e.z)
    const after = neighborsOf(current, e.z)
    if (before.length === 0 || after.length === 0) continue
    compared += 1
    const now = new Set(after)
    const k = before.filter((z) => now.has(z)).length
    kept += k
    prevTotal += before.length
    if (k === 0) rewired.push(e.z)
    if (k === before.length) intact.push(e.z)
  }
  return { kept, previous: prevTotal, compared, rewired, intact }
}
