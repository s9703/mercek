import rawIsotopes from '../data/isotopes.json'
import { tr } from '../i18n/tr.ts'
import type { DepthMode, ElementRecord, IsotopeRecord } from '../lib/data.ts'
import { NBSP, formatNumber, formatPercent, trSentence } from '../lib/tr.ts'
import { sourceInfo } from './format.ts'
import styles from './Inspector.module.css'

const ISOTOPES_BY_Z: ReadonlyMap<number, IsotopeRecord> = new Map(
  (rawIsotopes as unknown as readonly IsotopeRecord[]).map((r) => [r.z, r]),
)
const HALF_LIFE_UNITS: Readonly<Record<string, string>> = tr.inspector.halfLifeUnits
const CIAAW_SOURCE_ID = 'ciaaw'
const SOURCE_SEP = ', '

/** Yarılanma süresini Türkçe sayı ve birimle biçimler. */
function formatHalfLife(value: number | null, unit: string | null, rawText: string | null): string {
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
  const label = HALF_LIFE_UNITS[unit] ?? unit
  return `${formatNumber(value, { maximumFractionDigits: 3 })}${NBSP}${label}`
}

interface IsotopeStripProps {
  element: ElementRecord
  depth: DepthMode
  onOpenSource?: (sourceId: string) => void
}

/**
 * Yatay, renksiz izotop şeridi (Aşama 5, G6; DESIGN.md §6.3).
 * Kararlı izotoplar doğal bolluk yüzdesiyle, radyoaktifler yarılanma süresiyle gösterilir.
 */
export function IsotopeStrip({ element, depth, onOpenSource }: IsotopeStripProps) {
  const data = ISOTOPES_BY_Z.get(element.z)
  if (!data) return null

  const technical = depth === 'technical'
  const longest = data.longest_lived_radioactive
  const hasStable = data.stable.length > 0
  const hasNaturalRad = data.natural_radioactive.length > 0
  const showLongest = !hasStable || technical

  const renderSource = (sourceId: string) => {
    const src = sourceInfo(sourceId)
    if (onOpenSource) {
      return (
        <a
          href={`/yontem#kaynak-${sourceId}`}
          title={src.title}
          onClick={(e) => {
            e.preventDefault()
            onOpenSource(sourceId)
          }}
        >
          {src.name}
        </a>
      )
    }
    return src.name
  }

  return (
    <div className={styles.isotopeBlock} data-izotoplar="">
      {hasStable ? (
        <div className={styles.isotopeGroup}>
          <p className={styles.subLabel}>{tr.inspector.stableIsotopes}</p>
          <ul className={styles.isotopeStrip}>
            {data.stable.map((iso) => (
              <li key={iso.mass_number} className={styles.isotopeCell}>
                <span className={styles.isotopeNuclide} translate="no">
                  <sup>{iso.mass_number}</sup>
                  {element.symbol}
                </span>
                <span className={styles.isotopeMeta}>
                  {formatPercent(iso.abundance, { maximumFractionDigits: iso.abundance < 0.1 ? 3 : 2 })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className={styles.remark}>{tr.inspector.noStableIsotopes}</p>
      )}

      {hasNaturalRad ? (
        <div className={styles.isotopeGroup}>
          <p className={styles.subLabel}>{tr.inspector.naturalRadioactive}</p>
          <ul className={styles.isotopeStrip}>
            {data.natural_radioactive.map((iso) => (
              <li key={iso.mass_number} className={styles.isotopeCell} data-radyoaktif="true">
                <span className={styles.isotopeNuclide} translate="no">
                  <sup>{iso.mass_number}</sup>
                  {element.symbol}
                </span>
                <span className={styles.isotopeMeta}>
                  {formatPercent(iso.abundance, { maximumFractionDigits: iso.abundance < 0.1 ? 3 : 2 })}
                </span>
                <span className={styles.isotopeMeta}>
                  {formatHalfLife(iso.half_life, iso.half_life_unit, null)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {showLongest && longest ? (
        <div className={styles.isotopeGroup}>
          <p className={styles.subLabel}>
            {longest.source === 'ciaaw' ? tr.inspector.referenceIsotopeLabel : tr.inspector.longestLived}
          </p>
          <p className={styles.isotopeSummary}>
            <span className={styles.isotopeNuclide} translate="no">
              <sup>{longest.mass_number}</sup>
              {element.symbol}
            </span>
            <span className={styles.isotopeMeta}>
              {trSentence(tr.inspector.halfLifePrefix)} {formatHalfLife(longest.half_life, longest.half_life_unit, longest.half_life_text)}
            </span>
          </p>
          {technical && longest.candidates.length > 1 ? (
            <p className={styles.note}>
              {tr.inspector.ciaawCandidatesPrefix} {longest.candidates.join(', ')}
            </p>
          ) : null}
        </div>
      ) : null}

      {technical ? (
        <p className={styles.note}>
          {tr.inspector.knownIsotopesPrefix} {formatNumber(data.total_known)} ({renderSource(data.source)}
          {longest?.source === CIAAW_SOURCE_ID ? (
            <>
              {SOURCE_SEP}
              {renderSource(CIAAW_SOURCE_ID)}
            </>
          ) : null}
          )
        </p>
      ) : null}
    </div>
  )
}
