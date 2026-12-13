import { tr } from '../i18n/tr.ts'
import { RELATIVITY_CARDS_BY_Z, type DepthMode, type ElementRecord, type RelativityClaim } from '../lib/data.ts'
import { NBSP, formatNumber, formatQuantity, trSentence } from '../lib/tr.ts'
import { sourceInfo } from './format.ts'
import styles from './Inspector.module.css'

const KELVIN_OFFSET = 273.15
const NEVER_MEASURED_Z = new Set([112, 118])

function formatClaimValue(claim: RelativityClaim, depth: DepthMode): string {
  const unc = claim.uncertainty !== null ? `±${formatNumber(claim.uncertainty, { maximumFractionDigits: 2 })}` : ''
  if (claim.unit === 'K') {
    const celsius = formatQuantity(claim.value - KELVIN_OFFSET, '°C', { maximumFractionDigits: 0 })
    if (depth === 'student') {
      return claim.uncertainty !== null
        ? `${formatNumber(claim.value - KELVIN_OFFSET, { maximumFractionDigits: 0 })}${unc}${NBSP}°C`
        : celsius
    }
    return `${formatNumber(claim.value, { maximumFractionDigits: 2 })}${unc}${NBSP}K (${celsius})`
  }
  return `${formatNumber(claim.value, { maximumFractionDigits: 2 })}${unc}${NBSP}${claim.unit}`
}

interface RelativitySectionProps {
  element: ElementRecord
  depth: DepthMode
  onOpenSource?: (sourceId: string) => void
}

/**
 * Görelilik vaka kartları (Aşama 5, G7–G8; DESIGN.md §6.3).
 * Yalnızca veri hattından doğrulanarak geçmiş kartları (Au, Hg, Cn, Og) gösterir.
 */
export function RelativitySection({ element, depth, onOpenSource }: RelativitySectionProps) {
  const cards = RELATIVITY_CARDS_BY_Z.get(element.z)
  if (!cards || cards.length === 0) return null

  const technical = depth === 'technical'
  const summaryMap = tr.inspector.relativitySummaries as Readonly<
    Record<number, { student: string; technical: string }>
  >
  const summary = summaryMap[element.z]
  const claimLabels = tr.inspector.relativityClaims as Readonly<Record<string, string>>

  return (
    <section className={styles.section} aria-labelledby="inceleme-gorelilik" data-gorelilik-kart="">
      <h3 id="inceleme-gorelilik">{tr.inspector.relativity}</h3>
      {summary ? <p className={styles.relativitySummary}>{technical ? summary.technical : summary.student}</p> : null}
      {NEVER_MEASURED_Z.has(element.z) ? <p className={styles.remark}>{tr.inspector.relativityNoMeasurement}</p> : null}

      {cards.map((card) => {
        const src = sourceInfo(card.source_id)
        return (
          <div key={card.id} className={styles.relativityCard}>
            <dl className={styles.list}>
              {card.claims.map((claim) => (
                <div key={claim.id} className={styles.row}>
                  <dt>{claimLabels[claim.id] ?? claim.id}</dt>
                  <dd>
                    <span>{formatClaimValue(claim, depth)}</span>
                    <span className={styles.note}>
                      {trSentence(tr.status[claim.status])}
                      {technical ? ` (${claim.locator})` : null}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className={styles.relativitySource}>
              {onOpenSource ? (
                <a
                  href={`/yontem#kaynak-${card.source_id}`}
                  title={src.title}
                  onClick={(e) => {
                    e.preventDefault()
                    onOpenSource(card.source_id)
                  }}
                >
                  {src.name}
                </a>
              ) : (
                src.name
              )}{' '}
              <a href={`https://doi.org/${card.doi}`} target="_blank" rel="noreferrer">
                {tr.inspector.relativityDoiPrefix} {card.doi}
              </a>
            </p>
          </div>
        )
      })}
    </section>
  )
}
