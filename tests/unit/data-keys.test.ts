import { describe, expect, it } from 'vitest'
import elements from '../../src/data/elements.json'
import properties from '../../src/data/properties.json'
import { tr } from '../../src/i18n/tr'

describe('veri dosyaları ile tr.ts anahtarları', () => {
  it('her özelliğin label_key anahtarı tr.ts içinde var', () => {
    for (const p of properties) {
      const [group, key = ''] = p.label_key.split('.')
      expect(group).toBe('properties')
      expect(tr.properties).toHaveProperty(key)
    }
  })

  it('her kategori kodunun Türkçe adı var', () => {
    for (const e of elements) {
      expect(tr.categories).toHaveProperty(e.category.code)
    }
  })

  it('her değer durumunun Türkçe etiketi var', () => {
    for (const e of elements) {
      for (const v of Object.values(e.properties)) {
        expect(tr.status).toHaveProperty(v.status)
      }
    }
  })
})
