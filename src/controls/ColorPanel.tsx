import type { Ref } from 'react'
import { tr } from '../i18n/tr.ts'
import { ELEMENTS, PROPERTIES, type CategoryCode, type DepthMode, type PropertyId } from '../lib/data.ts'
import { sequentialGradient, type ColorMode, type Domain } from '../lib/palette.ts'
import type { TimeRange } from '../lib/time.ts'
import dock from './CornerControl.module.css'
import { NBSP, formatNumber, formatQuantity, trLower } from '../lib/tr.ts'
import styles from './ColorPanel.module.css'

const CATEGORY_ORDER = [...new Set(ELEMENTS.map((e) => e.category.code))] as CategoryCode[]
const BLOCKS = ['s', 'p', 'd', 'f'] as const
const COLOR_MODES: readonly ColorMode[] = ['category', 'block', 'property']
const AXIS_PROPERTIES = PROPERTIES.filter((p) => p.axis)

/** Lejant değeri: Öğrenci modunda sıcaklık °C, Teknik'te K (TERIMLER.md §5). */
function formatLegendValue(value: number, unit: string | null, depth: DepthMode): string {
  const opts: Intl.NumberFormatOptions = { maximumFractionDigits: Math.abs(value) < 10 ? 2 : 0 }
  if (unit === 'K' && depth === 'student') return formatQuantity(value - 273.15, '°C', opts)
  return unit ? formatQuantity(value, unit, opts) : formatNumber(value, opts)
}

interface ColorPanelProps {
  ref?: Ref<HTMLElement>
  /** Dar ekranda köşe kontrolünün üstüne yığılırken alt kenar uzaklığı (px); null = sağ alt */
  stackBottom: number | null
  mode: ColorMode
  property: PropertyId
  log: boolean
  domain: Domain | null
  depth: DepthMode
  onModeChange: (mode: ColorMode) => void
  onPropertyChange: (prop: PropertyId) => void
  onLogChange: (log: boolean) => void
  timeOn: boolean
  year: number
  range: TimeRange
  onTimeOnChange: (on: boolean) => void
  onYearChange: (year: number) => void
}

/**
 * Renk katmanı: seçici ve açıklaması tek panelde, sağ altta
 * (DESIGN.md §3.2: renk tek başına bilgi taşımaz; birimli ve tr-TR biçimli).
 */
export function ColorPanel({
  ref,
  stackBottom,
  mode,
  property,
  log,
  domain,
  depth,
  onModeChange,
  onPropertyChange,
  onLogChange,
  timeOn,
  year,
  range,
  onTimeOnChange,
  onYearChange,
}: ColorPanelProps) {
  const yearText = year <= range.ancient ? tr.layers.ancient : String(year)
  const meta = PROPERTIES.find((p) => p.id === property)
  return (
    <section
      ref={ref}
      className={styles.legend}
      data-yigili={stackBottom !== null ? 'true' : undefined}
      style={stackBottom !== null ? { bottom: `${stackBottom}px` } : undefined}
      aria-label={tr.layers.legendLabel}
    >
      <div className={styles.head}>
        <div className={dock.group} role="group" aria-label={tr.layers.colorLabel}>
          <span className={styles.label}>{tr.layers.colorLabel}</span>
          {COLOR_MODES.map((m) => (
            <button key={m} type="button" className={dock.segment} aria-pressed={mode === m} onClick={() => onModeChange(m)}>
              {tr.layers[m]}
            </button>
          ))}
        </div>
        {mode === 'property' && (
          <>
            <select
              className={styles.select}
              aria-label={tr.layers.propertySelect}
              value={property}
              onChange={(event) => onPropertyChange(event.target.value as PropertyId)}
            >
              {AXIS_PROPERTIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {tr.properties[p.id]}
                </option>
              ))}
            </select>
            {meta?.log_allowed && (
              <button type="button" className={dock.segment} aria-pressed={log} onClick={() => onLogChange(!log)}>
                {tr.layers.log}
              </button>
            )}
          </>
        )}
      </div>
      {mode === 'category' && (
        <ul className={styles.chips}>
          {CATEGORY_ORDER.map((code) => (
            <li key={code} className={styles.chip}>
              <span className={styles.swatch} data-kategori={code} aria-hidden="true" />
              {tr.categories[code]}
            </li>
          ))}
        </ul>
      )}
      {mode === 'block' && (
        <ul className={styles.chips}>
          {BLOCKS.map((b) => (
            <li key={b} className={styles.chip}>
              <span className={styles.swatch} data-blok={b} aria-hidden="true" />
              {b}
              {tr.tower.blockSuffix}
            </li>
          ))}
        </ul>
      )}
      {mode === 'property' && (
        <div className={styles.scale}>
          <p className={styles.title}>
            {tr.properties[property]}
            {domain?.log ? `${NBSP}(${trLower(tr.layers.log)})` : ''}
          </p>
          <div className={styles.bar} style={{ backgroundImage: sequentialGradient() }} aria-hidden="true" />
          {domain && (
            <p className={styles.ends}>
              <span>{formatLegendValue(domain.min, meta?.unit ?? null, depth)}</span>
              <span>{formatLegendValue(domain.max, meta?.unit ?? null, depth)}</span>
            </p>
          )}
          <p className={styles.chip}>
            <span className={styles.swatch} data-yok="true" aria-hidden="true" />
            {tr.layers.noData}
          </p>
        </div>
      )}
      <div className={styles.head}>
        <button type="button" className={dock.segment} aria-pressed={timeOn} onClick={() => onTimeOnChange(!timeOn)}>
          {tr.layers.timeLabel}
        </button>
        {timeOn && (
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
        )}
      </div>
      {timeOn && <p className={styles.note}>{tr.layers.timeNote}</p>}
    </section>
  )
}
