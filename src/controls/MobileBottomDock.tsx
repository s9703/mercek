import { useEffect, useLayoutEffect, useRef, type ReactNode, type Ref } from 'react'
import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import styles from './MobileBottomDock.module.css'

export type MobileSheet = 'options' | 'layers' | null

const LENSES: readonly LensId[] = ['tower', 'property', 'similarity', 'classic', 'lines']

interface MobileBottomDockProps {
  /** Alt çubuğun yüksekliği ölçülür; inceleme sayfası ve sahne bunun üstünde kalır. */
  ref?: Ref<HTMLElement>
  lens: LensId
  sheet: MobileSheet
  onSheetChange: (next: MobileSheet) => void
  onLensChange: (lens: LensId) => void
  captionText: string
  layersActive: boolean
  iupacFallbackToLuLr: boolean
  /** Açık Seçenek/Katman sayfasının yüksekliği (kapalıyken 0); sahne bunun üstüne sığdırılır. */
  onSheetHeightChange?: (height: number) => void
  /** Merceğe özgü seçenekler (bakış, sütun, eksenler, vektör, hatlar; LensOptions.tsx) */
  lensOptions: ReactNode
  /** Katmanlar alt sayfası içeriği (ColorPanel embedded) */
  layersContent: ReactNode
}

/**
 * Küçük ekranlar (≤ 860 px) için başparmak bölgesinde sabit alt çubuk ve canlı yarım sayfalar.
 * Mercek geçişi tek dokunuşla yapılır; Seçenek ve Katman sayfaları sahnenin üst yarısını canlı bırakır.
 */
export function MobileBottomDock({
  ref,
  lens,
  sheet,
  onSheetChange,
  onLensChange,
  captionText,
  layersActive,
  iupacFallbackToLuLr,
  lensOptions,
  layersContent,
  onSheetHeightChange,
}: MobileBottomDockProps) {
  const railRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLElement>(null)

  // Sayfa açıkken yüksekliği bildirilir; inceleme sayfasında olduğu gibi sahne kalan alana sığar.
  useLayoutEffect(() => {
    const el = sheetRef.current
    if (!onSheetHeightChange) return
    if (sheet === null || !el) {
      onSheetHeightChange(0)
      return
    }
    const report = () => onSheetHeightChange(Math.round(el.getBoundingClientRect().height))
    report()
    const observer = new ResizeObserver(report)
    observer.observe(el)
    return () => observer.disconnect()
  }, [sheet, onSheetHeightChange])
  useEffect(() => () => onSheetHeightChange?.(0), [onSheetHeightChange])

  // Etkin mercek düğmesi şeridin görünen kısmında tutulur (dar ekranda "Hatlar" sağda kalabilir).
  useEffect(() => {
    const rail = railRef.current
    const btn = rail?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!rail || !btn) return
    const r = rail.getBoundingClientRect()
    const b = btn.getBoundingClientRect()
    if (b.left < r.left) rail.scrollLeft += b.left - r.left
    else if (b.right > r.right) rail.scrollLeft += b.right - r.right
  }, [lens])

  const toggleSheet = (target: Exclude<MobileSheet, null>) => {
    onSheetChange(sheet === target ? null : target)
  }

  return (
    <div className={styles.dockWrap}>
      {sheet !== null && (
        <section
          ref={sheetRef}
          className={styles.sheet}
          aria-label={sheet === 'options' ? tr.mobile.optionsTitle : tr.mobile.layersTitle}
        >
          <div className={styles.sheetHeader}>
            <h2 className={styles.sheetTitle}>
              {sheet === 'options' ? tr.mobile.optionsTitle : tr.mobile.layersTitle}
            </h2>
            <button type="button" className={styles.sheetClose} onClick={() => onSheetChange(null)}>
              {tr.mobile.closeSheet}
            </button>
          </div>

          <div className={styles.sheetBody}>
            {sheet === 'options' ? (
              <>
                <p className={styles.caption}>{captionText}</p>
                {iupacFallbackToLuLr && (
                  <div className={styles.note} role="status">
                    {tr.classic.iupac32Note}
                  </div>
                )}
                <div className={styles.optionsWrap}>{lensOptions}</div>
              </>
            ) : (
              layersContent
            )}
          </div>
        </section>
      )}

      <nav ref={ref} className={styles.bar} aria-label={tr.controls.regionLabel}>
        <div ref={railRef} className={styles.lensRail} role="group" aria-label={tr.lenses.groupLabel}>
          {LENSES.map((id) => (
            <button
              key={id}
              type="button"
              className={styles.lensBtn}
              aria-pressed={lens === id}
              onClick={() => onLensChange(id)}
            >
              {tr.mobile.lensShort[id]}
            </button>
          ))}
        </div>

        <span className={styles.barDivider} aria-hidden="true" />

        <div className={styles.sheetTriggers}>
          <button
            type="button"
            className={styles.triggerBtn}
            aria-expanded={sheet === 'options'}
            onClick={() => toggleSheet('options')}
          >
            {tr.mobile.optionsBtn}
          </button>
          <button
            type="button"
            className={styles.triggerBtn}
            aria-expanded={sheet === 'layers'}
            onClick={() => toggleSheet('layers')}
          >
            <span>{tr.mobile.layersBtn}</span>
            {layersActive && <span className={styles.activeDot} aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </div>
  )
}
