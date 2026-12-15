import { expect, test } from '@playwright/test'

test.describe('Klasik mercek (4), arama ve klavye', () => {
  test('118 kalıcı element, erişilebilir ad ve sıfır konsol hatası', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await page.evaluate(() => document.fonts.ready)

    await expect(page.locator('button[data-z]')).toHaveCount(118)
    await expect(
      page.getByRole('button', { name: 'Fe, Demir, atom numarası 26, geçiş metali' }),
    ).toBeVisible()
    expect(errors).toEqual([])
  })

  test('3. grup seçenekleri ve 18/32 sütun anahtarı çalışır, IUPAC + 32 sütun not gösterir', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')

    await expect(page.getByText('57–71')).toBeVisible()
    // Mercek seçenekleri alt çubuğun Bakış/Düzen panelindedir.
    await page.locator('[data-acilir="options"]').click()
    await page.getByRole('button', { name: 'La–Ac' }).click()
    await expect(page.getByText('57–71')).toHaveCount(0)

    await page.getByRole('button', { name: 'IUPAC' }).click()
    await page.getByRole('button', { name: '32 sütun' }).click()
    await expect(page.getByText('32 sütunda Lu–Lr kullanılır.')).toBeVisible()
    await expect(page.locator('button[data-z]')).toHaveCount(118)

    await page.getByRole('button', { name: '18 sütun' }).click()
    await expect(page.getByText('32 sütunda Lu–Lr kullanılır.')).toHaveCount(0)
  })

  test('tek teknik standartta Pauling değerleri doğrudan görünür, Öğrenci/Teknik düğmesi yoktur', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')

    const fe = page.locator('button[data-z="26"]')
    await expect(fe).toContainText('1,83')
    await expect(page.locator('button[data-z="2"]')).toContainText('—')
    await expect(page.getByRole('button', { name: 'Öğrenci' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Teknik' })).toHaveCount(0)
  })

  test('Türkçe arama ve atom numarası araması elementleri silmeden sönükleştirir', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await expect(page.locator('button[data-z="1"]')).toBeVisible()

    await page.keyboard.press('/')
    const input = page.getByRole('textbox', { name: /Element adı/ })
    await expect(input).toBeFocused()

    await input.fill('İyot')
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    await expect(page.locator('button[data-z="53"]')).not.toHaveAttribute('data-sonuk', 'true')
    await expect(page.locator('button[data-z="79"]')).toHaveAttribute('data-sonuk', 'true')

    await input.fill('26')
    await expect(page.locator('button[data-z="26"]')).not.toHaveAttribute('data-sonuk', 'true')
    await expect(page.locator('button[data-z="1"]')).toHaveAttribute('data-sonuk', 'true')

    await page.keyboard.press('Escape')
    await expect(input).toHaveCount(0)
    await expect(page.locator('button[data-sonuk="true"]')).toHaveCount(0)

    // Harfle doğrudan yazmaya başlamak da aramayı açar
    await page.keyboard.press('a')
    await expect(input).toBeFocused()
    await expect(input).toHaveValue('a')
  })

  test('ok tuşlarıyla ızgara gezintisi ve köşe kontrolü çakışmasız yerleşim', async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 1280, height: 720 },
    ]) {
      await page.setViewportSize(viewport)
      await page.goto('/?mercek=klasik')
      await page.evaluate(() => document.fonts.ready)

      const dockBox = await page.getByRole('navigation', { name: 'Sahne kontrolleri' }).boundingBox()
      const searchBox = await page.getByRole('button', { name: /Element ara/ }).boundingBox()
      expect(dockBox).not.toBeNull()
      expect(searchBox).not.toBeNull()

      const overlaps = await page.evaluate(
        ({ dock, search }) => {
          const intersects = (
            a: { left: number; right: number; top: number; bottom: number },
            b: { x: number; y: number; width: number; height: number },
          ) => a.left < b.x + b.width && a.right > b.x && a.top < b.y + b.height && a.bottom > b.y

          const hit: string[] = []
          for (const t of document.querySelectorAll('button[data-z]')) {
            const r = t.getBoundingClientRect()
            if (intersects(r, dock)) hit.push(`dock:z${t.getAttribute('data-z')}`)
            if (intersects(r, search)) hit.push(`search:z${t.getAttribute('data-z')}`)
          }
          for (const lbl of document.querySelectorAll('svg text')) {
            const r = lbl.getBoundingClientRect()
            if (intersects(r, dock)) hit.push(`dock:svg:${lbl.textContent}`)
            if (intersects(r, search)) hit.push(`search:svg:${lbl.textContent}`)
          }
          return hit
        },
        { dock: dockBox!, search: searchBox! },
      )
      expect(overlaps).toEqual([])
    }

    const h = page.locator('button[data-z="1"]')
    await h.focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('button[data-z="2"]')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('button[data-z="10"]')).toBeFocused()
  })
})
