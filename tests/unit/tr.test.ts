import { describe, expect, it } from 'vitest'
import {
  NBSP,
  formatNumber,
  formatQuantity,
  formatScientific,
  formatScientificSignificant,
  symbolKey,
  symbolQueryKey,
  trCompare,
  trLower,
  trSentence,
  trUpper,
} from '../../src/lib/tr.ts'
import { tr } from '../../src/i18n/tr.ts'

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

describe('R4 Türkçe denetimi (Aşama 9)', () => {
  it('negatif sayılarda eksi işareti U+2212 kullanılır', () => {
    expect(formatNumber(-268.93, { maximumFractionDigits: 1 })).toBe('\u2212268,9')
    expect(formatQuantity(-0.5, '°C')).toBe(`\u22120,5${NBSP}°C`)
    expect(formatNumber(4.22)).toBe('4,22')
  })

  it('sembol anahtarı Latin harflidir; sorgudaki ı ve İ i sayılır', () => {
    expect(symbolKey('I')).toBe('i')
    expect(symbolKey('In')).toBe('in')
    expect(symbolQueryKey('ı')).toBe('i')
    expect(symbolQueryKey('İ')).toBe('i')
    expect(symbolQueryKey('Ir')).toBe('ir')
  })

  it('anlamlı basamakla bilimsel gösterim sondaki sıfırları yazmaz', () => {
    expect(formatScientificSignificant(7.91e20)).toBe(`7,91${NBSP}×${NBSP}10²⁰`)
    expect(formatScientificSignificant(2e15)).toBe(`2${NBSP}×${NBSP}10¹⁵`)
  })

  it('tr.ts içinde sayı ile birim arasında düz boşluk yoktur (AGENTS.md §5)', () => {
    const offenders: string[] = []
    const walk = (value: unknown, path: string) => {
      if (typeof value === 'string') {
        if (/\d (K|°C|atm|px|pm|eV|nm|kJ\/mol|g\/cm³)(?![\p{L}])/u.test(value)) offenders.push(`${path}: ${value}`)
      } else if (value && typeof value === 'object') {
        for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`)
      }
    }
    walk(tr, 'tr')
    expect(offenders).toEqual([])
  })

  it('başlıkta İngilizce tarzı büyük harf yoktur', () => {
    expect(tr.app.pageTitle).toBe('Mercek — Canlı periyodik sistem')
  })
})
