import { expect, test } from '@playwright/test'

// Komşuluk kalıcılığı (docs/plan/ASAMA-5.md G2): seçili elementten komşularına çizgiler.
test.describe('komşuluk çizgileri', () => {
  test('Klasik\'te sodyum seçilince komşu çizgileri, kuleye geçince kalıcı ve yeni ayrılır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await page.locator('button[data-z="11"]').click()

    const lines = page.locator('[data-komsu-durum]')
    // Klasik 18 sütunda Na'nın komşuları: Li (üst), K (alt), Mg (sağ).
    await expect(lines).toHaveCount(3)
    await expect(page.locator('[data-komsu-durum="plain"]')).toHaveCount(3)

    await page.keyboard.press('1')
    // Kulede (Janet) Ne aynı satıra gelir: yeni komşu; Li, K, Mg kalır.
    await expect(page.locator('[data-komsu-durum="added"][data-komsu-z="10"]')).toHaveCount(1)
    await expect(page.locator('[data-komsu-durum="kept"]')).toHaveCount(3)

    // Çizgi geçiş bittikten sonra iki kutunun merkezini birleştirir.
    await page.waitForTimeout(900)
    const geom = await page.evaluate(() => {
      const line = document.querySelector('[data-komsu-z="10"]')!
      const center = (z: number) => {
        const r = document.querySelector(`button[data-z="${z}"]`)!.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      }
      return {
        line: ['x1', 'y1', 'x2', 'y2'].map((a) => Number(line.getAttribute(a))),
        na: center(11),
        ne: center(10),
      }
    })
    expect(Math.abs(geom.line[0]! - geom.na.x)).toBeLessThan(2)
    expect(Math.abs(geom.line[1]! - geom.na.y)).toBeLessThan(2)
    expect(Math.abs(geom.line[2]! - geom.ne.x)).toBeLessThan(2)
    expect(Math.abs(geom.line[3]! - geom.ne.y)).toBeLessThan(2)
  })

  test('kopan komşu noktalı çizilir; seçim kalkınca çizgiler kaybolur', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    // Kulede (Janet) Na'nın komşusu olan Ne, Klasik'te komşu değildir: kopan.
    await page.locator('button[data-z="11"]').click()
    await page.keyboard.press('4')
    await expect(page.locator('[data-komsu-durum="lost"][data-komsu-z="10"]')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-komsu-durum]')).toHaveCount(0)
  })
})

// Benzerlik haritasında iki yakınlık (2026-12-21): komşular çok boyutlu uzaydan, haritada yakın görünenler ayrı işaretli.
test('Benzerlik haritasında kalsiyum: komşular çizgiyle, haritada yakın olanlar ayrı işaretle', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?mercek=benzerlik')
  await page.locator('button[data-z="20"]').click()

  // Magpie komşuları: Mg, Mn, Sr, Ba
  await expect(page.locator('[data-komsu-durum="plain"]')).toHaveCount(4)
  for (const z of [12, 25, 38, 56]) await expect(page.locator(`[data-komsu-durum="plain"][data-komsu-z="${z}"]`)).toHaveCount(1)
  // Haritada en yakın görünen 4 karo (Na, K, Sc, Y) komşu değil: ayrı işaret
  await expect(page.locator('[data-komsu-durum="mapNear"]')).toHaveCount(4)
  for (const z of [11, 19, 21, 39]) await expect(page.locator(`[data-komsu-durum="mapNear"][data-komsu-z="${z}"]`)).toHaveCount(1)
  await expect(page.locator('[data-harita-yakin] [data-komsu-liste="mapNear"]')).toHaveCount(4)

  // Başka mercekte haritada yakın işareti yoktur
  await page.keyboard.press('4')
  await expect(page.locator('[data-komsu-durum="mapNear"]')).toHaveCount(0)
  await expect(page.locator('[data-harita-yakin]')).toHaveCount(0)
})
