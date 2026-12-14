import { useEffect } from 'react'
import { tr } from '../i18n/tr.ts'
import { ELEMENTS, PROPERTIES, type CategoryCode, type PropertyId } from '../lib/data.ts'
import { sequentialGradient, type ColorMode, type Domain } from '../lib/palette.ts'
import { PHASE_MAX_K, PHASE_MIN_K, ROOM_TEMP_K, type Phase } from '../lib/phase.ts'
import type { TimeRange } from '../lib/time.ts'
import type { BlockLetter } from '../lenses/tower.ts'
import dock from './CornerControl.module.css'
import { NBSP, formatNumber, formatQuantity, trLower, trSentence } from '../lib/tr.ts'
import styles from './ColorPanel.module.css'

const CATEGORY_ORDER = [...new Set(ELEMENTS.map((e) => e.category.code))] as CategoryCode[]
const BLOCKS: readonly BlockLetter[] = ['s', 'p', 'd', 'f']
const PHASES: readonly Phase[] = ['solid', 'liquid', 'gas']
const PHASE_LABELS: Readonly<Record<Phase, string>> = {
  solid: tr.layers.phaseSolid,
  liquid: tr.layers.phaseLiquid,
  gas: tr.layers.phaseGas,
}
const COLOR_MODES: readonly ColorMode[] = ['category', 'block', 'property', 'phase']
const AXIS_PROPERTIES = PROPERTIES.filter((p) => p.axis)

export type LegendHighlight =
  | { kind: 'category'; code: CategoryCode }
  | { kind: 'block'; block: BlockLetter }
  | null

/** Lejant değeri (tek teknik standart: birimli ve tr-TR biçimli). */
function formatLegendValue(value: number, unit: string | null): string {
  const opts: Intl.NumberFormatOptions = { maximumFractionDigits: Math.abs(value) < 10 ? 2 : 0 }
  return unit ? formatQuantity(value, unit, opts) : formatNumber(value, opts)
}

interface ColorPanelProps {
  mode: ColorMode
  property: PropertyId
  log: boolean
  domain: Domain | null
  onModeChange: (mode: ColorMode) => void
  onPropertyChange: (prop: PropertyId) => void
  onLogChange: (log: boolean) => void
  timeOn: boolean
  year: number
  range: TimeRange
  onTimeOnChange: (on: boolean) => void
  onYearChange: (year: number) => void
  relativityOn: boolean
  onRelativityOnChange: (on: boolean) => void
  showEstimates: boolean
  onShowEstimatesChange: (on: boolean) => void
  bridgesAvailable?: boolean
  bridgesOn: boolean
  onBridgesOnChange: (on: boolean) => void
  /** Odak görünümü (DESIGN.md §6.8) */
  focusOn?: boolean
  onFocusOnChange?: (on: boolean) => void
  phaseTempK: number
  onPhaseTempChange: (tempK: number) => void
  /**
   * Zaman, Görelilik, Tahminler ve Köprüler düğmeleri ve notları da çizilsin mi (mobil Katman sayfası).
   * Masaüstünde bunlar alt çubukta durur; panel yalnızca renk kipini, seçeneklerini ve lejantı taşır.
   */
  showToggles?: boolean
  /** Lejantta tıklanarak sabitlenmiş kategori/blok vurgusu */
  pinnedLegend?: LegendHighlight
  onToggleLegend?: (target: Exclude<LegendHighlight, null>) => void
  onHoverLegend?: (target: LegendHighlight) => void
}

/**
 * Renk kipi, seçenekleri ve lejant (DESIGN.md §3.2); masaüstünde alt çubuğun açılır panelinde,
 * mobilde Katman sayfasında. Kategori ve blok lejant öğeleri etkileşimlidir: üzerine gelince sahnede
 * öne çıkarır, tıklanınca o grubu sabitler.
 */
export function ColorPanel({
  showToggles = true,
  mode,
  property,
  log,
  domain,
  onModeChange,
  onPropertyChange,
  onLogChange,
  timeOn,
  year,
  range,
  onTimeOnChange,
  onYearChange,
  relativityOn,
  onRelativityOnChange,
  showEstimates,
  onShowEstimatesChange,
  bridgesAvailable = true,
  bridgesOn,
  onBridgesOnChange,
  focusOn = true,
  onFocusOnChange = () => {},
  phaseTempK,
  onPhaseTempChange,
  pinnedLegend = null,
  onToggleLegend,
  onHoverLegend,
}: ColorPanelProps) {
  const yearText = year <= range.ancient ? tr.layers.ancient : String(year)
  const phaseCelsius = formatQuantity(Math.round(phaseTempK - 273.15), '°C', { maximumFractionDigits: 0 })
  const phaseTempText = `${formatQuantity(Math.round(phaseTempK), 'K', { maximumFractionDigits: 0 })} (${phaseCelsius})`
  const isRoomTemp = Math.abs(phaseTempK - ROOM_TEMP_K) < 0.6
  const meta = PROPERTIES.find((p) => p.id === property)
  // Panel kapanırken üzerine gelme vurgusu sahnede asılı kalmasın.
  useEffect(() => () => onHoverLegend?.(null), [onHoverLegend])
  return (
    <section
      className={styles.panel}
      data-renk-paneli=""
      aria-label={showToggles ? tr.layers.legendLabel : tr.layers.colorLabel}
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
                  {trSentence(tr.properties[p.id])}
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
          {CATEGORY_ORDER.map((code) => {
            const active = pinnedLegend?.kind === 'category' && pinnedLegend.code === code
            return (
              <li key={code}>
                <button
                  type="button"
                  className={styles.chipBtn}
                  aria-pressed={active}
                  title={tr.layers.legendFilterHint}
                  onClick={() => onToggleLegend?.({ kind: 'category', code })}
                  onPointerEnter={() => onHoverLegend?.({ kind: 'category', code })}
                  onPointerLeave={() => onHoverLegend?.(null)}
                >
                  <span className={styles.swatch} data-kategori={code} aria-hidden="true" />
                  {trSentence(tr.categories[code])}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {mode === 'block' && (
        <ul className={styles.chips}>
          {BLOCKS.map((b) => {
            const active = pinnedLegend?.kind === 'block' && pinnedLegend.block === b
            return (
              <li key={b}>
                <button
                  type="button"
                  className={styles.chipBtn}
                  aria-pressed={active}
                  title={tr.layers.legendFilterHint}
                  onClick={() => onToggleLegend?.({ kind: 'block', block: b })}
                  onPointerEnter={() => onHoverLegend?.({ kind: 'block', block: b })}
                  onPointerLeave={() => onHoverLegend?.(null)}
                >
                  <span className={styles.swatch} data-blok={b} aria-hidden="true" />
                  {b}
                  {tr.tower.blockSuffix}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {mode === 'property' && (
        <div className={styles.scale}>
          <p className={styles.title}>
            {trSentence(tr.properties[property])}
            {domain?.log ? `${NBSP}(${trLower(tr.layers.log)})` : ''}
          </p>
          <div className={styles.bar} style={{ backgroundImage: sequentialGradient() }} aria-hidden="true" />
          {domain && (
            <p className={styles.ends}>
              <span>{formatLegendValue(domain.min, meta?.unit ?? null)}</span>
              <span>{formatLegendValue(domain.max, meta?.unit ?? null)}</span>
            </p>
          )}
          <p className={styles.chip}>
            <span className={styles.swatch} data-yok="true" aria-hidden="true" />
            {trSentence(tr.layers.noData)}
          </p>
        </div>
      )}
      {mode === 'phase' && (
        <div className={styles.scale}>
          <div className={styles.head}>
            <input
              type="range"
              className={styles.range}
              aria-label={tr.layers.phaseTempLabel}
              aria-valuetext={phaseTempText}
              min={PHASE_MIN_K}
              max={PHASE_MAX_K}
              step={1}
              value={Math.round(phaseTempK)}
              onChange={(event) => onPhaseTempChange(Number(event.target.value))}
            />
            <span className={styles.temp}>{phaseTempText}</span>
            <button
              type="button"
              className={dock.segment}
              aria-pressed={isRoomTemp}
              onClick={() => onPhaseTempChange(ROOM_TEMP_K)}
            >
              {tr.layers.phaseRoomTemp}
            </button>
          </div>
          <div className={styles.head} role="group" aria-label={tr.phaseBar.presetsLabel}>
            {tr.phaseBar.presets.map((pr) => (
              <button
                key={pr.id}
                type="button"
                className={dock.segment}
                aria-pressed={Math.abs(phaseTempK - pr.tempK) < 1}
                onClick={() => onPhaseTempChange(pr.tempK)}
              >
                {pr.label}
              </button>
            ))}
          </div>
          <ul className={styles.chips}>
            {PHASES.map((ph) => (
              <li key={ph} className={styles.chip}>
                <span className={styles.swatch} data-faz={ph} aria-hidden="true" />
                {trSentence(PHASE_LABELS[ph])}
              </li>
            ))}
            <li className={styles.chip}>
              <span className={styles.swatch} data-yok="true" aria-hidden="true" />
              {trSentence(tr.layers.noData)}
            </li>
          </ul>
          <p className={styles.note}>{tr.layers.phaseNote}</p>
        </div>
      )}
      {showToggles ? (
        <>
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
            {bridgesAvailable && (
              <button
                type="button"
                className={dock.segment}
                aria-label={tr.bridges.toggleAria}
                aria-pressed={bridgesOn}
                onClick={() => onBridgesOnChange(!bridgesOn)}
              >
                {tr.bridges.toggleLabel}
              </button>
            )}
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
          {timeOn && <p className={styles.note}>{tr.layers.timeNote}</p>}
          {relativityOn && <p className={styles.note}>{tr.layers.relativityNote}</p>}
          {showEstimates && <p className={styles.note}>{tr.layers.estimatesNote}</p>}
          {bridgesAvailable && bridgesOn && <p className={styles.note}>{tr.bridges.note}</p>}
          {focusOn && <p className={styles.note}>{tr.focus.note}</p>}
        </>
      ) : null}
    </section>
  )
}
