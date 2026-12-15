import { expect, test } from '@playwright/test'

// "Nasıl kullanılır?" rehberi (DESIGN.md §6.7)
test.describe('Nasıl kullanılır? rehberi', () => {
  test('masaüstünde Menü\'den açılır, bütün bölümleri listeler, Esc kapatıp odağı düğmeye döndürür', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    // Rehber sağ üstteki Menü'dedir; pencere kapanınca odak Menü düğmesine döner.
    const trigger = page.getByRole('button', { name: 'Menüyü aç veya kapat' })
    await trigger.click()
    const item = page.getByRole('button', { name: 'Nasıl kullanılır?' })
    await expect(item).toHaveText('Nasıl kullanılır?')
    await item.click()

    const dialog = page.getByRole('dialog', { name: 'Nasıl kullanılır?' })
    await expect(dialog).toBeVisible()
    for (const title of ['Temel kullanım', 'Mercekler (1–5)', 'Mercek seçenekleri', 'Renk ve katmanlar', 'İnceleme ve karşılaştırma', 'Menüdeki araçlar']) {
      await expect(dialog.getByRole('heading', { name: title })).toBeVisible()
    }
    await expect(dialog.getByText('Vektör: Magpie, Mat2Vec')).toBeVisible()
    await expect(dialog.getByText('Hat sırası: Ailelere göre, Mendeleev sırası')).toBeVisible()

    // Rehber açıkken sahne kısayolları çalışmaz (4 = Klasik merceği)
    await page.keyboard.press('4')
    await expect(page).not.toHaveURL(/mercek=klasik/)

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('telefonda menüden açılır ve ekrana sığar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Menüyü aç veya kapat' }).click()
    await page.getByRole('button', { name: 'Nasıl kullanılır?' }).click()
    const dialog = page.getByRole('dialog', { name: 'Nasıl kullanılır?' })
    await expect(dialog).toBeVisible()
    const box = await dialog.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(390)
    expect(box!.y + box!.height).toBeLessThanOrEqual(844)
    await dialog.getByRole('button', { name: 'Kapat' }).click()
    await expect(dialog).toBeHidden()
  })
})
