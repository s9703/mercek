import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import type { PropertyId } from '../lib/data.ts'
import { trSentence } from '../lib/tr.ts'
import styles from './LensCaption.module.css'

/**
 * Sol üstte tek satırlık mercek açıklaması (karşılama metni değildir; PRODUCT.md "İlk 30 saniye").
 */
export function LensCaption({
  lens,
  metric,
  property3d = false,
  lines3d = false,
  similarityLoading = false,
}: {
  lens: LensId
  metric: PropertyId
  property3d?: boolean
  lines3d?: boolean
  similarityLoading?: boolean
}) {
  return (
    <div className={styles.caption}>
      {lens === 'tower' && <p className={styles.line}>{tr.tower.caption}</p>}
      {lens === 'tower' && <p className={styles.line}>{tr.tower.anomalyLegend}</p>}
      {lens === 'property' && (
        <p className={styles.line}>{property3d ? tr.propertySpace.caption3d : tr.propertySpace.caption}</p>
      )}
      {lens === 'similarity' && (
        <p className={styles.line}>{similarityLoading ? tr.similarity.loading : tr.similarity.caption}</p>
      )}
      {lens === 'similarity' && !similarityLoading && (
        <p className={styles.line}>{tr.similarity.captionTechnical}</p>
      )}
      {lens === 'lines' && <p className={styles.line}>{lines3d ? tr.lines.caption3d : tr.lines.caption2d}</p>}
      {(lens === 'tower' || lens === 'classic' || lens === 'lines') && (
        <p className={styles.line}>
          {tr.layers.metricValuePrefix} {trSentence(tr.properties[metric])}
        </p>
      )}
    </div>
  )
}
