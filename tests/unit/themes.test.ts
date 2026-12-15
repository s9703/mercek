/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { THEMES } from '../../src/lib/theme.ts'

/**
 * Tema token'larının denetimi (DESIGN.md §2, §3.2, §8). Her tema tokens.css'te
 * `[data-tema-onizleme='kod']` seçicisiyle bir blokta tanımlıdır; bu test her bloğu okur ve
 * WCAG 2.2 kontrastını hesaplar. Yeni tema eklenince elle sayı yazmadan aynı kurallarla denetlenir.
 */

// Vitest CSS içe aktarımlarını boş döndürür; dosya doğrudan okunur.
const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8')

function block(theme: string): Map<string, string> {
  const re = new RegExp(`\\[data-tema-onizleme='${theme}'\\] \\{([\\s\\S]*?)\\n\\}`)
  const body = re.exec(css)?.[1]
  if (!body) throw new Error(`tokens.css içinde ${theme} bloğu yok`)
  return new Map([...body.matchAll(/--([a-z0-9_-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]))
}

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(lin) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

function oklab(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map(lin) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

const CATEGORIES = [
  'alkali_metal',
  'alkaline_earth_metal',
  'transition_metal',
  'post_transition_metal',
  'metalloid',
  'reactive_nonmetal',
  'halogen',
  'noble_gas',
  'lanthanide',
  'actinide',
]
const SURFACE_GROUPS = [
  ...CATEGORIES.map((c) => `kat-${c}`),
  'blok-s',
  'blok-p',
  'blok-d',
  'blok-f',
  'faz-kati',
  'faz-sivi',
  'faz-gaz',
]

describe('temalar', () => {
  const reference = [...block('etiket').keys()].sort()

  it('altı tema var ve hepsi aynı token kümesini tanımlıyor', () => {
    expect(THEMES).toEqual(['etiket', 'koyu', 'acik', 'tahta', 'mavi', 'projeksiyon'])
    for (const theme of THEMES) expect([...block(theme).keys()].sort(), theme).toEqual(reference)
  })

  for (const theme of THEMES) {
    describe(theme, () => {
      const t = block(theme)
      const get = (name: string) => {
        const v = t.get(name)
        if (!v) throw new Error(`${theme}: --${name} yok`)
        return v
      }

      it('ana ve ikincil metin zemin ve yüzeylerde ≥ 4,5:1', () => {
        for (const surface of ['zemin', 'yuzey', 'yuzey-etkin']) {
          expect(contrast(get('metin'), get(surface)), `metin/${surface}`).toBeGreaterThanOrEqual(7)
          expect(contrast(get('metin-ikincil'), get(surface)), `ikincil/${surface}`).toBeGreaterThanOrEqual(4.5)
        }
      })

      it('kontrollerin belirgin kenarı zemine karşı ≥ 3:1', () => {
        expect(contrast(get('cizgi-guclu'), get('zemin'))).toBeGreaterThanOrEqual(3)
      })

      it('kategori, blok ve faz kutularında metin okunur, çerçeve zeminden ayrılır', () => {
        for (const g of SURFACE_GROUPS) {
          for (const suffix of ['zemin', 'hover']) {
            const fill = get(`${g}-${suffix}`)
            expect(contrast(get('metin'), fill), `${g}-${suffix}/metin`).toBeGreaterThanOrEqual(7)
            expect(contrast(get('metin-ikincil'), fill), `${g}-${suffix}/ikincil`).toBeGreaterThanOrEqual(4.5)
          }
          expect(contrast(get(`${g}-cizgi`), get('zemin')), `${g}-cizgi/zemin`).toBeGreaterThanOrEqual(3)
        }
      })

      it('sıralı paletin her durağında ana metin ≥ 4,5:1', () => {
        for (let i = 1; i <= 5; i++) {
          expect(contrast(get('metin'), get(`palet-${i}`)), `palet-${i}`).toBeGreaterThanOrEqual(4.5)
        }
      })

      it('iki kategori ya çerçevede ya dolguda birbirinden ayrılır (OKLab uzaklığı ≥ 0,02)', () => {
        for (let i = 0; i < CATEGORIES.length; i++) {
          for (let j = i + 1; j < CATEGORIES.length; j++) {
            const [a, b] = [CATEGORIES[i], CATEGORIES[j]]
            const border = Math.hypot(
              ...oklab(get(`kat-${a}-cizgi`)).map((v, k) => v - oklab(get(`kat-${b}-cizgi`))[k]!),
            )
            const fill = Math.hypot(...oklab(get(`kat-${a}-zemin`)).map((v, k) => v - oklab(get(`kat-${b}-zemin`))[k]!))
            expect(Math.max(border, fill), `${a} ↔ ${b}`).toBeGreaterThanOrEqual(0.02)
          }
        }
      })
    })
  }
})
