import { expect, test, type Page } from '@playwright/test'

async function sceneReady(page: Page) {
  await expect(page.locator('button[data-z]')).toHaveCount(118)
}
const zoomBtn = (page: Page) => page.getByRole('button', { name: /yakınlaştırmayı %100’e sıfırla/ })

/** Yakınlaştırma geçişi bitince görünen yüzde (iki okuma arasında değişmeyene dek bekler). */
async function settledZoom(page: Page): Promise<string> {
  let prev = ''
  for (;;) {
    await page.waitForTimeout(300)
    const now = (await zoomBtn(page).textContent())!.trim()
    if (now === prev) return now
    prev = now
  }
}

test.describe('Kimyasal hatlar: yakınlaştırma korunur', () => {
  test('3B hatlarda döndürünce yakınlaştırma ve kaydırma %100’e dönmez', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=hatlar&hat3b=1')
    await sceneReady(page)
    for (let i = 0; i < 3; i++) await page.keyboard.press('+')
    await expect(zoomBtn(page)).not.toHaveText('%100')
    const before = await settledZoom(page)
    const stage = page.locator('[data-dondurulebilir="true"]')
    const box = (await stage.boundingBox())!
    const x = box.x + box.width * 0.3
    const y = box.y + box.height * 0.75
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (let i = 1; i <= 8; i++) await page.mouse.move(x + i * 15, y + i * 3)
    await page.mouse.up()
    await page.waitForTimeout(1200)
    await expect(zoomBtn(page)).toHaveText(before)
  })
})

test('2B hatlarda yakınlaştırıp bir elemente tıklayınca yakınlaştırma korunur', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?mercek=hatlar')
  await sceneReady(page)
  for (let i = 0; i < 3; i++) await page.keyboard.press('+')
  await expect(zoomBtn(page)).not.toHaveText('%100')
  const before = await settledZoom(page)
  await page.locator('button[data-z="26"]').click()
  await page.waitForTimeout(1000)
  await expect(zoomBtn(page)).toHaveText(before)
  await page.locator('button[data-z="27"]').click()
  await page.waitForTimeout(1000)
  await expect(zoomBtn(page)).toHaveText(before)
})
