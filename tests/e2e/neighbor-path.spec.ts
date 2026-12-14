import { expect, test } from '@playwright/test'

// Komşuluk yolu (docs/plan/ASAMA-10.md G6; DESIGN.md §6.10)
test.describe('komşuluk yolu', () => {
  test('kulede Na ile Cl karşılaştırılınca yol çizilir, panelde adımlar ve mercek tablosu görünür', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?el=Na')
    await page.locator('button[data-z="17"]').click({ modifiers: ['Shift'] })

    const line = page.locator('[data-karsilastir-cizgi="11-17"]')
    await expect(line).toHaveAttribute('data-komsuluk-yolu', /^11-.*-17$/)
    const path = ((await line.getAttribute('data-komsuluk-yolu')) ?? '').split('-').map(Number)
    expect(path.length).toBeGreaterThan(2)

    const section = page.locator('[data-komsuluk-yolu-bolumu]')
    await expect(section.getByRole('heading', { name: 'Komşuluk yolu' })).toBeVisible()
    await expect(section.getByText(`Bu mercekte ${path.length - 1} adım.`)).toBeVisible()
    await expect(section.getByRole('list', { name: 'Bu mercekteki en kısa komşuluk yolu' }).getByRole('button')).toHaveCount(
      path.length,
    )
    // Beş merceğin hepsi tabloda; Kimyasal hatlarda alkali metal ile halojen arasında yol yok.
    await expect(section.locator('tbody tr')).toHaveCount(5)
    await expect(section.locator('tbody tr', { hasText: 'Kimyasal hatlar' })).toContainText('Yol yok')

    // Yol üzerindeki elementler odak kümesinde: solmaz.
    for (const z of path) {
      await expect(page.locator(`button[data-z="${z}"]`)).not.toHaveAttribute('data-odak-disi', 'true')
    }
  })

  test('yoldaki bir sembol o elementi tek başına seçer', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?el=Na')
    await page.locator('button[data-z="17"]').click({ modifiers: ['Shift'] })
    const list = page.getByRole('list', { name: 'Bu mercekteki en kısa komşuluk yolu' })
    const second = list.getByRole('button').nth(1)
    const label = (await second.getAttribute('aria-label')) ?? ''
    const z = Number(/\((\d+)\)/.exec(label)?.[1])
    await second.click()
    await expect(page.locator('[data-karsilastirma]')).toHaveCount(0)
    await expect(page.locator(`button[data-z="${z}"]`)).toHaveAttribute('aria-pressed', 'true')
  })
})
