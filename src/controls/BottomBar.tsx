import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import type { TimeRange } from '../lib/time.ts'
import dock from './CornerControl.module.css'
import styles from './BottomBar.module.css'

const LENSES: ReadonlyArray<{ id: LensId; key: string }> = [
  { id: 'tower', key: tr.lenses.towerKey },
  { id: 'property', key: tr.lenses.propertyKey },
  { id: 'similarity', key: tr.lenses.similarityKey },
  { id: 'classic', key: tr.lenses.classicKey },
  { id: 'lines', key: tr.lenses.linesKey },
]

type PopoverId = 'options' | 'color'
const OPTIONS: PopoverId = 'options'
const COLOR: PopoverId = 'color'

/**
 * Yoğunluk kademeleri (`data-yogunluk`, CSS okur): çubuk tek satıra sığmazsa sırayla
 * 0 → tam mercek adları ve satır içi seçenekler,
 * 1 → kısa mercek adları,
 * 2 → mercek seçenekleri açılır panelde.
 * Yine sığmazsa (çok dar masaüstü) çubuk ikinci satıra kayar (`data-sar`).
 * Kademe React durumu değildir: boyamadan önce DOM'da denenip ölçülür, böylece tek geçişte yerleşir.
 */
const DENSITIES = ['0', '1', '2'] as const

interface BottomBarProps {
  ref?: Ref<HTMLElement>
  lens: LensId
  onLensChange: (lens: LensId) => void
  /** Merceğe özgü seçenekler (bakış, sütun, eksenler, vektör, hatlar) */
  lensOptions: ReactNode
  /** Seçenekler açılır paneldeyken düğmede görünen özet (ör. "Bakış: Eğik") */
  optionsSummary: string
  /** Renk düğmesinin yazısı (ör. "Renk: Kategori") */
  colorSummary: string
  /** Renk kipi, seçenekleri ve lejant (açılır panelde) */
  colorContent: ReactNode
  timeOn: boolean
  year: number
  range: TimeRange
  onTimeOnChange: (on: boolean) => void
  onYearChange: (year: number) => void
  relativityOn: boolean
  onRelativityOnChange: (on: boolean) => void
  showEstimates: boolean
  onShowEstimatesChange: (on: boolean) => void
  bridgesAvailable: boolean
  bridgesOn: boolean
  onBridgesOnChange: (on: boolean) => void
  /** Odak görünümü (DESIGN.md §6.8) */
  focusOn: boolean
  onFocusOnChange: (on: boolean) => void
  /** Çubuğun genişliğini değiştiren her şeyin özeti; değişince yoğunluk yeniden ölçülür */
  fitKey: string
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg className={styles.chevron} width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <polyline
        points={open ? '2,3.5 5,6.5 8,3.5' : '2,6.5 5,3.5 8,6.5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Masaüstü alt çubuğu (DESIGN.md §6.2): mercek seçimi, merceğe özgü seçenekler, renk (lejant açılır
 * panelde), zaman ve öteki katmanlar tek ince satırda. Açılır paneller kipsizdir: Esc, dışarı tıklama
 * veya düğmeye yeniden basma kapatır; odak düğmede kalır, Tab panelin içine geçer.
 */
export function BottomBar({
  ref,
  lens,
  onLensChange,
  lensOptions,
  optionsSummary,
  colorSummary,
  colorContent,
  timeOn,
  year,
  range,
  onTimeOnChange,
  onYearChange,
  relativityOn,
  onRelativityOnChange,
  showEstimates,
  onShowEstimatesChange,
  bridgesAvailable,
  bridgesOn,
  onBridgesOnChange,
  focusOn,
  onFocusOnChange,
  fitKey,
}: BottomBarProps) {
  const [open, setOpen] = useState<PopoverId | null>(null)

  const navRef = useRef<HTMLElement | null>(null)
  const rowRef = useRef<HTMLDivElement | null>(null)
  useLayoutEffect(() => {
    const nav = navRef.current
    const row = rowRef.current
    if (!nav || !row) return
    delete nav.dataset.sar
    for (const d of DENSITIES) {
      nav.dataset.yogunluk = d
      if (row.scrollWidth <= row.clientWidth + 1) return
    }
    nav.dataset.sar = 'true'
  }, [fitKey])

  const setNavRef = (node: HTMLElement | null) => {
    navRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }
  const openPopover = open

  // Dışarı tıklama ve Esc açık paneli kapatır; Esc başka bir şeyi (seçim, arama) kapatmaz.
  const popRefs = useRef<Partial<Record<PopoverId, HTMLDivElement | null>>>({})
  useEffect(() => {
    if (openPopover === null) return
    const wrapEl = popRefs.current[openPopover]
    const onPointerDown = (event: PointerEvent) => {
      if (wrapEl && event.target instanceof Node && wrapEl.contains(event.target)) return
      setOpen(null)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setOpen(null)
      if (wrapEl && document.activeElement && wrapEl.contains(document.activeElement)) {
        wrapEl.querySelector<HTMLButtonElement>('button[aria-expanded]')?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [openPopover])

  // Açılır panel görünüm alanından taşmasın: sağ kenara değiyorsa sola kaydırılır.
  const panelRef = useRef<HTMLDivElement | null>(null)
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    panel.style.translate = ''
    const rect = panel.getBoundingClientRect()
    const overflow = rect.right - (window.innerWidth - 8)
    if (overflow > 0) panel.style.translate = `${-Math.ceil(overflow)}px 0`
  }, [openPopover, colorSummary, optionsSummary])

  const toggle = (id: PopoverId) => setOpen((prev) => (prev === id ? null : id))

  const popover = (id: PopoverId, label: string, content: ReactNode, className = '') => {
    const isOpen = openPopover === id
    const panelId = `alt-cubuk-${id}`
    return (
      <div
        className={`${styles.popWrap} ${className}`}
        ref={(node) => {
          popRefs.current[id] = node
        }}
      >
        <button
          type="button"
          className={`${dock.segment} ${styles.popButton}`}
          aria-expanded={isOpen}
          aria-controls={panelId}
          data-acilir={id}
          onClick={() => toggle(id)}
        >
          <span>{label}</span>
          <Chevron open={isOpen} />
        </button>
        {isOpen ? (
          <div id={panelId} ref={panelRef} className={styles.popover} role="group" aria-label={label}>
            {content}
          </div>
        ) : null}
      </div>
    )
  }

  const yearText = year <= range.ancient ? tr.layers.ancient : String(year)

  return (
    <nav ref={setNavRef} className={styles.bar} aria-label={tr.controls.regionLabel} data-alt-cubuk="">
      <div ref={rowRef} className={styles.row}>
        <div className={dock.group} role="group" aria-label={tr.lenses.groupLabel}>
          {LENSES.map((l) => (
            <button
              key={l.id}
              type="button"
              className={dock.segment}
              aria-pressed={lens === l.id}
              aria-label={`${l.key} ${tr.lenses[l.id]}`}
              title={tr.lenses[l.id]}
              onClick={() => onLensChange(l.id)}
            >
              <span className={dock.keyNum}>{l.key}</span>
              <span className={styles.fullName}>{tr.lenses[l.id]}</span>
              <span className={styles.shortName}>{tr.mobile.lensShort[l.id]}</span>
            </button>
          ))}
        </div>

        <span className={dock.divider} aria-hidden="true" />

        <div className={styles.inline}>{lensOptions}</div>
        {popover(OPTIONS, optionsSummary, <div className={styles.optionsPanel}>{lensOptions}</div>, styles.optionsPop)}

        <span className={dock.divider} aria-hidden="true" />

        {popover(COLOR, colorSummary, colorContent)}

        <div className={dock.group} role="group" aria-label={tr.layers.legendLabel}>
          <button type="button" className={dock.segment} aria-pressed={timeOn} onClick={() => onTimeOnChange(!timeOn)}>
            {tr.layers.timeLabel}
          </button>
          {timeOn ? (
            <>
              <input
                type="range"
                className={styles.range}
                aria-label={tr.layers.timeSlider}
                aria-valuetext={yearText}
                min={range.ancient}
                max={range.max}
                step={1}
                value={year}
                onChange={(event) => onYearChange(Number(event.target.value))}
              />
              <span className={styles.year}>{yearText}</span>
            </>
          ) : null}
          <button
            type="button"
            className={dock.segment}
            aria-pressed={relativityOn}
            onClick={() => onRelativityOnChange(!relativityOn)}
          >
            {tr.layers.relativityLabel}
          </button>
          <button
            type="button"
            className={dock.segment}
            aria-pressed={showEstimates}
            onClick={() => onShowEstimatesChange(!showEstimates)}
          >
            {tr.layers.estimatesLabel}
          </button>
          {bridgesAvailable ? (
            <button
              type="button"
              className={dock.segment}
              aria-label={tr.bridges.toggleAria}
              aria-pressed={bridgesOn}
              onClick={() => onBridgesOnChange(!bridgesOn)}
            >
              {tr.bridges.toggleLabel}
            </button>
          ) : null}
          <button
            type="button"
            className={dock.segment}
            aria-label={tr.focus.toggleAria}
            aria-pressed={focusOn}
            onClick={() => onFocusOnChange(!focusOn)}
          >
            {tr.focus.toggleLabel}
          </button>
        </div>
      </div>
    </nav>
  )
}
