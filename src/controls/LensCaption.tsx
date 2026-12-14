import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import { metricCaptionName, type PropertyId } from '../lib/data.ts'
import type { Journey } from '../lib/journeys.ts'
import type { LinesOrderMode } from '../lib/urlState.ts'
import styles from './LensCaption.module.css'

export interface ActiveJourneyState {
  journey: Journey
  stepIndex: number
  onPrev: () => void
  onNext: () => void
  onClose: () => void
}

/**
 * Sol üstte marka ve kısa mercek açıklaması (PRODUCT.md "İlk 30 saniye"):
 * açılışta tek satırlık temel okunuş görünür; ikincil notlar ve sürükleme ipucu
 * "Ayrıntı" düğmesiyle isteğe bağlı açılır, aktif katman notları ve geçiş özeti her zaman görünür.
 */
export function LensCaption({
  lens,
  metric,
  metricVisible = true,
  property3d = false,
  lines3d = false,
  linesOrder = 'category',
  similarityLoading = false,
  hint = null,
  notes = [],
  activeJourney = null,
  legend = null,
  children,
  onBottomChange,
  onCornerChange,
}: {
  lens: LensId
  metric: PropertyId
  /** Kutularda değer görünüyor mu; görünmüyorsa "Gösterilen değer" satırı yazılmaz */
  metricVisible?: boolean
  property3d?: boolean
  lines3d?: boolean
  linesOrder?: LinesOrderMode
  similarityLoading?: boolean
  /** Sürükleme ve yakınlaştırma ipucu (3B sahnelerde) */
  hint?: string | null
  /** Açık katmanların ve seçeneklerin kısa notları (Zaman, Görelilik, Tahminler, Köprüler, 32 sütun) */
  notes?: readonly string[]
  /** Etkin rehberli keşif adımı */
  activeJourney?: ActiveJourneyState | null
  /** Başlığın altında her zaman görünen renk lejandı (kategori veya blok kipi) */
  legend?: ReadonlyArray<{ key: string; label: string; swatch: { kind: 'kategori' | 'blok'; code: string } }> | null
  /** Açıklamanın altına eklenen içerik (ör. geçiş özeti) */
  children?: ReactNode
  /** Açıklamanın alt kenarı (px, görünüm alanının üstünden); sahne bunun altına sığdırılır */
  onBottomChange?: (bottom: number) => void
  /**
   * Başlığın sahnede kapladığı sol üst köşe: yazı bloğu ve (varsa) dar lejant sütunu ayrı dikdörtgenlerdir
   * (sağ ve alt kenar, px). Kulenin eğik bakışında sığdırma bu köşeleri boş bırakır.
   */
  onCornerChange?: (rects: ReadonlyArray<{ right: number; bottom: number }>) => void
}) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !onBottomChange) return
    const measure = () => {
      const rect = el.getBoundingClientRect()
      onBottomChange(Math.round(rect.bottom))
      if (onCornerChange) {
        const legendEl = el.querySelector<HTMLElement>('[data-lejant]')
        if (legendEl) {
          const lr = legendEl.getBoundingClientRect()
          onCornerChange([
            { right: Math.round(rect.right), bottom: Math.round(lr.top) },
            { right: Math.round(lr.right), bottom: Math.round(lr.bottom) },
          ])
        } else {
          onCornerChange([{ right: Math.round(rect.right), bottom: Math.round(rect.bottom) }])
        }
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => {
      observer.disconnect()
      onBottomChange(0)
      onCornerChange?.([])
    }
  }, [onBottomChange, onCornerChange])

  const primaryLine =
    lens === 'tower'
      ? tr.tower.caption
      : lens === 'property'
        ? property3d
          ? tr.propertySpace.caption3d
          : tr.propertySpace.caption
        : lens === 'similarity'
          ? similarityLoading
            ? tr.similarity.loading
            : tr.similarity.caption
          : lens === 'lines'
            ? linesOrder === 'mendeleev'
              ? lines3d
                ? tr.lines.captionMendeleev3d
                : tr.lines.captionMendeleev2d
              : lines3d
                ? tr.lines.caption3d
                : tr.lines.caption2d
            : null

  const secondaryLines: string[] = []
  if (lens === 'tower') secondaryLines.push(tr.tower.anomalyLegend)
  if (lens === 'similarity' && !similarityLoading) secondaryLines.push(tr.similarity.captionTechnical)
  if (metricVisible && (lens === 'tower' || lens === 'classic' || lens === 'lines')) {
    secondaryLines.push(`${tr.layers.metricValuePrefix} ${metricCaptionName(metric)}`)
  }
  if (hint) secondaryLines.push(hint)

  const journeyStep = activeJourney ? activeJourney.journey.steps[activeJourney.stepIndex] : null

  return (
    <div className={styles.caption} ref={ref}>
      <p className={styles.brand}>{tr.captionUi.brand}</p>
      <div className={styles.brandRow}>
        <p className={styles.lensTag}>{tr.lenses[lens]}</p>
        {secondaryLines.length > 0 && (
          <button
            type="button"
            className={styles.detailToggle}
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((prev) => !prev)}
          >
            {detailsOpen ? tr.captionUi.hideDetails : tr.captionUi.showDetails}
          </button>
        )}
      </div>

      {primaryLine && <p className={styles.line}>{primaryLine}</p>}

      {detailsOpen &&
        secondaryLines.map((line) => (
          <p key={line} className={styles.line}>
            {line}
          </p>
        ))}

      {notes.map((note) => (
        <p key={note} className={styles.line} data-katman-notu="">
          {note}
        </p>
      ))}

      {activeJourney && journeyStep && (
        <section className={styles.journeyBox} aria-label={activeJourney.journey.title} data-kesif-adim="">
          <div className={styles.journeyHead}>
            <span className={styles.journeyTitle}>
              {tr.journeys.stepPrefix} {activeJourney.stepIndex + 1}/{activeJourney.journey.steps.length}:{' '}
              {journeyStep.title}
            </span>
            <div className={styles.journeyNav}>
              <button
                type="button"
                className={styles.journeyBtn}
                disabled={activeJourney.stepIndex === 0}
                onClick={activeJourney.onPrev}
              >
                {tr.journeys.prev}
              </button>
              <button
                type="button"
                className={styles.journeyBtn}
                disabled={activeJourney.stepIndex >= activeJourney.journey.steps.length - 1}
                onClick={activeJourney.onNext}
              >
                {tr.journeys.next}
              </button>
              <button type="button" className={styles.journeyBtn} onClick={activeJourney.onClose}>
                {tr.journeys.close}
              </button>
            </div>
          </div>
          <p className={styles.journeyBody}>{journeyStep.body}</p>
        </section>
      )}

      {children}

      {legend && legend.length > 0 ? (
        <ul className={styles.legend} aria-label={tr.layers.colorLegendLabel} data-lejant="">
          {legend.map((item) => (
            <li key={item.key} className={styles.legendItem}>
              <span
                className={styles.legendSwatch}
                style={{
                  backgroundColor:
                    item.swatch.kind === 'kategori'
                      ? `var(--kat-${item.swatch.code}-cizgi)`
                      : `var(--blok-${item.swatch.code}-cizgi)`,
                }}
                aria-hidden="true"
              />
              {item.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
