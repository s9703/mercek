import rawSources from '../data/sources.json'
import { tr } from '../i18n/tr.ts'
import { absentReasonLabel, formatPropertyShort, type DepthMode, type ScientificValue } from '../lib/data.ts'
import { NBSP, formatNumber, formatQuantity, formatScientific, trUpper } from '../lib/tr.ts'

/** İnceleme panelinin saf biçimleme yardımcıları (docs/plan/ASAMA-5.md M4). */

export type ConfigPart = { kind: 'core'; text: string } | { kind: 'subshell'; n: number; letter: string; electrons: number }

/** "[Ar] 3d6 4s2" → çekirdek ve alt kabuk parçaları (üst simgeli yazım için). */
export function configParts(text: string): ConfigPart[] {
  return text
    .trim()
    .split(/\s+/)
    .map((token): ConfigPart => {
      const m = /^(\d+)([spdfg])(\d+)$/.exec(token)
      if (!m) return { kind: 'core', text: token }
      return { kind: 'subshell', n: Number(m[1]), letter: m[2]!, electrons: Number(m[3]) }
    })
}

const KELVIN_OFFSET = 273.15

/**
 * Paneldeki değer metni. Sıcaklık Öğrenci modunda °C, Teknik modda K ve yanında °C
 * (TERIMLER.md §5). Teknik modda kaynak ondalık basamak sayısı (precision) varsa
 * sondaki anlamlı sıfırlar korunur. Tahmini değerler yalnızca Teknik modda anahtar açıkken görünür.
 */
export function formatPanelValue(
  val: ScientificValue,
  depth: DepthMode,
  showEstimates = false,
  decimals?: number,
): string {
  if (val.status === 'absent' || val.value === null) return tr.element.noDataDash
  if (val.status === 'estimated' && !(depth === 'technical' && showEstimates)) return tr.element.noDataDash
  if (val.unit === 'K') {
    const celsius = formatQuantity(val.value - KELVIN_OFFSET, '°C', { maximumFractionDigits: 1 })
    if (depth === 'student') return celsius
    return `${formatQuantity(val.value, 'K', { maximumFractionDigits: 2 })} (${celsius})`
  }
  if (depth === 'technical') {
    const abs = Math.abs(val.value)
    if (abs > 0 && abs < 0.01) {
      const sci = formatScientific(val.value, 3)
      return val.unit ? `${sci}${NBSP}${val.unit}` : sci
    }
    if (decimals !== undefined) {
      const opts: Intl.NumberFormatOptions = {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }
      return val.unit ? formatQuantity(val.value, val.unit, opts) : formatNumber(val.value, opts)
    }
    const opts: Intl.NumberFormatOptions = { maximumFractionDigits: 6 }
    return val.unit ? formatQuantity(val.value, val.unit, opts) : formatNumber(val.value, opts)
  }
  return formatPropertyShort(val)
}

/**
 * Değerin yanındaki durum notu. Öğrenci modunda yalnızca ölçüm olmayanlar işaretlenir;
 * Teknik modda her durum yazılır. Tahmini değerler anahtar kapalıyken gizli belirtilir.
 */
export function statusNote(val: ScientificValue, depth: DepthMode, showEstimates = false): string | null {
  if (val.status === 'estimated') {
    return depth === 'technical' && showEstimates ? tr.status.estimated : tr.propertySpace.hiddenEstimate
  }
  if (val.status === 'absent' || val.value === null) return absentReasonLabel(val)
  if (val.status === 'measured' && depth === 'student') return null
  return tr.status[val.status]
}

interface SourceRecord {
  id: string
  name: string
  url: string
  citation: string
}

const SOURCES = new Map((rawSources as unknown as SourceRecord[]).map((s) => [s.id, s]))

const SHORT: Readonly<Record<string, string>> = tr.sourceShort

/**
 * Kaynak kimliğinin paneldeki kısa adı, tam adı ve bağlantısı; bilinmeyen kimlik olduğu gibi döner.
 */
export function sourceInfo(id: string): { name: string; title: string; url: string | null } {
  const s = SOURCES.get(id)
  if (!s) return { name: id, title: id, url: null }
  return { name: SHORT[id] ?? s.name, title: s.citation, url: s.url }
}

/** Cümle içi yazılmış terimi etiket olarak büyük harfle başlatır (Türkçe kurallarıyla: "ışık" → "Işık"). */
export function sentenceCase(text: string): string {
  return text ? trUpper(text.charAt(0)) + text.slice(1) : text
}
