import { describe, expect, it } from 'vitest'
import {
  COMPACT_RAIL_BREAKPOINT,
  MOBILE_BREAKPOINT,
  PHONE_BREAKPOINT,
  computePinnedRailMetrics,
  findNearestElement,
  getStagePad,
} from '../../src/stage/responsive.ts'

describe('responsive stage geometry & touch helpers', () => {
  it('reduces stage padding on phones while reserving room for mobile top bar and compact right HUD', () => {
    const phone2d = getStagePad(375, false)
    const phone3d = getStagePad(375, true)
    const tablet2d = getStagePad(768, false)
    const desktop2d = getStagePad(1440, false)

    expect(phone2d.left).toBeLessThan(desktop2d.left)
    expect(phone2d.top).toBeGreaterThanOrEqual(52)
    expect(phone2d.right).toBeGreaterThanOrEqual(46)
    expect(phone3d.right).toBeGreaterThan(phone2d.right)
    expect(tablet2d.left).toBeGreaterThan(phone2d.left)
    expect(desktop2d.top).toBeGreaterThan(phone2d.top)
  })

  it('telefonda kule sağ kenarı pusulaya bırakmaz, öteki 3B sahneler eksen yazıları için bırakır', () => {
    const tower = getStagePad(390, true, 'tower-compact')
    const scatter = getStagePad(390, true, 'property-3d')
    expect(tower.right).toBeLessThan(scatter.right)
    expect(scatter.right).toBe(getStagePad(390, true).right)
  })

  it('switches pinned "Veri yok" rail to horizontal bottom bar on narrow screens (<= 720px)', () => {
    const narrow = computePinnedRailMetrics(22, 340, 560, 375)
    expect(narrow.orientation).toBe('bottom')
    expect(narrow.railW).toBe(0)
    expect(narrow.railH).toBeGreaterThan(0)
    expect(narrow.tileW).toBeGreaterThan(0)

    const wide = computePinnedRailMetrics(22, 920, 620, COMPACT_RAIL_BREAKPOINT + 120)
    expect(wide.orientation).toBe('right')
    expect(wide.railW).toBeGreaterThan(0)
    expect(wide.railH).toBe(0)
  })

  it('returns zero rail dimensions when there are no pinned elements', () => {
    const empty = computePinnedRailMetrics(0, 340, 560, 375)
    expect(empty.railW).toBe(0)
    expect(empty.railH).toBe(0)
  })

  it('snaps to the nearest element within touch radius and returns null outside maxDist', () => {
    const positions = new Map<number, { x: number; y: number }>([
      [1, { x: 100, y: 100 }],
      [2, { x: 140, y: 100 }],
      [79, { x: 260, y: 200 }],
    ])

    expect(findNearestElement(positions, 108, 104, 22)?.z).toBe(1)
    expect(findNearestElement(positions, 134, 98, 22)?.z).toBe(2)
    expect(findNearestElement(positions, 200, 200, 22)).toBeNull()
    const hitAu = findNearestElement(positions, 255, 205, 16)
    expect(hitAu?.z).toBe(79)
    expect(hitAu?.dist).toBeCloseTo(Math.hypot(5, 5), 5)
  })

  it('keeps mobile breakpoints ordered (phone < rail < mobile shell)', () => {
    expect(PHONE_BREAKPOINT).toBeLessThan(COMPACT_RAIL_BREAKPOINT)
    expect(COMPACT_RAIL_BREAKPOINT).toBeLessThan(MOBILE_BREAKPOINT)
    expect(MOBILE_BREAKPOINT).toBe(860)
  })
})
