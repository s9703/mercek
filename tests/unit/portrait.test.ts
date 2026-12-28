import { describe, expect, it } from 'vitest'
import { getClassicScene } from '../../src/lenses/classic.ts'
import { getPropertyScene } from '../../src/lenses/property.ts'
import { PORTRAIT_PLOT_W, resolveCollisions } from '../../src/lenses/scatter.ts'
import { getSimilarityScene, loadSimilarity } from '../../src/lenses/similarity.ts'
import { TOWER_CAMERAS, TOWER_PORTRAIT_ASPECT, getTowerPositions, getTowerScene } from '../../src/lenses/tower.ts'
import { ELEMENTS } from '../../src/lib/data.ts'
import { isPortraitPhone } from '../../src/stage/responsive.ts'

/** Dik telefon yerleşimi (kullanıcı kararı 2026-12-28, DESIGN.md §6.0). */

const z = (s: string) => ELEMENTS.find((e) => e.symbol === s)!.z
const LABELS = { blockSuffix: '-bloğu', lPrefix: 'ℓ = ', rowPrefix: 'n + ℓ = ' }

describe('dik telefon algılama', () => {
  it('yalnızca dar ve dik ekran', () => {
    expect(isPortraitPhone(390, 844)).toBe(true)
    expect(isPortraitPhone(360, 640)).toBe(true)
    expect(isPortraitPhone(844, 390)).toBe(false)
    expect(isPortraitPhone(768, 1024)).toBe(false)
    expect(isPortraitPhone(600, 620)).toBe(false)
  })
})

describe('dik kule', () => {
  const pos = getTowerPositions('portrait')

  it('118 benzersiz konum; yatay eksen n + ℓ, derinlik ℓ korunur', () => {
    expect(pos.size).toBe(118)
    const keys = new Set([...pos.values()].map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`))
    expect(keys.size).toBe(118)
    const wide = getTowerPositions('wide')
    for (const [el, p] of pos) {
      expect(p.x).toBeCloseTo(p.row - 4.5)
      expect(p.depth).toBe(wide.get(el)!.depth)
      expect(p.row).toBe(wide.get(el)!.row)
    }
  })

  it('her sütunda atom numarası aşağı artar; bloklar yukarıdan aşağı f, d, p, s', () => {
    const byCol = new Map<number, Array<{ el: number; y: number }>>()
    for (const [el, p] of pos) byCol.set(p.row, [...(byCol.get(p.row) ?? []), { el, y: p.y }])
    for (const list of byCol.values()) {
      const sorted = [...list].sort((a, b) => a.el - b.el)
      for (let i = 1; i < sorted.length; i += 1) expect(sorted[i]!.y).toBeGreaterThan(sorted[i - 1]!.y)
    }
    const y = (s: string) => pos.get(z(s))!.y
    expect(y('Yb')).toBeLessThan(y('Sc'))
    expect(y('Zn')).toBeLessThan(y('B'))
    expect(y('Ne')).toBeLessThan(y('H'))
    // Komşu Janet sütunları çizilen kutu yüksekliğinden (birimin %90'ı) fazla aralıklı.
    expect(y('He') - y('H')).toBeGreaterThan(0.9 * TOWER_PORTRAIT_ASPECT)
  })

  it('sahne kimliği ayrı, kutular yatık; hazır bakış dik kameraya çevrilir, sürüklenmiş kamera korunur', () => {
    const scene = getTowerScene(TOWER_CAMERAS.oblique, LABELS, 'portrait')
    expect(scene.id).toBe('tower-portrait')
    expect(scene.cellAspect).toBeLessThan(1)
    expect(scene.camera).not.toBe(TOWER_CAMERAS.oblique)
    const dragged = { yaw: 0.1, pitch: 0.2, distance: 50 }
    expect(getTowerScene(dragged, LABELS, 'portrait').camera).toBe(dragged)
    // Konumlar her çağrıda aynı nesne (kamera değişimi geçiş başlatmaz).
    expect(getTowerScene(dragged, LABELS, 'portrait').positions).toBe(scene.positions)
    expect(scene.guides.filter((g) => g.kind === 'text' && g.key.startsWith('row-')).length).toBe(9)
  })
})

describe('dik Klasik', () => {
  it('tablo çevrilir: periyot yatayda, grup dikeyde; komşular aynı kalır', () => {
    const wide = getClassicScene(18, 'iupac')
    const tall = getClassicScene(18, 'iupac', true)
    expect(tall.id).toBe(`${wide.id}-dik`)
    const p = (s: string) => tall.positions.get(z(s))!
    expect(p('H').y).toBeCloseTo(p('Li').y)
    expect(p('Li').x - p('H').x).toBeCloseTo(1)
    expect(p('Be').x).toBeCloseTo(p('Li').x)
    expect(p('Be').y - p('Li').y).toBeCloseTo(1)
    expect(p('He').y).toBeGreaterThan(p('F').y)
    // Lantanitler periyotların sağında ayrı sütun
    expect(p('La').x).toBeGreaterThan(p('Fr').x)
    expect(p('Ce').y).toBeGreaterThan(p('La').y)
    const span = (s: typeof tall, k: 'x' | 'y') => {
      const v = [...s.positions.values()].map((q) => q[k])
      return Math.max(...v) - Math.min(...v)
    }
    expect(span(tall, 'y')).toBeGreaterThan(span(tall, 'x'))
    expect(span(wide, 'x')).toBeGreaterThan(span(wide, 'y'))
  })

  it('32 sütunda da 118 benzersiz konum, kutular yatık', () => {
    const tall = getClassicScene(32, 'lu_lr', true)
    expect(new Set([...tall.positions.values()].map((q) => `${q.x},${q.y}`)).size).toBe(118)
    expect(tall.cellAspect).toBeLessThan(1)
  })
})

describe('dik dağılım', () => {
  it('çakışma payı eksen başına ayrı olabilir', () => {
    const pts = new Map([
      [1, { nx: 0.5, ny: 0.5 }],
      [2, { nx: 0.52, ny: 0.5 }],
    ])
    const out = resolveCollisions(pts, 0.08, 300, 0.01)
    const a = out.get(1)!
    const b = out.get(2)!
    expect(Math.abs(a.nx - b.nx) >= 0.08 - 1e-6 || Math.abs(a.ny - b.ny) >= 0.01 - 1e-6).toBe(true)
  })

  it('Özellik uzayında çizim alanı dik, "Veri yok" şeridi altta', () => {
    const { scene } = getPropertyScene({
      x: 'atomic_radius',
      y: 'ionization_energy_1',
      xLog: false,
      yLog: false,
      showEstimates: false,
      portrait: true,
    })
    const plotted = [...scene.positions.values()]
    const xs = plotted.map((q) => q.x)
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(PORTRAIT_PLOT_W + 0.01)
    const strip = scene.guides.find((g) => g.key === 'strip')
    expect(strip && strip.kind === 'shape' && strip.points[0]!.y === strip.points[1]!.y).toBe(true)
  })

  it('Benzerlik haritası döndürülür ve kutular dik çizim alanında da ayrık kalır', async () => {
    await loadSimilarity()
    const wide = getSimilarityScene('magpie')!
    const tall = getSimilarityScene('magpie', true)!
    expect(tall.id).toBe('similarity-magpie-dik')
    expect(getSimilarityScene('magpie', true)).toBe(tall)
    expect(tall.positions.size).toBe(118)
    const missing = [...wide.positions.keys()].filter((el) => wide.positions.get(el)!.x > 16)
    const pts = [...tall.positions.entries()].filter(([el]) => !missing.includes(el)).map(([, q]) => q)
    // Kutu 1 × 0,7 birim; ikisi birden çakışmaz.
    let hits = 0
    for (let i = 0; i < pts.length; i += 1)
      for (let j = i + 1; j < pts.length; j += 1)
        if (Math.abs(pts[i]!.x - pts[j]!.x) < 0.99 && Math.abs(pts[i]!.y - pts[j]!.y) < 0.69) hits += 1
    expect(hits).toBe(0)
  })
})
