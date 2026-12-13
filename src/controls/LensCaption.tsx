import { useLayoutEffect, useRef, type ReactNode } from 'react'
import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import { metricCaptionName, type PropertyId } from '../lib/data.ts'
import styles from './LensCaption.module.css'

/**
 * Sol üstte kısa mercek açıklaması (karşılama metni değildir; PRODUCT.md "İlk 30 saniye"):
 * merceğin okunuşu, etkileşim ipucu, açık katmanların notları ve geçiş özeti.
 */
export function LensCaption({
  lens,
  metric,
  metricVisible = true,
  property3d = false,
  lines3d = false,
  similarityLoading = false,
  hint = null,
  notes = [],
  children,
  onBottomChange,
}: {
  lens: LensId
  metric: PropertyId
  /** Kutularda değer görünüyor mu; görünmüyorsa "Gösterilen değer" satırı yazılmaz */
  metricVisible?: boolean
  property3d?: boolean
  lines3d?: boolean
  similarityLoading?: boolean
  /** Sürükleme ve yakınlaştırma ipucu (3B sahnelerde) */
  hint?: string | null
  /** Açık katmanların ve seçeneklerin kısa notları (Zaman, Görelilik, Tahminler, Köprüler, 32 sütun) */
  notes?: readonly string[]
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
      {metricVisible && (lens === 'tower' || lens === 'classic' || lens === 'lines') && (
        <p className={styles.line}>
          {tr.layers.metricValuePrefix} {metricCaptionName(metric)}
        </p>
      )}
      {hint ? <p className={styles.line}>{hint}</p> : null}
      {notes.map((note) => (
        <p key={note} className={styles.line} data-katman-notu="">
          {note}
        </p>
      ))}
      {children}
    </div>
  )
}
