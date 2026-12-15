import { describe, expect, it } from 'vitest'
import { getClassicLayout, getClassicScene } from '../../src/lenses/classic.ts'
import {
  ELEMENTS,
  ELEMENTS_BY_Z,
  accessibleElementName,
  formatPropertyShort,
  formatTileValue,
} from '../../src/lib/data.ts'
import { NBSP } from '../../src/lib/tr.ts'
import { searchElements } from '../../src/lib/search.ts'
import { fitToViewport, projectPoint, projectedBounds } from '../../src/stage/projection.ts'
import { screenNeighbor } from '../../src/stage/scene.ts'

/** Sahnenin ekran izdüşümü (Stage ile aynı formül; birim 60 px). */
function screenOf(cols: 18 | 32) {
  const scene = getClassicScene(cols, 'iupac')
  const out = new Map<number, { x: number; y: number }>()
  for (const [z, p] of scene.positions) {
    const q = projectPoint(p, scene.camera)
    out.set(z, { x: q.x * 60, y: q.y * 60 })
  }
  return out
}

describe('Klasik mercek düzenleri', () => {
  it('18 sütunda üç 3. grup seçeneğini de 118 elementle üretir', () => {
    const iupac = getClassicLayout(18, 'iupac')
    expect(iupac.positions.size).toBe(118)
    expect(iupac.placeholders).toHaveLength(2)
    expect(iupac.iupacFallbackToLuLr).toBe(false)
    expect(iupac.positions.get(57)).toMatchObject({ col: 2, row: 8 })
    expect(iupac.positions.get(71)).toMatchObject({ col: 16, row: 8 })

    const laAc = getClassicLayout(18, 'la_ac')
    expect(laAc.positions.size).toBe(118)
    expect(laAc.placeholders).toHaveLength(0)
    expect(laAc.positions.get(57)).toMatchObject({ col: 2, row: 5 })
    expect(laAc.positions.get(89)).toMatchObject({ col: 2, row: 6 })

    const luLr = getClassicLayout(18, 'lu_lr')
    expect(luLr.positions.size).toBe(118)
    expect(luLr.placeholders).toHaveLength(0)
    expect(luLr.positions.get(71)).toMatchObject({ col: 2, row: 5 })
    expect(luLr.positions.get(103)).toMatchObject({ col: 2, row: 6 })
  })

  it('32 sütunda IUPAC seçiliyken kullanıcı kararı gereği Lu–Lr kullanır', () => {
    const spec = getClassicLayout(32, 'iupac')
    expect(spec.id).toBe('classic32_lu_lr')
    expect(spec.effectiveGroup3).toBe('lu_lr')
    expect(spec.iupacFallbackToLuLr).toBe(true)
    expect(spec.positions.size).toBe(118)
    expect(spec.positions.get(71)).toMatchObject({ col: 16, row: 5 })
  })
})

describe('erişilebilir element adları', () => {
  it('DESIGN.md §8 örneğiyle birebir eşleşir', () => {
    const fe = ELEMENTS_BY_Z.get(26)
    expect(fe).toBeDefined()
    expect(accessibleElementName(fe!)).toBe('Fe, Demir, atom numarası 26, geçiş metali')
    expect(accessibleElementName(ELEMENTS_BY_Z.get(118)!)).toBe('Og, Oganesson, atom numarası 118, soy gaz')
  })

  it('çok küçük pozitif değerleri sıfıra yuvarlamadan bilimsel gösterimle biçimler', () => {
    const h = ELEMENTS_BY_Z.get(1)!
    expect(formatPropertyShort(h.properties.density)).toBe(`8,99${NBSP}×${NBSP}10⁻⁵${NBSP}g/cm³`)
  })

  it('kutudaki değer birimsiz ve kutuya göre yuvarlanmış yazılır (DESIGN.md §6.1)', () => {
    const el = (z: number) => ELEMENTS_BY_Z.get(z)!
    expect(formatTileValue(el(1).properties.ionization_energy_1)).toBe('13,6')
    expect(formatTileValue(el(1).properties.density)).toBe('<0,01')
    expect(formatTileValue(el(44).properties.melting_point)).toBe('2.606')
    expect(formatTileValue(el(3).properties.en_pauling)).toBe('0,98')
    expect(formatTileValue(el(118).properties.en_pauling)).toBe('—')
  })
})

describe('Türkçe duyarlı element araması', () => {
  it('boş sorguda null döner', () => {
    expect(searchElements(ELEMENTS, '   ')).toBeNull()
  })

  it('İ ve i harflerini Türkçe kurallarla eşler, ı ile karıştırmaz', () => {
    const res = searchElements(ELEMENTS, 'İyot')
    expect(res).not.toBeNull()
    expect(res!.orderedIds[0]).toBe(53)
    expect(res!.matchedIds.has(79)).toBe(false) // Altın (ı)

    const lowerRes = searchElements(ELEMENTS, 'iyot')
    expect(lowerRes!.orderedIds[0]).toBe(53)

    const dotless = searchElements(ELEMENTS, 'altın')
    expect(dotless!.orderedIds[0]).toBe(79)
  })

  it('atom numarası ve sembolle tam eşleşmeyi öne alır', () => {
    const byZ = searchElements(ELEMENTS, '26')
    expect(byZ!.orderedIds[0]).toBe(26)

    const bySym = searchElements(ELEMENTS, 'Fe')
    expect(bySym!.orderedIds[0]).toBe(26)
  })

  it('Latin harfli sembolü Türkçe küçültmeden eşler: "i" iyottur, indiyum değil (R4 Ö2)', () => {
    for (const q of ['i', 'I', 'ı']) {
      expect(searchElements(ELEMENTS, q)!.orderedIds[0]).toBe(53)
    }
    expect(searchElements(ELEMENTS, 'in')!.orderedIds[0]).toBe(49)
    expect(searchElements(ELEMENTS, 'ır')!.orderedIds[0]).toBe(77)
    expect(searchElements(ELEMENTS, 'ir')!.orderedIds[0]).toBe(77)
  })
})

describe('ekran izdüşümüne göre klavye gezintisi ve sığdırma', () => {
  it('Klasik 18 sütunda ızgara komşularını bulur (boş sütunları ve f-bloğu aralığını atlar)', () => {
    const screen = screenOf(18)
    const n = (z: number, k: 'ArrowRight' | 'ArrowLeft' | 'ArrowDown') => screenNeighbor(z, k, screen, 60 * 0.35)
    expect(n(1, 'ArrowRight')).toBe(2) // H → He
    expect(n(2, 'ArrowLeft')).toBe(1) // He → H
    expect(n(2, 'ArrowDown')).toBe(10) // He → Ne
    expect(n(26, 'ArrowRight')).toBe(27) // Fe → Co
    expect(n(26, 'ArrowDown')).toBe(44) // Fe → Ru
    expect(n(104, 'ArrowDown')).toBe(58) // Rf → Ce (f-bloğu)
  })

  it('sığdırma bütün kutuları verilen alanın içinde tutar (18 ve 32 sütun)', () => {
    for (const [w, h] of [
      [1440 - 116, 900 - 156],
      [1280 - 116, 720 - 156],
    ] as const) {
      for (const cols of [18, 32] as const) {
        const scene = getClassicScene(cols, 'iupac')
        const bounds = projectedBounds(scene.positions.values(), scene.camera, 0.5, 0.5 * scene.cellAspect)
        const fit = fitToViewport(bounds, w, h)
        expect((bounds.maxX - bounds.minX) * fit.unit).toBeLessThanOrEqual(w + 0.01)
        expect((bounds.maxY - bounds.minY) * fit.unit).toBeLessThanOrEqual(h + 0.01)
        expect(fit.unit * 0.9).toBeGreaterThan(cols === 18 ? 52 : 30)
      }
    }
  })
})
