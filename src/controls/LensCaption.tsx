import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import type { DepthMode, PropertyId } from '../lib/data.ts'
import styles from './LensCaption.module.css'

/**
 * Sol üstte tek satırlık mercek açıklaması (karşılama metni değildir; PRODUCT.md "İlk 30 saniye").
 * Teknik modda gösterilen örnek değerin adı ve kulede sapma işaretinin anlamı eklenir.
 */
export function LensCaption({ lens, depth, metric }: { lens: LensId; depth: DepthMode; metric: PropertyId }) {
  const technical = depth === 'technical'
  return (
    <div className={styles.caption}>
      {lens === 'tower' && <p className={styles.line}>{technical ? tr.tower.captionTechnical : tr.tower.caption}</p>}
      {lens === 'tower' && technical && <p className={styles.line}>{tr.tower.anomalyLegend}</p>}
      {lens === 'property' && <p className={styles.line}>{tr.propertySpace.caption}</p>}
      {lens === 'similarity' && <p className={styles.line}>{tr.similarity.caption}</p>}
      {lens === 'similarity' && technical && <p className={styles.line}>{tr.similarity.captionTechnical}</p>}
      {technical && (lens === 'tower' || lens === 'classic') && (
        <p className={styles.line}>
          {tr.depth.technicalValuePrefix} {tr.properties[metric]}
        </p>
      )}
    </div>
  )
}
