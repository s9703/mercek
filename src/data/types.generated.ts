// Bu dosya pipeline/build_95_split_and_types.py tarafından otomatik üretilir; elle düzenlenmez.

export type GeneratedCategoryCode = 'actinide' | 'alkali_metal' | 'alkaline_earth_metal' | 'halogen' | 'lanthanide' | 'metalloid' | 'noble_gas' | 'post_transition_metal' | 'reactive_nonmetal' | 'transition_metal'
export type GeneratedPropertyId = 'atomic_mass' | 'atomic_radius' | 'covalent_radius' | 'en_pauling' | 'en_allen' | 'ionization_energy_1' | 'electron_affinity' | 'density' | 'melting_point' | 'boiling_point' | 'mendeleev_number'
export type GeneratedLayoutKey = 'classic18_iupac' | 'classic18_la_ac' | 'classic18_lu_lr' | 'classic32_la_ac' | 'classic32_lu_lr' | 'janet'
export type GeneratedBlock = 's' | 'p' | 'd' | 'f'
export type GeneratedValueStatus = 'measured' | 'calculated' | 'estimated' | 'absent'

export interface GeneratedScientificValue {
  value: number | null
  unit: string | null
  status: GeneratedValueStatus
  source: string
  note: string | null
}

export interface GeneratedElementCore {
  z: number
  symbol: string
  name_tr: string
  period: number
  group: number | null
  block: GeneratedBlock
  category: {
    code: GeneratedCategoryCode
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
    source: string
  }
  electron_configuration: {
    shorthand: string
    status: string
    note: string | null
    source: string
  }
  properties: Record<GeneratedPropertyId, GeneratedScientificValue>
}

export interface GeneratedElementDetail {
  z: number
  precision: Partial<Record<GeneratedPropertyId, number>>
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
  discovery: {
    criterion?: string
    note_tr?: string | null
  }
  electron_configuration: {
    full: string
    subshells: Array<{ n: number; l: number; electrons: number }>
  }
  sources: Record<string, string | string[]>
}

export interface GeneratedLayoutPosition {
  z: number
  col: number
  row: number
  x: number
  y: number
  n_plus_l?: number
}

export interface GeneratedLayoutPlaceholder {
  label: string
  z_from: number
  z_to: number
  col: number
  row: number
  x: number
  y: number
}

export interface GeneratedLayoutData {
  cols: number
  rows: number
  positions: GeneratedLayoutPosition[]
  placeholders: GeneratedLayoutPlaceholder[]
}

export interface GeneratedSimPoint {
  z: number
  status: string
  x: number | null
  y: number | null
  reason?: string
}

export interface GeneratedSimilarityMap {
  points: GeneratedSimPoint[]
}

export type GeneratedSimilarityDataset = Record<'magpie' | 'mat2vec', GeneratedSimilarityMap>

export interface GeneratedNeighborEntry {
  z: number
  neighbors: number[] | null
  status?: string
}

export type GeneratedGridLayoutKey =
  | 'janet'
  | 'classic18_iupac'
  | 'classic18_la_ac'
  | 'classic18_lu_lr'
  | 'classic32_la_ac'
  | 'classic32_lu_lr'

export interface GeneratedNeighborsDataset {
  grid: Record<GeneratedGridLayoutKey, GeneratedNeighborEntry[]>
  similarity: Record<'magpie' | 'mat2vec', { k: number; neighbors: GeneratedNeighborEntry[] }>
}

export interface GeneratedSpectralLine {
  nm: number
  rel: number
  stage: string
}

export interface GeneratedElementSpectrum {
  status: string
  note: string | null
  source: string
  lines: GeneratedSpectralLine[]
}

export interface GeneratedSpectraDataset {
  source: string
  range_nm: number[]
  elements: Record<string, GeneratedElementSpectrum>
}
