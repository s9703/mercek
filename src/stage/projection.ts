/**
 * Küçük perspektif izdüşümü ve 3B kamera matematiği (AGENTS.md §3.1, §3.3).
 * WebGL kullanılmaz: 118 element HTML kutusu olarak kalır ve her zaman izleyiciye dönüktür;
 * yalnızca konumu, perspektif ölçeği ve derinlik sırası bu fonksiyonlarla hesaplanır.
 *
 * Dünya ekseni: x sağa, y aşağı (satır), depth izleyiciden uzağa.
 */

/** Dünya koordinatı (1 birim = bir kutu adımı). Atom numarası `z` ile karışmaması için derinlik `depth`. */
export interface WorldPoint {
  x: number
  y: number
  depth: number
}

export interface Camera {
  /** Dikey eksen etrafında dönüş (radyan); pozitif değer sahneyi sola döndürür. */
  yaw: number
  /** Yatay eksen etrafında eğim (radyan); pozitif değer yukarıdan bakış. */
  pitch: number
  /** Göz uzaklığı (dünya birimi); küçüldükçe perspektif güçlenir. */
  distance: number
}

export interface Projected {
  /** Ölçeksiz ekran koordinatı (dünya birimi; merkez 0,0) */
  x: number
  y: number
  /** Perspektif ölçeği (> 0) */
  scale: number
  /** Kameraya göre derinlik; büyük = uzak */
  viewDepth: number
}

export interface ViewportTransform {
  /** Yakınlaştırma çarpanı (1 = varsayılan sığdırma) */
  zoom: number
  /** Ekran kaydırması (piksel) */
  panX: number
  panY: number
}

export const DEFAULT_VIEWPORT: ViewportTransform = { zoom: 1, panX: 0, panY: 0 }
export const ZOOM_MIN = 0.65
export const ZOOM_MAX = 4.0

const TWO_PI = Math.PI * 2

/** Açıyı (−π, π] aralığına normalize eder; sınırsız tur birikmesini önler. */
export function normalizeAngle(angle: number): number {
  let a = angle % TWO_PI
  if (a > Math.PI) a -= TWO_PI
  if (a <= -Math.PI) a += TWO_PI
  return a === 0 ? 0 : a
}

/** İki açı arasındaki en kısa yönlü fark (−π, π]; sıfırlamada ters yöne sarmayı önler. */
export function shortestAngleDelta(from: number, to: number): number {
  return normalizeAngle(to - from)
}

/** İki kamera arasında en kısa yatay açı yoluyla doğrusal aradeğerleme. */
export function interpolateCamera(a: Camera, b: Camera, t: number): Camera {
  const dyaw = shortestAngleDelta(a.yaw, b.yaw)
  return {
    yaw: a.yaw + dyaw * t,
    pitch: a.pitch + (b.pitch - a.pitch) * t,
    distance: a.distance + (b.distance - a.distance) * t,
  }
}

export function clampZoom(zoom: number): number {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom))
}

/**
 * İmleç konumunu sabit tutarak yakınlaştırma sonrası yeni pan değerini hesaplar.
 * `mx, my`: sahne merkezine (cx, cy) göre imleç koordinatları (piksel).
 */
export function zoomAroundPoint(
  current: ViewportTransform,
  nextZoomRaw: number,
  cursorRelX: number,
  cursorRelY: number,
): ViewportTransform {
  const zoom = clampZoom(nextZoomRaw)
  if (zoom === current.zoom) return current
  const ratio = zoom / current.zoom
  return {
    zoom,
    panX: cursorRelX - (cursorRelX - current.panX) * ratio,
    panY: cursorRelY - (cursorRelY - current.panY) * ratio,
  }
}

/**
 * Kameranın bakış yönü vektörü (dünya uzayında; kameradan merkeze doğru değil,
 * merkezden kameraya doğru işaret eden birim vektör: hangi yüzün kameraya dönük
 * olduğunu dot product ile bulmak için).
 */
export function cameraEyeDirection(cam: Camera): WorldPoint {
  // projectPoint:
  //   d1 = x * sy + depth * cy
  //   d2 = y * sp + d1 * cp = (sy * cp) * x + sp * y + (cy * cp) * depth
  // viewDepth = d2; küçük viewDepth kameraya daha yakındır → göz yönü = −∇(d2).
  const cy = Math.cos(cam.yaw)
  const sy = Math.sin(cam.yaw)
  const cp = Math.cos(cam.pitch)
  const sp = Math.sin(cam.pitch)
  return {
    x: -sy * cp,
    y: -sp,
    depth: -cy * cp,
  }
}

export function projectPoint(p: WorldPoint, cam: Camera): Projected {
  const cy = Math.cos(cam.yaw)
  const sy = Math.sin(cam.yaw)
  const x1 = p.x * cy - p.depth * sy
  const d1 = p.x * sy + p.depth * cy

  const cp = Math.cos(cam.pitch)
  const sp = Math.sin(cam.pitch)
  const y2 = p.y * cp - d1 * sp
  const d2 = p.y * sp + d1 * cp

  const scale = cam.distance / Math.max(cam.distance + d2, 0.1)
  return { x: x1 * scale, y: y2 * scale, scale, viewDepth: d2 }
}

export interface ScreenBox {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

/** İzdüşümün kapladığı alan; kutu yarı genişliği (`half`) ve yarı yüksekliği (`halfY`) ölçekle birlikte eklenir. */
export function projectedBounds(points: Iterable<WorldPoint>, cam: Camera, half = 0.5, halfY = half): ScreenBox {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const p of points) {
    const q = projectPoint(p, cam)
    const h = half * q.scale
    const hy = halfY * q.scale
    minX = Math.min(minX, q.x - h)
    maxX = Math.max(maxX, q.x + h)
    minY = Math.min(minY, q.y - hy)
    maxY = Math.max(maxY, q.y + hy)
  }
  return { minX, maxX, minY, maxY }
}

/**
 * Verilen alana sığdırmak için piksel/dünya birimi oranı ve merkez kayması.
 */
export function fitToViewport(
  bounds: ScreenBox,
  width: number,
  height: number,
): { unit: number; offsetX: number; offsetY: number } {
  const bw = Math.max(bounds.maxX - bounds.minX, 1)
  const bh = Math.max(bounds.maxY - bounds.minY, 1)
  const unit = Math.min(width / bw, height / bh)
  return {
    unit,
    offsetX: -(bounds.minX + bounds.maxX) / 2,
    offsetY: -(bounds.minY + bounds.maxY) / 2,
  }
}

/**
 * 3B döndürülebilir sahneler için dönüşten bağımsız kararlı sığdırma:
 * Dünya noktalarının ağırlık merkezini ve 3B hacim yarıçapını kullanarak
 * döndürme boyunca ekran merkezinin ve ölçeğin zıplamadan sabit kalmasını sağlar.
 */
export function computeSphericalFit(
  points: Iterable<WorldPoint>,
  cam: Camera,
  width: number,
  height: number,
  half = 0.5,
  halfY = half,
): { unit: number; offsetX: number; offsetY: number } {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  let minD = Infinity
  let maxD = -Infinity
  let count = 0
  for (const p of points) {
    count += 1
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
    if (p.depth < minD) minD = p.depth
    if (p.depth > maxD) maxD = p.depth
  }
  if (count === 0) return { unit: 40, offsetX: 0, offsetY: 0 }

  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const cd = (minD + maxD) / 2

  // 3B sınırlayıcı kutunun 8 köşesi ve mevcut bakışın projeksiyonunun güvenli zarfı:
  // Çevreleyen küre yarıçapı çok uzun ince sahnelerde (Kuantum kulesi) gereksiz küçültme
  // yapmasın diye yatay (x-depth) ve dikey (y-depth) projeksiyon zarfları ayrı alınır.
  const rx = (maxX - minX) / 2 + half
  const ry = (maxY - minY) / 2 + halfY
  const rd = (maxD - minD) / 2 + half
  const horizRadius = Math.hypot(rx, rd)
  const vertRadius = Math.hypot(ry, rd * 0.68)

  // Mevcut kamera uzaklığındaki perspektif büyüme payı (en yakın nokta için)
  const nearScale = cam.distance / Math.max(cam.distance - Math.min(horizRadius, cam.distance * 0.5), 1)
  const effectiveScale = 1 + (nearScale - 1) * 0.42

  const spanW = Math.max(horizRadius * 2 * effectiveScale, 2)
  const spanH = Math.max(vertRadius * 2 * effectiveScale, 2)
  const unit = Math.min(width / spanW, height / spanH)

  const centerProj = projectPoint({ x: cx, y: cy, depth: cd }, cam)
  return {
    unit,
    offsetX: -centerProj.x,
    offsetY: -centerProj.y,
  }
}
