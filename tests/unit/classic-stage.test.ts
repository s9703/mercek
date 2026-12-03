import { describe, expect, it } from 'vitest'
import { getClassicLayout } from '../../src/lenses/classic.ts'
import {
  ELEMENTS,
  ELEMENTS_BY_Z,
  accessibleElementName,
  formatPropertyShort,
} from '../../src/lib/data.ts'
import { NBSP } from '../../src/lib/tr.ts'
import { searchElements } from '../../src/lib/search.ts'
import { computeStageGeometry } from '../../src/stage/geometry.ts'
import { findGridNeighbor } from '../../src/stage/navigation.ts'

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
    expect(accessibleElementName(fe!)).toBe('Demir, atom numarası 26, geçiş metali')
    expect(accessibleElementName(ELEMENTS_BY_Z.get(118)!)).toBe('Oganesson, atom numarası 118, soy gaz')
  })

  it('çok küçük pozitif değerleri sıfıra yuvarlamadan bilimsel gösterimle biçimler', () => {
    const h = ELEMENTS_BY_Z.get(1)!
    expect(formatPropertyShort(h.properties.density)).toBe(`8,99${NBSP}×${NBSP}10⁻⁵${NBSP}g/cm³`)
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
})

describe('ızgara klavye gezintisi ve sahne geometrisi', () => {
  it('boş sütunları ve f-bloğu aralığını atlayarak komşu bulur', () => {
    const spec = getClassicLayout(18, 'iupac')
    expect(findGridNeighbor(1, 'ArrowRight', spec.positions)).toBe(2) // H → He
    expect(findGridNeighbor(2, 'ArrowLeft', spec.positions)).toBe(1) // He → H
    expect(findGridNeighbor(2, 'ArrowDown', spec.positions)).toBe(10) // He → Ne
    expect(findGridNeighbor(26, 'ArrowRight', spec.positions)).toBe(27) // Fe → Co
    expect(findGridNeighbor(26, 'ArrowDown', spec.positions)).toBe(44) // Fe → Ru
    expect(findGridNeighbor(104, 'ArrowDown', spec.positions)).toBe(58) // Rf → Ce (f-bloğu)
  })

  it('1440x900 ve 1280x720 boyutlarında bütün kutular sahne sınırında kalır', () => {
    for (const [w, h] of [
      [1440, 900],
      [1280, 720],
    ] as const) {
      for (const cols of [18, 32] as const) {
        const spec = getClassicLayout(cols, 'iupac')
        const geom = computeStageGeometry(w, h, spec)
        for (const pos of spec.positions.values()) {
          const x = geom.colX(pos.col)
          const y = geom.rowY(pos.row)
          expect(x).toBeGreaterThanOrEqual(0)
          expect(x + geom.cellW).toBeLessThanOrEqual(w)
          expect(y).toBeGreaterThanOrEqual(0)
          expect(y + geom.cellH).toBeLessThanOrEqual(h - 60)
        }
      }
    }
  })
})
