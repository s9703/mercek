import { expect, test } from '@playwright/test'

/**
 * Canlı sitede görülen kusurların gerileme testleri (2026-12-14).
 */
test.describe('canlı site düzeltmeleri', () => {
  test('seçimden sonra sahne yeniden sığınca üzerine gelme kartı imlecin hiç işaret etmediği elementi göstermez', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const probe = page.locator('[data-canli-prob]')
    const hg = page.getByRole('button', { name: /^Hg, Cıva, atom/ })
    await hg.hover()
    await expect(probe).toContainText('Cıva')
    await hg.click()
    await expect(page.getByRole('heading', { level: 2, name: 'Cıva' })).toBeVisible()
    // Panel açılınca kule küçülür ve imlecin altına başka bir kutu gelir; kart o elemente geçmemeli.
    await page.waitForTimeout(900)
    const text = (await probe.count()) > 0 ? await probe.innerText() : ''
    expect(text === '' || text.includes('Cıva')).toBe(true)
    // İmleç gerçekten kımıldayınca kart yeniden çalışır.
    const fe = page.getByRole('button', { name: /^Fe, Demir, atom/ })
    await fe.hover()
    await expect(probe).toContainText('Demir')
  })

  test('bağlantıyla açılan panelde ve sayfalarda başlığın çevresine odak çerçevesi çizilmez', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&el=Hg')
    const heading = page.getByRole('heading', { level: 2, name: 'Cıva' })
    await expect(heading).toBeFocused()
    expect(await heading.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none')
    await page.goto('/hakkinda')
    const h1 = page.getByRole('heading', { level: 1 })
    await expect(h1).toBeFocused()
    expect(await h1.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none')
  })

  test('320 px panelde kategori adı tek satırda kalır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&el=Hg')
    const dd = page.locator('[data-ozet-satirlari] dd').first()
    await expect(dd).toHaveText('Geçiş metali')
    const lineHeight = await dd.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight))
    const box = await dd.boundingBox()
    expect(box!.height).toBeLessThan(lineHeight * 1.5)
  })

  test('telefonda Kimyasal hatlar okunur boyutta; aile adları üst üste binmez, alt satır ipucunun arkasında kalmaz', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/?mercek=hatlar')
    const og = page.getByRole('button', { name: /^Og, Oganesson, atom/ })
    await expect.poll(async () => (await og.boundingBox())?.width ?? 0).toBeGreaterThanOrEqual(16)
    const labels = await page.locator('svg text').evaluateAll((nodes) =>
      nodes
        .filter((n) => (n.textContent ?? '').length > 3)
        .map((n) => {
          const r = n.getBoundingClientRect()
          return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }
        }),
    )
    expect(labels.length).toBeGreaterThanOrEqual(10)
    for (let i = 0; i < labels.length; i += 1) {
      for (let j = i + 1; j < labels.length; j += 1) {
        const a = labels[i]!
        const b = labels[j]!
        const overlap = a.left < b.right && b.left < a.right && a.top < b.bottom - 1 && b.top < a.bottom - 1
        expect(overlap).toBe(false)
      }
    }
    const tip = page.getByRole('status').filter({ hasText: 'büyüteç' })
    if (await tip.isVisible()) {
      const [o, t] = await Promise.all([og.boundingBox(), tip.boundingBox()])
      expect(o!.y + o!.height).toBeLessThanOrEqual(t!.y)
    }
  })
})
