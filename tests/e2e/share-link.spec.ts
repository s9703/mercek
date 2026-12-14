import { expect, test } from '@playwright/test'

// Paylaşılabilir bağlantı: sahne durumu adres çubuğuna yazılır ve açılışta geri yüklenir.
test.describe('paylaşılabilir bağlantı', () => {
  test('bağlantıyla açılan sahne mercek ve seçimi geri yükler', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&sutun=32&el=au')
    await expect(page.locator('[data-inceleme]').getByRole('heading', { level: 2, name: 'Altın' })).toBeVisible()
    await page.locator('[data-acilir="options"]').click()
    await expect(page.getByRole('button', { name: '32 sütun', exact: true })).toHaveAttribute('aria-pressed', 'true')
    // Adres kanonik biçime getirilir (sembol yazımı düzelir)
    await expect(page).toHaveURL(/\?mercek=klasik&sutun=32&el=Au$/)
  })

  test('seçim ve mercek değişince adres güncellenir; varsayılana dönünce yalın kalır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page).toHaveURL(/\/$/)
    await page.keyboard.press('4')
    await expect(page).toHaveURL(/\?mercek=klasik$/)
    await page.locator('button[data-z="26"]').click()
    await expect(page).toHaveURL(/\?mercek=klasik&el=Fe$/)
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/\?mercek=klasik$/)
    await page.keyboard.press('1')
    await expect(page).toHaveURL(/\/$/)
  })
})
