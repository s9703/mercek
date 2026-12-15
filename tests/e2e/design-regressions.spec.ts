import { expect, test, type Page } from '@playwright/test'

/**
 * Tam ekran sahne düzeninde (PR 7) bulunan kusurların gerileme testleri (2026-12-14 gece).
 */

async function sceneReady(page: Page) {
  await expect(page.locator('button[data-z]')).toHaveCount(118)
}

test.describe('tam ekran sahne düzeltmeleri', () => {
  test('pusulada eksen adları hiçbir hazır bakışta birbirine binmez', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await sceneReady(page)
    for (const view of ['Önden', 'Eğik', 'Yandan', 'Üstten']) {
      await page.getByRole('button', { name: /^Bakış:/ }).click()
      await page.getByRole('button', { name: view, exact: true }).click()
      await page.keyboard.press('Escape')
      // Kamera yayı bitsin (pusula her karede yeniden yazılır).
      await page.waitForTimeout(900)
      const boxes = await page
        .getByRole('img', { name: '3B yönelim pusulası' })
        .locator('text')
        .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect))
      expect(boxes).toHaveLength(3)
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]!
          const b = boxes[j]!
          const w = Math.min(a.right, b.right) - Math.max(a.left, b.left)
          const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
          expect(w > 0.5 && h > 0.5, `${view}: ${i} ve ${j} numaralı eksen adları üst üste`).toBe(false)
        }
      }
    }
  })

  test('"/" ile arama açılınca Menü ve alt çubuk paneli kapanır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await sceneReady(page)
    await page.getByRole('button', { name: 'Menüyü aç veya kapat' }).click()
    await expect(page.getByRole('button', { name: 'SVG indir' })).toBeVisible()
    await page.keyboard.press('/')
    await expect(page.getByRole('button', { name: 'SVG indir' })).toHaveCount(0)

    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: /^Renk:/ }).click()
    await expect(page.getByRole('button', { name: 'Blok', exact: true })).toBeVisible()
    await page.keyboard.press('/')
    await expect(page.getByRole('button', { name: 'Blok', exact: true })).toHaveCount(0)
  })

  test('Zaman açıkken yıl, Katmanlar paneli kapalıyken de alt çubukta görünür ve değiştirilebilir', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await sceneReady(page)
    await page.getByRole('button', { name: /^Katmanlar/ }).click()
    await page.getByRole('button', { name: 'Zaman', exact: true }).click()
    await page.keyboard.press('Escape')
    const strip = page.locator('[data-zaman-seridi]')
    await expect(strip).toBeVisible()
    await expect(strip).toContainText('1869')
    await expect(strip).toContainText('Bu yılda bilinen: 63 element')
    const slider = strip.getByRole('slider', { name: 'Keşif yılı' })
    await slider.focus()
    await page.keyboard.press('End')
    await expect(strip).toContainText('Bu yılda bilinen: 118 element')
    // Şerit sahneyi örtmez: en alttaki kutu şeridin üstünde biter.
    const stripTop = (await strip.boundingBox())!.y
    const lowest = await page.evaluate(() =>
      Math.max(...[...document.querySelectorAll('button[data-z]')].map((b) => b.getBoundingClientRect().bottom)),
    )
    expect(lowest).toBeLessThanOrEqual(stripTop)
  })

  test('dar ekranda menü Esc ile kapanır; rehber kapanınca odak menü düğmesine döner', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/')
    await sceneReady(page)
    const menuBtn = page.getByRole('button', { name: 'Menüyü aç veya kapat' })
    await menuBtn.click()
    const menu = page.locator('[data-mobil-menu]')
    await expect(menu).toBeVisible()
    await expect(menu.getByText('Sayfalar', { exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)
    await expect(menuBtn).toBeFocused()

    await menuBtn.click()
    await page.getByRole('button', { name: 'Nasıl kullanılır?' }).click()
    await expect(page.getByRole('dialog', { name: 'Nasıl kullanılır?' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menuBtn).toBeFocused()
  })

  test('dar ekranda Zaman açıkken yıl kaydırıcısı alt çubukta kalır', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await sceneReady(page)
    await page.getByRole('button', { name: /^Katman/ }).last().click()
    await page.getByRole('button', { name: 'Zaman', exact: true }).click()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('group', { name: 'Zaman katmanı: keşif yılı' })).toBeVisible()
  })

  test('kulenin eğik bakışında hiçbir kutu sol üstteki başlığın ve lejantın altında kalmaz', async ({ page }) => {
    // Başlık pointer-events: none olduğundan elementFromPoint onu görmez; dikdörtgenler karşılaştırılır.
    for (const size of [
      { width: 1440, height: 900 },
      { width: 1280, height: 720 },
      { width: 1120, height: 600 },
      { width: 1024, height: 768 },
      { width: 900, height: 700 },
    ]) {
      await page.setViewportSize(size)
      await page.goto('/')
      await sceneReady(page)
      await page.waitForTimeout(300)
      const covered = await page.evaluate(() => {
        const caption = document.querySelector('[data-lejant]')?.parentElement
        if (!caption) return ['başlık yok']
        const rects = [...caption.children].map((c) => c.getBoundingClientRect())
        const out: string[] = []
        for (const b of document.querySelectorAll('button[data-z]')) {
          const r = b.getBoundingClientRect()
          if (rects.some((c) => r.left < c.right - 1 && r.right > c.left + 1 && r.top < c.bottom - 1 && r.bottom > c.top + 1)) {
            out.push(b.getAttribute('data-z') ?? '')
          }
        }
        return out
      })
      expect(covered, `${size.width}×${size.height}`).toEqual([])
    }
  })

  test('mürekkep zeminli mercek şeridinde klavye odağı görünür', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await sceneReady(page)
    const btn = page.getByRole('button', { name: '2 Özellik uzayı' })
    await btn.focus()
    const [outline, strip] = await btn.evaluate((el) => [
      getComputedStyle(el).outlineColor,
      getComputedStyle(el.parentElement!).backgroundColor,
    ])
    expect(outline).not.toBe(strip)
  })

  test('yakınlaştırılmış sahne durunca kutular katmandan çıkar (yazılar bulanık büyümez)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await sceneReady(page)
    const tile = page.locator('button[data-z="26"]')
    await expect(tile).toHaveCSS('will-change', 'transform')
    for (let i = 0; i < 3; i++) await page.keyboard.press('+')
    await expect(page.getByRole('button', { name: /yakınlaştırmayı %100’e sıfırla/ })).not.toHaveText('%100')
    await expect(tile).toHaveCSS('will-change', 'auto')
    await page.keyboard.press('0')
    await expect(tile).toHaveCSS('will-change', 'transform')
  })
})
