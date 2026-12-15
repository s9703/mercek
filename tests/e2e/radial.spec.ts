import { expect, test } from '@playwright/test'

/** İnceleme panelindeki "Radyal dağılım" sekmesi (hidrojen benzeri yaklaşım, `lib/radial.ts`). */
test.describe('radyal dağılım', () => {
  test('demirde 3d ve 4s eğrileri, düğüm sayılarıyla; hidrojende tek 1s eğrisi', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await page.locator('button[data-z="26"]').click()
    const panel = page.locator('[data-inceleme]')
    const tab = panel.getByRole('tab', { name: 'Radyal dağılım' })
    await tab.scrollIntoViewIfNeeded()
    await tab.click()
    await expect(tab).toHaveAttribute('aria-selected', 'true')

    const plot = panel.locator('[data-radyal]')
    await expect(plot.locator('[data-radyal-egri]')).toHaveCount(2)
    await expect(plot.locator('svg[role="img"]')).toHaveAttribute('aria-label', /3d, 4s$/)
    await expect(plot.locator('li')).toHaveText(['3d, 0 radyal düğüm', '4s, 3 radyal düğüm'])

    // Eğri panelden taşmaz.
    const panelBox = await panel.boundingBox()
    const svgBox = await plot.locator('svg[role="img"]').boundingBox()
    expect(svgBox!.x + svgBox!.width).toBeLessThanOrEqual(panelBox!.x + panelBox!.width)

    // Sekme element değişince açık kalır; hidrojende yalnızca 1s.
    await page.locator('button[data-z="1"]').click()
    await expect(panel.locator('[data-radyal-egri]')).toHaveCount(1)
    await expect(panel.locator('[data-radyal] li')).toHaveText(['1s, 0 radyal düğüm'])
  })
})
