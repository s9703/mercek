import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import { PHASE_MAX_K, PHASE_MIN_K } from '../lib/phase.ts'
import type { TimeRange } from '../lib/time.ts'
import { formatQuantity } from '../lib/tr.ts'
import type { PhaseBarState } from './BottomBar.tsx'
import styles from './MobileBottomDock.module.css'

export type MobileSheet = 'options' | 'layers' | null

const LENSES: readonly LensId[] = ['tower', 'property', 'similarity', 'classic', 'lines']
const LOUPE_TIP_KEY = 'mercek-buyutec-ipucu'

function readLoupeTipDismissed(): boolean {
  try {
    return window.localStorage.getItem(LOUPE_TIP_KEY) === '1'
  } catch {
    return true
  }
}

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
  /** Faz renk kipi açıkken canlı sıcaklık kaydırıcısı */
  phaseBar?: PhaseBarState | null
  /** Zaman katmanı açıkken canlı yıl kaydırıcısı (yıl yalnızca Katman sayfasında kalınca görünmüyordu) */
  timeBar?: { year: number; range: TimeRange; onYearChange: (year: number) => void } | null
  /** Açık Seçenek/Katman sayfasının yüksekliği (kapalıyken 0); sahne bunun üstüne sığdırılır. */
  onSheetHeightChange?: (height: number) => void
  /** İnceleme sayfası açıkken büyüteç ipucu gizlenir (sayfanın içeriğini örtüyordu). */
  hideLoupeTip?: boolean
  /** Büyüteç ipucunun yüksekliği; sahne ipucunun üstüne sığar (alt satırlar ipucunun arkasında kalıyordu). */
  onLoupeTipHeightChange?: (height: number) => void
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
  phaseBar = null,
  timeBar = null,
  lensOptions,
  layersContent,
  onSheetHeightChange,
  hideLoupeTip = false,
  onLoupeTipHeightChange,
}: MobileBottomDockProps) {
  const railRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLElement>(null)
  const loupeTipRef = useRef<HTMLDivElement>(null)
  const [loupeTipOpen, setLoupeTipOpen] = useState(() => !readLoupeTipDismissed())

  const dismissLoupeTip = () => {
    setLoupeTipOpen(false)
    try {
      window.localStorage.setItem(LOUPE_TIP_KEY, '1')
    } catch {
      // Yerel depolama engelliyse sessizce geç
    }
  }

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

  const showLoupeTip = sheet === null && loupeTipOpen && !hideLoupeTip
  useLayoutEffect(() => {
    if (!onLoupeTipHeightChange) return
    const el = loupeTipRef.current
    if (!showLoupeTip || !el) {
      onLoupeTipHeightChange(0)
      return
    }
    const report = () => onLoupeTipHeightChange(Math.round(el.getBoundingClientRect().height))
    report()
    const observer = new ResizeObserver(report)
    observer.observe(el)
    return () => observer.disconnect()
  }, [showLoupeTip, onLoupeTipHeightChange])

  // Etkin mercek düğmesi şeridin görünen kısmında tutulur.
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

  const timeYearText = timeBar
    ? timeBar.year <= timeBar.range.ancient
      ? tr.layers.ancient
      : String(timeBar.year)
    : ''

  const phaseTempText = phaseBar
    ? `${formatQuantity(Math.round(phaseBar.tempK), 'K', { maximumFractionDigits: 0 })} (${formatQuantity(
        Math.round(phaseBar.tempK - 273.15),
        '°C',
        { maximumFractionDigits: 0 },
      )})`
    : ''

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

      {showLoupeTip ? (
        <div ref={loupeTipRef} className={styles.loupeTip} role="status">
          <span>{tr.mobile.loupeTip}</span>
          <button type="button" className={styles.loupeTipBtn} onClick={dismissLoupeTip}>
            {tr.mobile.loupeTipDismiss}
          </button>
        </div>
      ) : null}

      <div ref={ref as Ref<HTMLDivElement>} className={styles.barStack}>
        {phaseBar && sheet === null ? (
          <div className={styles.mobilePhaseStrip} role="group" aria-label={tr.phaseBar.regionLabel}>
            <input
              type="range"
              className={styles.mobilePhaseRange}
              aria-label={tr.layers.phaseTempLabel}
              aria-valuetext={phaseTempText}
              min={PHASE_MIN_K}
              max={PHASE_MAX_K}
              step={1}
              value={Math.round(phaseBar.tempK)}
              onChange={(event) => phaseBar.onTempChange(Number(event.target.value))}
            />
            <span className={styles.mobilePhaseTemp}>{phaseTempText}</span>
          </div>
        ) : null}

        {timeBar && sheet === null ? (
          <div className={styles.mobilePhaseStrip} role="group" aria-label={tr.timeBar.regionLabel}>
            <input
              type="range"
              className={styles.mobilePhaseRange}
              aria-label={tr.layers.timeSlider}
              aria-valuetext={timeYearText}
              min={timeBar.range.ancient}
              max={timeBar.range.max}
              step={1}
              value={timeBar.year}
              onChange={(event) => timeBar.onYearChange(Number(event.target.value))}
            />
            <span className={styles.mobilePhaseTemp}>{timeYearText}</span>
          </div>
        ) : null}

        <nav className={styles.bar} aria-label={tr.controls.regionLabel}>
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
    </div>
  )
}
