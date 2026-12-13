import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import type { ElementRecord, PropertyId } from '../lib/data.ts'
import { tr } from '../i18n/tr.ts'
import type { ColorMode } from '../lib/palette.ts'
import type { Phase } from '../lib/phase.ts'
import { SPRING_DONE, criticalSpringProgress, lerp } from '../lib/spring.ts'
import { ElementTile } from './ElementTile.tsx'
import { fitToViewport, projectPoint, projectedBounds, type Camera, type WorldPoint } from './projection.ts'
import { isArrowKey, screenNeighbor, type Guide, type NeighborLink, type SceneSpec } from './scene.ts'
import styles from './Stage.module.css'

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
  /** Sağdaki inceleme çekmecesinin genişliği (px); açıkken sahne kalan alana sığdırılır */
  rightInset: number
  /** Sahnenin boş yerine tıklandı (sürükleme değil) */
  onBackgroundClick?: () => void
  undiscoveredIds: ReadonlySet<number> | null
  tileNotes: ReadonlyMap<number, string> | null
  dashedIds: ReadonlySet<number> | null
  /** Görelilik katmanı açıkken köşeden işaretlenecek elementler */
  relativityIds?: ReadonlySet<number> | null
  /** Seçili elementten komşularına çizilecek çizgiler (kalıcı / yeni / kopan) */
  neighborLinks: readonly NeighborLink[] | null
  /** Seçili elementten farklı ailelerdeki eş-değer elementlere yay çizgileri */
  bridgeLinks?: readonly number[] | null
  /** Karşılaştırma çifti [zA, zB] */
  comparePair?: readonly [number, number] | null
  onSelect: (z: number, shiftKey?: boolean) => void
  onFocusZ: (z: number) => void
  /** Kullanıcı sürükleyerek döndürdü (bakış seçicisi "özel" duruma geçer) */
  onUserRotate?: (camera: Camera) => void
}

/** Bir dünya biriminin ne kadarını kutu kaplar (geri kalanı aralık). */
const TILE_FRACTION = 0.9

/** Yan bakışta kutuların inebileceği en küçük oran (daha küçüğü okunmaz). */
const MIN_FORESHORTEN = 0.5

/**
 * Kutular izleyiciye dönük olduğundan, kamera döndükçe komşu kutular arasındaki ekran
 * aralığı |cos(açı)| oranında daralır; kutu da aynı oranda küçültülür ki semboller
 * birbirini kapatmasın (DESIGN.md §6.4). Mutlak değer şarttır: 90°'yi geçen açıda
 * kosinüs negatif olur ve kutu (yazısıyla birlikte) aynalanırdı.
 */
function foreshorten(angle: number): number {
  return Math.max(MIN_FORESHORTEN, Math.abs(Math.cos(angle)) / 0.97)
}

function tileFraction(cam: Camera): number {
  return TILE_FRACTION * Math.min(1, foreshorten(cam.yaw), foreshorten(cam.pitch))
}

/** Sürükleme duyarlılığı (radyan/piksel) ve bırakınca süzülmenin sönümü (ms). */
const DRAG_YAW_PER_PX = 0.006
const DRAG_PITCH_PER_PX = 0.004
const PITCH_MIN = -0.3
const PITCH_MAX = 1.3
const INERTIA_DECAY_MS = 220
const INERTIA_MIN_SPEED = 0.00004 // radyan/ms
/** Süzülme hızının üst sınırı (radyan/ms): hızlı bir savurma kuleyi en çok ≈ 0,9 rad döndürür. */
const INERTIA_MAX_SPEED = 0.004

function clampPitch(pitch: number): number {
  return Math.min(PITCH_MAX, Math.max(PITCH_MIN, pitch))
}

/**
 * Bırakınca sahne hâlâ ekrana rahatça sığıyorsa yeniden sığdırılmaz; zıplama hissi olmasın.
 * Taşma varsa ya da sahne belirgin biçimde küçük kaldıysa yeniden sığdırılır.
 */
function needsRefit(current: Fit, target: Fit, avail: { w: number; h: number }): boolean {
  const ratio = target.unit / current.unit
  if (ratio < 0.97 || ratio > 1.4) return true
  const shiftX = Math.abs(target.offsetX - current.offsetX) * current.unit
  const shiftY = Math.abs(target.offsetY - current.offsetY) * current.unit
  return shiftX > avail.w * 0.12 || shiftY > avail.h * 0.12
}
/** Bu genişliğin altında kutu sıkışık düzene geçer. */
const COMPACT_BELOW = 48
const MAX_STAGGER_MS = 120
/** Kenar boşlukları: üstte arama ve eksen, altta köşe kontrolü, sağda satır etiketleri */
const PAD = { top: 68, right: 72, bottom: 72, left: 44 }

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
  guideAlpha: number
  start: number
  raf: number | null
  size: { w: number; h: number; bottom: number; right: number }
  aspect: number
  tilePx: number
  screen: Map<number, { x: number; y: number }>
}

function lerpCamera(a: Camera, b: Camera, t: number): Camera {
  return { yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t), distance: lerp(a.distance, b.distance, t) }
}

function lerpFit(a: Fit, b: Fit, t: number): Fit {
  return { unit: lerp(a.unit, b.unit, t), offsetX: lerp(a.offsetX, b.offsetX, t), offsetY: lerp(a.offsetY, b.offsetY, t) }
}

function availableSize(size: { w: number; h: number; bottom: number; right: number }) {
  return { w: Math.max(size.w - PAD.left - PAD.right - size.right, 240), h: Math.max(size.h - PAD.top - size.bottom, 200) }
}

/** Sığdırmaya kılavuzlar da (eksen yazıları, şerit etiketi, blok düzlemleri) katılır; paneller altında kalmasın. */
function guidePoints(guides: readonly Guide[]): WorldPoint[] {
  return guides.flatMap((g) => (g.kind === 'text' ? [g.at] : g.points))
}

function computeFit(
  targets: ReadonlyMap<number, WorldPoint>,
  cam: Camera,
  aspect: number,
  size: { w: number; h: number; bottom: number; right: number },
  guides: readonly Guide[] = [],
): Fit {
  const avail = availableSize(size)
  const points = [...targets.values(), ...guidePoints(guides)]
  return fitToViewport(projectedBounds(points, cam, 0.5, 0.5 * aspect), avail.w, avail.h)
}

/** Ekran noktalarının dışbükey örtüsü (monoton zincir); birkaç noktalık tepsi siluetleri için. */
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

/**
 * Mercekten bağımsız 3B sahne (AGENTS.md §3.3, docs/plan/ASAMA-3.md M1–M2).
 * 118 HTML kutusu her zaman DOM'da kalır ve izleyiciye dönüktür; konum, perspektif
 * ölçeği ve derinlik sırası her karede doğrudan DOM'a yazılır. Kılavuzlar altındaki
 * tek SVG katmanında aynı izdüşümle çizilir.
 */
export function Stage({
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
  rightInset,
  onBackgroundClick,
  undiscoveredIds,
  tileNotes,
  dashedIds,
  relativityIds,
  neighborLinks,
  bridgeLinks = null,
  comparePair = null,
  onSelect,
  onFocusZ,
  onUserRotate,
}: StageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const layerRef = useRef<HTMLDivElement | null>(null)
  const tileRefs = useRef(new Map<number, HTMLButtonElement | null>())
  const guideRefs = useRef(new Map<string, SVGElement | null>())
  const guideGroupRef = useRef<SVGGElement | null>(null)
  const sceneRef = useRef<SceneSpec>(scene)
  const selectedRef = useRef<number | null>(selectedZ)
  const compareZRef = useRef<number | null>(compareZ)
  const linkRefs = useRef(new Map<number, SVGLineElement | null>())
  const linksRef = useRef<readonly NeighborLink[] | null>(neighborLinks)
  const bridgeRefs = useRef(new Map<number, SVGPathElement | null>())
  const bridgesRef = useRef<readonly number[] | null>(bridgeLinks)
  const compareLineRef = useRef<SVGLineElement | null>(null)
  const comparePairRef = useRef<readonly [number, number] | null>(comparePair)
  const dragRef = useRef<{
    x: number
    y: number
    yaw: number
    pitch: number
    moved: boolean
    id: number
    /** Son hareketlerden süzülen açısal hız (radyan/ms) */
    vYaw: number
    vPitch: number
    lastT: number
    lastX: number
    lastY: number
  } | null>(null)
  const inertiaRef = useRef<number | null>(null)
  /** Son işaretçi bırakışı bir sürüklemeydi: ardından gelen tıklama "boş yere tıklama" sayılmaz. */
  const justDraggedRef = useRef(false)
  const [compact, setCompact] = useState(false)
  // Tek ve sabit ref fonksiyonu: memo'lu kutular gereksiz yere yeniden çizilmesin.
  // 118 kutu hiç kaldırılmaz (AGENTS.md §2.3); z, kutunun data-z özniteliğinden okunur.
  const tileRef = useCallback((node: HTMLButtonElement | null) => {
    if (node) tileRefs.current.set(Number(node.dataset.z), node)
  }, [])

  /** Sahne hareket ederken kutu gölgeleri kapanır (ElementTile.module.css, DESIGN.md §6.1). */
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
      cam: scene.camera,
      camFrom: scene.camera,
      camTo: scene.camera,
      fit,
      fitFrom: fit,
      fitTo: fit,
      guideAlpha: 1,
      start: 0,
      raf: null,
      size: { w: 1440, h: 900, bottom: PAD.bottom, right: 0 },
      aspect: scene.cellAspect,
      tilePx: 0,
      screen: new Map(),
    }
  }

  /** Kutu boyutunu hedef sığdırmaya göre bir kez yazar (her karede yerleşim hesabı olmasın). */
  const applyTileSize = useCallback(() => {
    const s = anim.current
    const layer = layerRef.current
    if (!s || !layer) return
    const tilePx = Math.max(20, Math.round(s.fitTo.unit * tileFraction(s.camTo)))
    layer.style.setProperty('--kutu-genislik', `${tilePx}px`)
    layer.style.setProperty('--kutu-yukseklik', `${Math.round(tilePx * s.aspect)}px`)
    s.tilePx = tilePx
    setCompact(tilePx < COMPACT_BELOW)
  }, [])

  const renderFrame = useCallback(() => {
    const s = anim.current
    if (!s || s.tilePx === 0) return
    const avail = availableSize(s.size)
    const cx = PAD.left + avail.w / 2
    const cy = PAD.top + avail.h / 2
    const toScreen = (p: WorldPoint) => {
      const q = projectPoint(p, s.cam)
      return {
        x: cx + (q.x + s.fit.offsetX) * s.fit.unit,
        y: cy + (q.y + s.fit.offsetY) * s.fit.unit,
        scale: q.scale,
        depth: q.viewDepth,
      }
    }
    const fitScale = (s.fit.unit * tileFraction(s.cam)) / s.tilePx
    const halfW = s.tilePx / 2
    const halfH = (s.tilePx * s.aspect) / 2

    for (const [z, p] of s.cur) {
      const el = tileRefs.current.get(z)
      if (!el) continue
      const q = toScreen(p)
      el.style.transform = `translate3d(${(q.x - halfW).toFixed(2)}px, ${(q.y - halfH).toFixed(2)}px, 0) scale(${(q.scale * fitScale).toFixed(4)})`
      // z-index doğrudan yazılır: CSS değişkeni iç öğelere miras kaldığı için her karede
      // bütün kutu içeriğinin stilini yeniden hesaplatıyordu (2026-12-04 ölçümü).
      const front = el === document.activeElement || z === selectedRef.current || z === compareZRef.current ? 20000 : 0
      const order = String(10000 - Math.round(q.depth * 20) + front)
      if (el.style.zIndex !== order) el.style.zIndex = order
      s.screen.set(z, { x: q.x, y: q.y })
    }

    // Komşuluk çizgileri kutu merkezlerine bağlıdır; geçiş boyunca elementlerle birlikte gider.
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

    // Eş-değer köprüleri: farklı aileler arasında hafif kavisli yaylar
    for (const targetZ of bridgesRef.current ?? []) {
      const node = bridgeRefs.current.get(targetZ)
      const to = s.screen.get(targetZ)
      if (!node || !from || !to) continue
      const mx = (from.x + to.x) / 2
      const my = (from.y + to.y) / 2
      const dist = Math.hypot(to.x - from.x, to.y - from.y)
      const lift = Math.min(56, Math.max(16, dist * 0.16))
      node.setAttribute(
        'd',
        `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} Q ${mx.toFixed(1)} ${(my - lift).toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`,
      )
    }

    // İki element karşılaştırma bağlantısı
    const pair = comparePairRef.current
    const cmpNode = compareLineRef.current
    if (pair && cmpNode) {
      const pA = s.screen.get(pair[0])
      const pB = s.screen.get(pair[1])
      if (pA && pB) {
        cmpNode.setAttribute('x1', pA.x.toFixed(1))
        cmpNode.setAttribute('y1', pA.y.toFixed(1))
        cmpNode.setAttribute('x2', pB.x.toFixed(1))
        cmpNode.setAttribute('y2', pB.y.toFixed(1))
      }
    }

    if (guideGroupRef.current) guideGroupRef.current.style.opacity = s.guideAlpha.toFixed(3)
    // Görünmez kılavuzlar güncellenmez (geçişin ilk yarısı); belirince yerlerine yazılır.
    if (s.guideAlpha === 0) return
    for (const g of sceneRef.current.guides) {
      const node = guideRefs.current.get(g.key)
      if (!node) continue
      if (g.kind === 'text') {
        const q = toScreen(g.at)
        node.setAttribute('x', q.x.toFixed(1))
        node.setAttribute('y', q.y.toFixed(1))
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
      for (const [z, to] of s.to) {
        const from = s.from.get(z) ?? to
        const ez = criticalSpringProgress(t - (s.delay.get(z) ?? 0) / 1000)
        if (ez < SPRING_DONE) done = false
        s.cur.set(z, { x: lerp(from.x, to.x, ez), y: lerp(from.y, to.y, ez), depth: lerp(from.depth, to.depth, ez) })
      }
      s.cam = lerpCamera(s.camFrom, s.camTo, e)
      s.fit = lerpFit(s.fitFrom, s.fitTo, e)
      // Yeni merceğin kılavuzları geçişin ikinci yarısında belirir.
      s.guideAlpha = Math.max(0, Math.min(1, (e - 0.5) * 2))
      renderFrame()
      s.raf = done ? null : requestAnimationFrame((n) => tickRef.current(n))
      if (done) setMoving(false)
    },
    [renderFrame, setMoving],
  )
  useEffect(() => {
    tickRef.current = tick
  }, [tick])

  const startTransition = useCallback(
    (next: SceneSpec, camera: Camera, guidesChanged: boolean) => {
      const s = anim.current
      if (!s) return
      s.from = new Map(s.cur)
      s.to = new Map(next.positions)
      let maxDist = 0
      const dists = new Map<number, number>()
      for (const [z, to] of next.positions) {
        const from = s.cur.get(z) ?? to
        const d = Math.hypot(to.x - from.x, to.y - from.y, to.depth - from.depth)
        dists.set(z, d)
        maxDist = Math.max(maxDist, d)
      }
      s.delay = new Map([...dists].map(([z, d]) => [z, maxDist > 0 ? (d / maxDist) * MAX_STAGGER_MS : 0]))
      s.camFrom = s.cam
      s.camTo = camera
      s.fitFrom = s.fit
      s.aspect = next.cellAspect
      s.fitTo = computeFit(next.positions, camera, next.cellAspect, s.size, next.guides)
      if (guidesChanged) s.guideAlpha = 0
      s.start = performance.now()
      applyTileSize()

      if (prefersReducedMotion()) {
        s.cur = new Map(next.positions)
        s.cam = camera
        s.fit = s.fitTo
        s.guideAlpha = 1
        renderFrame()
        return
      }
      setMoving(true)
      if (s.raf === null) s.raf = requestAnimationFrame((n) => tickRef.current(n))
    },
    [applyTileSize, renderFrame, setMoving],
  )

  // Mercek, seçenek veya bakış değişince geçiş. Yalnızca kılavuz metni değiştiyse (ör. derinlik)
  // geçiş başlamaz. Yeni kılavuzlar ilk boyamadan önce konumlansın diye layout effect.
  useLayoutEffect(() => {
    const prev = sceneRef.current
    sceneRef.current = scene
    if (prev === scene) return
    const samePositions = prev.positions === scene.positions && prev.cellAspect === scene.cellAspect
    const c0 = prev.camera
    const c1 = scene.camera
    const sameCamera = c0.yaw === c1.yaw && c0.pitch === c1.pitch && c0.distance === c1.distance
    const live = anim.current?.cam
    const alreadyThere = live !== undefined && live.yaw === c1.yaw && live.pitch === c1.pitch && live.distance === c1.distance
    if (samePositions && (sameCamera || alreadyThere)) {
      renderFrame()
      return
    }
    // Yeni bakış ya da mercek: süzülen döndürme varsa bırakılır, geçiş onu ezmesin.
    if (inertiaRef.current !== null) {
      cancelAnimationFrame(inertiaRef.current)
      inertiaRef.current = null
    }
    startTransition(scene, scene.camera, !samePositions)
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
      const fit = computeFit(s.to, s.camTo, s.aspect, s.size, sceneRef.current.guides)
      s.fit = fit
      s.fitFrom = fit
      s.fitTo = fit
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
  }, [applyTileSize, renderFrame])

  // Alt paneller büyüyüp küçülünce geçişsiz yeniden sığdır.
  useLayoutEffect(() => {
    const s = anim.current
    if (!s) return
    const bottom = Math.max(PAD.bottom, bottomInset + 12)
    if (s.size.bottom === bottom) return
    s.size = { ...s.size, bottom }
    const fit = computeFit(s.to, s.camTo, s.aspect, s.size, sceneRef.current.guides)
    s.fit = fit
    s.fitFrom = fit
    s.fitTo = fit
    applyTileSize()
    renderFrame()
  }, [bottomInset, applyTileSize, renderFrame])

  // İnceleme çekmecesi açılıp kapanınca sahne kalan alana yumuşakça yeniden sığdırılır.
  useLayoutEffect(() => {
    const s = anim.current
    if (!s || s.size.right === rightInset) return
    s.size = { ...s.size, right: rightInset }
    startTransition(sceneRef.current, s.camTo, false)
  }, [rightInset, startTransition])

  // Sıkışık düzen, odak, seçim, köprü veya karşılaştırma değişince konumları ve derinlik sırasını yeniden yaz.
  useLayoutEffect(() => {
    selectedRef.current = selectedZ
    compareZRef.current = compareZ
    linksRef.current = neighborLinks
    bridgesRef.current = bridgeLinks
    comparePairRef.current = comparePair
    renderFrame()
  }, [compact, focusedZ, selectedZ, compareZ, neighborLinks, bridgeLinks, comparePair, renderFrame])

  const handleTileKeyDown = useCallback(
    (z: number, event: KeyboardEvent<HTMLButtonElement>) => {
      if (!isArrowKey(event.key)) return
      event.preventDefault()
      const s = anim.current
      if (!s) return
      const next = screenNeighbor(z, event.key, s.screen, s.fit.unit * 0.35)
      if (next !== null) {
        onFocusZ(next)
        tileRefs.current.get(next)?.focus()
      }
    },
    [onFocusZ],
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

  /** Döndürme bittiğinde: gerekiyorsa yumuşakça yeniden sığdır, açıyı uygulamaya bildir. */
  const settleRotation = useCallback(() => {
    const s = anim.current
    if (!s) return
    const target = computeFit(s.to, s.cam, s.aspect, s.size, sceneRef.current.guides)
    if (needsRefit(s.fit, target, availableSize(s.size))) {
      startTransition(sceneRef.current, s.cam, false)
    } else {
      s.fitFrom = s.fit
      s.fitTo = s.fit
      applyTileSize()
      renderFrame()
      setMoving(false)
    }
    onUserRotate?.(s.cam)
  }, [startTransition, applyTileSize, renderFrame, setMoving, onUserRotate])

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const s = anim.current
      if (!s || event.button !== 0 || !sceneRef.current.rotatable) return
      const wasCoasting = inertiaRef.current !== null
      stopInertia()
      const now = performance.now()
      dragRef.current = {
        x: event.clientX,
        y: event.clientY,
        yaw: s.cam.yaw,
        pitch: s.cam.pitch,
        moved: false,
        id: event.pointerId,
        vYaw: 0,
        vPitch: 0,
        lastT: now,
        lastX: event.clientX,
        lastY: event.clientY,
      }
      // Süzülürken tıklamak onu yalnızca durdurur; açı yine de bildirilsin.
      if (wasCoasting) {
        setMoving(false)
        onUserRotate?.(s.cam)
      }
    },
    [stopInertia, setMoving, onUserRotate],
  )

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current
      const s = anim.current
      if (!drag || !s) return
      const dx = event.clientX - drag.x
      const dy = event.clientY - drag.y
      if (!drag.moved && Math.hypot(dx, dy) < 5) return
      if (!drag.moved) {
        drag.moved = true
        containerRef.current?.setPointerCapture(drag.id)
        setMoving(true)
      }
      // Sahne tutulup çevrilir: sağa sürüklenince ön yüz sağa, aşağı sürüklenince üst yüz öne gelir.
      const now = performance.now()
      const dt = Math.max(now - drag.lastT, 1)
      const blend = Math.min(1, dt / 50)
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
    [setCamera, setMoving],
  )

  const onPointerUp = useCallback(() => {
    const drag = dragRef.current
    dragRef.current = null
    justDraggedRef.current = drag?.moved ?? false
    const s = anim.current
    if (!drag?.moved || !s) return
    // Son hareketten bu yana bekleme olduysa hız sıfırlanır (tutup bırakınca süzülmez).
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
  }, [setCamera, settleRotation])

  useEffect(() => stopInertia, [stopInertia])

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

  return (
    <div
      ref={containerRef}
      className={styles.stage}
      role="region"
      aria-label={tr.app.stageLabel}
      data-dondurulebilir={scene.rotatable ? 'true' : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={onClick}
    >
      <svg className={styles.svgLayer} aria-hidden="true">
        <g ref={guideGroupRef}>
          {scene.guides.map((g) => (
            <GuideNode
              key={`${scene.id}-${g.key}`}
              guide={g}
              nodeRef={(node) => {
                guideRefs.current.set(g.key, node)
              }}
            />
          ))}
        </g>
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
          <line
            ref={compareLineRef}
            className={styles.compareLine}
            data-karsilastir-cizgi={`${comparePair[0]}-${comparePair[1]}`}
          />
        )}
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
            selected={selectedZ === element.z}
            compareSelected={compareZ === element.z}
            dimmed={matchedIds !== null && !matchedIds.has(element.z)}
            marked={markedIds?.has(element.z) ?? false}
            colorMode={colorMode}
            fill={fills?.get(element.z) ?? null}
            phase={phases?.get(element.z) ?? null}
            undiscovered={undiscoveredIds?.has(element.z) ?? false}
            note={tileNotes?.get(element.z) ?? null}
            estimated={dashedIds?.has(element.z) ?? false}
            relativityMarked={relativityIds?.has(element.z) ?? false}
            tabIndex={focusedZ === element.z ? 0 : -1}
            onSelect={onSelect}
            onFocusElement={onFocusZ}
            onKeyDown={handleTileKeyDown}
          />
        ))}
      </div>
    </div>
  )
}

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
