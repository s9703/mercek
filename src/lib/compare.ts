import { DIAGONAL_BY_Z, ELEMENTS_BY_Z, PROPERTIES, type ElementRecord, type PropertyId, type ScientificValue } from './data.ts'
import { usable } from '../lenses/property.ts'

/**
 * İki element karşılaştırması ve Van Arkel–Ketelaar bağ üçgeni hesapları.
 * Bütün sayısal değerler src/data/elements.json içindeki doğrulanmış alanlardan okunur.
 */

export const COMPARE_PROPERTIES: readonly PropertyId[] = [
  'atomic_mass',
  'atomic_radius',
  'covalent_radius',
  'en_pauling',
  'en_allen',
  'ionization_energy_1',
  'electron_affinity',
  'melting_point',
  'boiling_point',
  'density',
]

export type BondTendency = 'metallic' | 'ionic' | 'covalent' | 'polarCovalent' | 'metalloidTransition'

export interface CompareRow {
  id: PropertyId
  valA: ScientificValue
  valB: ScientificValue
  precisionA?: number
  precisionB?: number
  /** B − A (ikisi de kullanılabilir sayıysa) */
  delta: number | null
  unit: string | null
}

export interface TriangleReference {
  id: string
  label: string
  mean: number
  diff: number
}

export interface BondTriangleResult {
  available: boolean
  mean: number | null
  diff: number | null
  tendency: BondTendency | null
  /** Üçgen çiziminin köşe sınırları (en düşük ve en yüksek ölçülen Pauling EN'den türetilir) */
  minEn: number
  maxEn: number
  references: readonly TriangleReference[]
}

export interface ElementComparison {
  a: ElementRecord
  b: ElementRecord
  sameFamily: boolean
  sameBlock: boolean
  samePeriod: boolean
  areNeighbors: boolean
  isDiagonalPair: boolean
  rows: readonly CompareRow[]
  triangle: BondTriangleResult
}

function classifyBondTendency(mean: number, diff: number): BondTendency {
  if (diff >= 1.7) return 'ionic'
  if (mean <= 1.85 && diff < 0.5) return 'metallic'
  if (mean >= 2.2 && diff < 0.5) return 'covalent'
  if (mean < 2.2 && diff < 0.8) return 'metalloidTransition'
  return 'polarCovalent'
}

function pairTriangleCoords(z1: number, z2: number): { mean: number; diff: number } | null {
  const e1 = ELEMENTS_BY_Z.get(z1)
  const e2 = ELEMENTS_BY_Z.get(z2)
  if (!e1 || !e2) return null
  const v1 = usable(e1.properties.en_pauling, false, false)
  const v2 = usable(e2.properties.en_pauling, false, false)
  if (v1 === null || v2 === null) return null
  return { mean: (v1 + v2) / 2, diff: Math.abs(v1 - v2) }
}

const REFERENCE_PAIRS: readonly { id: string; z1: number; z2: number; diatomic?: boolean }[] = [
  { id: 'cs', z1: 55, z2: 55 },
  { id: 'f2', z1: 9, z2: 9, diatomic: true },
  { id: 'csf', z1: 55, z2: 9 },
  { id: 'sic', z1: 14, z2: 6 },
]

function computeReferencePoints(): { minEn: number; maxEn: number; references: TriangleReference[] } {
  const cs = ELEMENTS_BY_Z.get(55)
  const f = ELEMENTS_BY_Z.get(9)
  const minEn = usable(cs!.properties.en_pauling, false, false) ?? 0.79
  const maxEn = usable(f!.properties.en_pauling, false, false) ?? 3.98

  const references: TriangleReference[] = []
  for (const ref of REFERENCE_PAIRS) {
    const coords = pairTriangleCoords(ref.z1, ref.z2)
    const e1 = ELEMENTS_BY_Z.get(ref.z1)
    const e2 = ELEMENTS_BY_Z.get(ref.z2)
    if (!coords || !e1 || !e2) continue
    const label = ref.z1 === ref.z2 ? (ref.diatomic ? `${e1.symbol}₂` : e1.symbol) : `${e1.symbol}${e2.symbol}`
    references.push({ id: ref.id, label, mean: coords.mean, diff: coords.diff })
  }
  return { minEn, maxEn, references }
}

const TRIANGLE_BASE = computeReferencePoints()

export function compareElements(
  zA: number,
  zB: number,
  neighborsOfA: ReadonlySet<number>,
  showEstimates = false,
): ElementComparison | null {
  const a = ELEMENTS_BY_Z.get(zA)
  const b = ELEMENTS_BY_Z.get(zB)
  if (!a || !b) return null

  const rows: CompareRow[] = COMPARE_PROPERTIES.map((id) => {
    const valA = a.properties[id]
    const valB = b.properties[id]
    const numA = usable(valA, false, showEstimates)
    const numB = usable(valB, false, showEstimates)
    const unit = PROPERTIES.find((p) => p.id === id)?.unit ?? valA.unit ?? valB.unit ?? null
    return {
      id,
      valA,
      valB,
      precisionA: a.precision?.[id],
      precisionB: b.precision?.[id],
      delta: numA !== null && numB !== null ? numB - numA : null,
      unit,
    }
  })

  const enA = usable(a.properties.en_pauling, false, showEstimates)
  const enB = usable(b.properties.en_pauling, false, showEstimates)
  const triangle: BondTriangleResult =
    enA !== null && enB !== null
      ? (() => {
          const mean = (enA + enB) / 2
          const diff = Math.abs(enA - enB)
          return {
            available: true,
            mean,
            diff,
            tendency: classifyBondTendency(mean, diff),
            minEn: TRIANGLE_BASE.minEn,
            maxEn: TRIANGLE_BASE.maxEn,
            references: TRIANGLE_BASE.references,
          }
        })()
      : {
          available: false,
          mean: null,
          diff: null,
          tendency: null,
          minEn: TRIANGLE_BASE.minEn,
          maxEn: TRIANGLE_BASE.maxEn,
          references: TRIANGLE_BASE.references,
        }

  const diagA = DIAGONAL_BY_Z.get(a.z)
  const isDiagonalPair = diagA?.partnerZ === b.z

  return {
    a,
    b,
    sameFamily: a.category.code === b.category.code,
    sameBlock: a.block === b.block,
    samePeriod: a.period === b.period,
    areNeighbors: neighborsOfA.has(b.z),
    isDiagonalPair,
    rows,
    triangle,
  }
}
