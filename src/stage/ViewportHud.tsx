import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { tr } from '../i18n/tr.ts'
import { projectPoint, type Camera, type WorldPoint } from './projection.ts'
import type { CompassLabels } from './scene.ts'
import styles from './ViewportHud.module.css'

export interface ViewportHudHandle {
  updateCamera: (camera: Camera) => void
}

export interface ViewPresetItem {
  id: string
  label: string
  active: boolean
  onSelect: () => void
}

interface ViewportHudProps {
  /** 3B döndürülebilir sahne mi (yönelim pusulasını gösterir) */
  is3d: boolean
  /** Küçük ekranlarda (≤ 860 px) ince sağ kenar rayı kipi */
  compact?: boolean
  camera: Camera
  compassLabels?: CompassLabels
  viewPresets?: readonly ViewPresetItem[]
  zoomPct: number
  /** Yakınlaştırma, kaydırma veya özel 3B açı etkin mi */
  canReset: boolean
  /** Seçili element varsa "Odakla" düğmesi açılır */
  hasSelection: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onResetZoom: () => void
  onResetAll: () => void
  onFocusSelection: () => void
}

const COMPASS_CX = 34
const COMPASS_CY = 34
const COMPASS_R = 20

const AXIS_VECS: ReadonlyArray<{ id: 'x' | 'y' | 'z'; vec: WorldPoint }> = [
  { id: 'x', vec: { x: 1, y: 0, depth: 0 } },
  // Y yukarı doğru artan eksen olarak gösterilir (ekranda −y)
  { id: 'y', vec: { x: 0, y: -1, depth: 0 } },
  // Z izleyiciden öne doğru artan eksen (ekranda −depth)
  { id: 'z', vec: { x: 0, y: 0, depth: -1 } },
]

/**
 * Sağ kenar görünüm araç çubuğu:
 * - 3B sahnelerde 60 fps canlı dönen yönelim pusulası ve hızlı bakış düzlemleri
 * - Küçük ekranlarda 44 px ince ray; pusulaya dokunmak bakış düzlemlerini sırayla döndürür
 */
export const ViewportHud = forwardRef<ViewportHudHandle, ViewportHudProps>(function ViewportHud(
  {
    is3d,
    compact = false,
    camera,
    compassLabels,
    viewPresets,
    zoomPct,
    canReset,
    hasSelection,
    onZoomIn,
    onZoomOut,
    onResetZoom,
    onResetAll,
    onFocusSelection,
  },
  ref,
) {
  const lineRefs = useRef<Record<'x' | 'y' | 'z', SVGLineElement | null>>({ x: null, y: null, z: null })
  const dotRefs = useRef<Record<'x' | 'y' | 'z', SVGCircleElement | null>>({ x: null, y: null, z: null })
  const textRefs = useRef<Record<'x' | 'y' | 'z', SVGTextElement | null>>({ x: null, y: null, z: null })

  const drawCompass = (cam: Camera) => {
    // Pusula ortografiğe yakın sabit uzaklıkla çizilir ki eksenler bozulmasın.
    const orthoCam: Camera = { yaw: cam.yaw, pitch: cam.pitch, distance: 80 }
    for (const axis of AXIS_VECS) {
      const q = projectPoint(axis.vec, orthoCam)
      const ex = COMPASS_CX + q.x * COMPASS_R
      const ey = COMPASS_CY + q.y * COMPASS_R
      const lx = COMPASS_CX + q.x * (COMPASS_R + 8.5)
      const ly = COMPASS_CY + q.y * (COMPASS_R + 8.5)
      const inFront = q.viewDepth <= 0.05
      const opacity = inFront ? '1' : '0.45'

      const line = lineRefs.current[axis.id]
      if (line) {
        line.setAttribute('x2', ex.toFixed(1))
        line.setAttribute('y2', ey.toFixed(1))
        line.style.opacity = opacity
      }
      const dot = dotRefs.current[axis.id]
      if (dot) {
        dot.setAttribute('cx', ex.toFixed(1))
        dot.setAttribute('cy', ey.toFixed(1))
        dot.setAttribute('r', inFront ? '2.4' : '1.7')
        dot.style.opacity = opacity
      }
      const txt = textRefs.current[axis.id]
      if (txt) {
        txt.setAttribute('x', lx.toFixed(1))
        txt.setAttribute('y', ly.toFixed(1))
        txt.style.opacity = opacity
      }
    }
  }

  useImperativeHandle(ref, () => ({ updateCamera: drawCompass }), [])

  useEffect(() => {
    if (is3d) drawCompass(camera)
  }, [is3d, camera])

  const labels = compassLabels ?? { x: 'X', y: 'Y', z: 'Z' }
  const activePreset = viewPresets?.find((p) => p.active) ?? null

  const handleCyclePreset = () => {
    if (!viewPresets || viewPresets.length === 0) return
    const idx = viewPresets.findIndex((p) => p.active)
    const next = viewPresets[(idx + 1) % viewPresets.length]
    next?.onSelect()
  }

  const compassSvg = (
    <svg
      className={compact ? styles.compassCompact : styles.compass}
      viewBox="0 0 68 68"
      width={compact ? '38' : '68'}
      height={compact ? '38' : '68'}
      role="img"
      aria-label={tr.viewport.compassAria}
    >
      <circle cx={COMPASS_CX} cy={COMPASS_CY} r={COMPASS_R + 1} className={styles.compassRing} />
      <circle cx={COMPASS_CX} cy={COMPASS_CY} r="1.8" className={styles.compassOrigin} />
      {AXIS_VECS.map((axis) => (
        <g key={axis.id}>
          <line
            ref={(n) => {
              lineRefs.current[axis.id] = n
            }}
            x1={COMPASS_CX}
            y1={COMPASS_CY}
            x2={COMPASS_CX}
            y2={COMPASS_CY}
            className={axis.id === 'y' ? styles.axisLineStrong : styles.axisLine}
          />
          <circle
            ref={(n) => {
              dotRefs.current[axis.id] = n
            }}
            cx={COMPASS_CX}
            cy={COMPASS_CY}
            r="2.2"
            className={styles.axisDot}
          />
          <text
            ref={(n) => {
              textRefs.current[axis.id] = n
            }}
            x={COMPASS_CX}
            y={COMPASS_CY}
            className={styles.axisText}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {labels[axis.id]}
          </text>
        </g>
      ))}
    </svg>
  )

  if (compact) {
    return (
      <aside className={`${styles.hud} ${styles.hudCompact}`} aria-label={tr.viewport.regionLabel}>
        {is3d && (
          <button
            type="button"
            className={styles.compassBtn}
            aria-label={tr.mobile.cycleViewAria}
            onClick={handleCyclePreset}
          >
            {compassSvg}
            {activePreset && <span className={styles.compactLabel}>{activePreset.label}</span>}
          </button>
        )}

        <div className={styles.compactStack} role="group" aria-label={tr.viewport.zoomGroupLabel}>
          <button type="button" className={styles.compactBtn} aria-label={tr.viewport.zoomIn} onClick={onZoomIn}>
            +
          </button>
          <button type="button" className={styles.compactBtn} aria-label={tr.viewport.zoomOut} onClick={onZoomOut}>
            −
          </button>
          {canReset && (
            <button
              type="button"
              className={styles.compactResetBtn}
              aria-label={tr.viewport.resetAll}
              onClick={onResetAll}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M3.2 5.4A4.5 4.5 0 1 1 3 8.8" strokeLinecap="round" />
                <polyline points="2.5,2.8 3.1,5.6 5.8,4.9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
      </aside>
    )
  }

  return (
    <aside className={styles.hud} aria-label={tr.viewport.regionLabel}>
      {is3d && (
        <div className={styles.panel}>
          {compassSvg}
          {viewPresets && viewPresets.length > 0 && (
            <div className={styles.presetGrid} role="group" aria-label={tr.viewport.presetsLabel}>
              {viewPresets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={styles.presetBtn}
                  aria-pressed={p.active}
                  onClick={p.onSelect}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className={styles.panel} role="group" aria-label={tr.viewport.zoomGroupLabel}>
        <div className={styles.zoomRow}>
          <button
            type="button"
            className={styles.zoomBtn}
            aria-label={tr.viewport.zoomOut}
            title={`${tr.viewport.zoomOut} (−)`}
            onClick={onZoomOut}
          >
            −
          </button>
          <button
            type="button"
            className={styles.zoomPct}
            aria-label={tr.viewport.resetZoom}
            title={tr.viewport.resetZoom}
            onClick={onResetZoom}
          >
            %{zoomPct}
          </button>
          <button
            type="button"
            className={styles.zoomBtn}
            aria-label={tr.viewport.zoomIn}
            title={`${tr.viewport.zoomIn} (+)`}
            onClick={onZoomIn}
          >
            +
          </button>
        </div>

        {(hasSelection || canReset) && (
          <div className={styles.actionStack}>
            {hasSelection && (
              <button
                type="button"
                className={styles.actionBtn}
                title={tr.viewport.focusSelected}
                onClick={onFocusSelection}
              >
                {tr.viewport.focusSelected}
              </button>
            )}
            {canReset && (
              <button
                type="button"
                className={styles.actionBtn}
                title={`${tr.viewport.resetAll} (0)`}
                onClick={onResetAll}
              >
                {tr.viewport.resetAll}
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  )
})
