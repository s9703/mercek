import { expect, test } from '@playwright/test'

// Mercek geçiş özeti: imza özelliğin bütün tabloya genellenmesi.
test.describe('mercek geçiş özeti', () => {
  test('ilk açılışta özet yoktur; mercek değişince korunan komşuluk yüzdesi ve helyum görünür', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await expect(page.locator('[data-gecis-ozeti]')).toHaveCount(0)

    await page.keyboard.press('1')
    const note = page.locator('[data-gecis-ozeti]')
    await expect(note).toContainText('Klasik → Kuantum kulesi: korunan komşuluk %98')
    const he = note.locator('button[data-gecis-z="2"]')
    await expect(he).toHaveText('He')

    // Sembol düğmesi inceleme panelini açar; 118 kutu yerinde kalır.
    await he.click()
    await expect(page.locator('[data-inceleme]').getByRole('heading', { level: 2, name: 'Helyum' })).toBeVisible()
    await expect(page.locator('button[data-z]')).toHaveCount(118)
  })

  test('verisi eksik mercekte karşılaştırılabilen element sayısı yazılır ve özet sahneye binmez', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto('/')
    await page.keyboard.press('3')
    const note = page.locator('[data-gecis-ozeti]')
    await expect(note).toContainText('iki mercekte de komşusu olan 97 element')
    await page.waitForTimeout(900)
    const bottom = await note.evaluate((el) => el.getBoundingClientRect().bottom)
    const tops = await page.locator('button[data-z]').evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect()).filter((r) => r.left < 700).map((r) => r.top),
    )
    expect(Math.min(...tops)).toBeGreaterThan(bottom)
  })

  test('Yöntem sayfasındaki uyum tablosu sahnedeki özetle aynı sayıyı verir', async ({ page }) => {
    await page.goto('/yontem')
    const table = page.locator('table[data-mercek-uyumu]')
    await expect(table).toBeVisible()
    await expect(table.locator('td[data-satir="classic"][data-sutun="tower"]')).toHaveText('%98')
    await expect(table.locator('td[data-satir="tower"][data-sutun="tower"]')).toHaveText('—')
    // Beş mercek, Mat2Vec ve Kimyasal hatların Mendeleev sırası (v2).
    await expect(table.locator('tbody tr')).toHaveCount(7)
  })
})
