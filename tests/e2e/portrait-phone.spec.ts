import { expect, test, type Page } from '@playwright/test'

/**
 * Dik telefon yerleşimi (kullanıcı kararı 2026-12-28, DESIGN.md §6.0): kule, Klasik, Benzerlik ve 2B
 * Özellik uzayı ekranın boyuna çevrilir. Önceki ölçüm (390 × 844): kule kutuları 13–17 px, Klasik 14 px,
 * Benzerlik ve Özellik ≈ 8 × 6 px.
 */

type Rect = { x: number; y: number; w: number; h: number }

async function tileRects(page: Page): Promise<Rect[]> {
  return page.locator('[data-z]').evaluateAll((nodes) =>
    nodes.map((n) => {
      const r = n.getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height }
    }),
  )
}

async function settle(page: Page, url: string) {
  await page.goto(url)
  await expect(page.locator('[data-z]')).toHaveCount(118)
  // Geçiş ve sığdırma yaylarının bitmesi
  await page.waitForTimeout(1600)
}

const overlaps = (a: Rect, b: Rect, slack = 0.5) =>
  a.x + slack < b.x + b.w && b.x + slack < a.x + a.w && a.y + slack < b.y + b.h && b.y + slack < a.y + a.h

const LENSES = [
  // [adres, en küçük kutu genişliği, en küçük kutu yüksekliği]
  // Kulede arka düzlemdeki (f) kutular perspektifle biraz küçülür.
  ['/', 26, 14],
  ['/?mercek=klasik', 24, 24],
  ['/?mercek=benzerlik', 15, 10],
  ['/?mercek=ozellik', 15, 10],
] as const

test.describe('dik telefon yerleşimi (390 × 844)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  for (const [url, minW, minH] of LENSES) {
    test(`${url}: kutular okunur boyutta, ekranda ve denetimlerin altında kalmaz`, async ({ page }) => {
      await settle(page, url)
      const tiles = await tileRects(page)
      expect(tiles).toHaveLength(118)
      const hud = await page.getByRole('complementary', { name: 'Görünüm ve yakınlaştırma kontrolleri' }).boundingBox()
      const bar = await page.getByRole('navigation', { name: 'Sahne kontrolleri' }).boundingBox()
      expect(hud && bar).toBeTruthy()
      for (const t of tiles) {
        expect(t.w).toBeGreaterThanOrEqual(minW)
        expect(t.h).toBeGreaterThanOrEqual(minH)
        expect(t.x).toBeGreaterThanOrEqual(0)
        expect(t.x + t.w).toBeLessThanOrEqual(390)
        expect(t.y).toBeGreaterThanOrEqual(46)
        expect(t.y + t.h).toBeLessThanOrEqual(bar!.y)
        expect(overlaps(t, { x: hud!.x, y: hud!.y, w: hud!.width, h: hud!.height })).toBe(false)
      }
    })
  }

  test('kule çevrilir: sütunlar n + ℓ, her sütunda atom numarası aşağı doğru artar', async ({ page }) => {
    await settle(page, '/?bakis=onden')
    const box = async (name: RegExp) => (await page.getByRole('button', { name }).boundingBox())!
    const h = await box(/^H, Hidrojen, atom/)
    const he = await box(/^He, Helyum, atom/)
    const li = await box(/^Li, Lityum, atom/)
    const fe = await box(/^Fe, Demir, atom/)
    const la = await box(/^La, Lantan, atom/)
    // H ve He aynı sütunda (n + ℓ = 1), He altta; Li bir sağdaki sütunda.
    expect(Math.abs(h.x - he.x)).toBeLessThan(2)
    expect(he.y).toBeGreaterThan(h.y)
    expect(li.x).toBeGreaterThan(h.x + h.width / 2)
    // f-bloğu en üstte, s-bloğu en altta.
    expect(la.y).toBeLessThan(fe.y)
    expect(fe.y).toBeLessThan(h.y)
    // Kutular yatık dikdörtgen.
    expect(fe.width).toBeGreaterThan(fe.height * 1.5)
  })

  test('Klasik çevrilir: sütunlar periyot, satırlar grup', async ({ page }) => {
    await settle(page, '/?mercek=klasik')
    const box = async (name: RegExp) => (await page.getByRole('button', { name }).boundingBox())!
    const h = await box(/^H, Hidrojen, atom/)
    const li = await box(/^Li, Lityum, atom/)
    const be = await box(/^Be, Berilyum, atom/)
    const he = await box(/^He, Helyum, atom/)
    expect(Math.abs(h.y - li.y)).toBeLessThan(2)
    expect(li.x).toBeGreaterThan(h.x)
    expect(Math.abs(be.x - li.x)).toBeLessThan(2)
    expect(be.y).toBeGreaterThan(li.y)
    expect(he.y).toBeGreaterThan(be.y)
  })

  test('Benzerlik haritasında kutular birbirine binmez', async ({ page }) => {
    await settle(page, '/?mercek=benzerlik')
    const tiles = await tileRects(page)
    let hits = 0
    for (let i = 0; i < tiles.length; i += 1) {
      for (let j = i + 1; j < tiles.length; j += 1) if (overlaps(tiles[i]!, tiles[j]!, 1)) hits += 1
    }
    expect(hits).toBe(0)
  })
})

test('yatay telefonda (844 × 390) kule eski yerleşimde kalır', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await settle(page, '/?bakis=onden')
  const fe = (await page.getByRole('button', { name: /^Fe, Demir, atom/ }).boundingBox())!
  const co = (await page.getByRole('button', { name: /^Co, Kobalt, atom/ }).boundingBox())!
  // Janet tablosu: aynı satırdaki komşu sağda; kutular kare.
  expect(Math.abs(fe.y - co.y)).toBeLessThan(2)
  expect(co.x).toBeGreaterThan(fe.x)
  expect(Math.abs(fe.width - fe.height)).toBeLessThan(2)
})

test('kısa dik telefonda (360 × 640) kule dar düzende kalır, Klasik çevrilir', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await settle(page, '/?bakis=onden')
  const fe = (await page.getByRole('button', { name: /^Fe, Demir, atom/ }).boundingBox())!
  const co = (await page.getByRole('button', { name: /^Co, Kobalt, atom/ }).boundingBox())!
  expect(Math.abs(fe.y - co.y)).toBeLessThan(2)
  await settle(page, '/?mercek=klasik')
  const li = (await page.getByRole('button', { name: /^Li, Lityum, atom/ }).boundingBox())!
  const be = (await page.getByRole('button', { name: /^Be, Berilyum, atom/ }).boundingBox())!
  expect(be.y).toBeGreaterThan(li.y + li.height / 2)
})
