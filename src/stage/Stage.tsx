import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import type { ElementRecord, PropertyId } from '../lib/data.ts'
import type { PropertyTrendPath } from '../lenses/property.ts'
import type { ExportTileRect, StageExportSnapshot } from '../lib/exportView.ts'
import { tr } from '../i18n/tr.ts'
import type { ColorMode } from '../lib/palette.ts'
import type { Phase } from '../lib/phase.ts'
import { SPRING_DONE, criticalSpringProgress, lerp } from '../lib/spring.ts'
import { computeDropLines, computeDynamicCube, type CubeDropLines } from './cube3d.ts'
import { updateDynamicCubeSvg, type DynamicCubeClasses } from './dynamicCubeSvg.ts'
import { ElementTile } from './ElementTile.tsx'
import { setHoveredZ } from './hoverStore.ts'
import {
  DEFAULT_VIEWPORT,
  clampZoom,
  fitToViewport,
  interpolateCamera,
  normalizeAngle,
  projectPoint,
  projectedBounds,
  zoomAroundPoint,
  type Camera,
  type ViewportTransform,
  type WorldPoint,
} from './projection.ts'
import { isArrowKey, screenNeighbor, type Guide, type NeighborLink, type SceneSpec } from './scene.ts'
import { clampUnit, lerpScreenTile, type ScreenTileState } from './screenTransition.ts'
import { computePinnedRailMetrics, findNearestElement, getStagePad } from './responsive.ts'
import styles from './Stage.module.css'

export interface StageViewportInfo {
  zoomPct: number
  /** Yakınlaştırma, kaydırma veya döndürme başlangıçtan farklı mı */
  transformed: boolean
}

export interface StageHandle {
  zoomBy: (factor: number) => void
  resetViewport: () => void
  focusElement: (z: number) => void
  focusElements: (zs: readonly number[]) => void
  /** Elementin kutusu sahnenin görünür alanında değilse (ör. mobilde alt sayfanın altında) yakınlığı bozmadan kaydırır. */
  ensureVisible: (z: number) => void
  /** Geçerli sahnenin SVG/PNG dışa aktarım anlık görüntüsünü üretir. */
  getExportSnapshot: () => StageExportSnapshot | null
}

interface StageProps {
  elements: readonly ElementRecord[]
  scene: SceneSpec
  metricProperty: PropertyId
  selectedZ: number | null
  compareZ?: number | null
  focusedZ: number
  matchedIds: ReadonlySet<number> | null
  /** Sembolün altı noktalı çizilecek elementler (ör. ideal dolum sırasından sapanlar) */
  markedIds: ReadonlySet<number> | null
  colorMode: ColorMode
  /** 'property' kipinde element → renk (null = veri yok) */
  fills: ReadonlyMap<number, string | null> | null
  /** 'phase' kipinde element → 1 atm fazı (null = veri yok) */
  phases?: ReadonlyMap<number, Phase | null> | null
  /** Alttaki sabit panellerin kapladığı yükseklik (px); sahne bunun üstüne sığdırılır */
  bottomInset: number
  /** Sol üstteki açıklamanın kapladığı yükseklik (px); 0 = yalnızca sabit kenar payı */
  topInset?: number
  /** Sağdaki inceleme çekmecesinin genişliği (px); açıkken sahne kalan alana sığdırılır */
  rightInset: number
  /**
   * Sahnenin üstünde duran sol üst kutu (başlık ve lejant; sağ ve alt kenarı, px). Sahne bütün ekrana
   * sığdırılır; kutular veya blok adları bu köşeye girerse sahne köşenin altına ya da sağına
   * (hangisi daha büyük kutu veriyorsa) sığdırılır.
   */
  avoidCorner?: ReadonlyArray<{ right: number; bottom: number }> | null
  /** Sahnenin boş yerine tıklandı (sürükleme değil) */
  onBackgroundClick?: () => void
  undiscoveredIds: ReadonlySet<number> | null
  tileNotes: ReadonlyMap<number, string> | null
  dashedIds: ReadonlySet<number> | null
  /** "Tahminler" anahtarı (kutudaki değer ve ipucu buna göre yazılır) */
  showEstimates?: boolean
  /** Görelilik katmanı açıkken köşeden işaretlenecek elementler */
  relativityIds?: ReadonlySet<number> | null
  /** Seçili elementten komşularına çizilecek çizgiler (kalıcı / yeni / kopan) */
  neighborLinks: readonly NeighborLink[] | null
  /** Seçili elementten farklı ailelerdeki eş-değer elementlere yay çizgileri */
  bridgeLinks?: readonly number[] | null
  /** Karşılaştırma çifti [zA, zB] */
  comparePair?: readonly [number, number] | null
  /** Karşılaştırılan iki element arasındaki en kısa komşuluk yolu (uçlar dahil); çizgi bu yoldan geçer (DESIGN.md §6.10) */
  comparePath?: readonly number[] | null
  /** Odak görünümü: tam görünür kalacak elementler; null = hiçbir kutu solmaz (DESIGN.md §6.8) */
  focusIds?: ReadonlySet<number> | null
  /** Karşılaştırma yolu etkinken yol dışındaki sıradan komşular (orta opaklık) */
  secondaryFocusIds?: ReadonlySet<number> | null
  /** 2B Özellik uzayı periyot/grup eğilim çizgileri */
  trendPaths?: readonly PropertyTrendPath[] | null
  onSelect: (z: number, shiftKey?: boolean) => void
  onFocusZ: (z: number) => void
  /** Fare bir elementin üzerine gelince veya ayrılınca (isteğe bağlı; HoverProbe doğrudan hoverStore dinler) */
  onHoverZ?: (z: number | null) => void
  /** Kullanıcı sürükleyerek döndürdü (bakış seçicisi "özel" duruma geçer) */
  onUserRotate?: (camera: Camera) => void
  /** Her karede canlı kamera açısı (3B yönelim pusulası için — React yeniden çizimi yapmaz) */
  onCameraFrame?: (camera: Camera) => void
  /** Yakınlaştırma / kaydırma yüzdesi değişince */
  onViewportInfo?: (info: StageViewportInfo) => void
  /** Boş sahneye çift tıklandığında tam görünüm sıfırlama */
  onDoubleReset?: () => void
  /** Dokunmatik uzun basma büyüteci etkinleşince / kapanınca */
  onTouchLoupe?: (active: boolean) => void
  /** Kutularda değer satırı görünüyor mu (sıkışık ve yalnızca sembollü kutularda görünmez) */
  onTileValuesVisible?: (visible: boolean) => void
}

/** Bir dünya biriminin ne kadarını kutu kaplar (geri kalanı aralık). */
const TILE_FRACTION = 0.9
const VOLUME_TILE_FRACTION = 0.92
/**
 * Kutular izleyiciye dönük olduğundan, kamera döndükçe komşu kutular arasındaki ekran aralığı
 * cos(açı) ile daralır; kutu da aynı oranda küçülmezse yan ve üst bakışta semboller üst üste biner.
 * Bu alt sınırın altındaki kutu okunmaz.
 */
const MIN_FORESHORTEN = 0.5

function foreshorten(angle: number): number {
  return Math.max(MIN_FORESHORTEN, Math.abs(Math.cos(angle)) / 0.97)
}

function tileFraction(cam: Camera, mode: SceneSpec['foreshortenMode']): number {
  if (mode === 'volume') return VOLUME_TILE_FRACTION
  return TILE_FRACTION * Math.min(1, foreshorten(cam.yaw), foreshorten(cam.pitch))
}

/** Sürükleme duyarlılığı (radyan/piksel) ve bırakınca süzülmenin sönümü (ms). */
const DRAG_YAW_PER_PX = 0.0062
const DRAG_PITCH_PER_PX = 0.0048
const PITCH_MIN = -1.25
const PITCH_MAX = 1.35
const INERTIA_DECAY_MS = 210
const INERTIA_MIN_SPEED = 0.00004
const INERTIA_MAX_SPEED = 0.0042

function clampPitch(pitch: number): number {
  return Math.min(PITCH_MAX, Math.max(PITCH_MIN, pitch))
}

/**
 * Histerezisli eşikler: yakınlaştırırken veya döndürürken titreme olmasın.
 * Tam düzen (numara, sembol, ad) 52 px yükseklik ister: 2 × 3 px iç pay + 2 px çerçeve + 11,1 px
 * numara satırı + 20,2 px sembol + 12,2 px ad. 48 px'lik kutuda adın alt uzantıları kesiliyordu (R3 K2).
 */
const COMPACT_ENTER = 52
const COMPACT_EXIT = 55
const MINI_EXPAND_ENTER = 1.95
const MINI_EXPAND_EXIT = 1.78

const MAX_STAGGER_MS = 120
const LOUPE_HOLD_MS = 230
const LOUPE_CANCEL_PX = 7
const LOUPE_SNAP_RADIUS = 72
const TOUCH_TAP_SNAP_RADIUS = 22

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
  /** Mercek geçişinde sıçramasız ekran uzayı ara değerleme durumu (yalnızca guidesChanged geçişlerinde) */
  screenBlend: {
    from: Map<number, ScreenTileState>
    to: Map<number, ScreenTileState>
    progress: Map<number, number>
  } | null
  /** Her elementin son çizilen ekran konumu ve ölçeği (sıçramasız geçiş başlangıcı için) */
  lastScreenTile: Map<number, ScreenTileState>
  /** Ekran sabitli "Veri yok" rayına yumuşak geçiş için önceki ekran konumları */
  pinnedFromScreen: Map<number, { x: number; y: number }>
  pinnedProgress: number
  cam: Camera
  camFrom: Camera
  camTo: Camera
  fit: Fit
  fitFrom: Fit
  fitTo: Fit
  vp: ViewportTransform
  vpFrom: ViewportTransform
  vpTo: ViewportTransform
  guideAlpha: number
  start: number
  raf: number | null
  size: StageSize
  aspect: number
  tilePx: number
  screen: Map<number, { x: number; y: number }>
  lastDepthOrder: string
}

function lerpFit(a: Fit, b: Fit, t: number): Fit {
  return { unit: lerp(a.unit, b.unit, t), offsetX: lerp(a.offsetX, b.offsetX, t), offsetY: lerp(a.offsetY, b.offsetY, t) }
}

function lerpVp(a: ViewportTransform, b: ViewportTransform, t: number): ViewportTransform {
  return { zoom: lerp(a.zoom, b.zoom, t), panX: lerp(a.panX, b.panX, t), panY: lerp(a.panY, b.panY, t) }
}

/** Sahne kabının boyutu ve panellerin kapladığı kenar payları (piksel). */
interface StageSize {
  w: number
  h: number
  /** Sol üstteki açıklama ve geçiş özetinin alt kenarı */
  top: number
  bottom: number
  right: number
  /** Sahnenin üstünde duran sol üst kutu (bkz. StageProps.avoidCorner) */
  avoid?: ReadonlyArray<{ right: number; bottom: number }> | null
}

function availableSize(size: StageSize, scene: SceneSpec) {
  const basePad = getStagePad(size.w, scene.rotatable, scene.id)
  const pad = { ...basePad, top: Math.max(basePad.top, size.top) }
  const totalW = Math.max(size.w - pad.left - pad.right - size.right, 200)
  const totalH = Math.max(size.h - pad.top - Math.max(pad.bottom, size.bottom), 180)
  const rail = computePinnedRailMetrics(scene.pinnedIds?.size ?? 0, totalW, totalH, size.w)
  const plotW = Math.max(totalW - rail.railW, 180)
  const plotH = Math.max(totalH - rail.railH, 160)
  return { w: plotW, h: plotH, totalW, totalH, pad, rail }
}

/** Sol üst köşe kutusu ile sahne arasında bırakılan boşluk (px). */
const CORNER_GAP = 14

/** Kılavuz yazısının yaklaşık genişliği (dünya birimi / karakter); sığdırmada yazının ucu da hesaba katılır. */
const TEXT_WORLD_PER_CHAR = 0.13
/** Kılavuz yazılarının harf başına yaklaşık piksel genişliği (--yazi-2xs; blok etiketi --yazi-xs). */
const TEXT_PX_PER_CHAR = 6.4
const BLOCK_TEXT_PX_PER_CHAR = 7.6

function guidePoints(guides: readonly Guide[], unit = Infinity): WorldPoint[] {
  return guides.flatMap((g) => {
    if (g.kind !== 'text') return g.points
    // Yazı ekranda sabit piksel boyutundadır: birim küçüldükçe (telefon) dünya genişliği büyür.
    const px = g.tone === 'blockLabel' ? BLOCK_TEXT_PX_PER_CHAR : TEXT_PX_PER_CHAR
    const w = g.text.length * Math.max(TEXT_WORLD_PER_CHAR, px / unit)
    const x0 = g.anchor === 'start' ? g.at.x : g.anchor === 'end' ? g.at.x - w : g.at.x - w / 2
    return [
      { ...g.at, x: x0 },
      { ...g.at, x: x0 + w },
    ]
  })
}

function cubeCornerPoints(scene: SceneSpec): WorldPoint[] {
  const c = scene.cube3d
  if (!c) return []
  const pad = 1.65
  return [
    { x: c.xMin - pad, y: c.yMin - pad, depth: c.zBack + pad },
    { x: c.xMax + pad, y: c.yMin - pad, depth: c.zBack + pad },
    { x: c.xMin - pad, y: c.yMax + pad, depth: c.zBack + pad },
    { x: c.xMax + pad, y: c.yMax + pad, depth: c.zBack + pad },
    { x: c.xMin - pad, y: c.yMin - pad, depth: c.zFront - pad },
    { x: c.xMax + pad, y: c.yMin - pad, depth: c.zFront - pad },
    { x: c.xMin - pad, y: c.yMax + pad, depth: c.zFront - pad },
    { x: c.xMax + pad, y: c.yMax + pad, depth: c.zFront - pad },
  ]
}

function computeFit(
  scene: SceneSpec,
  cam: Camera,
  size: StageSize,
): Fit {
  const avail = availableSize(size, scene)
  const pinned = scene.pinnedIds
  const activePositions: WorldPoint[] = []
  for (const [z, p] of scene.positions) {
    if (!pinned?.has(z)) activePositions.push(p)
  }
  const base = [...activePositions, ...cubeCornerPoints(scene)]
  const fitWith = (unit: number) =>
    fitToViewport(
      projectedBounds([...base, ...guidePoints(scene.guides, unit)], cam, 0.5, 0.5 * scene.cellAspect),
      avail.w,
      avail.h,
    )

  // Sığdırma hedef bakışın gerçek izdüşümüne göre yapılır (hazır bakışlar ekranı doldurur).
  // Serbest sürüklemede sığdırma sabit kalır (settleRotation), bu yüzden döndürürken zıplama olmaz.
  // Yazı genişliği birime bağlı olduğundan sığdırma birkaç adımda yakınsatılır.
  let fit = fitWith(Infinity)
  for (let i = 0; i < 3; i++) fit = fitWith(fit.unit)

  const corner = (size.avoid ?? []).filter((r) => r.right > 0 && r.bottom > 0)
  if (corner.length === 0) return fit
  // Sol üst köşedeki başlık sahnenin üstündedir. Sahne köşeye girmiyorsa bütün ekranı kullanır;
  // giriyorsa köşenin basamaklarının altındaki ve sağındaki alanlar denenir, kutuları en büyük çizen seçilir.
  const cx = avail.pad.left + avail.w / 2
  const cy = avail.pad.top + avail.h / 2
  const intrudes = (f: Fit) => {
    for (const p of [...base, ...guidePoints(scene.guides, f.unit)]) {
      const q = projectPoint(p, cam)
      const half = 0.5 * q.scale * f.unit
      const x = cx + (q.x + f.offsetX) * f.unit
      const y = cy + (q.y + f.offsetY) * f.unit
      for (const r of corner) {
        if (x - half < r.right + CORNER_GAP && y - half * scene.cellAspect < r.bottom + CORNER_GAP) return true
      }
    }
    return false
  }
  if (!intrudes(fit)) return fit
  const fitIn = (left: number, top: number): Fit | null => {
    const right = avail.pad.left + avail.w
    const bottom = avail.pad.top + avail.h
    const w = right - Math.max(avail.pad.left, left)
    const h = bottom - Math.max(avail.pad.top, top)
    if (w < 160 || h < 120) return null
    const inArea = (unit: number) =>
      fitToViewport(
        projectedBounds([...base, ...guidePoints(scene.guides, unit)], cam, 0.5, 0.5 * scene.cellAspect),
        w,
        h,
      )
    let f = inArea(Infinity)
    for (let i = 0; i < 3; i++) f = inArea(f.unit)
    // Alt alanın merkezi tam alanın merkezine göre kaydırılır; çizim her karede tam alana göre yapılır.
    const subCx = right - w / 2
    const subCy = bottom - h / 2
    return { unit: f.unit, offsetX: f.offsetX + (subCx - cx) / f.unit, offsetY: f.offsetY + (subCy - cy) / f.unit }
  }
  // Basamaklar: üstten başlayan alan bütün dikdörtgenlerin sağında, bir dikdörtgenin altından başlayan
  // alan yalnızca ondan daha aşağı inenlerin sağında olmalıdır.
  const tops = [0, ...corner.map((r) => r.bottom + CORNER_GAP)]
  let best: Fit | null = null
  for (const top of tops) {
    const blocking = corner.filter((r) => r.bottom + CORNER_GAP > top)
    const left = blocking.length > 0 ? Math.max(...blocking.map((r) => r.right)) + CORNER_GAP : 0
    const f = fitIn(left, top)
    if (f && (!best || f.unit > best.unit)) best = f
  }
  return best ?? fit
}

/** Ekran noktalarının dışbükey örtüsü (monoton zincir); kalınlıklı tepsi siluetleri için. */
function convexHull<T extends { x: number; y: number }>(points: readonly T[]): T[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
  if (sorted.length < 3) return sorted
  const cross = (o: T, a: T, b: T) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const lower: T[] = []
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) lower.pop()
    lower.push(p)
  }
  const upper: T[] = []
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const p = sorted[i]!
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) upper.pop()
    upper.push(p)
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)]
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const CUBE_CLASSES: DynamicCubeClasses = {
  cubeWall: styles.cubeWall ?? '',
  cubeWallFloor: styles.cubeWallFloor ?? '',
  cubeGridLine: styles.cubeGridLine ?? '',
  cubeEdge: styles.cubeEdge ?? '',
  cubeAxisLine: styles.cubeAxisLine ?? '',
  cubeTickMark: styles.cubeTickMark ?? '',
  axisLabel: styles.axisLabel ?? '',
  seriesLabel: styles.seriesLabel ?? '',
  dropLine: styles.dropLine ?? '',
  dropFoot: styles.dropFoot ?? '',
}

/** Klasik tablo yer tutucu anahtarından ("ph-57–71", "pht-89–103") atom numarası aralığını çıkarır. */
function placeholderRange(key: string): [number, number] | null {
  const m = key.match(/(\d+)[–-](\d+)$/)
  if (!m) return null
  return [Number(m[1]), Number(m[2])]
}

function rangeHasFocus(range: [number, number], focusSet: ReadonlySet<number>): boolean {
  for (let z = range[0]; z <= range[1]; z += 1) {
    if (focusSet.has(z)) return true
  }
  return false
}

/**
 * Mercekten bağımsız 3B sahne (AGENTS.md §3.3).
 * 118 HTML kutusu her zaman DOM'da kalır ve izleyiciye dönüktür; konum, perspektif
 * ölçeği, yakınlaştırma, kaydırma ve derinlik sırası her karede doğrudan DOM'a yazılır.
 */
export const Stage = forwardRef<StageHandle, StageProps>(function Stage(
  {
    elements,
    scene,
    metricProperty,
    selectedZ,
    compareZ = null,
    focusedZ,
    matchedIds,
    markedIds,
    colorMode,
    fills,
    phases,
    bottomInset,
    topInset = 0,
    rightInset,
    avoidCorner = null,
    onBackgroundClick,
    undiscoveredIds,
    tileNotes,
    dashedIds,
    showEstimates = false,
    relativityIds,
    neighborLinks,
    bridgeLinks = null,
    comparePair = null,
    comparePath = null,
    focusIds = null,
    secondaryFocusIds = null,
    trendPaths = null,
    onSelect,
    onFocusZ,
    onHoverZ,
    onUserRotate,
    onCameraFrame,
    onViewportInfo,
    onDoubleReset,
    onTouchLoupe,
    onTileValuesVisible,
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const layerRef = useRef<HTMLDivElement | null>(null)
  const tileRefs = useRef(new Map<number, HTMLButtonElement | null>())
  const guideRefs = useRef(new Map<string, SVGElement | null>())
  const trendRefs = useRef(new Map<string, SVGPolylineElement | null>())
  const depthGroupRefs = useRef(new Map<string, SVGGElement | null>())
  const depthContainerRef = useRef<SVGGElement | null>(null)
  const guideGroupRef = useRef<SVGGElement | null>(null)
  const cubeGroupRef = useRef<SVGGElement | null>(null)
  const cubePoolRef = useRef(new Map<string, SVGElement>())
  const floorDropLineRef = useRef<SVGLineElement | null>(null)
  const floorDropDotRef = useRef<SVGCircleElement | null>(null)
  const pinnedDividerRef = useRef<SVGLineElement | null>(null)
  const pinnedTitleRef = useRef<SVGTextElement | null>(null)
  const loupeGroupRef = useRef<SVGGElement | null>(null)
  const loupeInnerRef = useRef<SVGCircleElement | null>(null)
  const loupeOuterRef = useRef<SVGCircleElement | null>(null)
  const loupeHRef = useRef<SVGLineElement | null>(null)
  const loupeVRef = useRef<SVGLineElement | null>(null)

  const sceneRef = useRef<SceneSpec>(scene)
  const elementsRef = useRef(elements)
  const selectedRef = useRef<number | null>(selectedZ)
  const compareZRef = useRef<number | null>(compareZ)
  const hoveredRef = useRef<number | null>(null)
  /**
   * Sahne yeniden sığınca (seçim, panel, mercek, boyut) kutular imlecin altından kayar; tarayıcı bu sırada
   * imlecin altına gelen kutu için "pointerenter" verir ve üzerine gelme kartı kullanıcının işaret etmediği
   * elementi gösterir. Kart, imleç gerçekten kımıldayana kadar susturulur.
   */
  const hoverArmedRef = useRef(true)
  const lastMouseMoveRef = useRef<{ x: number; y: number } | null>(null)
  const onHoverZRef = useRef(onHoverZ)
  useLayoutEffect(() => {
    onHoverZRef.current = onHoverZ
  }, [onHoverZ])
  const disarmHover = useCallback(() => {
    hoverArmedRef.current = false
    if (hoveredRef.current === null) return
    hoveredRef.current = null
    setHoveredZ(null)
    onHoverZRef.current?.(null)
  }, [])
  const matchedIdsRef = useRef<ReadonlySet<number> | null>(matchedIds)
  const undiscoveredRef = useRef<ReadonlySet<number> | null>(undiscoveredIds)
  const focusIdsRef = useRef<ReadonlySet<number> | null>(focusIds)
  const trendPathsRef = useRef<readonly PropertyTrendPath[] | null>(trendPaths)
  const linkRefs = useRef(new Map<number, SVGLineElement | null>())
  const linksRef = useRef<readonly NeighborLink[] | null>(neighborLinks)
  const bridgeRefs = useRef(new Map<number, SVGPathElement | null>())
  const bridgesRef = useRef<readonly number[] | null>(bridgeLinks)
  const compareLineRef = useRef<SVGPolylineElement | null>(null)
  const comparePairRef = useRef<readonly [number, number] | null>(comparePair)
  const comparePathRef = useRef<readonly number[] | null>(comparePath)
  const onCameraFrameRef = useRef(onCameraFrame)
  const onViewportInfoRef = useRef(onViewportInfo)
  const onTouchLoupeRef = useRef(onTouchLoupe)
  const onTileValuesVisibleRef = useRef(onTileValuesVisible)
  const tileValuesVisibleRef = useRef<boolean | null>(null)
  const lastVpInfoRef = useRef<StageViewportInfo>({ zoomPct: 100, transformed: false })

  useLayoutEffect(() => {
    onCameraFrameRef.current = onCameraFrame
    onViewportInfoRef.current = onViewportInfo
    onTouchLoupeRef.current = onTouchLoupe
    onTileValuesVisibleRef.current = onTileValuesVisible
  }, [onCameraFrame, onViewportInfo, onTouchLoupe, onTileValuesVisible])

  // Dokunmatik uzun basma büyüteci
  const loupeTimerRef = useRef<number | null>(null)
  const loupeStateRef = useRef<{
    active: boolean
    pointerId: number
    startX: number
    startY: number
    lockedZ: number | null
  } | null>(null)

  // Çoklu işaretçi (dokunmatik sıkıştırma) ve sürükleme / kaydırma durumu
  const pointersRef = useRef(new Map<number, { x: number; y: number }>())
  const pinchRef = useRef<{ dist: number; midX: number; midY: number; vp: ViewportTransform } | null>(null)
  const spaceDownRef = useRef(false)
  const [spacePanning, setSpacePanning] = useState(false)

  const dragRef = useRef<{
    mode: 'orbit' | 'pan'
    x: number
    y: number
    yaw: number
    pitch: number
    panX: number
    panY: number
    moved: boolean
    id: number
    vYaw: number
    vPitch: number
    lastT: number
    lastX: number
    lastY: number
  } | null>(null)

  const inertiaRef = useRef<number | null>(null)
  const justDraggedRef = useRef(false)
  const [compact, setCompact] = useState(false)
  const compactRef = useRef(false)
  const [expandedMini, setExpandedMini] = useState(false)
  const expandedMiniRef = useRef(false)

  const tileRef = useCallback((node: HTMLButtonElement | null) => {
    if (node) tileRefs.current.set(Number(node.dataset.z), node)
  }, [])

  const setMoving = useCallback((on: boolean) => {
    containerRef.current?.toggleAttribute('data-hareket', on)
  }, [])

  const anim = useRef<AnimState | null>(null)
  if (anim.current === null) {
    const fit = { unit: 60, offsetX: 0, offsetY: 0 }
    anim.current = {
      cur: new Map(scene.positions),
      from: new Map(scene.positions),
      to: new Map(scene.positions),
      delay: new Map(),
      screenBlend: null,
      lastScreenTile: new Map(),
      pinnedFromScreen: new Map(),
      pinnedProgress: 1,
      cam: scene.camera,
      camFrom: scene.camera,
      camTo: scene.camera,
      fit,
      fitFrom: fit,
      fitTo: fit,
      vp: { ...DEFAULT_VIEWPORT },
      vpFrom: { ...DEFAULT_VIEWPORT },
      vpTo: { ...DEFAULT_VIEWPORT },
      guideAlpha: 1,
      start: 0,
      raf: null,
      size: { w: 1440, h: 900, top: 0, bottom: 72, right: 0 },
      aspect: scene.cellAspect,
      tilePx: 0,
      screen: new Map(),
      lastDepthOrder: '',
    }
  }

  /**
   * Kutu düzeni (sıkışık ↔ tam) kutunun yakınlaştırmasız CSS boyutuna göre seçilir: yakınlaştırma
   * yalnızca `scale` ile büyütür, kutunun içi aynı kalır. Etkin boyuta göre seçilince 29 px'lik
   * kutu %210'da tam düzene geçiyor ve yazılar kutudan taşıyordu (R3 K1).
   */
  const syncDetailThresholds = useCallback((cssTilePx: number, zoom: number) => {
    const nextCompact = compactRef.current ? cssTilePx < COMPACT_EXIT : cssTilePx < COMPACT_ENTER
    if (nextCompact !== compactRef.current) {
      compactRef.current = nextCompact
      setCompact(nextCompact)
    }
    // Sıkışık kutuda değer satırı yalnızca kutu yüksekliği ≥ 29 px iken görünür (ElementTile.module.css @container).
    const aspect = anim.current?.aspect ?? 1
    const valuesVisible =
      sceneRef.current.tileContent !== 'symbol' && (!nextCompact || Math.round(cssTilePx * aspect) >= 29)
    if (valuesVisible !== tileValuesVisibleRef.current) {
      tileValuesVisibleRef.current = valuesVisible
      onTileValuesVisibleRef.current?.(valuesVisible)
    }
    const nextExpanded = expandedMiniRef.current ? zoom >= MINI_EXPAND_EXIT : zoom >= MINI_EXPAND_ENTER
    if (nextExpanded !== expandedMiniRef.current) {
      expandedMiniRef.current = nextExpanded
      setExpandedMini(nextExpanded)
    }
  }, [])

  const emitViewportInfo = useCallback((vp: ViewportTransform) => {
    const zoomPct = Math.round(vp.zoom * 100)
    // Yakınlaştırılmış sahnede kutular durunca yeniden boyansın diye (bkz. ElementTile.module.css).
    containerRef.current?.toggleAttribute('data-yakin', vp.zoom > 1.02)
    const transformed = Math.abs(vp.zoom - 1) > 0.015 || Math.hypot(vp.panX, vp.panY) > 2
    const prev = lastVpInfoRef.current
    if (prev.zoomPct !== zoomPct || prev.transformed !== transformed) {
      lastVpInfoRef.current = { zoomPct, transformed }
      onViewportInfoRef.current?.({ zoomPct, transformed })
    }
  }, [])

  const applyTileSize = useCallback(() => {
    const s = anim.current
    const layer = layerRef.current
    if (!s || !layer) return
    const mode = sceneRef.current.foreshortenMode
    const tilePx = Math.max(22, Math.round(s.fitTo.unit * tileFraction(s.camTo, mode)))
    layer.style.setProperty('--kutu-genislik', `${tilePx}px`)
    layer.style.setProperty('--kutu-yukseklik', `${Math.round(tilePx * s.aspect)}px`)
    s.tilePx = tilePx
    syncDetailThresholds(tilePx, s.vp.zoom)
  }, [syncDetailThresholds])

  const renderFrame = useCallback(() => {
    const s = anim.current
    if (!s || s.tilePx === 0) return
    const activeScene = sceneRef.current
    const avail = availableSize(s.size, activeScene)
    const cx = avail.pad.left + avail.w / 2
    const cy = avail.pad.top + avail.h / 2
    const unitZoom = s.fit.unit * s.vp.zoom

    const toScreen = (p: WorldPoint) => {
      const q = projectPoint(p, s.cam)
      return {
        x: cx + (q.x + s.fit.offsetX) * unitZoom + s.vp.panX,
        y: cy + (q.y + s.fit.offsetY) * unitZoom + s.vp.panY,
        scale: q.scale,
        depth: q.viewDepth,
      }
    }

    const fitScale = (s.fit.unit * tileFraction(s.cam, activeScene.foreshortenMode) * s.vp.zoom) / s.tilePx
    const halfW = s.tilePx / 2
    const halfH = (s.tilePx * s.aspect) / 2
    const pinnedIds = activeScene.pinnedIds
    const rail = avail.rail

    // 1) Sabit 2B "Veri yok" kenar rayı koordinatları (genişte sağ dikey ray, darda alt yatay şerit)
    const pinnedScreen = new Map<number, { x: number; y: number }>()
    if (pinnedIds && pinnedIds.size > 0) {
      const sortedPinned = [...pinnedIds].sort((a, b) => a - b)
      if (rail.orientation === 'bottom') {
        const railTop = avail.pad.top + avail.h + 18
        const railLeft = avail.pad.left + 4
        const usableW = Math.max(120, avail.totalW - 8)
        const perRow = Math.max(4, Math.floor((usableW + rail.gap) / (rail.tileW + rail.gap)))
        sortedPinned.forEach((z, idx) => {
          const row = Math.floor(idx / perRow)
          const col = idx % perRow
          pinnedScreen.set(z, {
            x: railLeft + col * (rail.tileW + rail.gap) + rail.tileW / 2,
            y: railTop + row * (rail.tileH + rail.gap) + rail.tileH / 2,
          })
        })
        if (pinnedDividerRef.current) {
          const divY = railTop - 13
          pinnedDividerRef.current.setAttribute('x1', (avail.pad.left + 2).toFixed(1))
          pinnedDividerRef.current.setAttribute('y1', divY.toFixed(1))
          pinnedDividerRef.current.setAttribute('x2', (avail.pad.left + avail.totalW - 2).toFixed(1))
          pinnedDividerRef.current.setAttribute('y2', divY.toFixed(1))
        }
        if (pinnedTitleRef.current) {
          pinnedTitleRef.current.setAttribute('x', (avail.pad.left + 4).toFixed(1))
          pinnedTitleRef.current.setAttribute('y', (railTop - 6).toFixed(1))
        }
      } else {
        const railLeft = avail.pad.left + avail.w + 16
        const usableH = Math.max(120, avail.h - 28)
        const perCol = Math.max(4, Math.floor(usableH / (rail.tileH + rail.gap)))
        const railTop = avail.pad.top + 22
        sortedPinned.forEach((z, idx) => {
          const col = Math.floor(idx / perCol)
          const row = idx % perCol
          pinnedScreen.set(z, {
            x: railLeft + col * (rail.tileW + rail.gap) + rail.tileW / 2,
            y: railTop + row * (rail.tileH + rail.gap) + rail.tileH / 2,
          })
        })

        if (pinnedDividerRef.current) {
          const divX = railLeft - 10
          pinnedDividerRef.current.setAttribute('x1', divX.toFixed(1))
          pinnedDividerRef.current.setAttribute('y1', (avail.pad.top + 4).toFixed(1))
          pinnedDividerRef.current.setAttribute('x2', divX.toFixed(1))
          pinnedDividerRef.current.setAttribute('y2', (avail.pad.top + avail.h - 4).toFixed(1))
        }
        if (pinnedTitleRef.current) {
          pinnedTitleRef.current.setAttribute('x', (railLeft - 2).toFixed(1))
          pinnedTitleRef.current.setAttribute('y', (avail.pad.top + 10).toFixed(1))
        }
      }
    }

    // 2) Hacimsel 3B sahnelerde derinlik aralığını hesapla (hafif derinlik ipucu için)
    const useDepthCue = activeScene.rotatable && activeScene.foreshortenMode === 'volume'
    const projectedMap = new Map<number, { x: number; y: number; scale: number; depth: number; pinned: boolean }>()
    let minDepth = Infinity
    let maxDepth = -Infinity

    const blend = s.screenBlend
    if (blend) {
      for (const [z, toState] of blend.to) {
        const fromState = blend.from.get(z) ?? toState
        const p = blend.progress.get(z) ?? 1
        const st = lerpScreenTile(fromState, toState, p)
        projectedMap.set(z, {
          x: st.x,
          y: st.y,
          scale: st.scale,
          depth: (10000 - st.zIndex) / 20,
          pinned: pinnedIds?.has(z) ?? false,
        })
      }
    } else {
      for (const [z, p] of s.cur) {
        if (pinnedIds?.has(z)) {
          const target = pinnedScreen.get(z)
          if (!target) continue
          const from = s.pinnedFromScreen.get(z) ?? target
          const t = s.pinnedProgress
          projectedMap.set(z, {
            x: lerp(from.x, target.x, t),
            y: lerp(from.y, target.y, t),
            scale: rail.tileW / s.tilePx,
            depth: 0,
            pinned: true,
          })
        } else {
          const q = toScreen(p)
          projectedMap.set(z, { x: q.x, y: q.y, scale: q.scale * fitScale, depth: q.depth, pinned: false })
          if (q.depth < minDepth) minDepth = q.depth
          if (q.depth > maxDepth) maxDepth = q.depth
        }
      }
    }

    const depthSpan = Math.max(maxDepth - minDepth, 0.001)
    const highlightSet = new Set<number>()
    if (hoveredRef.current !== null) highlightSet.add(hoveredRef.current)
    if (selectedRef.current !== null) highlightSet.add(selectedRef.current)
    if (compareZRef.current !== null) highlightSet.add(compareZRef.current)
    for (const l of linksRef.current ?? []) highlightSet.add(l.z)
    for (const b of bridgesRef.current ?? []) highlightSet.add(b)

    const matched = matchedIdsRef.current
    const undiscovered = undiscoveredRef.current
    const focusSet = focusIdsRef.current

    for (const [z, q] of projectedMap) {
      const el = tileRefs.current.get(z)
      if (!el) continue
      el.style.transform = `translate3d(${(q.x - halfW).toFixed(2)}px, ${(q.y - halfH).toFixed(2)}px, 0) scale(${q.scale.toFixed(4)})`
      const isFocused = el === document.activeElement
      const front =
        isFocused || z === hoveredRef.current || z === selectedRef.current || z === compareZRef.current ? 20000 : 0
      const baseOrder = q.pinned ? 15000 : 10000 - Math.round(q.depth * 20)
      const order = String(baseOrder + front)
      if (el.style.zIndex !== order) el.style.zIndex = order

      // Hacimsel 3B sahnelerde hafif derinlik ipucu (sönük/keşfedilmemiş CSS durumunu ezmez)
      // Odak dışında kalan kutunun solgunluğu CSS'tedir (data-odak-disi); derinlik ipucu onu ezmez.
      const isDimmed =
        (matched !== null && !matched.has(z)) || (undiscovered?.has(z) ?? false) || (focusSet !== null && !focusSet.has(z))
      if (useDepthCue && !blend && !q.pinned && !isDimmed && !highlightSet.has(z) && !isFocused) {
        const depthT = (q.depth - minDepth) / depthSpan
        const op = (1 - 0.36 * depthT).toFixed(2)
        if (el.style.opacity !== op) el.style.opacity = op
      } else if (el.style.opacity !== '') {
        el.style.opacity = ''
      }

      s.screen.set(z, { x: q.x, y: q.y })
      s.lastScreenTile.set(z, { x: q.x, y: q.y, scale: q.scale, zIndex: baseOrder })
    }

    // 3) Komşuluk çizgileri
    const sel = selectedRef.current
    const from = sel === null ? undefined : s.screen.get(sel)
    for (const link of linksRef.current ?? []) {
      const node = linkRefs.current.get(link.z)
      const to = s.screen.get(link.z)
      if (!node || !from || !to) continue
      node.setAttribute('x1', from.x.toFixed(1))
      node.setAttribute('y1', from.y.toFixed(1))
      node.setAttribute('x2', to.x.toFixed(1))
      node.setAttribute('y2', to.y.toFixed(1))
    }

    // 4) Eş-değer köprüleri
    // Klasik tabloda yaylar dolu ızgaranın üstünden geçer (tepe noktası tablonun üst kenarının üstünde);
    // aksi hâlde kutuların altındaki SVG katmanında çoğu görünmez kalıyordu.
    const bridgeList = bridgesRef.current ?? []
    let gridTop: number | null = null
    if (bridgeList.length > 0 && activeScene.id.startsWith('classic')) {
      gridTop = Infinity
      for (const [z, q] of s.screen) if (!pinnedIds?.has(z)) gridTop = Math.min(gridTop, q.y - halfH * fitScale)
    }
    for (const targetZ of bridgeList) {
      const node = bridgeRefs.current.get(targetZ)
      const to = s.screen.get(targetZ)
      if (!node || !from || !to) continue
      const mx = (from.x + to.x) / 2
      const my = (from.y + to.y) / 2
      const dist = Math.hypot(to.x - from.x, to.y - from.y)
      const lift = Math.min(56, Math.max(16, dist * 0.16))
      // İkinci dereceden Bézier'in tepesi (uçların ortası ile denetim noktasının ortası) ızgaranın 12 px üstünde.
      const ctrlY = gridTop !== null && Number.isFinite(gridTop) ? Math.min(my - lift, 2 * (gridTop - 12) - my) : my - lift
      node.setAttribute(
        'd',
        `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} Q ${mx.toFixed(1)} ${ctrlY.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`,
      )
    }

    // 5) Karşılaştırma çizgisi
    const pair = comparePairRef.current
    const cmpNode = compareLineRef.current
    if (pair && cmpNode) {
      // Komşuluk yolu varsa çizgi yolun düğümlerinden geçer; yoksa iki uç arasında düz çizgi.
      const path = comparePathRef.current
      const ids = path && path.length >= 2 && path[0] === pair[0] && path[path.length - 1] === pair[1] ? path : pair
      const pts: string[] = []
      for (const z of ids) {
        const p = s.screen.get(z)
        if (!p) {
          pts.length = 0
          break
        }
        pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      }
      if (pts.length >= 2) cmpNode.setAttribute('points', pts.join(' '))
    }

    // 6) Canlı yönelim pusulası bildirimi (React yeniden çizimi yok)
    if (activeScene.rotatable) {
      onCameraFrameRef.current?.(s.cam)
    }

    if (guideGroupRef.current) guideGroupRef.current.style.opacity = s.guideAlpha.toFixed(3)
    if (cubeGroupRef.current) cubeGroupRef.current.style.opacity = s.guideAlpha.toFixed(3)

    // 7) Dinamik 3B eksen küpü ve 3-duvar canlı koordinat izi (3B Özellik uzayı)
    if (activeScene.cube3d && cubeGroupRef.current && s.guideAlpha > 0) {
      const cubeFrame = computeDynamicCube(activeScene.cube3d, s.cam)
      const probeZ = hoveredRef.current ?? selectedRef.current
      let drop: CubeDropLines | null = null
      if (probeZ !== null && !pinnedIds?.has(probeZ)) {
        const pt = s.cur.get(probeZ)
        if (pt) drop = computeDropLines(pt, cubeFrame)
      }
      updateDynamicCubeSvg(cubeGroupRef.current, cubePoolRef.current, cubeFrame, toScreen, drop, CUBE_CLASSES)
    }

    // 7b) 2B Özellik uzayı periyot/grup eğilim çizgileri
    for (const tp of trendPathsRef.current ?? []) {
      const node = trendRefs.current.get(tp.key)
      if (!node) continue
      const pts = tp.points.map((pt) => {
        const q = toScreen(pt)
        return `${q.x.toFixed(1)},${q.y.toFixed(1)}`
      })
      node.setAttribute('points', pts.join(' '))
    }

    // 8) Taban düzlemli 3B sahnelerde (3B Kimyasal hatlar) canlı düşey iz
    if (floorDropLineRef.current && floorDropDotRef.current) {
      const probeZ = hoveredRef.current ?? selectedRef.current
      if (activeScene.floorY !== undefined && probeZ !== null && s.guideAlpha > 0) {
        const pt = s.cur.get(probeZ)
        if (pt && Math.abs(pt.y - activeScene.floorY) > 0.05) {
          const topSc = toScreen(pt)
          const footSc = toScreen({ x: pt.x, y: activeScene.floorY, depth: pt.depth })
          floorDropLineRef.current.style.display = ''
          floorDropDotRef.current.style.display = ''
          floorDropLineRef.current.setAttribute('x1', topSc.x.toFixed(1))
          floorDropLineRef.current.setAttribute('y1', topSc.y.toFixed(1))
          floorDropLineRef.current.setAttribute('x2', footSc.x.toFixed(1))
          floorDropLineRef.current.setAttribute('y2', footSc.y.toFixed(1))
          floorDropDotRef.current.setAttribute('cx', footSc.x.toFixed(1))
          floorDropDotRef.current.setAttribute('cy', footSc.y.toFixed(1))
        } else {
          floorDropLineRef.current.style.display = 'none'
          floorDropDotRef.current.style.display = 'none'
        }
      } else {
        floorDropLineRef.current.style.display = 'none'
        floorDropDotRef.current.style.display = 'none'
      }
    }

    if (s.guideAlpha === 0) return

    // 9) Kuantum kulesi blok tepsilerini kameraya göre arkadan öne sırala (ressam sırası)
    if (activeScene.depthGroups && activeScene.depthGroups.length > 0 && depthContainerRef.current) {
      const sorted = activeScene.depthGroups
        .map((g) => ({ id: g.id, depth: projectPoint(g.center, s.cam).viewDepth }))
        .sort((a, b) => b.depth - a.depth)
      const orderKey = sorted.map((x) => x.id).join(',')
      if (orderKey !== s.lastDepthOrder) {
        s.lastDepthOrder = orderKey
        const container = depthContainerRef.current
        for (const item of sorted) {
          const gNode = depthGroupRefs.current.get(item.id)
          if (gNode) container.appendChild(gNode)
        }
      }
    }

    // 10) Standart kılavuzlar (odak kipinde ilgisiz 57–71 / 89–103 yer tutucuları da solgunlaşır)
    for (const g of activeScene.guides) {
      const node = guideRefs.current.get(g.key)
      if (!node) continue
      if (g.tone === 'placeholder' || g.tone === 'placeholderText') {
        const range = placeholderRange(g.key)
        if (range && focusSet) {
          node.style.opacity = rangeHasFocus(range, focusSet) ? '' : '0.16'
        } else if (node.style.opacity !== '') {
          node.style.opacity = ''
        }
      }
      if (g.kind === 'text') {
        let q = toScreen(g.at)
        if (g.anchorFrom && g.minPx) {
          const b = toScreen(g.anchorFrom)
          const dx = q.x - b.x
          const dy = q.y - b.y
          const d = Math.hypot(dx, dy)
          if (d > 0 && d < g.minPx) q = { ...q, x: b.x + (dx / d) * g.minPx, y: b.y + (dy / d) * g.minPx }
        }
        node.setAttribute('x', q.x.toFixed(1))
        node.setAttribute('y', q.y.toFixed(1))
        if (g.tone === 'placeholderText') {
          // Yer tutucu yazısı ("57–71") hücreye sığmıyorsa gizlenir; kesik çerçeve kalır.
          const fits = g.text.length * TEXT_PX_PER_CHAR <= unitZoom * q.scale * 0.9 - 2
          node.style.visibility = fits ? '' : 'hidden'
        }
      } else {
        const pts = g.points.map(toScreen)
        if (g.points.length === 2) {
          node.setAttribute('x1', pts[0]!.x.toFixed(1))
          node.setAttribute('y1', pts[0]!.y.toFixed(1))
          node.setAttribute('x2', pts[1]!.x.toFixed(1))
          node.setAttribute('y2', pts[1]!.y.toFixed(1))
        } else {
          const outline = g.hull ? convexHull(pts) : pts
          node.setAttribute('points', outline.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' '))
        }
      }
    }
  }, [])

  const tickRef = useRef<(now: number) => void>(() => {})
  const tick = useCallback(
    (now: number) => {
      const s = anim.current
      if (!s) return
      const t = (now - s.start) / 1000
      const e = criticalSpringProgress(t)
      let done = e >= SPRING_DONE
      if (s.screenBlend) {
        for (const z of s.screenBlend.to.keys()) {
          const ez = clampUnit(criticalSpringProgress(t - (s.delay.get(z) ?? 0) / 1000))
          if (ez < SPRING_DONE) done = false
          s.screenBlend.progress.set(z, ez)
        }
        s.cur = new Map(s.to)
        s.cam = s.camTo
        s.fit = s.fitTo
        s.vp = { ...s.vpTo }
        s.pinnedProgress = 1
      } else {
        for (const [z, to] of s.to) {
          const from = s.from.get(z) ?? to
          const ez = criticalSpringProgress(t - (s.delay.get(z) ?? 0) / 1000)
          if (ez < SPRING_DONE) done = false
          s.cur.set(z, { x: lerp(from.x, to.x, ez), y: lerp(from.y, to.y, ez), depth: lerp(from.depth, to.depth, ez) })
        }
        s.pinnedProgress = e
        s.cam = interpolateCamera(s.camFrom, s.camTo, e)
        s.fit = lerpFit(s.fitFrom, s.fitTo, e)
        s.vp = lerpVp(s.vpFrom, s.vpTo, e)
      }
      s.guideAlpha = Math.max(0, Math.min(1, (e - 0.5) * 2))
      renderFrame()
      emitViewportInfo(s.vp)
      if (done) {
        s.screenBlend = null
        s.cur = new Map(s.to)
        s.cam = { ...s.camTo, yaw: normalizeAngle(s.camTo.yaw) }
        s.fit = s.fitTo
        s.vp = { ...s.vpTo }
        s.pinnedProgress = 1
        s.guideAlpha = 1
        s.raf = null
        syncDetailThresholds(s.tilePx, s.vp.zoom)
        renderFrame()
        emitViewportInfo(s.vp)
        setMoving(false)
      } else {
        s.raf = requestAnimationFrame((n) => tickRef.current(n))
      }
    },
    [renderFrame, emitViewportInfo, syncDetailThresholds, setMoving],
  )
  useEffect(() => {
    tickRef.current = tick
  }, [tick])

  const startTransition = useCallback(
    (next: SceneSpec, camera: Camera, guidesChanged: boolean, nextVp?: ViewportTransform) => {
      const s = anim.current
      if (!s) return
      const prevTilePx = s.tilePx
      const prevScreenTiles = new Map(s.lastScreenTile)
      s.from = new Map(s.cur)
      s.to = new Map(next.positions)
      s.pinnedFromScreen = new Map(s.screen)
      s.pinnedProgress = guidesChanged ? 0 : 1
      s.camFrom = s.cam
      s.camTo = { ...camera, yaw: normalizeAngle(camera.yaw) }
      s.fitFrom = s.fit
      s.aspect = next.cellAspect
      s.fitTo = computeFit(next, s.camTo, s.size)
      s.vpFrom = { ...s.vp }
      s.vpTo = nextVp ? { ...nextVp } : { ...s.vp }
      if (guidesChanged) s.guideAlpha = 0
      s.start = performance.now()
      disarmHover()
      applyTileSize()

      // Mercek veya düzen değişince ekran uzayında sıçramasız ara değerleme (R3 Ö8)
      if (guidesChanged && !prefersReducedMotion() && prevScreenTiles.size > 0 && s.tilePx > 0) {
        const avail = availableSize(s.size, next)
        const cx = avail.pad.left + avail.w / 2
        const cy = avail.pad.top + avail.h / 2
        const unitZoom = s.fitTo.unit * s.vpTo.zoom
        const targetFitScale = (s.fitTo.unit * tileFraction(s.camTo, next.foreshortenMode) * s.vpTo.zoom) / s.tilePx
        const scaleRatio = prevTilePx > 0 ? prevTilePx / s.tilePx : 1

        // Hedef "Veri yok" kenar rayı konumları
        const pinnedTarget = new Map<number, { x: number; y: number }>()
        const pinnedIds = next.pinnedIds
        const rail = avail.rail
        if (pinnedIds && pinnedIds.size > 0) {
          const sortedPinned = [...pinnedIds].sort((a, b) => a - b)
          if (rail.orientation === 'bottom') {
            const railTop = avail.pad.top + avail.h + 18
            const railLeft = avail.pad.left + 4
            const usableW = Math.max(120, avail.totalW - 8)
            const perRow = Math.max(4, Math.floor((usableW + rail.gap) / (rail.tileW + rail.gap)))
            sortedPinned.forEach((z, idx) => {
              pinnedTarget.set(z, {
                x: railLeft + (idx % perRow) * (rail.tileW + rail.gap) + rail.tileW / 2,
                y: railTop + Math.floor(idx / perRow) * (rail.tileH + rail.gap) + rail.tileH / 2,
              })
            })
          } else {
            const railLeft = avail.pad.left + avail.w + 16
            const usableH = Math.max(120, avail.h - 28)
            const perCol = Math.max(4, Math.floor(usableH / (rail.tileH + rail.gap)))
            const railTop = avail.pad.top + 22
            sortedPinned.forEach((z, idx) => {
              pinnedTarget.set(z, {
                x: railLeft + Math.floor(idx / perCol) * (rail.tileW + rail.gap) + rail.tileW / 2,
                y: railTop + (idx % perCol) * (rail.tileH + rail.gap) + rail.tileH / 2,
              })
            })
          }
        }

        const fromMap = new Map<number, ScreenTileState>()
        const toMap = new Map<number, ScreenTileState>()
        const progressMap = new Map<number, number>()
        const dists = new Map<number, number>()
        let maxDist = 0

        for (const [z, worldPt] of next.positions) {
          let target: ScreenTileState
          if (pinnedIds?.has(z) && pinnedTarget.has(z)) {
            const p = pinnedTarget.get(z)!
            target = { x: p.x, y: p.y, scale: rail.tileW / s.tilePx, zIndex: 15000 }
          } else {
            const q = projectPoint(worldPt, s.camTo)
            target = {
              x: cx + (q.x + s.fitTo.offsetX) * unitZoom + s.vpTo.panX,
              y: cy + (q.y + s.fitTo.offsetY) * unitZoom + s.vpTo.panY,
              scale: q.scale * targetFitScale,
              zIndex: 10000 - Math.round(q.viewDepth * 20),
            }
          }
          const prev = prevScreenTiles.get(z)
          const startState: ScreenTileState = prev
            ? { x: prev.x, y: prev.y, scale: prev.scale * scaleRatio, zIndex: prev.zIndex }
            : target
          fromMap.set(z, startState)
          toMap.set(z, target)
          progressMap.set(z, 0)
          const d = Math.hypot(target.x - startState.x, target.y - startState.y)
          dists.set(z, d)
          if (d > maxDist) maxDist = d
        }

        s.delay = new Map([...dists].map(([z, d]) => [z, maxDist > 0 ? (d / maxDist) * MAX_STAGGER_MS : 0]))
        s.screenBlend = { from: fromMap, to: toMap, progress: progressMap }
      } else {
        s.screenBlend = null
        let maxDist = 0
        const dists = new Map<number, number>()
        for (const [z, to] of next.positions) {
          const from = s.cur.get(z) ?? to
          const d = Math.hypot(to.x - from.x, to.y - from.y, to.depth - from.depth)
          dists.set(z, d)
          maxDist = Math.max(maxDist, d)
        }
        s.delay = new Map([...dists].map(([z, d]) => [z, maxDist > 0 ? (d / maxDist) * MAX_STAGGER_MS : 0]))
      }

      if (prefersReducedMotion()) {
        s.screenBlend = null
        s.cur = new Map(next.positions)
        s.cam = s.camTo
        s.fit = s.fitTo
        s.vp = s.vpTo
        s.pinnedProgress = 1
        s.guideAlpha = 1
        syncDetailThresholds(s.tilePx, s.vp.zoom)
        renderFrame()
        emitViewportInfo(s.vp)
        return
      }
      setMoving(true)
      if (s.raf === null) s.raf = requestAnimationFrame((n) => tickRef.current(n))
    },
    [applyTileSize, renderFrame, emitViewportInfo, syncDetailThresholds, setMoving, disarmHover],
  )

  const animateViewportTo = useCallback(
    (targetVp: ViewportTransform) => {
      const s = anim.current
      if (!s) return
      startTransition(sceneRef.current, s.cam, false, targetVp)
    },
    [startTransition],
  )

  const focusElementsImpl = useCallback(
    (zs: readonly number[]) => {
      const s = anim.current
      if (!s || zs.length === 0) return
      const activeScene = sceneRef.current
      const avail = availableSize(s.size, activeScene)

      // Hedef elementlerin varsayılan (zoom=1, pan=0) konumlarını hesapla
      let minX = Infinity
      let maxX = -Infinity
      let minY = Infinity
      let maxY = -Infinity
      let count = 0
      for (const z of zs) {
        if (activeScene.pinnedIds?.has(z)) continue
        const p = s.cur.get(z)
        if (!p) continue
        const q = projectPoint(p, s.cam)
        const sx = (q.x + s.fit.offsetX) * s.fit.unit
        const sy = (q.y + s.fit.offsetY) * s.fit.unit
        if (sx < minX) minX = sx
        if (sx > maxX) maxX = sx
        if (sy < minY) minY = sy
        if (sy > maxY) maxY = sy
        count += 1
      }
      if (count === 0) return

      const midX = (minX + maxX) / 2
      const midY = (minY + maxY) / 2
      let zoom: number
      if (count === 1) {
        zoom = clampZoom(Math.max(s.vp.zoom, 2.25))
      } else {
        const bw = Math.max(maxX - minX + s.tilePx * 2.2, 80)
        const bh = Math.max(maxY - minY + s.tilePx * 2.2, 80)
        zoom = clampZoom(Math.min((avail.w * 0.8) / bw, (avail.h * 0.8) / bh, 3.0))
      }
      animateViewportTo({ zoom, panX: -midX * zoom, panY: -midY * zoom })
    },
    [animateViewportTo],
  )

  useImperativeHandle(
    ref,
    () => ({
      zoomBy: (factor: number) => {
        const s = anim.current
        if (!s) return
        const next = zoomAroundPoint(s.vp, s.vp.zoom * factor, 0, 0)
        animateViewportTo(next)
      },
      resetViewport: () => {
        animateViewportTo(DEFAULT_VIEWPORT)
      },
      focusElement: (z: number) => {
        focusElementsImpl([z])
      },
      focusElements: (zs: readonly number[]) => {
        focusElementsImpl(zs)
      },
      ensureVisible: (z: number) => {
        const s = anim.current
        const scene = sceneRef.current
        const p = scene.positions.get(z)
        if (!s || !p || scene.pinnedIds?.has(z)) return
        // Hedef bakış ve hedef sığdırmaya göre (geçiş sürerken de doğru): alan merkezine göre konum.
        const avail = availableSize(s.size, scene)
        const q = projectPoint(p, s.camTo)
        const vp = s.vpTo
        const x = (q.x + s.fitTo.offsetX) * s.fitTo.unit * vp.zoom + vp.panX
        const y = (q.y + s.fitTo.offsetY) * s.fitTo.unit * vp.zoom + vp.panY
        // Sığdırmayla aynı ölçü (kutunun yarısı, dünya biriminde 0,5): sığmış görünümde kenar kutuları kaydırma istemez.
        const unit = s.fitTo.unit * vp.zoom
        const halfW = Math.max(avail.w / 2 - 0.5 * unit + 1, 0)
        const halfH = Math.max(avail.h / 2 - 0.5 * scene.cellAspect * unit + 1, 0)
        const dx = x > halfW ? halfW - x : x < -halfW ? -halfW - x : 0
        const dy = y > halfH ? halfH - y : y < -halfH ? -halfH - y : 0
        if (dx === 0 && dy === 0) return
        animateViewportTo({ zoom: vp.zoom, panX: vp.panX + dx, panY: vp.panY + dy })
      },
      getExportSnapshot: (): StageExportSnapshot | null => {
        const container = containerRef.current
        const svgEl = svgRef.current
        if (!container || !svgEl) return null
        const cRect = container.getBoundingClientRect()
        const rootStyle = window.getComputedStyle(document.documentElement)
        const mutedFallback = rootStyle.getPropertyValue('--metin-ikincil').trim() || '#A3A7AE'
        const isMini = sceneRef.current.tileContent === 'symbol'
        const isCompact = compactRef.current
        const tiles: ExportTileRect[] = []
        for (const elRec of elementsRef.current) {
          const node = tileRefs.current.get(elRec.z)
          if (!node) continue
          const r = node.getBoundingClientRect()
          const cs = window.getComputedStyle(node)
          tiles.push({
            z: elRec.z,
            symbol: elRec.symbol,
            name: elRec.name_tr,
            x: r.left - cRect.left,
            y: r.top - cRect.top,
            w: r.width,
            h: r.height,
            zIndex: Number(cs.zIndex) || 0,
            opacity: Number(cs.opacity) || 1,
            fill: cs.backgroundColor || 'transparent',
            stroke: cs.borderTopColor || mutedFallback,
            textColor: cs.color || '#EBE8E0',
            mutedColor: mutedFallback,
            dashed: cs.borderTopStyle === 'dashed',
            mini: isMini,
            compact: isCompact,
          })
        }
        return { width: cRect.width, height: cRect.height, svgElement: svgEl, tiles }
      },
    }),
    [animateViewportTo, focusElementsImpl],
  )

  // Mercek, seçenek veya bakış değişince geçiş.
  useLayoutEffect(() => {
    const prev = sceneRef.current
    sceneRef.current = scene
    if (prev === scene) return
    const samePositions = prev.positions === scene.positions && prev.cellAspect === scene.cellAspect && prev.id === scene.id
    const c0 = prev.camera
    const c1 = scene.camera
    const sameCamera =
      Math.abs(normalizeAngle(c0.yaw) - normalizeAngle(c1.yaw)) < 1e-6 &&
      Math.abs(c0.pitch - c1.pitch) < 1e-6 &&
      Math.abs(c0.distance - c1.distance) < 1e-6
    const live = anim.current?.cam
    const alreadyThere =
      live !== undefined &&
      Math.abs(normalizeAngle(live.yaw) - normalizeAngle(c1.yaw)) < 1e-4 &&
      Math.abs(live.pitch - c1.pitch) < 1e-4 &&
      Math.abs(live.distance - c1.distance) < 1e-4

    // Küp havuzunu temizle (2B ↔ 3B geçişlerinde artık node kalmasın)
    if (!scene.cube3d && cubePoolRef.current.size > 0) {
      for (const node of cubePoolRef.current.values()) node.remove()
      cubePoolRef.current.clear()
    }
    if (anim.current) anim.current.lastDepthOrder = ''

    if (samePositions && (sameCamera || alreadyThere)) {
      renderFrame()
      return
    }
    if (inertiaRef.current !== null) {
      cancelAnimationFrame(inertiaRef.current)
      inertiaRef.current = null
    }
    // Mercek veya düzen değişince zoom/pan temiz başlangıca döner; yalnızca açı değişiminde korunur.
    const nextVp = samePositions ? undefined : DEFAULT_VIEWPORT
    startTransition(scene, scene.camera, !samePositions, nextVp)
  }, [scene, startTransition, renderFrame])

  // Boyut değişince geçişsiz yeniden sığdır.
  useLayoutEffect(() => {
    const el = containerRef.current
    const s = anim.current
    if (!el || !s) return
    const update = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      s.size = { ...s.size, w: rect.width, h: rect.height }
      const fit = computeFit(sceneRef.current, s.camTo, s.size)
      s.fit = fit
      s.fitFrom = fit
      s.fitTo = fit
      disarmHover()
      applyTileSize()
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
  }, [applyTileSize, renderFrame, disarmHover])

  // Sol üstteki açıklama (geçiş özeti dahil) uzayıp kısalınca sahne yumuşakça yeniden sığdırılır.
  useLayoutEffect(() => {
    const s = anim.current
    if (!s) return
    const top = topInset > 0 ? topInset + 14 : 0
    if (s.size.top === top) return
    s.size = { ...s.size, top }
    s.fitFrom = s.fit
    s.fitTo = computeFit(sceneRef.current, s.camTo, s.size)
    if (s.raf === null) {
      s.fit = s.fitTo
      applyTileSize()
      renderFrame()
    }
  }, [topInset, applyTileSize, renderFrame])

  // Sol üst başlığın boyu ya da eni değişince (lejant, geçiş özeti, kule bakışı) köşe yeniden hesaplanır.
  const avoidKey = (avoidCorner ?? []).map((r) => `${r.right}x${r.bottom}`).join(',')
  useLayoutEffect(() => {
    const s = anim.current
    if (!s) return
    const prevKey = (s.size.avoid ?? []).map((r) => `${r.right}x${r.bottom}`).join(',')
    if (prevKey === avoidKey) return
    s.size = {
      ...s.size,
      avoid: avoidKey
        ? avoidKey.split(',').map((p) => {
            const [right, bottom] = p.split('x').map(Number)
            return { right: right ?? 0, bottom: bottom ?? 0 }
          })
        : null,
    }
    s.fitFrom = s.fit
    s.fitTo = computeFit(sceneRef.current, s.camTo, s.size)
    if (s.raf === null) {
      s.fit = s.fitTo
      applyTileSize()
      renderFrame()
    }
  }, [avoidKey, applyTileSize, renderFrame])

  // Alt paneller büyüyüp küçülünce yeniden sığdır: küçük değişimde geçişsiz, büyükte (mobilde alt sayfanın
  // açılıp kapanması) yumuşakça.
  useLayoutEffect(() => {
    const s = anim.current
    if (!s) return
    const pad = getStagePad(s.size.w, sceneRef.current.rotatable, sceneRef.current.id)
    const bottom = Math.max(pad.bottom, bottomInset + 10)
    if (s.size.bottom === bottom) return
    const large = Math.abs(s.size.bottom - bottom) >= 48
    s.size = { ...s.size, bottom }
    if (large && s.tilePx > 0) {
      startTransition(sceneRef.current, s.camTo, false)
      return
    }
    const fit = computeFit(sceneRef.current, s.camTo, s.size)
    s.fit = fit
    s.fitFrom = fit
    s.fitTo = fit
    applyTileSize()
    renderFrame()
  }, [bottomInset, applyTileSize, renderFrame, startTransition])

  // İnceleme çekmecesi açılıp kapanınca sahne kalan alana yumuşakça yeniden sığdırılır.
  useLayoutEffect(() => {
    const s = anim.current
    if (!s || s.size.right === rightInset) return
    s.size = { ...s.size, right: rightInset }
    startTransition(sceneRef.current, s.camTo, false)
  }, [rightInset, startTransition])

  // Sıkışık düzen, odak, seçim, köprü, filtre veya karşılaştırma değişince hemen yeniden çiz.
  useLayoutEffect(() => {
    elementsRef.current = elements
    selectedRef.current = selectedZ
    compareZRef.current = compareZ
    matchedIdsRef.current = matchedIds
    undiscoveredRef.current = undiscoveredIds
    focusIdsRef.current = focusIds
    trendPathsRef.current = trendPaths
    linksRef.current = neighborLinks
    bridgesRef.current = bridgeLinks
    comparePairRef.current = comparePair
    comparePathRef.current = comparePath
    renderFrame()
  }, [
    elements,
    compact,
    expandedMini,
    focusedZ,
    selectedZ,
    compareZ,
    matchedIds,
    undiscoveredIds,
    focusIds,
    trendPaths,
    neighborLinks,
    bridgeLinks,
    comparePair,
    comparePath,
    renderFrame,
  ])

  // Boşluk tuşu basılıyken 3B sahnede pan kipi
  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return
      const target = e.target as HTMLElement | null
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT' || target?.tagName === 'BUTTON') {
        return
      }
      spaceDownRef.current = true
      setSpacePanning(true)
    }
    const onKeyUp = (e: globalThis.KeyboardEvent) => {
      if (e.code !== 'Space') return
      spaceDownRef.current = false
      setSpacePanning(false)
    }
    const onBlur = () => {
      spaceDownRef.current = false
      setSpacePanning(false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  // Tekerlek ve dokunmatik yüzey sıkıştırmasıyla imleç odaklı yakınlaştırma
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      const s = anim.current
      if (!s) return
      event.preventDefault()
      // Yürüyen bir kamera/vp geçişi varsa mevcut konumdan devam et
      if (s.raf !== null) {
        cancelAnimationFrame(s.raf)
        s.raf = null
        setMoving(false)
      }
      const rect = el.getBoundingClientRect()
      const avail = availableSize(s.size, sceneRef.current)
      const cx = avail.pad.left + avail.w / 2
      const cy = avail.pad.top + avail.h / 2
      const relX = event.clientX - rect.left - cx
      const relY = event.clientY - rect.top - cy

      // Trackpad pinch (ctrlKey) veya standart fare tekerleği
      const sensitivity = event.ctrlKey ? 0.008 : 0.0018
      const delta = Math.max(-180, Math.min(180, event.deltaY))
      const factor = Math.exp(-delta * sensitivity)
      const nextVp = zoomAroundPoint(s.vp, s.vp.zoom * factor, relX, relY)
      s.vp = nextVp
      s.vpFrom = nextVp
      s.vpTo = nextVp
      syncDetailThresholds(s.tilePx, nextVp.zoom)
      renderFrame()
      emitViewportInfo(nextVp)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [renderFrame, emitViewportInfo, syncDetailThresholds, setMoving])

  const handleTileKeyDown = useCallback(
    (z: number, event: KeyboardEvent<HTMLButtonElement>) => {
      if (!isArrowKey(event.key)) return
      event.preventDefault()
      const s = anim.current
      if (!s) return
      const next = screenNeighbor(z, event.key, s.screen, s.fit.unit * s.vp.zoom * 0.35)
      if (next !== null) {
        onFocusZ(next)
        tileRefs.current.get(next)?.focus()
      }
    },
    [onFocusZ],
  )

  const handleHoverElement = useCallback(
    (z: number | null) => {
      hoveredRef.current = z
      setHoveredZ(z)
      onHoverZ?.(z)
      renderFrame()
    },
    [onHoverZ, renderFrame],
  )

  /** Kutunun pointerenter/leave olayı: sahne kayarken imleç kımıldamadıysa yok sayılır (bkz. hoverArmedRef). */
  const handleTileHover = useCallback(
    (z: number | null) => {
      if (z !== null && !hoverArmedRef.current) return
      handleHoverElement(z)
    },
    [handleHoverElement],
  )

  const handleDoubleClickElement = useCallback(
    (z: number) => {
      focusElementsImpl([z])
    },
    [focusElementsImpl],
  )

  const stopInertia = useCallback(() => {
    if (inertiaRef.current !== null) cancelAnimationFrame(inertiaRef.current)
    inertiaRef.current = null
  }, [])

  const setCamera = useCallback(
    (cam: Camera) => {
      const s = anim.current
      if (!s) return
      s.cam = cam
      s.camFrom = cam
      s.camTo = cam
      renderFrame()
    },
    [renderFrame],
  )

  /** Döndürme bittiğinde: açıyı normalize et, detay eşiklerini güncelle — ani zıplama yok. */
  const settleRotation = useCallback(() => {
    const s = anim.current
    if (!s) return
    const cleanCam: Camera = {
      yaw: normalizeAngle(s.cam.yaw),
      pitch: clampPitch(s.cam.pitch),
      distance: s.cam.distance,
    }
    s.cam = cleanCam
    s.camFrom = cleanCam
    s.camTo = cleanCam
    s.fitFrom = s.fit
    s.fitTo = s.fit
    applyTileSize()
    renderFrame()
    setMoving(false)
    onUserRotate?.(cleanCam)
  }, [applyTileSize, renderFrame, setMoving, onUserRotate])

  const clearLoupeTimer = useCallback(() => {
    if (loupeTimerRef.current !== null) {
      window.clearTimeout(loupeTimerRef.current)
      loupeTimerRef.current = null
    }
  }, [])

  const drawLoupeReticle = useCallback((x: number, y: number) => {
    const g = loupeGroupRef.current
    if (!g) return
    g.style.display = ''
    const sx = x.toFixed(1)
    const sy = y.toFixed(1)
    loupeInnerRef.current?.setAttribute('cx', sx)
    loupeInnerRef.current?.setAttribute('cy', sy)
    loupeOuterRef.current?.setAttribute('cx', sx)
    loupeOuterRef.current?.setAttribute('cy', sy)
    if (loupeHRef.current) {
      loupeHRef.current.setAttribute('x1', (x - 24).toFixed(1))
      loupeHRef.current.setAttribute('y1', sy)
      loupeHRef.current.setAttribute('x2', (x + 24).toFixed(1))
      loupeHRef.current.setAttribute('y2', sy)
    }
    if (loupeVRef.current) {
      loupeVRef.current.setAttribute('x1', sx)
      loupeVRef.current.setAttribute('y1', (y - 24).toFixed(1))
      loupeVRef.current.setAttribute('x2', sx)
      loupeVRef.current.setAttribute('y2', (y + 24).toFixed(1))
    }
  }, [])

  const hideLoupeReticle = useCallback(() => {
    if (loupeGroupRef.current) loupeGroupRef.current.style.display = 'none'
  }, [])

  const updateLoupeAt = useCallback(
    (clientX: number, clientY: number) => {
      const s = anim.current
      const el = containerRef.current
      const st = loupeStateRef.current
      if (!s || !el || !st) return
      const rect = el.getBoundingClientRect()
      const localX = clientX - rect.left
      const localY = clientY - rect.top
      const hit = findNearestElement(s.screen, localX, localY, LOUPE_SNAP_RADIUS)
      if (hit) {
        drawLoupeReticle(hit.x, hit.y)
        if (st.lockedZ !== hit.z) {
          st.lockedZ = hit.z
          handleHoverElement(hit.z)
        }
      } else {
        drawLoupeReticle(localX, localY)
        if (st.lockedZ !== null) {
          st.lockedZ = null
          handleHoverElement(null)
        }
      }
    },
    [drawLoupeReticle, handleHoverElement],
  )

  const dismissLoupe = useCallback(() => {
    clearLoupeTimer()
    const wasActive = loupeStateRef.current?.active ?? false
    loupeStateRef.current = null
    hideLoupeReticle()
    if (wasActive) {
      handleHoverElement(null)
      onTouchLoupeRef.current?.(false)
    }
  }, [clearLoupeTimer, hideLoupeReticle, handleHoverElement])

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const s = anim.current
      if (!s) return
      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
      hoverArmedRef.current = true

      // İki parmakla sıkıştırma (pinch-to-zoom) ve kaydırma
      if (pointersRef.current.size === 2) {
        dismissLoupe()
        stopInertia()
        dragRef.current = null
        const [p1, p2] = [...pointersRef.current.values()]
        pinchRef.current = {
          dist: Math.max(10, Math.hypot(p2!.x - p1!.x, p2!.y - p1!.y)),
          midX: (p1!.x + p2!.x) / 2,
          midY: (p1!.y + p2!.y) / 2,
          vp: { ...s.vp },
        }
        setMoving(true)
        return
      }

      // Tek parmak dokunmatik uzun basma: büyüteci hazırla
      if (event.pointerType === 'touch' && pointersRef.current.size === 1) {
        clearLoupeTimer()
        const startX = event.clientX
        const startY = event.clientY
        const pointerId = event.pointerId
        loupeStateRef.current = { active: false, pointerId, startX, startY, lockedZ: null }
        loupeTimerRef.current = window.setTimeout(() => {
          const st = loupeStateRef.current
          if (!st || st.pointerId !== pointerId || pointersRef.current.size !== 1) return
          st.active = true
          dragRef.current = null
          stopInertia()
          setMoving(false)
          containerRef.current?.setPointerCapture(pointerId)
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate(8)
            } catch {
              // Titreşim desteklenmiyorsa sessizce geç
            }
          }
          onTouchLoupeRef.current?.(true)
          updateLoupeAt(st.startX, st.startY)
        }, LOUPE_HOLD_MS)
      }

      const isPanGesture =
        event.button === 2 ||
        event.button === 1 ||
        (event.button === 0 && (spaceDownRef.current || (!sceneRef.current.rotatable && s.vp.zoom > 1.02)))

      if (!isPanGesture && (event.button !== 0 || !sceneRef.current.rotatable)) return

      const wasCoasting = inertiaRef.current !== null
      stopInertia()
      const now = performance.now()
      dragRef.current = {
        mode: isPanGesture ? 'pan' : 'orbit',
        x: event.clientX,
        y: event.clientY,
        yaw: s.cam.yaw,
        pitch: s.cam.pitch,
        panX: s.vp.panX,
        panY: s.vp.panY,
        moved: false,
        id: event.pointerId,
        vYaw: 0,
        vPitch: 0,
        lastT: now,
        lastX: event.clientX,
        lastY: event.clientY,
      }
      if (wasCoasting) {
        setMoving(false)
        onUserRotate?.({ ...s.cam, yaw: normalizeAngle(s.cam.yaw) })
      }
    },
    [stopInertia, setMoving, onUserRotate, dismissLoupe, clearLoupeTimer, updateLoupeAt],
  )

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const s = anim.current
      if (!s) return
      if (pointersRef.current.has(event.pointerId)) {
        pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
      }
      const lastMove = lastMouseMoveRef.current
      const moved = !lastMove || lastMove.x !== event.clientX || lastMove.y !== event.clientY
      if (event.pointerType === 'mouse') lastMouseMoveRef.current = { x: event.clientX, y: event.clientY }
      if (!hoverArmedRef.current && event.pointerType === 'mouse' && moved) {
        hoverArmedRef.current = true
        const tile = (event.target as Element | null)?.closest?.('[data-z]')
        const z = tile ? Number(tile.getAttribute('data-z')) : NaN
        if (Number.isFinite(z)) handleHoverElement(z)
      }

      // Etkin dokunmatik büyüteç: parmağı sürüklerken en yakın elemente kilitlen
      const loupe = loupeStateRef.current
      if (loupe && loupe.pointerId === event.pointerId) {
        if (loupe.active) {
          updateLoupeAt(event.clientX, event.clientY)
          return
        }
        if (Math.hypot(event.clientX - loupe.startX, event.clientY - loupe.startY) >= LOUPE_CANCEL_PX) {
          clearLoupeTimer()
          loupeStateRef.current = null
        }
      }

      // İki parmaklı pinch-zoom + pan
      if (pointersRef.current.size === 2 && pinchRef.current) {
        const el = containerRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const avail = availableSize(s.size, sceneRef.current)
        const cx = avail.pad.left + avail.w / 2
        const cy = avail.pad.top + avail.h / 2
        const [p1, p2] = [...pointersRef.current.values()]
        const dist = Math.max(10, Math.hypot(p2!.x - p1!.x, p2!.y - p1!.y))
        const midX = (p1!.x + p2!.x) / 2
        const midY = (p1!.y + p2!.y) / 2
        const relX = pinchRef.current.midX - rect.left - cx
        const relY = pinchRef.current.midY - rect.top - cy
        const zoomed = zoomAroundPoint(pinchRef.current.vp, pinchRef.current.vp.zoom * (dist / pinchRef.current.dist), relX, relY)
        const nextVp: ViewportTransform = {
          zoom: zoomed.zoom,
          panX: zoomed.panX + (midX - pinchRef.current.midX),
          panY: zoomed.panY + (midY - pinchRef.current.midY),
        }
        s.vp = nextVp
        s.vpFrom = nextVp
        s.vpTo = nextVp
        syncDetailThresholds(s.tilePx, nextVp.zoom)
        renderFrame()
        emitViewportInfo(nextVp)
        return
      }

      const drag = dragRef.current
      if (!drag) return
      const dx = event.clientX - drag.x
      const dy = event.clientY - drag.y
      if (!drag.moved && Math.hypot(dx, dy) < 4) return
      if (!drag.moved) {
        drag.moved = true
        containerRef.current?.setPointerCapture(drag.id)
        setMoving(true)
      }

      if (drag.mode === 'pan') {
        const nextVp: ViewportTransform = {
          zoom: s.vp.zoom,
          panX: drag.panX + dx,
          panY: drag.panY + dy,
        }
        s.vp = nextVp
        s.vpFrom = nextVp
        s.vpTo = nextVp
        renderFrame()
        emitViewportInfo(nextVp)
        return
      }

      const now = performance.now()
      const dt = Math.max(now - drag.lastT, 1)
      const blend = Math.min(1, dt / 45)
      drag.vYaw = drag.vYaw * (1 - blend) + (((event.clientX - drag.lastX) * DRAG_YAW_PER_PX) / dt) * blend
      drag.vPitch = drag.vPitch * (1 - blend) + (((event.clientY - drag.lastY) * DRAG_PITCH_PER_PX) / dt) * blend
      drag.lastT = now
      drag.lastX = event.clientX
      drag.lastY = event.clientY
      setCamera({
        yaw: drag.yaw + dx * DRAG_YAW_PER_PX,
        pitch: clampPitch(drag.pitch + dy * DRAG_PITCH_PER_PX),
        distance: s.cam.distance,
      })
    },
    [setCamera, setMoving, renderFrame, emitViewportInfo, syncDetailThresholds, updateLoupeAt, clearLoupeTimer, handleHoverElement],
  )

  const onPointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      pointersRef.current.delete(event.pointerId)

      // Dokunmatik büyüteç bırakıldığında kilitli elementi seç
      const loupe = loupeStateRef.current
      if (loupe && loupe.pointerId === event.pointerId) {
        const wasActive = loupe.active
        const lockedZ = loupe.lockedZ
        dismissLoupe()
        if (wasActive) {
          justDraggedRef.current = true
          if (lockedZ !== null) onSelect(lockedZ, false)
          return
        }
      }

      if (pinchRef.current && pointersRef.current.size < 2) {
        pinchRef.current = null
        justDraggedRef.current = true
        setMoving(false)
        return
      }

      const drag = dragRef.current
      dragRef.current = null
      justDraggedRef.current = drag?.moved ?? false
      const s = anim.current

      // Küçük kutularda dokunmatik boşluk toleransı: parmak iki küçük kutu arasına düşerse en yakını seç
      if (
        !drag?.moved &&
        event.pointerType === 'touch' &&
        s &&
        s.tilePx * s.vp.zoom < 38 &&
        !(event.target as Element).closest('button')
      ) {
        const el = containerRef.current
        if (el) {
          const rect = el.getBoundingClientRect()
          const hit = findNearestElement(s.screen, event.clientX - rect.left, event.clientY - rect.top, TOUCH_TAP_SNAP_RADIUS)
          if (hit) {
            justDraggedRef.current = true
            onSelect(hit.z, false)
            return
          }
        }
      }

      if (!drag?.moved || !s) return

      if (drag.mode === 'pan') {
        setMoving(false)
        return
      }

      const idle = performance.now() - drag.lastT
      let vYaw = idle > 80 ? 0 : drag.vYaw
      let vPitch = idle > 80 ? 0 : drag.vPitch
      const speed = Math.hypot(vYaw, vPitch)
      if (speed > INERTIA_MAX_SPEED) {
        vYaw *= INERTIA_MAX_SPEED / speed
        vPitch *= INERTIA_MAX_SPEED / speed
      }
      if (prefersReducedMotion() || Math.hypot(vYaw, vPitch) < INERTIA_MIN_SPEED * 4) {
        settleRotation()
        return
      }
      let last = performance.now()
      const coast = (now: number) => {
        const cur = anim.current
        if (!cur) return
        const dt = Math.min(now - last, 40)
        last = now
        const pitch = clampPitch(cur.cam.pitch + vPitch * dt)
        if (pitch === PITCH_MIN || pitch === PITCH_MAX) vPitch = 0
        setCamera({ yaw: cur.cam.yaw + vYaw * dt, pitch, distance: cur.cam.distance })
        const decay = Math.exp(-dt / INERTIA_DECAY_MS)
        vYaw *= decay
        vPitch *= decay
        if (Math.hypot(vYaw, vPitch) < INERTIA_MIN_SPEED) {
          inertiaRef.current = null
          settleRotation()
          return
        }
        inertiaRef.current = requestAnimationFrame(coast)
      }
      inertiaRef.current = requestAnimationFrame(coast)
    },
    [setCamera, settleRotation, setMoving, dismissLoupe, onSelect],
  )

  useEffect(() => {
    return () => {
      stopInertia()
      clearLoupeTimer()
    }
  }, [stopInertia, clearLoupeTimer])

  const onClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (justDraggedRef.current) {
        justDraggedRef.current = false
        return
      }
      if ((event.target as Element).closest('button')) return
      onBackgroundClick?.()
    },
    [onBackgroundClick],
  )

  const onDoubleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if ((event.target as Element).closest('button')) return
      animateViewportTo(DEFAULT_VIEWPORT)
      onDoubleReset?.()
    },
    [animateViewportTo, onDoubleReset],
  )

  // Kılavuzları derinlik gruplarına (ressam sırası) ve serbest kılavuzlara ayır
  const { groupedGuides, flatGuides } = useMemo(() => {
    const grouped = new Map<string, Guide[]>()
    const flat: Guide[] = []
    for (const g of scene.guides) {
      if (g.depthGroup) {
        const list = grouped.get(g.depthGroup)
        if (list) list.push(g)
        else grouped.set(g.depthGroup, [g])
      } else {
        flat.push(g)
      }
    }
    return { groupedGuides: grouped, flatGuides: flat }
  }, [scene.guides])

  const pinnedCount = scene.pinnedIds?.size ?? 0

  return (
    <div
      ref={containerRef}
      className={styles.stage}
      role="region"
      aria-label={tr.app.stageLabel}
      data-dondurulebilir={scene.rotatable && !spacePanning ? 'true' : undefined}
      data-kaydir={spacePanning ? 'true' : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onContextMenu={(event) => event.preventDefault()}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
    >
      <svg ref={svgRef} className={styles.svgLayer} aria-hidden="true">
        {/* Dinamik 3B eksen küpü (3B Özellik uzayı) */}
        <g ref={cubeGroupRef} />

        {/* Standart ve derinlik-sıralı kılavuzlar (Kuantum kulesi blok tepsileri dahil) */}
        <g ref={guideGroupRef}>
          {scene.depthGroups && scene.depthGroups.length > 0 ? (
            <g ref={depthContainerRef}>
              {scene.depthGroups.map((dg) => (
                <g
                  key={`${scene.id}-dg-${dg.id}`}
                  ref={(node) => {
                    depthGroupRefs.current.set(dg.id, node)
                  }}
                >
                  {(groupedGuides.get(dg.id) ?? []).map((g) => (
                    <GuideNode
                      key={`${scene.id}-${g.key}`}
                      guide={g}
                      nodeRef={(node) => {
                        guideRefs.current.set(g.key, node)
                      }}
                    />
                  ))}
                </g>
              ))}
            </g>
          ) : null}

          {flatGuides.map((g) => (
            <GuideNode
              key={`${scene.id}-${g.key}`}
              guide={g}
              nodeRef={(node) => {
                guideRefs.current.set(g.key, node)
              }}
            />
          ))}
        </g>

        {/* 2B Özellik uzayı periyot/grup eğilim çizgileri */}
        {trendPaths && trendPaths.length > 0 && (
          <g data-egilim-cizgileri="">
            {trendPaths.map((tp) => (
              <polyline
                key={tp.key}
                ref={(node) => {
                  trendRefs.current.set(tp.key, node)
                }}
                className={tp.emphasized ? styles.trendLine : styles.trendLineMuted}
                data-egilim-anahtar={tp.key}
              />
            ))}
          </g>
        )}

        {/* Taban düzlemli 3B sahnelerde (3B Hatlar) canlı düşey iz */}
        <line ref={floorDropLineRef} className={styles.dropLine} style={{ display: 'none' }} />
        <circle ref={floorDropDotRef} className={styles.dropFoot} r="2.6" style={{ display: 'none' }} />

        {/* 3B Özellik uzayı sabit 2B "Veri yok" kenar rayı */}
        {pinnedCount > 0 && (
          <g data-veri-yok-ray="">
            <line ref={pinnedDividerRef} className={styles.pinnedDivider} />
            <text ref={pinnedTitleRef} className={styles.pinnedTitle} textAnchor="start" dominantBaseline="central">
              {scene.pinnedLabel ?? tr.propertySpace.strip} ({pinnedCount})
            </text>
          </g>
        )}

        {neighborLinks && neighborLinks.length > 0 && (
          <g className={styles.neighbors} data-komsuluk="">
            {neighborLinks.map((link) => (
              <line
                key={link.z}
                ref={(node) => {
                  linkRefs.current.set(link.z, node)
                }}
                className={LINK_CLASS[link.state]}
                data-komsu-z={link.z}
                data-komsu-durum={link.state}
              />
            ))}
          </g>
        )}

        {bridgeLinks && bridgeLinks.length > 0 && (
          <g className={styles.bridges} data-kopruler="">
            {bridgeLinks.map((targetZ) => (
              <path
                key={targetZ}
                ref={(node) => {
                  bridgeRefs.current.set(targetZ, node)
                }}
                data-kopru-z={targetZ}
              />
            ))}
          </g>
        )}

        {comparePair && (
          <polyline
            ref={compareLineRef}
            className={styles.compareLine}
            data-karsilastir-cizgi={`${comparePair[0]}-${comparePair[1]}`}
            data-komsuluk-yolu={comparePath && comparePath.length > 2 ? comparePath.join('-') : undefined}
          />
        )}

        {/* Dokunmatik uzun basma büyüteci */}
        <g ref={loupeGroupRef} style={{ display: 'none' }} data-dokunmatik-mercek="">
          <circle ref={loupeOuterRef} className={styles.loupeOuter} r="22" />
          <circle ref={loupeInnerRef} className={styles.loupeRing} r="13" />
          <line ref={loupeHRef} className={styles.loupeCross} />
          <line ref={loupeVRef} className={styles.loupeCross} />
        </g>
      </svg>

      <div ref={layerRef} className={styles.tilesLayer}>
        {elements.map((element) => (
          <ElementTile
            key={element.z}
            ref={tileRef}
            element={element}
            metricProperty={metricProperty}
            compact={compact}
            mini={scene.tileContent === 'symbol'}
            expandedMini={expandedMini && !scene.pinnedIds?.has(element.z)}
            selected={selectedZ === element.z}
            compareSelected={compareZ === element.z}
            dimmed={matchedIds !== null && !matchedIds.has(element.z)}
            outOfFocus={focusIds !== null && !focusIds.has(element.z)}
            secondaryFocus={secondaryFocusIds?.has(element.z) ?? false}
            marked={markedIds?.has(element.z) ?? false}
            colorMode={colorMode}
            fill={fills?.get(element.z) ?? null}
            phase={phases?.get(element.z) ?? null}
            undiscovered={undiscoveredIds?.has(element.z) ?? false}
            note={tileNotes?.get(element.z) ?? null}
            estimated={dashedIds?.has(element.z) ?? false}
            showEstimates={showEstimates}
            relativityMarked={relativityIds?.has(element.z) ?? false}
            tabIndex={focusedZ === element.z ? 0 : -1}
            onSelect={onSelect}
            onFocusElement={onFocusZ}
            onHoverElement={handleTileHover}
            onDoubleClickElement={handleDoubleClickElement}
            onKeyDown={handleTileKeyDown}
          />
        ))}
      </div>
    </div>
  )
})

const TEXT_CLASS = {
  axis: styles.axisLabel,
  series: styles.seriesLabel,
  blockLabel: styles.blockLabel,
  placeholderText: styles.placeholderText,
} as const

const LINK_CLASS = {
  plain: styles.linkKept,
  kept: styles.linkKept,
  added: styles.linkAdded,
  lost: styles.linkLost,
  diagonal: styles.linkDiagonal,
  mapNear: styles.linkMapNear,
} as const

const SHAPE_CLASS = {
  plane: styles.plane,
  slab: styles.slab,
  placeholder: styles.placeholderBox,
  line: styles.guideLine,
} as const

function GuideNode({ guide, nodeRef }: { guide: Guide; nodeRef: (node: SVGElement | null) => void }) {
  if (guide.kind === 'text') {
    return (
      <text ref={nodeRef} className={TEXT_CLASS[guide.tone]} textAnchor={guide.anchor} dominantBaseline="central">
        {guide.text}
      </text>
    )
  }
  if (guide.points.length === 2) return <line ref={nodeRef} className={SHAPE_CLASS[guide.tone]} />
  return <polygon ref={nodeRef} className={SHAPE_CLASS[guide.tone]} />
}
