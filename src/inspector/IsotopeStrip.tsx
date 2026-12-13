import rawIsotopes from '../data/isotopes.json'
import { tr } from '../i18n/tr.ts'
import type { ElementRecord, IsotopeRecord } from '../lib/data.ts'
import { formatNumber, trSentence } from '../lib/tr.ts'
import { formatAbundance, formatHalfLife, sourceInfo } from './format.ts'
import styles from './Inspector.module.css'
import { sourceHref } from '../lib/route.ts'

const ISOTOPES_BY_Z: ReadonlyMap<number, IsotopeRecord> = new Map(
  (rawIsotopes as unknown as readonly IsotopeRecord[]).map((r) => [r.z, r]),
)
const CIAAW_SOURCE_ID = 'ciaaw'
const SOURCE_SEP = ', '



interface IsotopeStripProps {
  element: ElementRecord
  onOpenSource?: (sourceId: string) => void
}

/**
 * Yatay, renksiz izotop şeridi (Aşama 5, G6; DESIGN.md §6.3).
 * Kararlı izotoplar doğal bolluk yüzdesiyle, radyoaktifler yarılanma süresiyle gösterilir.
 */
export function IsotopeStrip({ element, onOpenSource }: IsotopeStripProps) {
  const data = ISOTOPES_BY_Z.get(element.z)
  if (!data) return null

  const longest = data.longest_lived_radioactive
  const hasStable = data.stable.length > 0
  const hasNaturalRad = data.natural_radioactive.length > 0

  const renderSource = (sourceId: string) => {
    const src = sourceInfo(sourceId)
    if (onOpenSource) {
      return (
        <a
          href={sourceHref(sourceId)}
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
                  {formatAbundance(iso.abundance)}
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
                  {formatAbundance(iso.abundance)}
                </span>
                <span className={styles.isotopeMeta}>
                  {formatHalfLife(iso.half_life, iso.half_life_unit, null)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {longest ? (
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
          {longest.candidates.length > 1 ? (
            <p className={styles.note}>
              {tr.inspector.ciaawCandidatesPrefix} {longest.candidates.join(', ')}
            </p>
          ) : null}
        </div>
      ) : null}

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
    </div>
  )
}
