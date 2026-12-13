import { describe, expect, it } from 'vitest'
import { ELEMENTS_BY_Z } from '../../src/lib/data.ts'
import { configParts, formatPanelValue, sentenceCase, sourceInfo, statusNote } from '../../src/inspector/format.ts'

const fe = ELEMENTS_BY_Z.get(26)!
const tc = ELEMENTS_BY_Z.get(43)!

describe('inceleme paneli biçimleme', () => {
  it('elektron dizilimi çekirdek ve alt kabuklara ayrılır', () => {
    expect(configParts('[Ar] 3d6 4s2')).toEqual([
      { kind: 'core', text: '[Ar]' },
      { kind: 'subshell', n: 3, letter: 'd', electrons: 6 },
      { kind: 'subshell', n: 4, letter: 's', electrons: 2 },
    ])
    expect(configParts('1s1')).toEqual([{ kind: 'subshell', n: 1, letter: 's', electrons: 1 }])
  })

  it('sıcaklık Öğrenci modunda °C, Teknik modda K ve °C', () => {
    // Demirin erime noktası 1811,15 K = 1538 °C (bölünmez boşlukla).
    expect(formatPanelValue(fe.properties.melting_point, 'student')).toBe('1.538 °C')
    expect(formatPanelValue(fe.properties.melting_point, 'technical')).toBe('1.811,15 K (1.538 °C)')
  })

  it('birimli değer Türkçe biçimlenir; veri yoksa uzun çizgi', () => {
    expect(formatPanelValue(fe.properties.density, 'student')).toBe('7,87 g/cm³')
    expect(formatPanelValue(tc.properties.atomic_mass, 'student')).toBe('—')
  })

  it('durum notu: Öğrenci modunda ölçüm işaretlenmez, hesap işaretlenir', () => {
    expect(statusNote(fe.properties.density, 'student')).toBeNull()
    expect(statusNote(fe.properties.density, 'technical')).toBe('ölçüm')
    expect(statusNote(fe.properties.atomic_radius, 'student')).toBe('hesap')
    expect(statusNote(tc.properties.atomic_mass, 'student')).toBe('tanımsız')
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

  it('Teknik modda kaynak ondalık basamak sayısı (sondaki anlamlı sıfırlar) korunur', () => {
    const al = ELEMENTS_BY_Z.get(13)!
    expect(al.precision?.density).toBe(2)
    expect(formatPanelValue(al.properties.density, 'technical', false, al.precision?.density)).toBe('2,70 g/cm³')
    const au = ELEMENTS_BY_Z.get(79)!
    expect(au.precision?.atomic_mass).toBe(6)
    expect(formatPanelValue(au.properties.atomic_mass, 'technical', false, au.precision?.atomic_mass)).toBe('196,966570')
  })

  it('tahmini değerler Öğrenci modunda gizlidir, Teknik modda yalnızca anahtar açıkken görünür', () => {
    const at = ELEMENTS_BY_Z.get(85)!
    const est = at.properties.density
    expect(est.status).toBe('estimated')
    expect(formatPanelValue(est, 'student', true)).toBe('—')
    expect(formatPanelValue(est, 'technical', false)).toBe('—')
    expect(statusNote(est, 'technical', false)).toBe('tahmini (gizli)')
    expect(formatPanelValue(est, 'technical', true)).not.toBe('—')
    expect(statusNote(est, 'technical', true)).toBe('tahmini')
  })
})
