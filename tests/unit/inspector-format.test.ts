import { describe, expect, it } from 'vitest'
import { ELEMENTS_BY_Z } from '../../src/lib/data.ts'
import {
  configParts,
  formatAbundance,
  formatHalfLife,
  formatPanelValue,
  sentenceCase,
  sourceInfo,
  statusNote,
} from '../../src/inspector/format.ts'

const fe = ELEMENTS_BY_Z.get(26)!
const tc = ELEMENTS_BY_Z.get(43)!

describe('inceleme paneli biçimleme (tek teknik standart)', () => {
  it('elektron dizilimi çekirdek ve alt kabuklara ayrılır', () => {
    expect(configParts('[Ar] 3d6 4s2')).toEqual([
      { kind: 'core', text: '[Ar]' },
      { kind: 'subshell', n: 3, letter: 'd', electrons: 6 },
      { kind: 'subshell', n: 4, letter: 's', electrons: 2 },
    ])
    expect(configParts('1s1')).toEqual([{ kind: 'subshell', n: 1, letter: 's', electrons: 1 }])
  })

  it('sıcaklık K ve °C birlikte gösterilir', () => {
    // Demirin erime noktası 1811,15 K = 1538 °C (bölünmez boşlukla).
    expect(formatPanelValue(fe.properties.melting_point)).toBe('1.811,15\u00a0K (1.538\u00a0°C)')
  })

  it('birimli değer Türkçe biçimlenir; veri yoksa uzun çizgi', () => {
    expect(formatPanelValue(fe.properties.density)).toBe('7,874\u00a0g/cm³')
    expect(formatPanelValue(tc.properties.atomic_mass)).toBe('—')
  })

  it('durum notu: ölçüm, hesap ve tanımsız açıkça işaretlenir', () => {
    expect(statusNote(fe.properties.density)).toBe('ölçüm')
    expect(statusNote(fe.properties.atomic_radius)).toBe('hesap')
    expect(statusNote(tc.properties.atomic_mass)).toBe('tanımsız')
  })

  it('kaynak kimliği adına ve bağlantısına çevrilir', () => {
    expect(sourceInfo('leimbach2020-at').url).toBe('https://doi.org/10.1038/s41467-020-17599-2')
    expect(sourceInfo('mendeleev').name).toBe('mendeleev')
    expect(sourceInfo('yok-boyle-bir-kaynak')).toEqual({ name: 'yok-boyle-bir-kaynak', title: 'yok-boyle-bir-kaynak', url: null })
  })

  it('etiketler Türkçe kurallarla büyük harfle başlar', () => {
    expect(sentenceCase('atom yarıçapı')).toBe('Atom yarıçapı')
    expect(sentenceCase('iyonlaşma')).toBe('İyonlaşma')
  })

  it('kaynak ondalık basamak sayısı (sondaki anlamlı sıfırlar) korunur', () => {
    const al = ELEMENTS_BY_Z.get(13)!
    expect(al.precision?.density).toBe(2)
    expect(formatPanelValue(al.properties.density, false, al.precision?.density)).toBe('2,70\u00a0g/cm³')
    const au = ELEMENTS_BY_Z.get(79)!
    expect(au.precision?.atomic_mass).toBe(6)
    expect(formatPanelValue(au.properties.atomic_mass, false, au.precision?.atomic_mass)).toBe('196,966570')
  })

  it('tahmini değerler varsayılan olarak gizlidir, Katmanlar anahtarı açıkken görünür', () => {
    const at = ELEMENTS_BY_Z.get(85)!
    const est = at.properties.density
    expect(est.status).toBe('estimated')
    expect(formatPanelValue(est, false)).toBe('—')
    expect(statusNote(est, false)).toBe('tahmini (gizli)')
    expect(formatPanelValue(est, true)).not.toBe('—')
    expect(statusNote(est, true)).toBe('tahmini')
  })
})

describe('izotop şeridi biçimleme (R4 K4, M5)', () => {
  const N = '\u00a0'
  it('çok küçük doğal bolluk sıfıra yuvarlanmaz: ³He %0,0002', () => {
    expect(formatAbundance(0.0002)).toBe('%0,0002')
    expect(formatAbundance(0.004)).toBe('%0,004')
    expect(formatAbundance(99.9998)).toBe('%100')
    expect(formatAbundance(92.58)).toBe('%92,58')
  })

  it('10¹⁵ yıl ve üstü yarılanma süreleri bilimsel gösterimle yazılır', () => {
    expect(formatHalfLife(2.25, 'Yyear', null)).toBe(`2,25${N}×${N}10²⁴${N}yıl`)
    expect(formatHalfLife(791, 'Eyear', null)).toBe(`7,91${N}×${N}10²⁰${N}yıl`)
    expect(formatHalfLife(2, 'Pyear', null)).toBe(`2${N}×${N}10¹⁵${N}yıl`)
    expect(formatHalfLife(441, 'Tyear', null)).toBe(`441${N}trilyon yıl`)
    expect(formatHalfLife(3.5, 'hour', null)).toBe(`3,5${N}saat`)
  })
})
