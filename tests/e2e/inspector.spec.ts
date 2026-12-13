import { expect, test } from '@playwright/test'

// İnceleme paneli (docs/plan/ASAMA-5.md G3; prompts/05 kabul kriterleri).
test.describe('inceleme paneli', () => {
  test('tıklayınca açılır, odak başlığa gelir; Esc kapatır ve odak kutuya döner', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await page.locator('button[data-z="26"]').click()

    const panel = page.locator('[data-inceleme]')
    await expect(panel).toBeVisible()
    await expect(panel.getByRole('heading', { level: 2, name: 'Demir' })).toBeFocused()
    await expect(panel.getByText('26. element')).toBeVisible()
    await expect(panel.locator('[data-ozellik="density"]')).toHaveText('7,874 g/cm³')

    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
    await expect(page.locator('button[data-z="26"]')).toBeFocused()
  })

  test('bölüm sırası: başlık satırları, dizilim, orbital kutuları, komşular, temel özellikler, kimlik; bölümler katlanır', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto('/?mercek=klasik')
    await page.locator('button[data-z="26"]').click()
    const panel = page.locator('[data-inceleme]')
    // Sağda 320 px sabit sütun.
    await expect.poll(async () => (await panel.boundingBox())?.width).toBe(320)

    // Kategori, blok ve periyot başlığın altında ayrı etiketli satırlarda.
    const facts = panel.locator('[data-ozet-satirlari] dt')
    await expect(facts).toHaveText(['Kategori', 'Blok', 'Periyot'])
    await expect(panel.locator('[data-ozet-satirlari] dd')).toHaveText(['Geçiş metali', 'd', '4'])

    const headings = await panel.locator('h3').allTextContents()
    const order = ['Elektron dizilimi', 'Orbital kutuları', 'Komşular', 'Temel özellikler', 'Kimlik'].map((t) =>
      headings.findIndex((h) => h.startsWith(t)),
    )
    expect(order.every((i) => i >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    await expect(panel.locator('[data-kabuk-sayilari]')).toHaveText('Kabuklardaki elektron sayısı, içten dışa: 2, 8, 14, 2')

    // Komşular katlanır; başka bir element seçilince de kapalı kalır.
    const toggle = panel.getByRole('button', { name: /^Komşular/ })
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(panel.locator('[data-komsu-liste]').first()).toBeHidden()
    await page.locator('button[data-z="29"]').click()
    await expect(panel.getByRole('heading', { level: 2, name: 'Bakır' })).toBeVisible()
    await expect(panel.getByRole('button', { name: /^Komşular/ })).toHaveAttribute('aria-expanded', 'false')
    await panel.getByRole('button', { name: /^Komşular/ }).click()
    await expect(panel.locator('[data-komsu-liste]').first()).toBeVisible()
  })

  test('klavyeyle: kutuda Enter paneli açar, Kapat düğmesi kapatır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await page.locator('button[data-z="1"]').focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('button[data-z="2"]')).toBeFocused()
    await page.keyboard.press('Enter')
    const panel = page.locator('[data-inceleme]')
    await expect(panel.getByRole('heading', { level: 2, name: 'Helyum' })).toBeFocused()
    await panel.getByRole('button', { name: 'Kapat' }).click()
    await expect(panel).toHaveCount(0)
    await expect(page.locator('button[data-z="2"]')).toBeFocused()
  })

  test('mercek değişince panel ve seçim korunur, komşuluk örtüşmesi gösterilir', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await page.locator('button[data-z="11"]').click()
    const panel = page.locator('[data-inceleme]')
    await expect(panel.locator('[data-ortusme]')).toHaveCount(0)

    await page.keyboard.press('1')
    await expect(panel.getByRole('heading', { level: 2, name: 'Sodyum' })).toBeVisible()
    // Klasik'te Li, K, Mg; kulede bunlar kalır ve Ne eklenir.
    await expect(panel.locator('[data-ortusme]')).toHaveAttribute('data-ortusme', '3/3')
    await expect(panel.locator('[data-komsu-liste="added"]')).toHaveCount(1)
    await expect(panel.locator('[data-komsu-liste="added"]')).toContainText('Neon')
  })

  test('komşu listesinden seçim paneli o elemente geçirir; boş yere tıklamak kapatır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await page.locator('button[data-z="11"]').click()
    const panel = page.locator('[data-inceleme]')
    await panel.getByRole('button', { name: /Magnezyum/ }).click()
    await expect(panel.getByRole('heading', { level: 2, name: 'Magnezyum' })).toBeVisible()
    await expect(page.locator('button[data-z="12"]')).toHaveAttribute('aria-pressed', 'true')

    await page.mouse.click(700, 120)
    await expect(panel).toHaveCount(0)
  })

  test('standart atom kütlesi olmayan elementte başvuru izotopu yazılır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik')
    await page.locator('button[data-z="43"]').click()
    await expect(page.locator('[data-inceleme]').getByText(/Standart atom kütlesi yok; başvuru izotopu/)).toBeVisible()
  })

  test('mobilde yarı açık sayfa üç temel özelliği gösterir; seçili kutu sayfanın üstünde görünür kalır', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/?bakis=egik')
    await page.locator('button[data-z="26"]').click()
    const sheet = page.locator('[data-inceleme]')
    await expect(sheet).toBeVisible()

    // Yarı açık: başlık satırları ve üç temel özellik; uzun bölümler yalnızca tam açıkta.
    await expect(sheet.locator('[data-temel-ozellikler] dt')).toHaveText([
      'Atom yarıçapı',
      'Birinci iyonlaşma enerjisi',
      'Pauling elektronegatifliği',
    ])
    await expect(sheet.locator('[data-temel-ozellikler] [data-ozellik="en_pauling"]')).toHaveText('1,83')
    await expect(sheet.locator('[data-bolum="dizilim"]')).toHaveCount(0)

    // Sayfa alt çubuğun üstünde durur; sahne sayfanın üstüne yeniden sığar ve Fe tıklanabilir kalır.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const sheetRect = document.querySelector('[data-inceleme]')!.getBoundingClientRect()
          const dock = document.querySelector('nav[aria-label="Sahne kontrolleri"]')!.getBoundingClientRect()
          const tile = document.querySelector('button[data-z="26"]')!
          const r = tile.getBoundingClientRect()
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          return {
            sheetAboveDock: sheetRect.bottom <= dock.top + 1,
            tileAboveSheet: r.bottom <= sheetRect.top,
            tileReachable: !!hit && tile.contains(hit),
          }
        }),
      )
      .toEqual({ sheetAboveDock: true, tileAboveSheet: true, tileReachable: true })

    await sheet.getByRole('button', { name: 'Tam aç' }).click()
    await expect(sheet.locator('[data-bolum="dizilim"]')).toBeVisible()
  })
})
