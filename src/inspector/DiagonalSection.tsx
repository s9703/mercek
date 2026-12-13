import { tr } from '../i18n/tr.ts'
import { DIAGONAL_BY_Z, ELEMENTS_BY_Z, type DepthMode, type DiagonalMetric, type ElementRecord } from '../lib/data.ts'
import { formatNumber, formatQuantity } from '../lib/tr.ts'
import { sourceInfo } from './format.ts'
import styles from './Inspector.module.css'

const STUDENT_METRICS: ReadonlySet<DiagonalMetric['id']> = new Set([
  'en_pauling',
  'covalent_radius',
  'ionic_radius',
])

const CHARGE_SUP: Readonly<Record<number, string>> = {
  1: '⁺',
  2: '²⁺',
  3: '³⁺',
  4: '⁴⁺',
}

function formatMetricCell(value: number, unit: string | null, metricId: DiagonalMetric['id']): string {
  const maxDigits = metricId === 'charge_radius_ratio' ? 3 : metricId === 'en_pauling' ? 2 : 1
  const opts: Intl.NumberFormatOptions = { maximumFractionDigits: maxDigits }
  return unit ? formatQuantity(value, unit, opts) : formatNumber(value, opts)
}

function formatIonComparison(
  sym1: string,
  ion1: { charge: number; coordination: string },
  sym2: string,
  ion2: { charge: number; coordination: string },
): string {
  const s1 = `${sym1}${CHARGE_SUP[ion1.charge] ?? ''} (${ion1.coordination})`
  const s2 = `${sym2}${CHARGE_SUP[ion2.charge] ?? ''} (${ion2.coordination})`
  return `${s1} / ${s2}`
}

interface DiagonalSectionProps {
  element: ElementRecord
  depth: DepthMode
  onSelect: (z: number) => void
  onOpenSource?: (sourceId: string) => void
}

/**
 * Çapraz ilişkiler (Li–Mg, Be–Al, B–Si; PRODUCT.md).
 * İlgili 6 elementten biri seçildiğinde çapraz ortağı, nitel özeti ve doğrulanmış
 * sayısal kıyaslama ölçütlerini (mendeleev / Shannon 1976) gösterir.
 */
export function DiagonalSection({ element, depth, onSelect, onOpenSource }: DiagonalSectionProps) {
  const entry = DIAGONAL_BY_Z.get(element.z)
  if (!entry) return null

  const { pair, partnerZ, isFirst } = entry
  const partner = ELEMENTS_BY_Z.get(partnerZ)
  if (!partner) return null

  const technical = depth === 'technical'
  const visibleMetrics = technical ? pair.metrics : pair.metrics.filter((m) => STUDENT_METRICS.has(m.id))
  const curIon = isFirst ? pair.ion1 : pair.ion2
  const partnerIon = isFirst ? pair.ion2 : pair.ion1
  const textSrc = sourceInfo(pair.source_id)
  const numSrc = sourceInfo('mendeleev')

  return (
    <section className={styles.section} aria-labelledby="inceleme-capraz" data-capraz-iliski="">
      <h3 id="inceleme-capraz">{tr.inspector.diagonalTitle}</h3>
      <div className={styles.diagonalPartnerRow}>
        <button type="button" className={styles.neighbor} onClick={() => onSelect(partner.z)}>
          <span className={styles.neighborSymbol} translate="no">
            {partner.symbol}
          </span>
          <span>{partner.name_tr}</span>
        </button>
      </div>
      <p className={styles.relativitySummary}>{technical ? pair.summary_technical_tr : pair.summary_student_tr}</p>

      <table className={styles.diagonalTable}>
        <thead>
          <tr>
            <th scope="col">{tr.inspector.diagonalPropertyCol}</th>
            <th scope="col" translate="no">
              {element.symbol}
            </th>
            <th scope="col" translate="no">
              {partner.symbol}
            </th>
          </tr>
        </thead>
        <tbody>
          {visibleMetrics.map((m) => {
            const curVal = isFirst ? m.v1 : m.v2
            const partnerVal = isFirst ? m.v2 : m.v1
            return (
              <tr key={m.id}>
                <th scope="row">{tr.inspector.diagonalMetrics[m.id]}</th>
                <td>{formatMetricCell(curVal, m.unit, m.id)}</td>
                <td>{formatMetricCell(partnerVal, m.unit, m.id)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {technical ? (
        <>
          <p className={styles.remark}>
            {tr.inspector.diagonalIonPrefix}{' '}
            <span translate="no">{formatIonComparison(element.symbol, curIon, partner.symbol, partnerIon)}</span>
          </p>
          <p className={styles.relativitySource}>
            <span>{tr.inspector.diagonalSourcePrefix}</span>
            {onOpenSource ? (
              <a
                href={`/yontem#kaynak-${pair.source_id}`}
                title={textSrc.title}
                onClick={(e) => {
                  e.preventDefault()
                  onOpenSource(pair.source_id)
                }}
              >
                {textSrc.name}
              </a>
            ) : (
              <span>{textSrc.name}</span>
            )}
            <span>({pair.locator})</span>
            {onOpenSource ? (
              <a
                href="/yontem#kaynak-mendeleev"
                title={numSrc.title}
                onClick={(e) => {
                  e.preventDefault()
                  onOpenSource('mendeleev')
                }}
              >
                {numSrc.name}
              </a>
            ) : (
              <span>{numSrc.name}</span>
            )}
          </p>
        </>
      ) : null}
    </section>
  )
}
