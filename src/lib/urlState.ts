import type { LensId } from '../App.tsx'
import type { BlockLetter, TowerView } from '../lenses/tower.ts'
import type { VectorSet } from '../lenses/similarity.ts'
import {
  ELEMENTS,
  PROPERTIES,
  type CategoryCode,
  type ClassicColumns,
  type Group3Option,
  type PropertyId,
} from './data.ts'
import type { ColorMode } from './palette.ts'
import { ROOM_TEMP_K } from './phase.ts'
import { symbolKey } from './tr.ts'

/**
 * Paylaşılabilir bağlantı: sahnenin durumu adres çubuğuna yazılır ve açılışta okunur.
 * Varsayılan değerler yazılmaz; yalın açılış "/" olarak kalır. Parametre adları Türkçedir.
 */

export type PropertyTrendMode = 'off' | 'period' | 'group'
export type LinesOrderMode = 'category' | 'mendeleev'

export const LENS_SLUG: Readonly<Record<LensId, string>> = {
  tower: 'kule',
  property: 'ozellik',
  similarity: 'benzerlik',
  classic: 'klasik',
  lines: 'hatlar',
}

const SLUG_TO_LENS: Readonly<Record<string, LensId>> = {
  kule: 'tower',
  ozellik: 'property',
  benzerlik: 'similarity',
  klasik: 'classic',
  hatlar: 'lines',
}

const VIEW_SLUG: Readonly<Record<TowerView, string>> = {
  front: 'onden',
  oblique: 'egik',
  side: 'yandan',
  top: 'ustten',
}

const SLUG_TO_VIEW: Readonly<Record<string, TowerView>> = {
  onden: 'front',
  egik: 'oblique',
  yandan: 'side',
  ustten: 'top',
}

const COLOR_SLUG: Readonly<Record<ColorMode, string | null>> = {
  category: null,
  block: 'blok',
  property: 'ozellik',
  phase: 'faz',
}

const SLUG_TO_COLOR: Readonly<Record<string, ColorMode>> = {
  blok: 'block',
  ozellik: 'property',
  faz: 'phase',
}

const TREND_SLUG: Readonly<Record<PropertyTrendMode, string | null>> = {
  off: null,
  period: 'periyot',
  group: 'grup',
}

const SLUG_TO_TREND: Readonly<Record<string, PropertyTrendMode>> = {
  periyot: 'period',
  grup: 'group',
}

const BLOCK_SET = new Set<string>(['s', 'p', 'd', 'f'])
const CATEGORY_SET = new Set<string>(ELEMENTS.map((e) => e.category.code))

export interface ShareState {
  lens: LensId
  /** Kulede hazır bakış; serbest döndürmede null (yazılmaz) */
  view: TowerView | null
  blockFocus?: BlockLetter | null
  color: ColorMode
  colorProp?: PropertyId
  colorLog?: boolean
  phaseTempK: number
  /** Zaman katmanı açıksa yıl */
  year: number | null
  relativity: boolean
  showEstimates?: boolean
  bridges?: boolean
  columns: ClassicColumns
  group3: Group3Option
  selectedZ: number | null
  compareZ?: number | null
  axisX: PropertyId
  axisY: PropertyId
  axisZ?: PropertyId
  property3d?: boolean
  xLog?: boolean
  yLog?: boolean
  zLog?: boolean
  exactPositions?: boolean
  trendMode?: PropertyTrendMode
  vectors?: VectorSet
  lines3d?: boolean
  linesOrder?: LinesOrderMode
  elevationProp?: PropertyId
  elevationLog?: boolean
  lineFilter?: CategoryCode | null
  /** Odak görünümü; varsayılan açık, kapalıysa `odak=0` yazılır */
  focus?: boolean
  journeyId?: string | null
  journeyStep?: number
}

export const DEFAULT_AXES: Readonly<{ x: PropertyId; y: PropertyId; z: PropertyId }> = {
  x: 'atomic_radius',
  y: 'ionization_energy_1',
  z: 'en_pauling',
}

export const DEFAULT_COLOR_PROP: PropertyId = 'ionization_energy_1'
export const DEFAULT_ELEVATION_PROP: PropertyId = 'ionization_energy_1'

const SYMBOL_TO_Z = new Map(ELEMENTS.map((e) => [symbolKey(e.symbol), e.z]))
const Z_TO_SYMBOL = new Map(ELEMENTS.map((e) => [e.z, e.symbol]))
const PROPERTY_IDS = new Set<string>(PROPERTIES.map((p) => p.id))

/** Durumu sorgu dizgesine çevirir ("" ya da "?mercek=klasik&el=Au"). Sıra sabittir. */
export function buildSearch(s: ShareState): string {
  const p = new URLSearchParams()
  if (s.lens !== 'tower') p.set('mercek', LENS_SLUG[s.lens])
  if (s.lens === 'tower' && s.view && s.view !== 'oblique') p.set('bakis', VIEW_SLUG[s.view])
  if (s.lens === 'tower' && s.blockFocus) p.set('blok', s.blockFocus)
  if (s.lens === 'classic' && s.columns === 32) p.set('sutun', '32')
  if (s.lens === 'classic' && s.group3 !== 'iupac') p.set('grup3', s.group3)
  if (s.lens === 'property') {
    if (s.property3d) p.set('3b', '1')
    if (s.axisX !== DEFAULT_AXES.x) p.set('x', s.axisX)
    if (s.axisY !== DEFAULT_AXES.y) p.set('y', s.axisY)
    if (s.property3d && s.axisZ && s.axisZ !== DEFAULT_AXES.z) p.set('z', s.axisZ)
    if (s.xLog) p.set('logx', '1')
    if (s.yLog) p.set('logy', '1')
    if (s.property3d && s.zLog) p.set('logz', '1')
    if (s.exactPositions) p.set('gercek', '1')
    if (!s.property3d && s.trendMode && TREND_SLUG[s.trendMode]) p.set('egilim', TREND_SLUG[s.trendMode]!)
  }
  if (s.lens === 'similarity' && s.vectors === 'mat2vec') p.set('vektor', 'mat2vec')
  if (s.lens === 'lines') {
    if (s.lines3d) p.set('hat3b', '1')
    if (s.linesOrder === 'mendeleev') p.set('hat_sira', 'mendeleev')
    if (s.lines3d && s.elevationProp && s.elevationProp !== DEFAULT_ELEVATION_PROP) {
      p.set('yukseklik', s.elevationProp)
    }
    if (s.lines3d && s.elevationLog) p.set('yukseklik_log', '1')
    if (s.linesOrder !== 'mendeleev' && s.lineFilter) p.set('aile', s.lineFilter)
  }
  const color = COLOR_SLUG[s.color]
  if (color) p.set('renk', color)
  if (s.color === 'property' && s.colorProp && s.colorProp !== DEFAULT_COLOR_PROP) {
    p.set('renk_ozellik', s.colorProp)
  }
  if (s.color === 'property' && s.colorLog) p.set('renk_log', '1')
  if (s.color === 'phase' && Math.abs(s.phaseTempK - ROOM_TEMP_K) > 1e-9) {
    p.set('sicaklik', String(Math.round(s.phaseTempK * 100) / 100))
  }
  if (s.year !== null) p.set('zaman', String(s.year))
  if (s.showEstimates) p.set('tahmin', '1')
  if (s.relativity) p.set('gorelilik', '1')
  if (s.bridges) p.set('kopru', '1')
  if (s.focus === false) p.set('odak', '0')
  const symbol = s.selectedZ !== null ? Z_TO_SYMBOL.get(s.selectedZ) : undefined
  if (symbol) p.set('el', symbol)
  const cmpSymbol = s.compareZ != null ? Z_TO_SYMBOL.get(s.compareZ) : undefined
  if (symbol && cmpSymbol && s.compareZ !== s.selectedZ) p.set('karsilastir', cmpSymbol)
  if (s.journeyId) {
    p.set('kesif', s.journeyId)
    if (s.journeyStep && s.journeyStep > 0) p.set('adim', String(s.journeyStep + 1))
  }
  const out = p.toString()
  return out ? `?${out}` : ''
}

function parseElementParam(params: URLSearchParams, key: string): number | null {
  const raw = params.get(key)?.trim()
  if (!raw) return null
  if (/^\d+$/.test(raw)) {
    const z = Number(raw)
    return z >= 1 && z <= 118 ? z : null
  }
  return SYMBOL_TO_Z.get(symbolKey(raw)) ?? null
}

/** `el` parametresi: sembol (büyük/küçük harf duyarsız) ya da atom numarası. */
export function parseSelected(params: URLSearchParams): number | null {
  return parseElementParam(params, 'el')
}

export function parseCompare(params: URLSearchParams, selectedZ: number | null): number | null {
  if (selectedZ === null) return null
  const z = parseElementParam(params, 'karsilastir')
  return z !== null && z !== selectedZ ? z : null
}

export function parseAxis(params: URLSearchParams, key: 'x' | 'y' | 'z'): PropertyId {
  const raw = params.get(key)
  return raw && PROPERTY_IDS.has(raw) ? (raw as PropertyId) : DEFAULT_AXES[key]
}

export function parsePropertyId(params: URLSearchParams, key: string, fallback: PropertyId): PropertyId {
  const raw = params.get(key)
  return raw && PROPERTY_IDS.has(raw) ? (raw as PropertyId) : fallback
}

export function parseLens(params: URLSearchParams): LensId {
  const raw = params.get('mercek')
  return raw && raw in SLUG_TO_LENS ? SLUG_TO_LENS[raw]! : 'tower'
}

export function parseTowerView(params: URLSearchParams): TowerView {
  const raw = params.get('bakis')
  return raw && raw in SLUG_TO_VIEW ? SLUG_TO_VIEW[raw]! : 'oblique'
}

export function parseBlockFocus(params: URLSearchParams): BlockLetter | null {
  const raw = params.get('blok')
  return raw && BLOCK_SET.has(raw) ? (raw as BlockLetter) : null
}

export function parseColorMode(params: URLSearchParams): ColorMode {
  const raw = params.get('renk')
  return raw && raw in SLUG_TO_COLOR ? SLUG_TO_COLOR[raw]! : 'category'
}

export function parseTrendMode(params: URLSearchParams): PropertyTrendMode {
  const raw = params.get('egilim')
  return raw && raw in SLUG_TO_TREND ? SLUG_TO_TREND[raw]! : 'off'
}

export function parseLinesOrder(params: URLSearchParams): LinesOrderMode {
  return params.get('hat_sira') === 'mendeleev' ? 'mendeleev' : 'category'
}

export function parseCategory(params: URLSearchParams, key: string): CategoryCode | null {
  const raw = params.get(key)
  return raw && CATEGORY_SET.has(raw) ? (raw as CategoryCode) : null
}

export function parseVectors(params: URLSearchParams): VectorSet {
  return params.get('vektor') === 'mat2vec' ? 'mat2vec' : 'magpie'
}

export function parseBool(params: URLSearchParams, key: string): boolean {
  return params.get(key) === '1'
}
