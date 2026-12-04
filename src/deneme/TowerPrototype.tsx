import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import dockStyles from '../controls/CornerControl.module.css'
import { tr } from '../i18n/tr.ts'
import { getClassicLayout } from '../lenses/classic.ts'
import {
  BLOCK_L,
  getTowerBlockExtents,
  getTowerPositions,
  madelungAnomalies,
  rowToY,
  type BlockLetter,
  type TowerArrangement,
  type TowerPoint,
  type WorldPoint,
} from '../lenses/tower.ts'
import { ELEMENTS, ELEMENTS_BY_Z, accessibleElementName } from '../lib/data.ts'
import { SPRING_DONE, criticalSpringProgress, lerp } from '../lib/spring.ts'
import tileStyles from '../stage/ElementTile.module.css'
import { fitToViewport, projectPoint, projectedBounds, type Camera } from '../stage/projection.ts'
import styles from './TowerPrototype.module.css'

/**
 * 3B deneme sayfası (docs/plan/DENEME-3B.md). Atılabilir; ana uygulamaya bağlı değildir.
 * Kutular React ile bir kez çizilir; konumları her karede doğrudan DOM'a yazılır.
 */

type LayoutId = 'tower' | 'classic'
type CameraId = 'front' | 'oblique' | 'side'

const CAMERA_IDS: readonly CameraId[] = ['front', 'oblique', 'side']

const CAMERAS: Readonly<Record<CameraId, Camera>> = {
  front: { yaw: 0, pitch: 0, distance: 48 },
  oblique: { yaw: 0.38, pitch: 0.5, distance: 40 },
  side: { yaw: 1.25, pitch: 0.28, distance: 48 },
}
/** Düz tabloyu neredeyse dik izdüşümle göstermek için uzak kamera. */
const CLASSIC_CAMERA: Camera = { yaw: 0, pitch: 0, distance: 400 }

/** Bu boyutun altında kutu sıkışık düzene geçer (ad gizlenir, sembol küçülür). */
const COMPACT_BELOW = 56
/** Bir dünya biriminin ne kadarını kutu kaplar (geri kalanı aralık). */
const TILE_FRACTION = 0.9
const MAX_STAGGER_MS = 120
const PAD = { top: 132, right: 96, bottom: 92, left: 40 }

interface Fit {
  unit: number
  offsetX: number
  offsetY: number
}

interface AnimState {
  cur: Map<number, WorldPoint>
  from: Map<number, WorldPoint>
  to: Map<number, WorldPoint>
  delay: Map<number, number>
  cam: Camera
  camFrom: Camera
  camTo: Camera
  fit: Fit
  fitFrom: Fit
  fitTo: Fit
  guide: number
  guideFrom: number
  guideTo: number
  start: number
  raf: number | null
  size: { w: number; h: number }
  screen: Map<number, { x: number; y: number }>
  /** DOM'a son yazılan kutu boyutu (px) */
  tilePx: number
}

function classicPositions(): Map<number, WorldPoint> {
  const spec = getClassicLayout(18, 'iupac')
  const out = new Map<number, WorldPoint>()
  for (const [z, p] of spec.positions) {
    const y = p.row <= 6 ? p.row : p.row - 0.55
    out.set(z, { x: p.col - 8.5, y: y - 4.2, depth: 0 })
  }
  return out
}

function readParams(): { technical: boolean; layout: LayoutId; camera: CameraId; arrangement: TowerArrangement } {
  const params = new URLSearchParams(window.location.search)
  const bakis = params.get('bakis')
  return {
    arrangement: params.get('kule') === 'ortali' ? 'centered' : 'janet',
    technical: params.get('derinlik') === 'teknik',
    layout: params.get('duzen') === 'klasik' ? 'classic' : 'tower',
    camera: bakis === 'onden' ? 'front' : bakis === 'yandan' ? 'side' : 'oblique',
  }
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function lerpCamera(a: Camera, b: Camera, t: number): Camera {
  return { yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t), distance: lerp(a.distance, b.distance, t) }
}

function lerpFit(a: Fit, b: Fit, t: number): Fit {
  return { unit: lerp(a.unit, b.unit, t), offsetX: lerp(a.offsetX, b.offsetX, t), offsetY: lerp(a.offsetY, b.offsetY, t) }
}

function computeFit(targets: ReadonlyMap<number, WorldPoint>, cam: Camera, size: { w: number; h: number }): Fit {
  const availW = Math.max(size.w - PAD.left - PAD.right, 200)
  const availH = Math.max(size.h - PAD.top - PAD.bottom, 200)
  return fitToViewport(projectedBounds(targets.values(), cam, 0.5), availW, availH)
}

const ARROW_VECTORS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** Ekrandaki izdüşüme göre ok yönündeki en yakın element (her bakışta çalışır). */
function screenNeighbor(
  fromZ: number,
  key: string,
  screen: ReadonlyMap<number, { x: number; y: number }>,
): number | null {
  const dir = ARROW_VECTORS[key]
  const origin = screen.get(fromZ)
  if (!dir || !origin) return null
  let best: number | null = null
  let bestScore = Infinity
  for (const [z, p] of screen) {
    if (z === fromZ) continue
    const dx = p.x - origin.x
    const dy = p.y - origin.y
    const along = dx * dir[0] + dy * dir[1]
    if (along <= 1) continue
    const across = Math.abs(dx * dir[1] - dy * dir[0])
    if (across > along * 1.2) continue
    const score = along + across * 2.5
    if (score < bestScore) {
      bestScore = score
      best = z
    }
  }
  return best
}

export function TowerPrototype() {
  const initial = useMemo(() => readParams(), [])
  const tower = useMemo(() => getTowerPositions(initial.arrangement), [initial.arrangement])
  const extents = useMemo(() => getTowerBlockExtents(tower), [tower])
  const classic = useMemo(() => classicPositions(), [])
  const anomalies = useMemo(() => madelungAnomalies(), [])

  const rowAnchors = useMemo(() => {
    const anchors: Array<{ row: number; point: WorldPoint }> = []
    for (let row = 1; row <= 8; row += 1) {
      let right: TowerPoint | null = null
      for (const p of tower.values()) {
        if (p.row === row && (right === null || p.x > right.x)) right = p
      }
      if (right) anchors.push({ row, point: { x: right.x + 0.7, y: rowToY(row), depth: right.depth } })
    }
    return anchors
  }, [tower])

  const [layout, setLayout] = useState<LayoutId>(initial.layout)
  const [cameraId, setCameraId] = useState<CameraId | null>(initial.camera)
  const [technical, setTechnical] = useState<boolean>(initial.technical)
  const [selectedZ, setSelectedZ] = useState<number | null>(null)
  const [focusedZ, setFocusedZ] = useState<number>(1)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const layerRef = useRef<HTMLDivElement | null>(null)
  const tileRefs = useRef(new Map<number, HTMLButtonElement | null>())
  const planeRefs = useRef(new Map<BlockLetter, SVGPolygonElement | null>())
  const blockLabelRefs = useRef(new Map<BlockLetter, SVGGElement | null>())
  const rowLabelRefs = useRef(new Map<number, SVGTextElement | null>())
  const guideRef = useRef<SVGGElement | null>(null)
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number; moved: boolean; id: number } | null>(null)
  const towerCameraRef = useRef<Camera>(CAMERAS[initial.camera])

  const anim = useRef<AnimState | null>(null)
  if (anim.current === null) {
    const start = initial.layout === 'tower' ? tower : classic
    const cam = initial.layout === 'tower' ? CAMERAS[initial.camera] : CLASSIC_CAMERA
    const fit = { unit: 60, offsetX: 0, offsetY: 0 }
    const guide = initial.layout === 'tower' ? 1 : 0
    anim.current = {
      cur: new Map(start),
      from: new Map(start),
      to: new Map(start),
      delay: new Map(),
      cam,
      camFrom: cam,
      camTo: cam,
      fit,
      fitFrom: fit,
      fitTo: fit,
      guide,
      guideFrom: guide,
      guideTo: guide,
      start: 0,
      raf: null,
      size: { w: 1440, h: 900 },
      screen: new Map(),
      tilePx: 0,
    }
  }

  const renderFrame = useCallback(() => {
    const s = anim.current
    if (!s) return
    const availW = Math.max(s.size.w - PAD.left - PAD.right, 200)
    const availH = Math.max(s.size.h - PAD.top - PAD.bottom, 200)
    const cx = PAD.left + availW / 2
    const cy = PAD.top + availH / 2
    const toScreen = (p: WorldPoint) => {
      const q = projectPoint(p, s.cam)
      return {
        x: cx + (q.x + s.fit.offsetX) * s.fit.unit,
        y: cy + (q.y + s.fit.offsetY) * s.fit.unit,
        scale: q.scale,
        depth: q.viewDepth,
      }
    }

    // Kutu boyutu geçişin HEDEF sığdırmasına göre bir kez yazılır (her karede yerleşim
    // hesabı olmasın); aradaki büyüklük farkı ve perspektif ölçekle verilir.
    const tilePx = Math.round(s.fitTo.unit * TILE_FRACTION)
    const fitScale = (s.fit.unit * TILE_FRACTION) / tilePx
    if (tilePx !== s.tilePx && layerRef.current) {
      const compact = tilePx < COMPACT_BELOW
      if (compact !== s.tilePx < COMPACT_BELOW || s.tilePx === 0) {
        for (const el of tileRefs.current.values()) el?.classList.toggle(tileStyles.compact ?? '', compact)
      }
      layerRef.current.style.setProperty('--kutu-genislik', `${tilePx}px`)
      layerRef.current.style.setProperty('--kutu-yukseklik', `${tilePx}px`)
      s.tilePx = tilePx
    }

    for (const [z, p] of s.cur) {
      const el = tileRefs.current.get(z)
      if (!el) continue
      const q = toScreen(p)
      el.style.transform = `translate3d(${(q.x - tilePx / 2).toFixed(2)}px, ${(q.y - tilePx / 2).toFixed(2)}px, 0) scale(${(q.scale * fitScale).toFixed(4)})`
      const zIndex = String(10000 - Math.round(q.depth * 20))
      if (el.style.zIndex !== zIndex) el.style.zIndex = zIndex
      s.screen.set(z, { x: q.x, y: q.y })
    }

    if (guideRef.current) {
      guideRef.current.style.opacity = s.guide.toFixed(3)
      guideRef.current.style.visibility = s.guide < 0.01 ? 'hidden' : 'visible'
    }
    for (const ext of extents) {
      const top = rowToY(ext.firstRow) - 0.5
      const bottom = rowToY(ext.lastRow) + 0.5
      const corners = [
        { x: ext.xMin, y: top, depth: ext.depth },
        { x: ext.xMax, y: top, depth: ext.depth },
        { x: ext.xMax, y: bottom, depth: ext.depth },
        { x: ext.xMin, y: bottom, depth: ext.depth },
      ].map(toScreen)
      planeRefs.current.get(ext.block)?.setAttribute('points', corners.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' '))
      const label = blockLabelRefs.current.get(ext.block)
      const anchor = toScreen({ x: ext.xMin, y: top - 0.8, depth: ext.depth })
      label?.setAttribute('transform', `translate(${anchor.x.toFixed(1)} ${anchor.y.toFixed(1)})`)
    }
    for (const { row, point } of rowAnchors) {
      const label = rowLabelRefs.current.get(row)
      const q = toScreen(point)
      label?.setAttribute('x', q.x.toFixed(1))
      label?.setAttribute('y', q.y.toFixed(1))
    }
  }, [extents, rowAnchors])

  const tickRef = useRef<(now: number) => void>(() => {})
  const tick = useCallback(
    (now: number) => {
      const s = anim.current
      if (!s) return
      const tGlobal = (now - s.start) / 1000
      const eGlobal = criticalSpringProgress(tGlobal)
      let done = eGlobal >= SPRING_DONE
      for (const [z, to] of s.to) {
        const from = s.from.get(z) ?? to
        const e = criticalSpringProgress(tGlobal - (s.delay.get(z) ?? 0) / 1000)
        if (e < SPRING_DONE) done = false
        s.cur.set(z, { x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e), depth: lerp(from.depth, to.depth, e) })
      }
      s.cam = lerpCamera(s.camFrom, s.camTo, eGlobal)
      s.fit = lerpFit(s.fitFrom, s.fitTo, eGlobal)
      s.guide = lerp(s.guideFrom, s.guideTo, eGlobal)
      renderFrame()
      s.raf = done ? null : requestAnimationFrame((t) => tickRef.current(t))
    },
    [renderFrame],
  )
  useEffect(() => {
    tickRef.current = tick
  }, [tick])

  const startTransition = useCallback(
    (targets: ReadonlyMap<number, WorldPoint>, cam: Camera, guideTo: number) => {
      const s = anim.current
      if (!s) return
      s.from = new Map(s.cur)
      s.to = new Map(targets)
      let maxDist = 0
      const dists = new Map<number, number>()
      for (const [z, to] of targets) {
        const from = s.cur.get(z) ?? to
        const d = Math.hypot(to.x - from.x, to.y - from.y, to.depth - from.depth)
        dists.set(z, d)
        maxDist = Math.max(maxDist, d)
      }
      s.delay = new Map([...dists].map(([z, d]) => [z, maxDist > 0 ? (d / maxDist) * MAX_STAGGER_MS : 0]))
      s.camFrom = s.cam
      s.camTo = cam
      s.fitFrom = s.fit
      s.fitTo = computeFit(targets, cam, s.size)
      s.guideFrom = s.guide
      s.guideTo = guideTo
      s.start = performance.now()

      if (prefersReducedMotion()) {
        s.cur = new Map(targets)
        s.cam = cam
        s.fit = s.fitTo
        s.guide = guideTo
        renderFrame()
        return
      }
      if (s.raf === null) s.raf = requestAnimationFrame((t) => tickRef.current(t))
    },
    [renderFrame],
  )

  // Boyut değişince yeniden sığdır (geçiş olmadan).
  useLayoutEffect(() => {
    const el = stageRef.current
    const s = anim.current
    if (!el || !s) return
    const update = () => {
      const rect = el.getBoundingClientRect()
      s.size = { w: rect.width, h: rect.height }
      const fit = computeFit(s.to, s.camTo, s.size)
      s.fit = fit
      s.fitFrom = fit
      s.fitTo = fit
      renderFrame()
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => {
      observer.disconnect()
      if (s.raf !== null) cancelAnimationFrame(s.raf)
      s.raf = null
    }
  }, [renderFrame])

  const goLayout = useCallback(
    (next: LayoutId) => {
      setLayout(next)
      if (next === 'classic') {
        startTransition(classic, CLASSIC_CAMERA, 0)
      } else {
        startTransition(tower, towerCameraRef.current, 1)
      }
    },
    [classic, tower, startTransition],
  )

  const goCamera = useCallback(
    (next: CameraId) => {
      setCameraId(next)
      towerCameraRef.current = CAMERAS[next]
      if (layout === 'tower') startTransition(tower, CAMERAS[next], 1)
      else goLayout('tower')
    },
    [layout, tower, startTransition, goLayout],
  )

  // Klavye: 1/2 düzen, D derinlik, Esc seçimi kaldırır.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === '1') goLayout('tower')
      else if (event.key === '2') goLayout('classic')
      else if (event.key === 'd' || event.key === 'D') setTechnical((v) => !v)
      else if (event.key === 'Escape') setSelectedZ(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goLayout])

  // Sürükleyerek döndürme (yalnızca kulede).
  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const s = anim.current
      if (!s || event.button !== 0 || layout !== 'tower') return
      dragRef.current = { x: event.clientX, y: event.clientY, yaw: s.cam.yaw, pitch: s.cam.pitch, moved: false, id: event.pointerId }
    },
    [layout],
  )

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current
      const s = anim.current
      if (!drag || !s) return
      const dx = event.clientX - drag.x
      const dy = event.clientY - drag.y
      if (!drag.moved && Math.hypot(dx, dy) < 5) return
      if (!drag.moved) {
        drag.moved = true
        stageRef.current?.setPointerCapture(drag.id)
        setCameraId(null)
      }
      const cam: Camera = {
        yaw: drag.yaw - dx * 0.006,
        pitch: Math.min(1.3, Math.max(-0.3, drag.pitch + dy * 0.004)),
        distance: s.cam.distance,
      }
      s.cam = cam
      s.camFrom = cam
      s.camTo = cam
      towerCameraRef.current = cam
      renderFrame()
    },
    [renderFrame],
  )

  const onPointerUp = useCallback(() => {
    const drag = dragRef.current
    dragRef.current = null
    if (drag?.moved) startTransition(tower, towerCameraRef.current, 1)
  }, [startTransition, tower])

  const onTileKeyDown = useCallback((z: number, event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (!(event.key in ARROW_VECTORS)) return
    event.preventDefault()
    const s = anim.current
    if (!s) return
    const next = screenNeighbor(z, event.key, s.screen)
    if (next !== null) {
      setFocusedZ(next)
      tileRefs.current.get(next)?.focus()
    }
  }, [])

  const selected = selectedZ !== null ? ELEMENTS_BY_Z.get(selectedZ) : undefined
  const selectedTower = selectedZ !== null ? tower.get(selectedZ) : undefined
  const title = layout === 'tower' ? tr.deneme.towerTitle : tr.deneme.classicTitle
  const summary =
    layout === 'tower' ? (technical ? tr.deneme.towerSummaryTechnical : tr.deneme.towerSummary) : tr.deneme.classicSummary

  return (
    <main className={styles.page}>
      <section className={styles.info} aria-live="polite">
        <p className={styles.badge}>{tr.deneme.badge}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.summary}>{summary}</p>
        {layout === 'tower' && <p className={styles.legend}>{tr.deneme.anomalyLegend}</p>}
        <div className={styles.selection}>
          {selected ? (
            <>
              <p className={styles.selName}>
                {selected.name_tr} <span translate="no">({selected.symbol})</span>
              </p>
              <p className={styles.selLine}>
                {tr.deneme.configLabel}: <span translate="no">{selected.electron_configuration.shorthand}</span>
              </p>
              {technical && selectedTower && (
                <p className={styles.selLine}>
                  {tr.deneme.rowPrefix}
                  {selectedTower.row}, {tr.deneme.lPrefix}
                  {BLOCK_L[selectedTower.block]}
                </p>
              )}
              {anomalies.has(selected.z) && <p className={styles.selNote}>{tr.deneme.anomalyNote}</p>}
            </>
          ) : (
            <p className={styles.selLine}>{tr.deneme.noSelection}</p>
          )}
        </div>
      </section>

      <div
        ref={stageRef}
        className={styles.stage}
        role="region"
        aria-label={tr.app.stageLabel}
        data-duzen={layout}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <svg className={styles.guides} aria-hidden="true">
          <g ref={guideRef}>
            {[...extents].reverse().map((ext) => (
              <polygon
                key={ext.block}
                ref={(node) => {
                  planeRefs.current.set(ext.block, node)
                }}
                className={styles.plane}
              />
            ))}
            {extents.map((ext) => (
              <g
                key={ext.block}
                ref={(node) => {
                  blockLabelRefs.current.set(ext.block, node)
                }}
              >
                <text className={styles.blockLabel} x={0} y={0}>
                  {ext.block}
                  {tr.deneme.blockSuffix}
                  {technical && (
                    <tspan className={styles.blockSub}>
                      {' ('}
                      {tr.deneme.lPrefix}
                      {ext.l}
                      {')'}
                    </tspan>
                  )}
                </text>
              </g>
            ))}
            {rowAnchors.map(({ row }) => (
              <text
                key={row}
                ref={(node) => {
                  rowLabelRefs.current.set(row, node)
                }}
                className={styles.rowLabel}
                textAnchor="start"
                dominantBaseline="middle"
              >
                {technical ? `${tr.deneme.rowPrefix}${row}` : row}
              </text>
            ))}
          </g>
        </svg>

        <div ref={layerRef} className={styles.tilesLayer}>
          {ELEMENTS.map((element) => (
            <button
              key={element.z}
              ref={(node) => {
                tileRefs.current.set(element.z, node)
              }}
              type="button"
              className={`${tileStyles.tile} ${styles.tile}`}
              data-z={element.z}
              data-symbol={element.symbol}
              data-kategori={element.category.code}
              data-superheavy={element.superheavy ? 'true' : undefined}
              aria-label={accessibleElementName(element)}
              aria-pressed={selectedZ === element.z}
              title={element.name_tr}
              tabIndex={focusedZ === element.z ? 0 : -1}
              onClick={() => {
                setFocusedZ(element.z)
                setSelectedZ((prev) => (prev === element.z ? null : element.z))
              }}
              onFocus={() => setFocusedZ(element.z)}
              onKeyDown={(event) => onTileKeyDown(element.z, event)}
            >
              <span className={tileStyles.topRow}>
                <span className={tileStyles.z}>{element.z}</span>
              </span>
              <span
                className={`${tileStyles.symbol} ${anomalies.has(element.z) ? styles.anomaly : ''}`}
                translate="no"
              >
                {element.symbol}
              </span>
              <span className={`${tileStyles.name} ${styles.tileName}`}>{element.name_tr}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={dockStyles.dock} role="group" aria-label={tr.controls.regionLabel}>
        <div className={dockStyles.bar}>
          <div className={dockStyles.group} role="group" aria-label={tr.deneme.layoutGroup}>
            <button type="button" className={dockStyles.segment} aria-pressed={layout === 'tower'} onClick={() => goLayout('tower')}>
              <span className={dockStyles.keyNum}>1</span>
              {tr.deneme.towerTitle}
            </button>
            <button type="button" className={dockStyles.segment} aria-pressed={layout === 'classic'} onClick={() => goLayout('classic')}>
              <span className={dockStyles.keyNum}>2</span>
              {tr.deneme.classicTitle}
            </button>
          </div>
          <span className={dockStyles.divider} aria-hidden="true" />
          <div className={dockStyles.group} role="group" aria-label={tr.deneme.cameraGroup}>
            {CAMERA_IDS.map((id) => (
              <button
                key={id}
                type="button"
                className={dockStyles.segment}
                aria-pressed={layout === 'tower' && cameraId === id}
                onClick={() => goCamera(id)}
              >
                {id === 'front' ? tr.deneme.cameraFront : id === 'oblique' ? tr.deneme.cameraOblique : tr.deneme.cameraSide}
              </button>
            ))}
          </div>
          <span className={dockStyles.divider} aria-hidden="true" />
          <div className={dockStyles.group} role="group" aria-label={tr.depth.label}>
            <button type="button" className={dockStyles.segment} aria-pressed={!technical} onClick={() => setTechnical(false)}>
              {tr.depth.student}
            </button>
            <button type="button" className={dockStyles.segment} aria-pressed={technical} onClick={() => setTechnical(true)}>
              {tr.depth.technical}
            </button>
          </div>
        </div>
        {layout === 'tower' && <p className={styles.hint}>{tr.deneme.dragHint}</p>}
      </div>
    </main>
  )
}
