import { describe, expect, it } from 'vitest'
import { normalizeBase, pageFromPath, pathFor, sourceHref, sourceIdFromHash } from '../../src/lib/route.ts'

describe('sayfa yolları (alt yolda yayın)', () => {
  it('taban yolunu / ile başlayıp / ile biten biçime getirir', () => {
    expect(normalizeBase(undefined)).toBe('/')
    expect(normalizeBase('')).toBe('/')
    expect(normalizeBase('./')).toBe('/')
    expect(normalizeBase('/mercek')).toBe('/mercek/')
    expect(normalizeBase('mercek/')).toBe('/mercek/')
  })

  it('kökte ve /mercek/ altında aynı sayfa adreslerini üretir', () => {
    expect(pathFor('stage', '/')).toBe('/')
    expect(pathFor('method', '/')).toBe('/yontem')
    expect(pathFor('about', '/mercek/')).toBe('/mercek/hakkinda')
    expect(sourceHref('pubchem', '/mercek/')).toBe('/mercek/yontem#kaynak-pubchem')
  })

  it('adres yolundan sayfayı bulur; taban dışı ve bilinmeyen yollar sahneye düşer', () => {
    expect(pageFromPath('/yontem', '/')).toBe('method')
    expect(pageFromPath('/hakkinda/', '/')).toBe('about')
    expect(pageFromPath('/mercek/yontem', '/mercek/')).toBe('method')
    expect(pageFromPath('/mercek', '/mercek/')).toBe('stage')
    expect(pageFromPath('/mercek/', '/mercek/')).toBe('stage')
    expect(pageFromPath('/yontem', '/mercek/')).toBe('stage')
    expect(pageFromPath('/mercek/bilinmeyen', '/mercek/')).toBe('stage')
  })

  it('kaynak çapasını çözer', () => {
    expect(sourceIdFromHash('#kaynak-mendeleev')).toBe('mendeleev')
    expect(sourceIdFromHash('#baska')).toBeNull()
    expect(sourceIdFromHash('')).toBeNull()
  })
})
