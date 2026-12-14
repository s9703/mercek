import { expect, test } from '@playwright/test'

// Site /mercek/ alt yolunda (GitHub Pages proje sitesi) çalışır: sayfalar, derin bağlantılar,
// 404 yönlendirmesi ve fontlar taban yoluna göre çözülür.
test.describe('alt yolda yayın (/mercek/)', () => {
  test('sahne açılır, fontlar yüklenir, Yöntem ve Hakkında arasında gezinilir', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    const failed: string[] = []
    page.on('response', (r) => {
      if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`)
    })
    await page.goto('/mercek/')
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    await expect.poll(() => page.evaluate(() => document.fonts.check('16px "Atkinson Hyperlegible Next"'))).toBe(true)

    // Yöntem bağlantısı sağ üstteki Menü'dedir.
    await page.getByRole('button', { name: 'Menüyü aç veya kapat' }).click()
    await page.getByRole('link', { name: 'Yöntem' }).click()
    await expect(page).toHaveURL(/\/mercek\/yontem$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Yöntem ve kaynaklar' })).toBeVisible()

    await page.getByRole('link', { name: 'Hakkında' }).first().click()
    await expect(page).toHaveURL(/\/mercek\/hakkinda$/)
    expect(failed).toEqual([])
  })

  test('derin bağlantı 404 sayfasından geri yüklenir (yol, sorgu ve kaynak çapası)', async ({ page }) => {
    await page.goto('/mercek/yontem#kaynak-pubchem')
    await expect(page).toHaveURL(/\/mercek\/yontem#kaynak-pubchem$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Yöntem ve kaynaklar' })).toBeVisible()

    await page.goto('/mercek/?mercek=klasik&el=Au')
    await expect(page.locator('[data-inceleme]').getByRole('heading', { level: 2, name: 'Altın' })).toBeVisible()
  })
})
