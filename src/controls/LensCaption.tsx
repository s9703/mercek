import { useLayoutEffect, useRef, type ReactNode } from 'react'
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
  children,
  onBottomChange,
}: {
  lens: LensId
  metric: PropertyId
  property3d?: boolean
  lines3d?: boolean
  similarityLoading?: boolean
  /** Açıklamanın altına eklenen içerik (ör. geçiş özeti) */
  children?: ReactNode
  /** Açıklamanın alt kenarı (px, görünüm alanının üstünden); sahne bunun altına sığdırılır */
  onBottomChange?: (bottom: number) => void
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !onBottomChange) return
    const measure = () => onBottomChange(Math.round(el.getBoundingClientRect().bottom))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => {
      observer.disconnect()
      onBottomChange(0)
    }
  }, [onBottomChange])
  return (
    <div className={styles.caption} ref={ref}>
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
      {children}
    </div>
  )
}
