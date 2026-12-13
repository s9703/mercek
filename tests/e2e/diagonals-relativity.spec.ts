import { expect, test } from '@playwright/test'

// Aşama 5–7: Görelilik vaka kartları, orbital/izotop, keşif yılı ilk gözlem ve çapraz ilişkiler.
test.describe('görelilik, keşif yılları ve çapraz ilişkiler', () => {
  test('görelilik katmanı Au/Hg/Cn/Og elementlerini işaretler ve vaka kartlarını açar', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&gorelilik=1')

    await expect(page.locator('button[data-gorelilik="true"]')).toHaveCount(4)
    await page.locator('button[data-z="79"]').click()
    const panel = page.locator('[data-inceleme]')
    await expect(panel.locator('[data-gorelilik-kart]')).toBeVisible()
    await expect(panel.locator('[data-gorelilik-kart]')).toContainText('10.1088/1367-2630/12/10/103048')
    await expect(panel.locator('#inceleme-orbital')).toBeVisible()
    await expect(panel.locator('#inceleme-izotop')).toBeVisible()
  })

  test('keşif yılı ilk gözlem: He 1868 ve Teknik modda 1895 sınır notu görünür', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&derinlik=teknik')

    await page.locator('button[data-z="2"]').click()
    const panel = page.locator('[data-inceleme]')
    await expect(panel.locator('[data-kesif-yili]')).toHaveText('1868')
    await expect(panel.locator('[data-kesif-not]')).toContainText('1895')
  })

  test('çapraz ilişkiler: Li–Mg paneli, Teknik kıyaslama, ortak geçişi ve Klasik SVG çizgisi', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&derinlik=teknik')

    await page.locator('button[data-z="3"]').click()
    const panel = page.locator('[data-inceleme]')
    const diag = panel.locator('[data-capraz-iliski]')
    await expect(diag).toBeVisible()
    await expect(diag).toContainText('Magnezyum')
    await expect(diag).toContainText('Yük/yarıçap oranı')
    await expect(page.locator('line[data-komsu-z="12"][data-komsu-durum="diagonal"]')).toHaveCount(1)

    await diag.getByRole('button', { name: /Magnezyum/ }).click()
    await expect(panel.getByRole('heading', { level: 2, name: 'Magnezyum' })).toBeVisible()
    await expect(panel.locator('[data-capraz-iliski]')).toContainText('Lityum')
  })
})
