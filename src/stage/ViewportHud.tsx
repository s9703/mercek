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

/** Pusula geometrisi: masaüstünde eksen adlarına yer açan geniş kutu; mobilde yalnızca eksenler. */
const COMPASS_WIDE = { w: 88, h: 76, cx: 44, cy: 38, r: 17 } as const
const COMPASS_SMALL = { w: 68, h: 68, cx: 34, cy: 34, r: 20 } as const
/** Eksen adının nokta ile arasındaki boşluk ve kutu kenarına olan en küçük payı (px). */
const LABEL_GAP = 5
const LABEL_EDGE = 1
/** Eksen adının yarı yüksekliği (px; --yazi-2xs ≈ 11 px). */
const LABEL_HALF_H = 5.5

const AXIS_VECS: ReadonlyArray<{ id: 'x' | 'y' | 'z'; vec: WorldPoint }> = [
  { id: 'x', vec: { x: 1, y: 0, depth: 0 } },
  // Y yukarı doğru artan eksen olarak gösterilir (ekranda −y)
  { id: 'y', vec: { x: 0, y: -1, depth: 0 } },
  // Z izleyiciden öne doğru artan eksen (ekranda −depth)
  { id: 'z', vec: { x: 0, y: 0, depth: -1 } },
]

/**
 * Sağ kenar görünüm araç çubuğu:
 * - 3B sahnelerde 60 fps canlı dönen yönelim pusulası (hazır bakışlar sol alttaki kontrolde; ikinci kopya yok)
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

  const geom = compact ? COMPASS_SMALL : COMPASS_WIDE

  const drawCompass = (cam: Camera) => {
    // Pusula ortografiğe yakın sabit uzaklıkla çizilir ki eksenler bozulmasın.
    const orthoCam: Camera = { yaw: cam.yaw, pitch: cam.pitch, distance: 80 }
    const ends = AXIS_VECS.map((axis) => {
      const q = projectPoint(axis.vec, orthoCam)
      return { id: axis.id, q, ex: geom.cx + q.x * geom.r, ey: geom.cy + q.y * geom.r, inFront: q.viewDepth <= 0.05 }
    })
    // Yerleşmiş yazıların kutuları: eksen adları birbirinin ve öteki uç noktalarının üstüne binmesin.
    const placed: Array<{ x0: number; y0: number; x1: number; y1: number }> = []
    for (const { id, q, ex, ey, inFront } of ends) {
      const opacity = inFront ? '1' : '0.45'

      const line = lineRefs.current[id]
      if (line) {
        line.setAttribute('x2', ex.toFixed(1))
        line.setAttribute('y2', ey.toFixed(1))
        line.style.opacity = opacity
      }
      const dot = dotRefs.current[id]
      if (dot) {
        dot.setAttribute('cx', ex.toFixed(1))
        dot.setAttribute('cy', ey.toFixed(1))
        dot.setAttribute('r', inFront ? '2.4' : '1.7')
        dot.style.opacity = opacity
      }
      const txt = textRefs.current[id]
      if (txt) {
        // Eksen adı noktadan dışa doğru yaslanır; olmuyorsa (kutuya sığmıyor ya da başka bir ada
        // veya uç noktasına biniyor) noktanın altı, üstü ve öbür yanı sırayla denenir.
        const len = q.x * q.x + q.y * q.y
        const ux = len > 1e-6 ? q.x / Math.sqrt(len) : 0
        const uy = len > 1e-6 ? q.y / Math.sqrt(len) : -1
        const textW =
          typeof txt.getComputedTextLength === 'function' && txt.getComputedTextLength() > 0
            ? txt.getComputedTextLength()
            : txt.textContent!.length * 6.4
        const halfH = LABEL_HALF_H
        const right = { x: ex + LABEL_GAP, y: ey }
        const left = { x: ex - LABEL_GAP - textW, y: ey }
        const below = { x: ex - textW / 2, y: ey + LABEL_GAP + halfH }
        const above = { x: ex - textW / 2, y: ey - LABEL_GAP - halfH }
        const [v0, v1] = uy >= 0 ? [below, above] : [above, below]
        const sideways = Math.abs(ux) > 0.35
        const [o0, o1] = ux >= 0 ? [right, left] : [left, right]
        const candidates = sideways ? [o0, v0, v1, o1] : [v0, o0, o1, v1]
        let best = candidates[0] ?? right
        let bestCost = Infinity
        for (const [i, c] of candidates.entries()) {
          const x = Math.min(Math.max(c.x, LABEL_EDGE), geom.w - LABEL_EDGE - textW)
          const y = Math.min(Math.max(c.y, halfH), geom.h - halfH)
          const box = { x0: x, y0: y - halfH, x1: x + textW, y1: y + halfH }
          let cost = i * 0.5 + Math.abs(x - c.x) + Math.abs(y - c.y)
          for (const o of placed) {
            const w = Math.min(box.x1, o.x1) - Math.max(box.x0, o.x0)
            const h = Math.min(box.y1, o.y1) - Math.max(box.y0, o.y0)
            if (w > 0 && h > 0) cost += w * h
          }
          // Uç noktaları ve eksen çizgileri (merkezden uca örneklenen noktalar) yazının altında kalmasın.
          for (const e of ends) {
            for (let t = 0; t <= 1.001; t += 0.25) {
              const px = geom.cx + (e.ex - geom.cx) * t
              const py = geom.cy + (e.ey - geom.cy) * t
              if (px > box.x0 - 2 && px < box.x1 + 2 && py > box.y0 - 2 && py < box.y1 + 2) cost += t === 1 ? 40 : 12
            }
          }
          if (cost < bestCost) {
            bestCost = cost
            best = { x, y }
          }
        }
        placed.push({ x0: best.x, y0: best.y - halfH, x1: best.x + textW, y1: best.y + halfH })
        txt.setAttribute('x', best.x.toFixed(1))
        txt.setAttribute('y', best.y.toFixed(1))
        txt.style.opacity = opacity
      }
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, () => ({ updateCamera: drawCompass }), [compact])

  useEffect(() => {
    if (is3d) drawCompass(camera)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [is3d, camera, compact])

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
      viewBox={`0 0 ${geom.w} ${geom.h}`}
      width={compact ? 38 : geom.w}
      height={compact ? 38 : geom.h}
      role="img"
      aria-label={tr.viewport.compassAria}
    >
      <circle cx={geom.cx} cy={geom.cy} r={geom.r + 1} className={styles.compassRing} />
      <circle cx={geom.cx} cy={geom.cy} r="1.8" className={styles.compassOrigin} />
      {AXIS_VECS.map((axis) => (
        <g key={axis.id}>
          <line
            ref={(n) => {
              lineRefs.current[axis.id] = n
            }}
            x1={geom.cx}
            y1={geom.cy}
            x2={geom.cx}
            y2={geom.cy}
            className={axis.id === 'y' ? styles.axisLineStrong : styles.axisLine}
          />
          <circle
            ref={(n) => {
              dotRefs.current[axis.id] = n
            }}
            cx={geom.cx}
            cy={geom.cy}
            r="2.2"
            className={styles.axisDot}
          />
          <text
            ref={(n) => {
              textRefs.current[axis.id] = n
            }}
            x={geom.cx}
            y={geom.cy}
            className={styles.axisText}
            textAnchor="start"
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
            aria-label={activePreset ? `${activePreset.label}, ${tr.mobile.cycleViewAria}` : tr.mobile.cycleViewAria}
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
            aria-label={`%${zoomPct}, ${tr.viewport.resetZoomAria}`}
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
