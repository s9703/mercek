import type { LensId } from '../App.tsx'
import type { TowerView } from '../lenses/tower.ts'
import { ELEMENTS, PROPERTIES, type ClassicColumns, type Group3Option, type PropertyId } from './data.ts'
import type { ColorMode } from './palette.ts'
import { ROOM_TEMP_K } from './phase.ts'

/**
 * Paylaşılabilir bağlantı: sahnenin durumu adres çubuğuna yazılır ve açılışta okunur.
 * Varsayılan değerler yazılmaz; yalın açılış "/" olarak kalır. Parametre adları Türkçedir.
 */

export const LENS_SLUG: Readonly<Record<LensId, string>> = {
  tower: 'kule',
  property: 'ozellik',
  similarity: 'benzerlik',
  classic: 'klasik',
  lines: 'hatlar',
}

const VIEW_SLUG: Readonly<Record<TowerView, string>> = {
  front: 'onden',
  oblique: 'egik',
  side: 'yandan',
  top: 'ustten',
}

const COLOR_SLUG: Readonly<Record<ColorMode, string | null>> = {
  category: null,
  block: 'blok',
  property: 'ozellik',
  phase: 'faz',
}

export interface ShareState {
  lens: LensId
  /** Kulede hazır bakış; serbest döndürmede null (yazılmaz) */
  view: TowerView | null
  color: ColorMode
  phaseTempK: number
  /** Zaman katmanı açıksa yıl */
  year: number | null
  relativity: boolean
  columns: ClassicColumns
  group3: Group3Option
  selectedZ: number | null
  axisX: PropertyId
  axisY: PropertyId
}

export const DEFAULT_AXES: Readonly<{ x: PropertyId; y: PropertyId }> = {
  x: 'atomic_radius',
  y: 'ionization_energy_1',
}

/**
 * Element sembolleri Latin harflidir ve Türkçe kurala göre küçültülmemelidir: "I" (iyot) Türkçede
 * "ı" olur. Bu yüzden burada bilerek İngilizce yerel ayar kullanılır (yalnızca sembol karşılaştırması).
 */
const symbolKey = (symbol: string) => symbol.toLocaleLowerCase('en-US')
const SYMBOL_TO_Z = new Map(ELEMENTS.map((e) => [symbolKey(e.symbol), e.z]))
const Z_TO_SYMBOL = new Map(ELEMENTS.map((e) => [e.z, e.symbol]))
const PROPERTY_IDS = new Set<string>(PROPERTIES.map((p) => p.id))

/** Durumu sorgu dizgesine çevirir ("" ya da "?mercek=klasik&el=Au"). Sıra sabittir. */
export function buildSearch(s: ShareState): string {
  const p = new URLSearchParams()
  if (s.lens !== 'tower') p.set('mercek', LENS_SLUG[s.lens])
  if (s.lens === 'tower' && s.view && s.view !== 'oblique') p.set('bakis', VIEW_SLUG[s.view])
  if (s.lens === 'classic' && s.columns === 32) p.set('sutun', '32')
  if (s.lens === 'classic' && s.group3 !== 'iupac') p.set('grup3', s.group3)
  if (s.lens === 'property' && s.axisX !== DEFAULT_AXES.x) p.set('x', s.axisX)
  if (s.lens === 'property' && s.axisY !== DEFAULT_AXES.y) p.set('y', s.axisY)
  const color = COLOR_SLUG[s.color]
  if (color) p.set('renk', color)
  if (s.color === 'phase' && Math.abs(s.phaseTempK - ROOM_TEMP_K) > 1e-9) {
    p.set('sicaklik', String(Math.round(s.phaseTempK * 100) / 100))
  }
  if (s.year !== null) p.set('zaman', String(s.year))
  if (s.relativity) p.set('gorelilik', '1')
  const symbol = s.selectedZ !== null ? Z_TO_SYMBOL.get(s.selectedZ) : undefined
  if (symbol) p.set('el', symbol)
  const out = p.toString()
  return out ? `?${out}` : ''
}

/** `el` parametresi: sembol (büyük/küçük harf duyarsız) ya da atom numarası. */
export function parseSelected(params: URLSearchParams): number | null {
  const raw = params.get('el')?.trim()
  if (!raw) return null
  if (/^\d+$/.test(raw)) {
    const z = Number(raw)
    return z >= 1 && z <= 118 ? z : null
  }
  return SYMBOL_TO_Z.get(symbolKey(raw)) ?? null
}

export function parseAxis(params: URLSearchParams, key: 'x' | 'y'): PropertyId {
  const raw = params.get(key)
  return raw && PROPERTY_IDS.has(raw) ? (raw as PropertyId) : DEFAULT_AXES[key]
}
