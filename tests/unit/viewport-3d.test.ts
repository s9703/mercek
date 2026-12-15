import { describe, expect, it } from 'vitest'
import {
  DEFAULT_VIEWPORT,
  ZOOM_MAX,
  ZOOM_MIN,
  cameraEyeDirection,
  interpolateCamera,
  normalizeAngle,
  shortestAngleDelta,
  zoomAroundPoint,
  type Camera,
} from '../../src/stage/projection.ts'
import { computeDropLines, computeDynamicCube } from '../../src/stage/cube3d.ts'
import { getPropertyScene } from '../../src/lenses/property.ts'
import { SCATTER_3D_CAMERAS } from '../../src/lenses/scatter.ts'
import { TOWER_CAMERAS, getTowerScene } from '../../src/lenses/tower.ts'
import { LINES_3D_CAMERAS, getLinesScene } from '../../src/lenses/lines.ts'
import { tr } from '../../src/i18n/tr.ts'

describe('3B kamera matematiği ve en kısa açı enterpolasyonu', () => {
  it('normalizeAngle açıları (-π, π] aralığına indirger', () => {
    expect(normalizeAngle(0)).toBeCloseTo(0, 6)
    expect(normalizeAngle(3 * Math.PI)).toBeCloseTo(Math.PI, 6)
    expect(normalizeAngle(-3 * Math.PI)).toBeCloseTo(Math.PI, 6)
    expect(normalizeAngle(2 * Math.PI + 0.4)).toBeCloseTo(0.4, 6)
    expect(normalizeAngle(-2 * Math.PI - 0.4)).toBeCloseTo(-0.4, 6)
  })

  it('interpolateCamera çoklu tur atmış açılardan en kısa yoldan döner', () => {
    const spun: Camera = { yaw: 6 * Math.PI + 0.3, pitch: 0.25, distance: 34 }
    const target: Camera = { yaw: -0.2, pitch: 0.25, distance: 34 }
    const mid = interpolateCamera(spun, target, 0.5)
    // En kısa fark -0.5 rad: yarısında yalnızca 0.25 rad ilerler (3 tam tur geri dönmez)
    expect(Math.abs(shortestAngleDelta(0.3, -0.2))).toBeCloseTo(0.5, 5)
    expect(Math.abs(mid.yaw - spun.yaw)).toBeCloseTo(0.25, 5)
    expect(normalizeAngle(mid.yaw)).toBeCloseTo(0.05, 5)

    // ±π sınırından geçiş (ör. +3.0 rad -> -3.0 rad, kısa yol ≈ +0.283 rad)
    const acrossFrom: Camera = { yaw: 3.0, pitch: 0, distance: 30 }
    const acrossTo: Camera = { yaw: -3.0, pitch: 0, distance: 30 }
    const acrossMid = interpolateCamera(acrossFrom, acrossTo, 0.5)
    expect(Math.abs(Math.abs(normalizeAngle(acrossMid.yaw)) - Math.PI)).toBeLessThan(0.05)
  })

  it('zoomAroundPoint imleç altındaki dünya noktasını piksel hassasiyetinde sabit tutar', () => {
    const cursorRelX = 240
    const cursorRelY = -140
    const before = { zoom: 1.4, panX: 40, panY: -25 }
    // İmleç altındaki dünya ofseti (zoom=1 koordinatında):
    const worldX = (cursorRelX - before.panX) / before.zoom
    const worldY = (cursorRelY - before.panY) / before.zoom

    const after = zoomAroundPoint(before, 2.3, cursorRelX, cursorRelY)
    const screenRelXAfter = after.panX + worldX * after.zoom
    const screenRelYAfter = after.panY + worldY * after.zoom
    expect(screenRelXAfter).toBeCloseTo(cursorRelX, 5)
    expect(screenRelYAfter).toBeCloseTo(cursorRelY, 5)

    // Sınırlar [ZOOM_MIN, ZOOM_MAX]
    expect(zoomAroundPoint(DEFAULT_VIEWPORT, 0.1, cursorRelX, cursorRelY).zoom).toBe(ZOOM_MIN)
    expect(zoomAroundPoint(DEFAULT_VIEWPORT, 10, cursorRelX, cursorRelY).zoom).toBe(ZOOM_MAX)
  })
})

describe('dinamik kamera-duyarlı 3B küp motoru', () => {
  const propRes = getPropertyScene({
    is3d: true,
    x: 'atomic_radius',
    y: 'ionization_energy_1',
    z: 'en_pauling',
    xLog: false,
    yLog: false,
    zLog: false,
    showEstimates: false,
  })
  const cube = propRes.scene.cube3d!

  it('dört yatay çeyrek ve üst/alt bakışta arka duvarları kameraya zıt tarafta seçer', () => {
    const angles: Camera[] = [
      { yaw: 0.6, pitch: 0.4, distance: 34 },
      { yaw: -0.6, pitch: 0.4, distance: 34 },
      { yaw: 2.5, pitch: 0.4, distance: 34 },
      { yaw: -2.5, pitch: -0.4, distance: 34 },
      SCATTER_3D_CAMERAS.xy,
      SCATTER_3D_CAMERAS.xz,
      SCATTER_3D_CAMERAS.yz,
    ]
    for (const cam of angles) {
      const eye = cameraEyeDirection(cam)
      const frame = computeDynamicCube(cube, cam)
      expect(frame.walls).toHaveLength(3)
      expect(frame.axes).toHaveLength(3)
      if (Math.abs(eye.x) > 0.05) {
        expect(frame.backX).toBe(eye.x >= 0 ? cube.xMin : cube.xMax)
      }
      if (Math.abs(eye.depth) > 0.05) {
        expect(frame.backZ).toBe(eye.depth <= 0 ? cube.zBack : cube.zFront)
      }
    }
  })

  it('computeDropLines noktanın 3 arka duvara dik izlerini üretir', () => {
    const cam: Camera = { yaw: -0.58, pitch: 0.36, distance: 34 }
    const pt = { x: 1.2, y: -0.8, depth: 0.9 }
    const frame = computeDynamicCube(cube, cam)
    const drop = computeDropLines(pt, frame)

    expect(drop.footFloor).toEqual({ x: pt.x, y: frame.backY, depth: pt.depth })
    expect(drop.footWallX).toEqual({ x: frame.backX, y: pt.y, depth: pt.depth })
    expect(drop.footWallZ).toEqual({ x: pt.x, y: pt.y, depth: frame.backZ })
  })
})

describe('Kuantum kulesi ve 3B Kimyasal hatlar derinlik düzeni', () => {
  it('Kuantum kulesi Üstten bakış kamerası ve 4 blok derinlik grubu (s/p/d/f) tanımlar', () => {
    // Üstten bakış eğikten belirgin biçimde diktir; 1 rad üstünde semboller üst üste biner (e2e)
    expect(TOWER_CAMERAS.top.pitch).toBeGreaterThan(TOWER_CAMERAS.oblique.pitch * 1.8)
    expect(TOWER_CAMERAS.top.pitch).toBeLessThanOrEqual(1.0)
    const scene = getTowerScene(TOWER_CAMERAS.oblique, {
      blockSuffix: tr.tower.blockSuffix,
      lPrefix: tr.tower.lPrefix,
      rowPrefix: tr.tower.rowPrefix,
    })
    expect(scene.depthGroups).toBeDefined()
    expect(scene.depthGroups?.map((g) => g.id)).toEqual(['block-s', 'block-p', 'block-d', 'block-f'])
    expect(scene.foreshortenMode).toBe('grid')
    const grouped = scene.guides.filter((g) => g.depthGroup !== undefined)
    expect(grouped.length).toBeGreaterThan(10)
  })

  it('3B Kimyasal hatlar hacimsel kısaltma kipi ve taban düzlem koordinatı sağlar', () => {
    expect(LINES_3D_CAMERAS.top.pitch).toBeGreaterThan(1.0)
    const res = getLinesScene({
      is3d: true,
      elevationProp: 'melting_point',
      elevationLog: false,
      showEstimates: false,
    })
    expect(res.scene.foreshortenMode).toBe('volume')
    expect(typeof res.scene.floorY).toBe('number')
  })
})

describe('Kimyasal hatlar: döndürme konumları yeniden üretmez', () => {
  // Sahne, konum haritası değişince yakınlaştırmayı %100'e sıfırlar; döndürmede harita aynı kalmalı.
  const base = { is3d: true, elevationProp: 'melting_point', elevationLog: false, showEstimates: false } as const
  it('kamera değişince konum haritası aynı nesne kalır, kamera yenisi olur', () => {
    const a = getLinesScene({ ...base, camera: LINES_3D_CAMERAS.oblique })
    const b = getLinesScene({ ...base, camera: { ...LINES_3D_CAMERAS.oblique, yaw: 1.1 } })
    expect(b.scene.positions).toBe(a.scene.positions)
    expect(b.scene.camera.yaw).toBeCloseTo(1.1, 6)
    expect(a.scene.camera).toBe(LINES_3D_CAMERAS.oblique)
  })
  it('özellik değişince konumlar yeniden üretilir', () => {
    const a = getLinesScene({ ...base })
    const b = getLinesScene({ ...base, elevationProp: 'density' })
    expect(b.scene.positions).not.toBe(a.scene.positions)
  })
})
