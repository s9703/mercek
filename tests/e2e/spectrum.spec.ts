import { expect, test } from '@playwright/test'

// NIST tayf şeridi (R2 bilim denetimi, 2026-12-28): fransiyumun çizgileri NIST'te şiddetsiz listelenir.
test.describe('atomik yayma tayfı', () => {
  test('sodyumda ölçülü çizgiler, fransiyumda şiddetsiz çizgiler ve not görünür', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?el=Na')
    const na = page.locator('[data-tayf-durum="measured"]')
    await na.scrollIntoViewIfNeeded()
    await expect(na).toContainText('589')

    await page.goto('/?el=Fr')
    const fr = page.locator('[data-tayf-durum="unrated"]')
    await fr.scrollIntoViewIfNeeded()
    await expect(fr).toContainText('şiddet vermez')
    await expect(fr).toContainText('422,6')
    await expect(fr.locator('svg line[stroke-width="2.3"]')).toHaveCount(3)
  })
})
