import { expect, test } from '@playwright/test'

// Aşama 3 G3 — renk katmanı (kategori, blok, özellik) ve açıklaması.
test('renk katmanı: blok ve özellik kipleri, veri yok ve lejant', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  // Lejant alt çubuğun açılır panelindedir (DESIGN.md §6.2); kapalıyken görünmez.
  const panel = page.getByRole('region', { name: 'Renk' })
  await expect(panel).toHaveCount(0)
  const colorButton = page.locator('[data-acilir="color"]')
  await expect(colorButton).toHaveText(/^Renk: Kategori/)
  await colorButton.click()
  await expect(panel.getByText('Soy gazlar')).toBeVisible()

  await panel.getByRole('button', { name: 'Blok' }).click()
  await expect(page.locator('button[data-z="26"]')).toHaveAttribute('data-renk', 'blok')
  await expect(panel.getByText('f-bloğu')).toBeVisible()

  await panel.getByRole('button', { name: 'Özellik' }).click()
  await expect(page.locator('button[data-z="2"]')).toHaveAttribute('data-renk', 'deger')
  // Oganessonun birinci iyonlaşma enerjisi ölçülmemiş → veri yok
  await expect(page.locator('button[data-z="118"]')).toHaveAttribute('data-renk', 'yok')
  await expect(panel.getByText('25 eV')).toBeVisible()

  await panel.getByRole('combobox', { name: 'Renklendirilen özellik' }).selectOption('melting_point')
  // Tek teknik standart (Derinlik modu kaldırıldı): sıcaklık ölçeği kelvin
  await expect(panel.getByText(/^[\d.]+\s?K$/).first()).toBeVisible()
  await panel.getByRole('button', { name: 'Logaritmik' }).click()
  await expect(panel.getByText('(logaritmik)')).toBeVisible()

  await panel.getByRole('button', { name: 'Kategori' }).click()
  await expect(page.locator('button[data-z="26"]')).not.toHaveAttribute('data-renk', /.+/)

  // Lejantta sabitlenen kategori düğmenin yazısında da görünür; Esc paneli kapatır, sabitleme kalır.
  await panel.getByRole('button', { name: 'Halojenler' }).click()
  await expect(colorButton).toHaveText(/^Renk: Kategori \(Halojenler\)/)
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(colorButton).toHaveAttribute('aria-expanded', 'false')
  await expect(colorButton).toHaveText(/Halojenler/)
})

// R4 K5: "Tahminler" kapalıyken tahmini değer kutuda ve ipucunda ölçüm gibi görünmez.
test('tahmini değer kutuda gizlidir; ipucu değer durumunu adıyla yazar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?mercek=klasik&renk=ozellik')
  const pr = page.locator('button[data-z="59"]')
  // Praseodimin birinci iyonlaşma enerjisi tahminidir (veri hattında `estimated`).
  await expect(pr).toContainText('—')
  await expect(pr).toHaveAttribute('title', /birinci iyonlaşma enerjisi: tahmini \(gizli\)/)
  await expect(pr).not.toHaveAttribute('data-tahmini', 'true')
  // Hidrojenin değeri kuramsal hesaptır: ipucunda "hesap" yazar.
  await expect(page.locator('button[data-z="1"]')).toHaveAttribute('title', /eV, hesap\)/)

  await page.locator('[data-acilir="layers"]').click()
  await page.getByRole('button', { name: 'Tahminler', exact: true }).click()
  await expect(pr).toContainText('5,47')
  await expect(pr).toHaveAttribute('title', /5,47\u00a0eV, tahmini\)/)
  await expect(pr).toHaveAttribute('data-tahmini', 'true')
})
