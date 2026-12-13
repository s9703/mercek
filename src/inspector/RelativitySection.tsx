import { tr } from '../i18n/tr.ts'
import { RELATIVITY_CARDS_BY_Z, type ElementRecord, type RelativityClaim } from '../lib/data.ts'
import { NBSP, formatNumber, formatQuantity, trSentence } from '../lib/tr.ts'
import { sourceInfo } from './format.ts'
import styles from './Inspector.module.css'
import { sourceHref } from '../lib/route.ts'

const KELVIN_OFFSET = 273.15
const NEVER_MEASURED_Z = new Set([112, 118])

function formatClaimValue(claim: RelativityClaim): string {
  const unc = claim.uncertainty !== null ? `±${formatNumber(claim.uncertainty, { maximumFractionDigits: 2 })}` : ''
  if (claim.unit === 'K') {
    const celsius = formatQuantity(claim.value - KELVIN_OFFSET, '°C', { maximumFractionDigits: 0 })
    return `${formatNumber(claim.value, { maximumFractionDigits: 2 })}${unc}${NBSP}K (${celsius})`
  }
  return `${formatNumber(claim.value, { maximumFractionDigits: 2 })}${unc}${NBSP}${claim.unit}`
}

interface RelativitySectionProps {
  element: ElementRecord
  onOpenSource?: (sourceId: string) => void
}

/**
 * Görelilik vaka kartları (Aşama 5, G7–G8; DESIGN.md §6.3).
 * Yalnızca veri hattından doğrulanarak geçmiş kartları (Au, Hg, Cn, Og) gösterir.
 */
export function RelativitySection({ element, onOpenSource }: RelativitySectionProps) {
  const cards = RELATIVITY_CARDS_BY_Z.get(element.z)
  if (!cards || cards.length === 0) return null

  const summaryMap = tr.inspector.relativitySummaries as Readonly<
    Record<number, { technical: string }>
  >
  const summary = summaryMap[element.z]
  const claimLabels = tr.inspector.relativityClaims as Readonly<Record<string, string>>

  return (
    <section className={styles.section} aria-labelledby="inceleme-gorelilik" data-gorelilik-kart="">
      <h3 id="inceleme-gorelilik">{tr.inspector.relativity}</h3>
      {summary ? <p className={styles.relativitySummary}>{summary.technical}</p> : null}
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
                    <span>{formatClaimValue(claim)}</span>
                    <span className={styles.note}>
                      {trSentence(tr.status[claim.status])}
                      {tr.inspector.locatorSep} {claim.locator}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className={styles.relativitySource}>
              {onOpenSource ? (
                <a
                  href={sourceHref(card.source_id)}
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
