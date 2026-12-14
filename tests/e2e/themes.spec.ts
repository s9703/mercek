import { expect, test } from '@playwright/test'

// Tema seçici (docs/plan/ASAMA-10.md G3; DESIGN.md §2, §6.9)
test.describe('temalar', () => {
  test('seçici altı temayı önizlemesiyle listeler; tıklama temayı uygular ve saklar', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    // Tema seçici sağ üstteki Menü'dedir.
    await page.getByRole('button', { name: 'Menüyü aç veya kapat' }).click()
    const trigger = page.getByRole('button', { name: 'Tema: Etiket' })
    await trigger.click()
    const group = page.getByRole('radiogroup', { name: 'Tema' })
    await expect(group.getByRole('radio')).toHaveCount(6)
    await expect(group.getByRole('radio', { name: /Etiket/ })).toHaveAttribute('aria-checked', 'true')
    // Önizlemeler kendi temasının token'larıyla çizilir
    const previewBg = await page
      .locator('[data-tema-secenek="tahta"] [data-tema-onizleme="tahta"]')
      .evaluate((el) => getComputedStyle(el).backgroundColor)
    const pageBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(previewBg).not.toBe(pageBg)

    await group.getByRole('radio', { name: /Kara tahta/ }).click()
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'tahta')
    await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute('content', '#1b2923')

    await page.reload()
    await page.getByRole('button', { name: 'Menüyü aç veya kapat' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'tahta')
    await expect(page.getByRole('button', { name: 'Tema: Kara tahta' })).toBeVisible()
  })

  test('klavye: ok tuşları temayı hemen değiştirir, Esc paneli kapatıp odağı düğmeye döndürür', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Menüyü aç veya kapat' }).click()
    await page.getByRole('button', { name: 'Tema: Etiket' }).click()
    await expect(page.getByRole('radio', { name: /Etiket/ })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'koyu')
    await page.keyboard.press('End')
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'projeksiyon')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('radiogroup')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Tema: Projeksiyon' })).toBeFocused()
    // Esc yalnızca tema panelini kapatır; Menü açık kalır, başka pencere (seçim, arama) açılmaz
    await expect(page.getByRole('dialog')).toHaveCount(1)
    await expect(page.getByRole('dialog', { name: 'Menü' })).toBeVisible()
  })

  test('iki temalı sürümden kalan "acik" kaydı Kâğıt temasına açılır', async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem('mercek-tema', 'acik'))
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'acik')
    await page.getByRole('button', { name: 'Menüyü aç veya kapat' }).click()
    await expect(page.getByRole('button', { name: 'Tema: Kâğıt' })).toBeVisible()
  })
})
