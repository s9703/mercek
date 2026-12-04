import type { WorldPoint } from '../lenses/tower.ts'

/**
 * Küçük perspektif izdüşümü (3B deneme). WebGL kullanılmaz: 118 element HTML kutusu
 * olarak kalır ve her zaman izleyiciye dönüktür; yalnızca konumu, ölçeği ve derinlik
 * sırası bu fonksiyonla hesaplanır.
 *
 * Dünya ekseni: x sağa, y aşağı (satır), depth izleyiciden uzağa.
 */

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

/** İzdüşümün kapladığı alan; kutu yarı genişliği (`half`) ölçekle birlikte eklenir. */
export function projectedBounds(points: Iterable<WorldPoint>, cam: Camera, half = 0.5): ScreenBox {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const p of points) {
    const q = projectPoint(p, cam)
    const h = half * q.scale
    minX = Math.min(minX, q.x - h)
    maxX = Math.max(maxX, q.x + h)
    minY = Math.min(minY, q.y - h)
    maxY = Math.max(maxY, q.y + h)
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
