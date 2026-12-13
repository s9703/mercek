import { tr } from '../i18n/tr.ts'
import { PROPERTIES, type DepthMode, type PropertyId } from '../lib/data.ts'
import { trSentence } from '../lib/tr.ts'
import type { VectorSet } from '../lenses/similarity.ts'
import dock from './CornerControl.module.css'
import panel from './ColorPanel.module.css'

const AXIS_PROPERTIES = PROPERTIES.filter((p) => p.axis)
const VECTOR_SETS: readonly VectorSet[] = ['magpie', 'mat2vec']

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
  depth: DepthMode
  x: PropertyId
  y: PropertyId
  xLog: boolean
  yLog: boolean
  showEstimates: boolean
  onX: (p: PropertyId) => void
  onY: (p: PropertyId) => void
  onXLog: (v: boolean) => void
  onYLog: (v: boolean) => void
  onShowEstimates: (v: boolean) => void
}

/** Özellik uzayı seçenekleri: X ve Y ekseni, logaritmik ölçek, Teknik modda tahminleri göster. */
export function PropertyOptions(p: PropertyOptionsProps) {
  return (
    <>
      <AxisPicker label={tr.propertySpace.xLabel} value={p.x} log={p.xLog} onChange={p.onX} onLogChange={p.onXLog} />
      <AxisPicker label={tr.propertySpace.yLabel} value={p.y} log={p.yLog} onChange={p.onY} onLogChange={p.onYLog} />
      {p.depth === 'technical' ? (
        <button
          type="button"
          className={dock.segment}
          aria-pressed={p.showEstimates}
          onClick={() => p.onShowEstimates(!p.showEstimates)}
        >
          {tr.propertySpace.showEstimates}
        </button>
      ) : null}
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
