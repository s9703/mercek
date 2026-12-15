import { expect, test } from '@playwright/test'

test.describe('Hakkında sayfası (/hakkinda)', () => {
  test('üst çubuktan açılır, diyagramları gösterir ve mercek düğmesiyle sahneye döner', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    // Hakkında, sağ üstteki Menü'dedir (tam ekran sahne düzeni).
    await page.getByRole('button', { name: 'Menüyü aç veya kapat' }).click()
    await page.getByRole('link', { name: 'Mercek hakkında sayfasını aç' }).click()
    await expect(page).toHaveURL(/\/hakkinda$/)
    await expect(page).toHaveTitle(/Hakkında — Mercek/)

    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toBeVisible()
    await expect(heading).toBeFocused()
    await expect(page.getByRole('img')).toHaveCount(3)

    // "Klasik" satırındaki "Bu mercekte aç" düğmesi doğrudan Klasik mercekte sahneye döner.
    const classicRow = page.locator('li', { hasText: 'Klasik' }).filter({ hasText: 'Bu mercekte aç' })
    await classicRow.getByRole('button', { name: 'Bu mercekte aç' }).click()
    // Sahneye dönülür; paylaşılabilir bağlantı açılan merceği adrese yazar.
    await expect(page).toHaveURL(/\/\?mercek=klasik$/)
    await expect(page.getByRole('button', { name: /Klasik/ })).toHaveAttribute('aria-pressed', 'true')
  })

  test('Hakkında ve Yöntem sayfaları arasında doğrudan geçiş yapılır', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto('/hakkinda')

    await page.getByRole('link', { name: 'Yöntem ve kaynaklar' }).first().click()
    await expect(page).toHaveURL(/\/yontem$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Yöntem ve kaynaklar' })).toBeVisible()

    await page.getByRole('link', { name: 'Hakkında' }).click()
    await expect(page).toHaveURL(/\/hakkinda$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})
