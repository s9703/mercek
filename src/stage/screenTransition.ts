import { projectPoint, type Camera, type WorldPoint } from './projection.ts'

/**
 * Ekran uzayında sıçramasız mercek geçişi yardımcıları (R3 Ö8).
 *
 * Farklı iki mercek (ör. Klasik ↔ Kuantum kulesi) arasında dünya koordinatları, kamera ve
 * sığdırma ayrı ayrı ara değerlendiğinde perspektif izdüşümü ekranda hedefi aşabiliyordu.
 * Mercek geçişinde başlangıç ve hedef ekran konumları hesaplanıp kritik sönümlü yayla
 * [0, 1] aralığında doğrudan ara değerlenir; böylece hiçbir kutu ekranda hedefini geçmez.
 */

export interface ScreenTileState {
  x: number
  y: number
  scale: number
  zIndex: number
}

export interface FitParams {
  unit: number
  offsetX: number
  offsetY: number
}

export interface ViewportParams {
  zoom: number
  panX: number
  panY: number
}

export function clampUnit(t: number): number {
  if (t <= 0) return 0
  if (t >= 1) return 1
  return t
}

/** Dünya noktasının verilen kamera, sığdırma ve yakınlaştırmayla ekrandaki hedef konumu. */
export function computeScreenTile(
  world: WorldPoint,
  camera: Camera,
  fit: FitParams,
  vp: ViewportParams,
  centerX: number,
  centerY: number,
  foreshortenMode: 'grid' | 'volume',
  scaleCap: number,
): ScreenTileState {
  const proj = projectPoint(world, camera)
  const unit = fit.unit * vp.zoom
  const x = centerX + vp.panX + (proj.x + fit.offsetX) * unit
  const y = centerY + vp.panY + (proj.y + fit.offsetY) * unit
  const foreshorten = foreshortenMode === 'volume' ? 1 : Math.max(0.5, Math.abs(Math.cos(camera.yaw)))
  const scale = Math.min(proj.scale * foreshorten * vp.zoom, scaleCap)
  const zIndex = Math.round(10000 - proj.viewDepth * 100)
  return { x, y, scale, zIndex }
}

/** İki ekran konumu arasında sıçramasız doğrusal ara değerleme (t ∈ [0, 1]). */
export function lerpScreenTile(from: ScreenTileState, to: ScreenTileState, t: number): ScreenTileState {
  const k = clampUnit(t)
  return {
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k,
    scale: from.scale + (to.scale - from.scale) * k,
    zIndex: Math.round(from.zIndex + (to.zIndex - from.zIndex) * k),
  }
}
