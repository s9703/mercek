import { expect, test } from '@playwright/test'

// Aşama 3 G3 — renk katmanı (kategori, blok, özellik) ve açıklaması.
test('renk katmanı: blok ve özellik kipleri, veri yok ve lejant', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const panel = page.getByRole('region', { name: 'Renk açıklaması' })
  await expect(panel.getByText('soy gazlar')).toBeVisible()

  await panel.getByRole('button', { name: 'Blok' }).click()
  await expect(page.locator('button[data-z="26"]')).toHaveAttribute('data-renk', 'blok')
  await expect(panel.getByText('f-bloğu')).toBeVisible()

  await panel.getByRole('button', { name: 'Özellik' }).click()
  await expect(page.locator('button[data-z="2"]')).toHaveAttribute('data-renk', 'deger')
  // Oganessonun birinci iyonlaşma enerjisi ölçülmemiş → veri yok
  await expect(page.locator('button[data-z="118"]')).toHaveAttribute('data-renk', 'yok')
  await expect(panel.getByText('25 eV')).toBeVisible()

  await panel.getByRole('combobox', { name: 'Renklendirilen özellik' }).selectOption('melting_point')
  await expect(panel.getByText(/°C/).first()).toBeVisible()
  await panel.getByRole('button', { name: 'Logaritmik' }).click()
  await expect(panel.getByText('(logaritmik)')).toBeVisible()

  await panel.getByRole('button', { name: 'Kategori' }).click()
  await expect(page.locator('button[data-z="26"]')).not.toHaveAttribute('data-renk', /.+/)
})
