import { expect, test } from '@playwright/test'

// Aşama 3 G4 — zaman katmanı: keşfedilmemiş elementler silinmez, dış çizgiyle görünür.
test('zaman katmanı: 1869, antik çağ ve klavyeyle kaydırma', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  // Zaman alt çubuğun Katmanlar panelindedir; kaydırıcı açılınca düğmenin yanında belirir.
  await page.locator('[data-acilir="layers"]').click()
  const panel = page.getByRole('group', { name: 'Katmanlar' })
  await panel.getByRole('button', { name: 'Zaman' }).click()
  const slider = panel.getByRole('slider', { name: 'Keşif yılı' })
  await expect(slider).toHaveAttribute('aria-valuetext', '1869')
  await expect(page.locator('button[data-z="31"]')).toHaveAttribute('data-kesfedilmemis', 'true') // Ga
  await expect(page.locator('button[data-z="15"]')).not.toHaveAttribute('data-kesfedilmemis', 'true') // P
  await expect(page.locator('button[data-z]')).toHaveCount(118)
  await expect(page.getByText('Seçili yıldan sonra keşfedilenler yalnızca dış çizgiyle gösterilir.')).toBeVisible()

  await slider.focus()
  await page.keyboard.press('Home')
  await expect(slider).toHaveAttribute('aria-valuetext', 'Antik Çağ')
  await expect(page.locator('button[data-kesfedilmemis="true"]')).toHaveCount(118 - 13)

  await page.keyboard.press('End')
  await expect(page.locator('button[data-kesfedilmemis="true"]')).toHaveCount(0)

  await panel.getByRole('button', { name: 'Zaman' }).click()
  await expect(slider).toHaveCount(0)
})
