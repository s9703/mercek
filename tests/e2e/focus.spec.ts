import { expect, test } from '@playwright/test'

// Odak görünümü (docs/plan/ASAMA-10.md G2; DESIGN.md §6.8)
test.describe('odak görünümü', () => {
  test('Klasik\'te demir seçilince yalnızca demir ve komşuları tam görünür; Esc odağı kaldırır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await expect(page.locator('[data-odak-disi]')).toHaveCount(0)

    await page.locator('button[data-z="26"]').click()
    // Klasik 18 sütunda Fe'nin ızgara komşuları: Mn, Co, Ru (üst satırda 3. periyotta komşu yok).
    const neighbors = await page.locator('[data-komsu-z]').evaluateAll((nodes) =>
      nodes.map((n) => Number(n.getAttribute('data-komsu-z'))),
    )
    expect(neighbors.length).toBeGreaterThan(0)
    // 118 kutu DOM'da kalır; seçili ve komşular dışındakiler solar.
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    await expect(page.locator('[data-odak-disi="true"]')).toHaveCount(118 - 1 - neighbors.length)
    await expect(page.locator('button[data-z="26"]')).not.toHaveAttribute('data-odak-disi', 'true')
    for (const z of neighbors) {
      await expect(page.locator(`button[data-z="${z}"]`)).not.toHaveAttribute('data-odak-disi', 'true')
    }
    // Solgun kutu görünür ama soluk
    const opacity = await page
      .locator('button[data-z="79"]')
      .evaluate((el) => Number(getComputedStyle(el).opacity))
    expect(opacity).toBeLessThan(0.4)

    await page.keyboard.press('Escape')
    await expect(page.locator('[data-odak-disi]')).toHaveCount(0)
  })

  test('Odak anahtarı kapalıyken hiçbir kutu solmaz ve adres odak=0 taşır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&el=Fe')
    await expect(page.locator('[data-odak-disi="true"]').first()).toBeAttached()
    // Bağlantıyla açılan panel yüklenince odağı başlığına alır; açık bir alt çubuk paneli odak dışarı
    // geçince kapanır. Panel yerleştikten sonra açılır.
    await expect(page.getByRole('heading', { level: 2, name: 'Demir' })).toBeFocused()
    await page.locator('[data-acilir="layers"]').click()
    const toggle = page.getByRole('button', { name: /^Odak:/ })
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('[data-odak-disi]')).toHaveCount(0)
    await expect(page).toHaveURL(/odak=0/)
  })

  test('kulede solgun kutuya derinlik ipucu opaklığı yazılmaz', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?el=Na')
    await page.waitForTimeout(900)
    const inline = await page.locator('[data-odak-disi="true"]').evaluateAll((nodes) =>
      nodes.filter((n) => (n as HTMLElement).style.opacity !== '').length,
    )
    expect(inline).toBe(0)
  })
})
