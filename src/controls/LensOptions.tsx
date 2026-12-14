import { tr } from '../i18n/tr.ts'
import { PROPERTIES, type CategoryCode, type ClassicColumns, type Group3Option, type PropertyId } from '../lib/data.ts'
import { trSentence } from '../lib/tr.ts'
import { FAMILY_ORDER } from '../lenses/lines.ts'
import type { BlockLetter, TowerView } from '../lenses/tower.ts'
import { PROPERTY_3D_PRESETS, type Property3DPreset } from '../lenses/property.ts'
import type { VectorSet } from '../lenses/similarity.ts'
import dock from './CornerControl.module.css'
import panel from './ColorPanel.module.css'

const AXIS_PROPERTIES = PROPERTIES.filter((p) => p.axis)
const VECTOR_SETS: readonly VectorSet[] = ['magpie', 'mat2vec']
const TOWER_VIEWS: readonly TowerView[] = ['front', 'oblique', 'side', 'top']
const TOWER_BLOCKS: readonly BlockLetter[] = ['s', 'p', 'd', 'f']
const GROUP3_OPTIONS: ReadonlyArray<{ id: Group3Option; label: string }> = [
  { id: 'iupac', label: tr.classic.group3Iupac },
  { id: 'la_ac', label: tr.classic.group3LaAc },
  { id: 'lu_lr', label: tr.classic.group3LuLr },
]
const TREND_OPTIONS = [
  ['off', tr.propertySpace.trendOff],
  ['period', tr.propertySpace.trendPeriod],
  ['group', tr.propertySpace.trendGroup],
] as const

export interface TowerOptionsProps {
  /** Seçili hazır bakış; kullanıcı serbestçe döndürdüyse null */
  view: TowerView | null
  /** Odaklanılmış blok (null = tüm bloklar) */
  blockFocus: BlockLetter | null
  onViewChange: (view: TowerView) => void
  onBlockFocus: (block: BlockLetter | null) => void
}

/** Kuantum kulesi seçenekleri: hazır bakışlar ve blok odağı. */
export function TowerOptions({ view, blockFocus, onViewChange, onBlockFocus }: TowerOptionsProps) {
  return (
    <>
      <div className={dock.group} role="group" aria-label={tr.tower.viewLabel}>
        {TOWER_VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            className={dock.segment}
            aria-pressed={view === v}
            onClick={() => onViewChange(v)}
          >
            {tr.tower[v]}
          </button>
        ))}
      </div>
      <span className={dock.divider} aria-hidden="true" />
      <div className={dock.group} role="group" aria-label={tr.tower.blockFocusLabel}>
        <button
          type="button"
          className={dock.segment}
          aria-pressed={blockFocus === null}
          onClick={() => onBlockFocus(null)}
        >
          {tr.tower.blockAll}
        </button>
        {TOWER_BLOCKS.map((b) => (
          <button
            key={b}
            type="button"
            className={dock.segment}
            aria-pressed={blockFocus === b}
            aria-label={`${b}${tr.tower.blockSuffix}`}
            title={`${b}${tr.tower.blockSuffix}`}
            onClick={() => onBlockFocus(blockFocus === b ? null : b)}
          >
            {b}
          </button>
        ))}
      </div>
    </>
  )
}

export interface ClassicOptionsProps {
  columns: ClassicColumns
  group3: Group3Option
  onColumnsChange: (columns: ClassicColumns) => void
  onGroup3Change: (group3: Group3Option) => void
}

/** Klasik mercek seçenekleri: 18 / 32 sütun ve 3. grup gösterimi. */
export function ClassicOptions({ columns, group3, onColumnsChange, onGroup3Change }: ClassicOptionsProps) {
  return (
    <>
      <div className={dock.group} role="group" aria-label={tr.classic.columnsLabel}>
        {([18, 32] as const).map((c) => (
          <button
            key={c}
            type="button"
            className={dock.segment}
            aria-pressed={columns === c}
            onClick={() => onColumnsChange(c)}
          >
            {c === 18 ? tr.classic.columns18 : tr.classic.columns32}
          </button>
        ))}
      </div>
      <span className={dock.divider} aria-hidden="true" />
      <div className={dock.group} role="group" aria-label={tr.classic.group3Label}>
        {GROUP3_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className={dock.segment}
            aria-pressed={group3 === o.id}
            onClick={() => onGroup3Change(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </>
  )
}

interface AxisPickerProps {
  label: string
  value: PropertyId
  log: boolean
  onChange: (prop: PropertyId) => void
  onLogChange: (log: boolean) => void
}

function AxisPicker({ label, value, log, onChange, onLogChange }: AxisPickerProps) {
  const logAllowed = AXIS_PROPERTIES.find((p) => p.id === value)?.log_allowed ?? false
  return (
    <div className={dock.group} role="group" aria-label={label}>
      <select
        className={panel.select}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as PropertyId)}
      >
        {AXIS_PROPERTIES.map((p) => (
          <option key={p.id} value={p.id}>
            {trSentence(tr.properties[p.id])}
          </option>
        ))}
      </select>
      {logAllowed && (
        <button
          type="button"
          className={dock.segment}
          aria-pressed={log}
          aria-label={`${label}: ${tr.propertySpace.logSuffix}`}
          onClick={() => onLogChange(!log)}
        >
          {tr.propertySpace.logShort}
        </button>
      )}
    </div>
  )
}

export interface PropertyOptionsProps {
  is3d: boolean
  x: PropertyId
  y: PropertyId
  z: PropertyId
  xLog: boolean
  yLog: boolean
  zLog: boolean
  exactPositions: boolean
  trendMode: 'off' | 'period' | 'group'
  onMode3d: (is3d: boolean) => void
  onX: (p: PropertyId) => void
  onY: (p: PropertyId) => void
  onZ: (p: PropertyId) => void
  onXLog: (v: boolean) => void
  onYLog: (v: boolean) => void
  onZLog: (v: boolean) => void
  onExactPositions: (exact: boolean) => void
  onTrendMode: (mode: 'off' | 'period' | 'group') => void
  onApplyPreset?: (preset: Property3DPreset) => void
  onResetCamera: () => void
}

/** Özellik uzayı seçenekleri: 2B / 3B geçişi, X, Y ve (3B'de) Z eksenleri, gerçek konumlar, 2B eğilim çizgileri. */
export function PropertyOptions(p: PropertyOptionsProps) {
  const activePreset =
    PROPERTY_3D_PRESETS.find((pr) => pr.x === p.x && pr.y === p.y && pr.z === p.z)?.id ?? ''

  return (
    <>
      <div className={dock.group} role="group" aria-label={tr.propertySpace.modeLabel}>
        <button
          type="button"
          className={dock.segment}
          aria-pressed={!p.is3d}
          onClick={() => p.onMode3d(false)}
        >
          {tr.propertySpace.mode2d}
        </button>
        <button
          type="button"
          className={dock.segment}
          aria-pressed={p.is3d}
          onClick={() => p.onMode3d(true)}
        >
          {tr.propertySpace.mode3d}
        </button>
      </div>
      <span className={dock.divider} aria-hidden="true" />
      <AxisPicker label={tr.propertySpace.xLabel} value={p.x} log={p.xLog} onChange={p.onX} onLogChange={p.onXLog} />
      <AxisPicker label={tr.propertySpace.yLabel} value={p.y} log={p.yLog} onChange={p.onY} onLogChange={p.onYLog} />
      {p.is3d ? (
        <>
          <AxisPicker label={tr.propertySpace.zLabel} value={p.z} log={p.zLog} onChange={p.onZ} onLogChange={p.onZLog} />
          {p.onApplyPreset && (
            <select
              className={panel.select}
              aria-label={tr.propertySpace.presetLabel}
              value={activePreset}
              onChange={(event) => {
                const chosen = PROPERTY_3D_PRESETS.find((pr) => pr.id === event.target.value)
                if (chosen) p.onApplyPreset?.(chosen)
              }}
            >
              <option value="" disabled>
                {tr.propertySpace.presetLabel}…
              </option>
              {PROPERTY_3D_PRESETS.map((pr) => (
                <option key={pr.id} value={pr.id}>
                  {pr.label}
                </option>
              ))}
            </select>
          )}
          <button type="button" className={dock.segment} onClick={p.onResetCamera}>
            {tr.propertySpace.resetView}
          </button>
        </>
      ) : (
        <>
          <span className={dock.divider} aria-hidden="true" />
          <div className={dock.group} role="group" aria-label={tr.propertySpace.trendLabel}>
            {TREND_OPTIONS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={dock.segment}
                aria-pressed={p.trendMode === id}
                onClick={() => p.onTrendMode(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      <span className={dock.divider} aria-hidden="true" />
      <button
        type="button"
        className={dock.segment}
        aria-pressed={p.exactPositions}
        aria-label={tr.propertySpace.exactPositionsAria}
        onClick={() => p.onExactPositions(!p.exactPositions)}
      >
        {tr.propertySpace.exactPositions}
      </button>
    </>
  )
}

/** Benzerlik haritası seçeneği: vektör kümesi. */
export function SimilarityOptions({ value, onChange }: { value: VectorSet; onChange: (v: VectorSet) => void }) {
  return (
    <div className={dock.group} role="group" aria-label={tr.similarity.vectorLabel}>
      {VECTOR_SETS.map((v) => (
        <button key={v} type="button" className={dock.segment} aria-pressed={value === v} onClick={() => onChange(v)}>
          {tr.similarity[v]}
        </button>
      ))}
    </div>
  )
}

export interface LinesOptionsProps {
  is3d: boolean
  order: 'category' | 'mendeleev'
  elevationProp: PropertyId
  elevationLog: boolean
  selectedFamilies: ReadonlySet<CategoryCode>
  onMode3d: (is3d: boolean) => void
  onOrder: (order: 'category' | 'mendeleev') => void
  onElevationProp: (p: PropertyId) => void
  onElevationLog: (v: boolean) => void
  onToggleFamily: (code: CategoryCode) => void
  onClearFamilies: () => void
  onResetCamera: () => void
}

/** Kimyasal hatlar (5. mercek) seçenekleri: 2B / 3B kabartma, hat sırası (Aile / Mendeleev), irtifa metriği ve hat filtresi. */
export function LinesOptions(p: LinesOptionsProps) {
  const hasFilter = p.selectedFamilies.size > 0
  return (
    <>
      <div className={dock.group} role="group" aria-label={tr.lines.modeLabel}>
        <button
          type="button"
          className={dock.segment}
          aria-pressed={!p.is3d}
          onClick={() => p.onMode3d(false)}
        >
          {tr.lines.mode2d}
        </button>
        <button
          type="button"
          className={dock.segment}
          aria-pressed={p.is3d}
          onClick={() => p.onMode3d(true)}
        >
          {tr.lines.mode3d}
        </button>
      </div>
      <span className={dock.divider} aria-hidden="true" />
      <div className={dock.group} role="group" aria-label={tr.lines.orderLabel}>
        <button
          type="button"
          className={dock.segment}
          aria-pressed={p.order === 'category'}
          onClick={() => p.onOrder('category')}
        >
          {tr.lines.orderCategory}
        </button>
        <button
          type="button"
          className={dock.segment}
          aria-pressed={p.order === 'mendeleev'}
          onClick={() => p.onOrder('mendeleev')}
        >
          {tr.lines.orderMendeleev}
        </button>
      </div>
      {p.is3d ? (
        <>
          <span className={dock.divider} aria-hidden="true" />
          <AxisPicker
            label={tr.lines.elevationLabel}
            value={p.elevationProp}
            log={p.elevationLog}
            onChange={p.onElevationProp}
            onLogChange={p.onElevationLog}
          />
          <button type="button" className={dock.segment} onClick={p.onResetCamera}>
            {tr.lines.resetView}
          </button>
        </>
      ) : null}
      {p.order === 'category' ? (
        <>
          <span className={dock.divider} aria-hidden="true" />
          <div className={dock.group} role="group" aria-label={tr.lines.filterLabel}>
            <button
              type="button"
              className={dock.segment}
              aria-pressed={!hasFilter}
              onClick={p.onClearFamilies}
            >
              {tr.lines.allLines}
            </button>
            <select
              className={panel.select}
              aria-label={tr.lines.filterLabel}
              value=""
              onChange={(event) => {
                const code = event.target.value as CategoryCode | ''
                if (code) p.onToggleFamily(code)
              }}
            >
              <option value="">{tr.lines.filterLabel}…</option>
              {FAMILY_ORDER.map((code) => (
                <option key={code} value={code}>
                  {p.selectedFamilies.has(code) ? `✓ ${trSentence(tr.categories[code])}` : trSentence(tr.categories[code])}
                </option>
              ))}
            </select>
          </div>
        </>
      ) : null}
    </>
  )
}
