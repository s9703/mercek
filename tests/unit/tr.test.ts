import { describe, expect, it } from 'vitest'
import {
  NBSP,
  formatNumber,
  formatQuantity,
  formatScientific,
  trCompare,
  trLower,
  trSentence,
  trUpper,
} from '../../src/lib/tr.ts'

describe('trUpper', () => {
  it('noktalı i harfini İ yapar', () => {
    expect(trUpper('istanbul')).toBe('İSTANBUL')
  })
  it('ı harfini I yapar', () => {
    expect(trUpper('ışık')).toBe('IŞIK')
  })
})

describe('trLower', () => {
  it('I harfini ı yapar', () => {
    expect(trLower('IŞIK')).toBe('ışık')
  })
  it('İ harfini i yapar', () => {
    expect(trLower('İZMİR')).toBe('izmir')
  })
})

describe('trSentence', () => {
  it('yalnızca ilk harfi Türkçe kurallarla büyütür', () => {
    expect(trSentence('reaktif ametaller')).toBe('Reaktif ametaller')
    expect(trSentence('iyonlaşma enerjisi')).toBe('İyonlaşma enerjisi')
    expect(trSentence('ışık')).toBe('Işık')
    expect(trSentence('')).toBe('')
  })
})

describe('trCompare', () => {
  it('Türkçe alfabe sırasını izler', () => {
    const words = ['zeytin', 'çam', 'ırmak', 'ısı', 'inci', 'cam', 'şeker', 'sabun', 'öğle', 'ok', 'üzüm', 'uzun']
    expect([...words].sort(trCompare)).toEqual([
      'cam', 'çam', 'ırmak', 'ısı', 'inci', 'ok', 'öğle', 'sabun', 'şeker', 'uzun', 'üzüm', 'zeytin',
    ])
  })
})

describe('formatNumber', () => {
  it('ondalık ayırıcı virgüldür', () => {
    expect(formatNumber(2.54)).toBe('2,54')
  })
  it('binlik ayırıcı noktadır', () => {
    expect(formatNumber(1064)).toBe('1.064')
    expect(formatNumber(1234.5)).toBe('1.234,5')
  })
})

describe('formatQuantity', () => {
  it('sayı ile birim arasına bölünmez boşluk koyar', () => {
    expect(formatQuantity(146, 'pm')).toBe(`146${NBSP}pm`)
    expect(formatQuantity(1064, '°C')).toBe(`1.064${NBSP}°C`)
  })
  it('biçim seçeneklerini geçirir', () => {
    expect(formatQuantity(2.5, 'eV', { minimumFractionDigits: 2 })).toBe(`2,50${NBSP}eV`)
  })
})

describe('formatScientific', () => {
  it('bilimsel gösterimi Türkçe ondalık virgül ve üst simgeyle biçimler', () => {
    expect(formatScientific(6.02e23, 2)).toBe(`6,02${NBSP}×${NBSP}10²³`)
    expect(formatScientific(0.00008988, 2)).toBe(`8,99${NBSP}×${NBSP}10⁻⁵`)
  })
})
