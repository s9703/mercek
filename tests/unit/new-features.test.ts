import { describe, expect, it } from 'vitest'
import { getPropertyScene } from '../../src/lenses/property.ts'
import { getLinesScene } from '../../src/lenses/lines.ts'
import { computeDynamicCube, computeDropLines } from '../../src/stage/cube3d.ts'
import { computeIsoBridges } from '../../src/lib/bridges.ts'
import { compareElements } from '../../src/lib/compare.ts'
import { neighborsOf } from '../../src/lib/neighbors.ts'
import { ELEMENTS_BY_Z } from '../../src/lib/data.ts'

describe('3B özellik uzayı', () => {
  it('118 elementi yerleştirir, dinamik 3B küpü, 3-duvar dikmelerini ve sabit veri-yok şeridini üretir', () => {
    const res = getPropertyScene({
      is3d: true,
      x: 'atomic_radius',
      y: 'ionization_energy_1',
      z: 'en_pauling',
      xLog: false,
      yLog: false,
      zLog: false,
      showEstimates: false,
    })
    expect(res.scene.positions.size).toBe(118)
    expect(res.scene.rotatable).toBe(true)
    expect(res.scene.foreshortenMode).toBe('volume')
    expect(res.scene.cube3d).toBeDefined()
    const cubeFrame = computeDynamicCube(res.scene.cube3d!, res.scene.camera)
    expect(cubeFrame.walls).toHaveLength(3)
    expect(cubeFrame.axes.map((a) => a.id)).toEqual(['x', 'y', 'z'])
    const fePos = res.scene.positions.get(26)!
    const drop = computeDropLines(fePos, cubeFrame)
    expect(drop.footFloor.y).toBe(cubeFrame.backY)
    expect(drop.footWallX.x).toBe(cubeFrame.backX)
    expect(drop.footWallZ.depth).toBe(cubeFrame.backZ)
    // Helyumun Pauling elektronegatifliği tanımsız olduğu için sabit 2B şeritte yer alır
    expect(res.notes.has(2)).toBe(true)
    expect(res.scene.pinnedIds?.has(2)).toBe(true)
  })

  it('3B standartlaştırılmış uzayda komşuları hesaplar', () => {
    const n3d = neighborsOf(
      {
        kind: 'property',
        x: 'atomic_radius',
        y: 'ionization_energy_1',
        z: 'en_pauling',
        xLog: false,
        yLog: false,
        zLog: false,
        showEstimates: false,
      },
      26,
    )
    expect(n3d.length).toBe(4)
    expect(n3d).not.toContain(26)
  })
})

describe('kimyasal hatlar (5. mercek)', () => {
  it('2B kipte 118 elementi 10 paralel aile hattına yerleştirir', () => {
    const res = getLinesScene({
      is3d: false,
      elevationProp: 'melting_point',
      elevationLog: false,
      showEstimates: false,
    })
    expect(res.scene.positions.size).toBe(118)
    expect(res.scene.rotatable).toBe(false)
    // Li (3) ve Na (11) aynı alkali metal hattında, Na daha sağda
    const li = res.scene.positions.get(3)!
    const na = res.scene.positions.get(11)!
    expect(li.y).toBe(na.y)
    expect(na.x).toBeGreaterThan(li.x)
  })

  it('dar ekranda uzun hatları en çok 15 elementlik satırlara böler; kutular ve aile adları çakışmaz', () => {
    const res = getLinesScene({
      is3d: false,
      elevationProp: 'melting_point',
      elevationLog: false,
      showEstimates: false,
      compact: true,
    })
    const pts = [...res.scene.positions.values()]
    expect(pts).toHaveLength(118)
    const xs = pts.map((p) => p.x)
    // Genişlik 15 kutu: 390 px telefonda kutu ~20 px (tek satırda 34 kutu ~5 px'e iniyordu)
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(15 * 1.06)
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        const a = pts[i]!
        const b = pts[j]!
        expect(Math.abs(a.x - b.x) >= 1 || Math.abs(a.y - b.y) >= 1).toBe(true)
      }
    }
    // Aile adı kendi hattının üstünde, hiçbir kutu satırıyla aynı yükseklikte değil
    const rowYs = new Set(pts.map((p) => p.y.toFixed(3)))
    const labels = res.scene.guides.filter((g) => g.kind === 'text')
    expect(labels).toHaveLength(10)
    for (const l of labels) {
      if (l.kind !== 'text') continue
      for (const y of rowYs) expect(Math.abs(Number(y) - l.at.y)).toBeGreaterThan(0.5)
    }
    // Sc ile Tc aynı satırda (geçiş metallerinin ilk 15'i), Ru alt satırda
    const sc = res.scene.positions.get(21)!
    expect(res.scene.positions.get(43)!.y).toBe(sc.y)
    expect(res.scene.positions.get(44)!.y).toBeGreaterThan(sc.y)
  })

  it('3B kipte geçerli değerleri yükseltir, verisi olmayanları taban düzlemde ayırır', () => {
    const res = getLinesScene({
      is3d: true,
      elevationProp: 'en_pauling',
      elevationLog: false,
      showEstimates: false,
    })
    expect(res.scene.positions.size).toBe(118)
    expect(res.scene.rotatable).toBe(true)
    const f = res.scene.positions.get(9)!
    const cs = res.scene.positions.get(55)!
    const he = res.scene.positions.get(2)!
    // Y yukarı doğru azalır: F (3,98) > Cs (0,79) > He (veri yok, taban)
    expect(f.y).toBeLessThan(cs.y)
    expect(cs.y).toBeLessThan(he.y)
    expect(res.missingIds.has(2)).toBe(true)
    expect(res.scene.guides.some((g) => g.key === 'lines-stem-9')).toBe(true)
    expect(res.scene.guides.some((g) => g.key === 'lines-stem-2')).toBe(false)
  })
})

describe('eş-değer köprüleri', () => {
  it('farklı ailelerden yakın değerli elementleri bulur, aynı aileyi dışlar', () => {
    const res = computeIsoBridges(1, 'en_pauling', false, false)
    expect(res.sourceValue).not.toBeNull()
    expect(res.matches.length).toBeGreaterThan(0)
    const hFamily = ELEMENTS_BY_Z.get(1)!.category.code
    for (const m of res.matches) {
      expect(ELEMENTS_BY_Z.get(m.z)!.category.code).not.toBe(hFamily)
      expect(m.normalizedDist).toBeLessThanOrEqual(0.03 + 1e-9)
    }
  })

  it('seçili elementin değeri yoksa boş sonuç döndürür', () => {
    const res = computeIsoBridges(2, 'en_pauling', false, false)
    expect(res.sourceValue).toBeNull()
    expect(res.matches).toEqual([])
  })
})

describe('iki element karşılaştırma ve Van Arkel–Ketelaar bağ üçgeni', () => {
  it('üçgen konumu veriden hesaplanır, kaynaksız bağ türü etiketi üretilmez', () => {
    const nacl = compareElements(11, 17, new Set())!
    expect(nacl.triangle.available).toBe(true)
    expect(nacl.triangle.mean).toBeCloseTo((0.93 + 3.16) / 2, 5)
    expect(nacl.triangle.diff).toBeCloseTo(3.16 - 0.93, 5)
    expect('tendency' in nacl.triangle).toBe(false)
    expect(nacl.sameFamily).toBe(false)

    const csrb = compareElements(55, 37, new Set([55]))!
    expect(csrb.sameFamily).toBe(true)

    const clbr = compareElements(17, 35, new Set([35]))!
    expect(clbr.areNeighbors).toBe(true)
    // Köşeler veri setindeki en uç Pauling değerleridir (Cs ve F)
    expect(clbr.triangle.minEn).toBeCloseTo(0.79, 5)
    expect(clbr.triangle.maxEn).toBeCloseTo(3.98, 5)
  })

  it('elektronegatifliği tanımsız elementte sahte nokta üretmez ve Li–Mg çapraz çiftini tanır', () => {
    const heNe = compareElements(2, 10, new Set())!
    expect(heNe.triangle.available).toBe(false)
    expect(heNe.triangle.mean).toBeNull()

    const liMg = compareElements(3, 12, new Set())!
    expect(liMg.isDiagonalPair).toBe(true)
  })
})
