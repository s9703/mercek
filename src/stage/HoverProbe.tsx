import type { CSSProperties } from 'react'
import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import {
  absentReasonLabel,
  formatPropertyShort,
  type ElementRecord,
  type PropertyId,
} from '../lib/data.ts'
import { trSentence } from '../lib/tr.ts'
import { BLOCK_L, getTowerPositions } from '../lenses/tower.ts'
import styles from './HoverProbe.module.css'

const TOWER_MAP = getTowerPositions(false)

interface HoverProbeProps {
  element: ElementRecord | null
  lens: LensId
  property3d: boolean
  axisX: PropertyId
  axisY: PropertyId
  axisZ: PropertyId
  lines3d: boolean
  elevationProp: PropertyId
  metricProperty: PropertyId
  showEstimates: boolean
  anomaly: boolean
  /** Dokunmatik uzun basma büyüteci etkinse mobilde üst şeritte göster */
  forceVisible?: boolean
  /** Mercek açıklamasının alt kenarı (px); kart bunun altına yerleşir, açıklamanın arkasında kalmaz */
  topInset?: number
}

function formatMetric(el: ElementRecord, prop: PropertyId, showEstimates: boolean): string {
  const sv = el.properties[prop]
  if (sv.value === null) return absentReasonLabel(sv)
  if (sv.status === 'estimated' && !showEstimates) return tr.propertySpace.hiddenEstimate
  const base = formatPropertyShort(sv)
  if (sv.status === 'calculated') return `${base} (${tr.status.calculated})`
  if (sv.status === 'estimated') return `${base} (${tr.status.estimated})`
  return base
}

/**
 * Sol üstte canlı okuma probu: fare herhangi bir kutunun üzerindeyken
 * aktif merceğin kesin sayısal koordinatlarını veya kuantum bilgisini gösterir.
 * Özellikle sıkışık/mini 3B görünümlerde açıdan bağımsız tam detay sağlar.
 */
export function HoverProbe({
  element,
  lens,
  property3d,
  axisX,
  axisY,
  axisZ,
  lines3d,
  elevationProp,
  metricProperty,
  showEstimates,
  anomaly,
  forceVisible = false,
  topInset = 0,
}: HoverProbeProps) {
  if (!element) return null

  const items: Array<{ label: string; value: string }> = []

  if (lens === 'property') {
    items.push({ label: `X (${trSentence(tr.properties[axisX])})`, value: formatMetric(element, axisX, showEstimates) })
    items.push({ label: `Y (${trSentence(tr.properties[axisY])})`, value: formatMetric(element, axisY, showEstimates) })
    if (property3d) {
      items.push({ label: `Z (${trSentence(tr.properties[axisZ])})`, value: formatMetric(element, axisZ, showEstimates) })
    }
  } else if (lens === 'tower') {
    const tp = TOWER_MAP.get(element.z)
    if (tp) {
      items.push({ label: tr.compass.tower.y, value: String(tp.row) })
      items.push({
        label: tr.inspector.block,
        value: `${tp.block}${tr.tower.blockSuffix} (${tr.tower.lPrefix}${BLOCK_L[tp.block]})`,
      })
    }
    items.push({ label: tr.inspector.configuration, value: element.electron_configuration.shorthand })
    if (anomaly) {
      items.push({ label: tr.viewport.probeAnomalyLabel, value: tr.viewport.probeAnomalyValue })
    }
  } else if (lens === 'lines') {
    items.push({ label: tr.inspector.category, value: trSentence(tr.categorySingular[element.category.code]) })
    const prop = lines3d ? elevationProp : metricProperty
    items.push({ label: trSentence(tr.properties[prop]), value: formatMetric(element, prop, showEstimates) })
  } else {
    items.push({ label: tr.inspector.category, value: trSentence(tr.categorySingular[element.category.code]) })
    items.push({
      label: trSentence(tr.properties[metricProperty]),
      value: formatMetric(element, metricProperty, showEstimates),
    })
    items.push({
      label: tr.inspector.block,
      value: `${element.block}${tr.tower.blockSuffix}`,
    })
  }

  return (
    <div
      className={styles.probe}
      aria-hidden="true"
      data-canli-prob=""
      data-dokunmatik={forceVisible ? 'true' : undefined}
      style={topInset > 0 ? ({ '--prob-ust': `${topInset}px` } as CSSProperties) : undefined}
    >
      <div className={styles.head}>
        <span className={styles.symbol} translate="no">
          {element.symbol}
        </span>
        <span className={styles.name}>{element.name_tr}</span>
        <span className={styles.z}>{`${tr.viewport.probeZPrefix} ${element.z}`}</span>
        {forceVisible && <span className={styles.loupeHint}>{tr.mobile.loupeHint}</span>}
      </div>
      <dl className={styles.metrics}>
        {items.map((item) => (
          <div key={item.label} className={styles.metricItem}>
            <dt className={styles.metricLabel}>{item.label}</dt>
            <dd className={styles.metricValue}>{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
