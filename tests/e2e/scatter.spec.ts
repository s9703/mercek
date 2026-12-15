import { expect, test, type Page } from '@playwright/test'

// Aşama 4 — Özellik uzayı (2) ve Benzerlik haritası (3).
async function overlappingPairs(page: Page) {
  return page.evaluate(() => {
    const rects = [...document.querySelectorAll<HTMLElement>('button[data-z]')].map((t) => ({
      s: t.dataset.symbol,
      r: t.getBoundingClientRect(),
    }))
    const out: string[] = []
    for (let i = 0; i < rects.length; i += 1)
      for (let j = i + 1; j < rects.length; j += 1) {
        const a = rects[i]!.r
        const b = rects[j]!.r
        if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1)
          out.push(`${rects[i]!.s}-${rects[j]!.s}`)
      }
    return out
  })
}

/** Mercek seçenekleri alt çubuğa sığmayıp açılır panele geçtiyse paneli açar (açıksa dokunmaz). */
async function openLensOptionsIfCollapsed(page: Page) {
  const options = page.locator('[data-acilir="options"]')
  if ((await options.count()) && (await options.getAttribute('aria-expanded')) !== 'true') await options.click()
}

test.describe('dağılım mercekleri', () => {
  test('2 ile Özellik uzayı: eksenler, şerit, eksen değişimi geçiştir, 118 öğe', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    await page.keyboard.press('2')
    await expect(page.getByRole('button', { name: /Özellik uzayı/ })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('Atom yarıçapı (pm)')).toBeVisible()
    await expect(page.getByText('Veri yok', { exact: true })).toBeVisible()
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    await page.waitForTimeout(900)
    expect(await overlappingPairs(page)).toEqual([])

    // v2'de eğilim ve "Gerçek konumlar" denetimleri eklendi; çubuk 1440 px'e sığmazsa
    // eksen seçicileri "Boyut: 2B" açılır paneline geçer (DESIGN.md §6.2).
    await openLensOptionsIfCollapsed(page)

    // Eksen değişimi anında sıçrama değil, geçiş: 60 ms sonra konum ne eski ne yeni.
    const fe = page.locator('button[data-symbol="Fe"]')
    const before = await fe.evaluate((el) => el.style.transform)
    await page.getByRole('combobox', { name: 'X ekseni' }).selectOption('density')
    await page.waitForTimeout(60)
    const mid = await fe.evaluate((el) => el.style.transform)
    await page.waitForTimeout(900)
    const after = await fe.evaluate((el) => el.style.transform)
    expect(mid).not.toBe(before)
    expect(mid).not.toBe(after)
    await expect(page.getByText('Yoğunluk (g/cm³)')).toBeVisible()
    await page.getByRole('button', { name: 'X ekseni: logaritmik' }).click()
    await expect(page.getByText('Yoğunluk (g/cm³, logaritmik)')).toBeVisible()
  })

  test('şeritteki elementin ipucu nedeni söyler; Katmanlar Tahminler anahtarı ve 3B kip çalışır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=ozellik')
    await expect(page.locator('button[data-symbol="Og"]')).toHaveAttribute('title', /birinci iyonlaşma enerjisi: /)
    await page.locator('[data-acilir="layers"]').click()
    await page.getByRole('button', { name: 'Tahminler' }).click()
    await expect(page.getByRole('button', { name: 'Tahminler' })).toHaveAttribute('aria-pressed', 'true')
    await openLensOptionsIfCollapsed(page)
    await page.getByRole('button', { name: '3B' }).click()
    // 3B'de eksen seçicileri çubuğa sığmazsa "Boyut: 3B" açılır paneline geçer.
    await openLensOptionsIfCollapsed(page)
    await expect(page.getByRole('combobox', { name: 'Z ekseni' })).toBeVisible()
    await expect(page.locator('button[data-z]')).toHaveCount(118)
  })

  test('3 ile Benzerlik haritası: not görünür, eksen yok, kutular çakışmaz (Magpie ve Mat2Vec)', async ({ page }) => {
    for (const size of [
      { width: 1440, height: 900 },
      { width: 1280, height: 720 },
    ]) {
      await page.setViewportSize(size)
      await page.goto('/')
      // Klavye dinleyicisi uygulama çizildikten sonra bağlanır.
      await expect(page.locator('button[data-z]')).toHaveCount(118)
      await page.keyboard.press('3')
      await expect(page.getByText('Bu bir izdüşümdür; uzaklıklar yaklaşıktır.')).toBeVisible()
      await expect(page.getByText('Veri yok', { exact: true })).toBeVisible()
      await page.waitForTimeout(900)
      expect(await overlappingPairs(page), `magpie ${size.width}`).toEqual([])
      await openLensOptionsIfCollapsed(page)
      await page.getByRole('button', { name: 'Mat2Vec' }).click()
      await page.waitForTimeout(900)
      await expect(page.getByText('Veri yok', { exact: true })).toHaveCount(0)
      expect(await overlappingPairs(page), `mat2vec ${size.width}`).toEqual([])
    }
  })
})
