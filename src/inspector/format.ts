import rawSources from '../data/sources.json'
import { tr } from '../i18n/tr.ts'
import { absentReasonLabel, type ElementRecord, type ScientificValue } from '../lib/data.ts'
import { shellCounts } from '../lib/electrons.ts'
import {
  NBSP,
  formatNumber,
  formatPercent,
  formatQuantity,
  formatScientific,
  formatScientificSignificant,
  trSentence,
} from '../lib/tr.ts'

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
 * Paneldeki değer metni (tek teknik standart). Sıcaklıklar K ve yanında °C olarak gösterilir.
 * Kaynak ondalık basamak sayısı (precision) varsa sondaki anlamlı sıfırlar korunur.
 * Tahmini değerler yalnızca "Tahminler" anahtarı açıkken görünür.
 */
export function formatPanelValue(
  val: ScientificValue,
  showEstimates = false,
  decimals?: number,
): string {
  if (val.status === 'absent' || val.value === null) return tr.element.noDataDash
  if (val.status === 'estimated' && !showEstimates) return tr.element.noDataDash
  if (val.unit === 'K') {
    const celsius = formatQuantity(val.value - KELVIN_OFFSET, '°C', { maximumFractionDigits: 1 })
    return `${formatQuantity(val.value, 'K', { maximumFractionDigits: 2 })} (${celsius})`
  }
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

/**
 * Değerin yanındaki durum notu: her durum açıkça belirtilir; tahmini değerler kapalıyken gizli yazar.
 */
export function statusNote(val: ScientificValue, showEstimates = false): string | null {
  if (val.status === 'estimated') {
    return showEstimates ? tr.status.estimated : tr.propertySpace.hiddenEstimate
  }
  if (val.status === 'absent' || val.value === null) return absentReasonLabel(val)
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
  return trSentence(text)
}

/** Kabuklardaki elektron sayılarının yazılı karşılığı (kabuk diyagramının erişilebilir adı ve görünür metni). */
export function shellCountsText(element: ElementRecord): string {
  return `${tr.inspector.shellsCounts} ${shellCounts(element)
    .map((n) => formatNumber(n))
    .join(', ')}`
}

const HALF_LIFE_UNITS: Readonly<Record<string, string>> = tr.inspector.halfLifeUnits

/** mendeleev yarılanma süresi birimlerinden 10¹⁵ yıl ve üstü: birim → 10'un kuvveti */
const HUGE_YEAR_EXPONENT: Readonly<Record<string, number>> = { Pyear: 15, Eyear: 18, Zyear: 21, Yyear: 24 }

/** Yarılanma süresini Türkçe sayı ve birimle biçimler. */
export function formatHalfLife(value: number | null, unit: string | null, rawText: string | null): string {
  if (rawText) {
    // CIAAW biçimi: "80(60) s", "4.21(16) Ma", "15.7(4) Ma" → Türkçe ondalık + birim
    const cleaned = rawText.replace(/\([^)]+\)/g, '').trim()
    const match = /^(\d+(?:\.\d+)?)\s*(Ma|ka|a|d|h|min|s|ms)$/.exec(cleaned)
    if (match) {
      const n = Number(match[1])
      const unitMap: Readonly<Record<string, string>> = {
        ms: tr.inspector.halfLifeUnits.msec,
        s: tr.inspector.halfLifeUnits.sec,
        min: tr.inspector.halfLifeUnits.minute,
        h: tr.inspector.halfLifeUnits.hour,
        d: tr.inspector.halfLifeUnits.day,
        a: tr.inspector.halfLifeUnits.year,
        ka: tr.inspector.halfLifeUnits.kyear,
        Ma: tr.inspector.halfLifeUnits.Myear,
      }
      return `${formatNumber(n, { maximumFractionDigits: 3 })}${NBSP}${unitMap[match[2]!] ?? match[2]}`
    }
    return rawText
  }
  if (value === null || !unit) return tr.element.noDataDash
  // 10¹⁵ yıl ve üstü bilimsel gösterimle yazılır ("2,25 × 10²⁴ yıl"; AGENTS.md §5):
  // katrilyon, kentilyon gibi sayı adları okurun çoğuna yabancıdır.
  const yearExp = HUGE_YEAR_EXPONENT[unit]
  if (yearExp !== undefined) {
    return `${formatScientificSignificant(value * 10 ** yearExp)}${NBSP}${tr.inspector.halfLifeUnits.year}`
  }
  const label = HALF_LIFE_UNITS[unit] ?? unit
  return `${formatNumber(value, { maximumFractionDigits: 3 })}${NBSP}${label}`
}

/** Doğal bolluk yüzdesi. Çok küçük bolluklar anlamlı basamakla yazılır: ³He "%0,0002" (sıfıra yuvarlanmaz). */
export function formatAbundance(abundance: number): string {
  if (abundance > 0 && abundance < 0.001) return formatPercent(abundance, { maximumSignificantDigits: 2 })
  return formatPercent(abundance, { maximumFractionDigits: abundance < 0.1 ? 3 : 2 })
}
