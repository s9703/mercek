import rawDiagonals from '../data/diagonals.json'
import rawElements from '../data/elements.json'
import rawLayouts from '../data/layouts.json'
import rawProperties from '../data/properties.json'
import rawRelativityCards from '../data/relativity_cards.json'
import { tr } from '../i18n/tr.ts'
import { NBSP, formatNumber, formatQuantity, formatScientific, trSentence } from './tr.ts'

export type CategoryCode = keyof typeof tr.categories
export type PropertyId = keyof typeof tr.properties
export type ValueStatus = keyof typeof tr.status
export type AbsentNote = keyof typeof tr.absentNote
export type ClassicColumns = 18 | 32
export type Group3Option = 'iupac' | 'la_ac' | 'lu_lr'

export interface ScientificValue {
  value: number | null
  unit: string | null
  status: ValueStatus
  source: string
  note: AbsentNote | string | null
}

export interface ElementRecord {
  z: number
  symbol: string
  name_tr: string
  period: number
  group: number | null
  block: 's' | 'p' | 'd' | 'f'
  category: {
    code: CategoryCode
    source: string
    override: { from: string; basis: string } | null
  }
  superheavy: boolean
  sublimes: {
    value: boolean
    temperature_k: number | null
    source: string
    locator: string | null
  }
  discovery: {
    year: number | null
    ancient: boolean
    criterion?: 'first_observation' | 'ancient'
    source: string
    note_tr?: string | null
  }
  standard_atomic_weight: {
    exists: boolean
    source: string
  }
  reference_isotope: {
    mass_number: number
    candidates: number[]
    basis: string
    source: string
  } | null
  electron_configuration: {
    shorthand: string
    full: string
    subshells: Array<{ n: number; l: number; electrons: number }>
    status: string
    note: string | null
    source: string
  }
  properties: Record<PropertyId, ScientificValue>
  precision?: Partial<Record<PropertyId, number>>
}

export interface StableIsotope {
  mass_number: number
  abundance: number
}

export interface NaturalRadioactiveIsotope {
  mass_number: number
  abundance: number
  half_life: number | null
  half_life_unit: string | null
  half_life_seconds: number | null
}

export interface LongestLivedIsotope {
  mass_number: number
  half_life: number | null
  half_life_unit: string | null
  half_life_text: string | null
  half_life_seconds: number
  candidates: number[]
  source: string
}

export interface IsotopeRecord {
  z: number
  stable: StableIsotope[]
  natural_radioactive: NaturalRadioactiveIsotope[]
  longest_lived_radioactive: LongestLivedIsotope | null
  total_known: number
  source: string
}

export interface RelativityClaim {
  id: string
  locator: string
  match: string
  status: ValueStatus
  uncertainty: number | null
  unit: string
  value: number
}

export interface RelativityCard {
  id: string
  z: number
  source_id: string
  doi: string
  verified_on: string
  claims: RelativityClaim[]
}

export interface DiagonalMetric {
  id: 'en_pauling' | 'covalent_radius' | 'ionic_radius' | 'charge_radius_ratio' | 'ionization_energy_1'
  v1: number
  v2: number
  unit: string | null
  source: string
  status: ValueStatus
}

export interface DiagonalPair {
  id: string
  z1: number
  z2: number
  ion1: { charge: number; coordination: string }
  ion2: { charge: number; coordination: string }
  source_id: string
  locator: string
  summary_student_tr: string
  summary_technical_tr: string
  metrics: DiagonalMetric[]
}

export interface LayoutPosition {
  z: number
  col: number
  row: number
  x: number
  y: number
  n_plus_l?: number
}

export interface LayoutPlaceholder {
  label: string
  z_from: number
  z_to: number
  col: number
  row: number
  x: number
  y: number
}

export interface LayoutData {
  cols: number
  rows: number
  positions: LayoutPosition[]
  placeholders: LayoutPlaceholder[]
}

export interface PropertyMeta {
  id: PropertyId
  label_key: string
  unit: string | null
  scale: 'linear' | 'log'
  log_allowed: boolean
  axis: boolean
  primary_source: string
  cross_check_source: string | null
}

export const ELEMENTS = rawElements as unknown as readonly ElementRecord[]
export const ELEMENTS_BY_Z: ReadonlyMap<number, ElementRecord> = new Map(ELEMENTS.map((e) => [e.z, e]))
export const LAYOUTS = rawLayouts as unknown as Record<string, LayoutData>
export const PROPERTIES = rawProperties as unknown as readonly PropertyMeta[]

/** Özelliğin birimi (birimsiz büyüklüklerde null). */
export function propertyUnit(id: PropertyId): string | null {
  return PROPERTIES.find((p) => p.id === id)?.unit ?? null
}

/** Sahne açıklamasındaki gösterilen değer satırı: "Birinci iyonlaşma enerjisi (eV)". */
export function metricCaptionName(id: PropertyId): string {
  const unit = propertyUnit(id)
  const name = trSentence(tr.properties[id])
  return unit ? `${name} (${unit})` : name
}
export const RELATIVITY_CARDS = rawRelativityCards as unknown as readonly RelativityCard[]
export const RELATIVITY_CARDS_BY_Z: ReadonlyMap<number, readonly RelativityCard[]> = (() => {
  const m = new Map<number, RelativityCard[]>()
  for (const card of RELATIVITY_CARDS) {
    const list = m.get(card.z)
    if (list) list.push(card)
    else m.set(card.z, [card])
  }
  return m
})()
export const RELATIVITY_Z_SET: ReadonlySet<number> = new Set(RELATIVITY_CARDS_BY_Z.keys())
export const DIAGONAL_PAIRS = rawDiagonals as unknown as readonly DiagonalPair[]
export const DIAGONAL_BY_Z: ReadonlyMap<number, { pair: DiagonalPair; partnerZ: number; isFirst: boolean }> = (() => {
  const m = new Map<number, { pair: DiagonalPair; partnerZ: number; isFirst: boolean }>()
  for (const pair of DIAGONAL_PAIRS) {
    m.set(pair.z1, { pair, partnerZ: pair.z2, isFirst: true })
    m.set(pair.z2, { pair, partnerZ: pair.z1, isFirst: false })
  }
  return m
})()

/** Erişilebilir element adı: "Demir, atom numarası 26, geçiş metali" (DESIGN.md §8). */
export function accessibleElementName(element: ElementRecord): string {
  return `${element.name_tr}, ${tr.element.atomicNumberPrefix} ${element.z}, ${tr.categorySingular[element.category.code]}`
}

/** Seçili bilimsel özelliği Türkçe kurallarla biçimler; veri yoksa "—" döner. */
export function formatPropertyShort(val: ScientificValue): string {
  if (val.status === 'absent' || val.value === null) {
    return tr.element.noDataDash
  }
  const abs = Math.abs(val.value)
  if (abs > 0 && abs < 0.01) {
    const sci = formatScientific(val.value, 2)
    return val.unit ? `${sci}${NBSP}${val.unit}` : sci
  }
  const opts: Intl.NumberFormatOptions = { maximumFractionDigits: 2 }
  return val.unit ? formatQuantity(val.value, val.unit, opts) : formatNumber(val.value, opts)
}

/**
 * Kutunun içinde gösterilen kısa değer (DESIGN.md §6.1): birimsiz ve kutuya sığacak kadar yuvarlanmış.
 * Birim sahne açıklamasında ("Gösterilen değer: … (eV)") ve renk ölçeğinde, tam değer ipucunda ve
 * inceleme panelinde durur. 100 ve üstü tam sayı, 10 ve üstü bir, daha küçükler iki ondalıkla;
 * 0,01'den küçük pozitif değerler (gazların yoğunluğu) "<0,01" olarak yazılır.
 */
export function formatTileValue(val: ScientificValue): string {
  if (val.status === 'absent' || val.value === null) {
    return tr.element.noDataDash
  }
  const abs = Math.abs(val.value)
  if (abs > 0 && abs < 0.01) {
    return `${tr.element.lessThan}${formatNumber(0.01)}`
  }
  const digits = abs >= 100 ? 0 : abs >= 10 ? 1 : 2
  return formatNumber(val.value, { maximumFractionDigits: digits })
}

/** Veri yok nedenini Türkçe döndürür (Teknik mod ipucu için). */
export function absentReasonLabel(val: ScientificValue): string {
  if (val.status !== 'absent') return tr.status[val.status]
  if (val.note && val.note in tr.absentNote) {
    return tr.absentNote[val.note as AbsentNote]
  }
  return tr.status.absent
}
