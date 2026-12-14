import { describe, expect, it } from 'vitest'
import { buildSearch, parseAxis, parseSelected, type ShareState } from '../../src/lib/urlState.ts'

const BASE: ShareState = {
  lens: 'tower',
  view: 'oblique',
  color: 'category',
  phaseTempK: 298.15,
  year: null,
  relativity: false,
  columns: 18,
  group3: 'iupac',
  selectedZ: null,
  axisX: 'atomic_radius',
  axisY: 'ionization_energy_1',
}

describe('paylaşılabilir bağlantı', () => {
  it('varsayılan durum yalın adres verir', () => {
    expect(buildSearch(BASE)).toBe('')
  })

  it('mercek, seçenekler ve seçili element Türkçe parametrelerle yazılır', () => {
    expect(buildSearch({ ...BASE, lens: 'classic', columns: 32, group3: 'la_ac', selectedZ: 79 })).toBe(
      '?mercek=klasik&sutun=32&grup3=la_ac&el=Au',
    )
    expect(buildSearch({ ...BASE, view: 'front', color: 'phase', phaseTempK: 1000 })).toBe(
      '?bakis=onden&renk=faz&sicaklik=1000',
    )
    // Klasik seçenekleri ve kule bakışı yalnızca kendi merceğinde yazılır
    expect(buildSearch({ ...BASE, lens: 'property', view: 'front', columns: 32, axisY: 'en_pauling' })).toBe(
      '?mercek=ozellik&y=en_pauling',
    )
  })

  it('odak görünümü varsayılan açıktır; yalnızca kapalıyken yazılır', () => {
    expect(buildSearch({ ...BASE, focus: true })).toBe('')
    expect(buildSearch({ ...BASE, focus: false, selectedZ: 26 })).toBe('?odak=0&el=Fe')
  })

  it('sembol büyük/küçük harf duyarsız okunur; iyot Türkçe küçültmeye takılmaz', () => {
    expect(parseSelected(new URLSearchParams('el=au'))).toBe(79)
    expect(parseSelected(new URLSearchParams('el=I'))).toBe(53)
    expect(parseSelected(new URLSearchParams('el=i'))).toBe(53)
    expect(parseSelected(new URLSearchParams('el=26'))).toBe(26)
    expect(parseSelected(new URLSearchParams('el=119'))).toBeNull()
    expect(parseSelected(new URLSearchParams('el=Xx'))).toBeNull()
  })

  it('tanınmayan eksen varsayılana döner', () => {
    expect(parseAxis(new URLSearchParams('x=density'), 'x')).toBe('density')
    expect(parseAxis(new URLSearchParams('x=uydurma'), 'x')).toBe('atomic_radius')
  })
})
