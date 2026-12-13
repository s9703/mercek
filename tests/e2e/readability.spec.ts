import { expect, test } from '@playwright/test'

// Görsel denetim R3 (docs/review/ASAMA-9-gorsel.md) düzeltmelerinin gerilemeye karşı denetimi.
test.describe('okunabilirlik ve yerleşim (R3)', () => {
  test('karşılaştırma: tablo yatay kaydırmadan sığar, üçgen yazıları en az 11 px', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&el=Na')
    await page.locator('button[data-z="17"]').click({ modifiers: ['Shift'] })
    const panel = page.locator('[data-karsilastirma]')
    await expect(panel).toBeVisible()

    const m = await page.evaluate(() => {
      const table = document.querySelector('[data-karsilastirma] table')!
      const svg = document.querySelector<SVGSVGElement>('[data-karsilastirma] svg[role="img"]')!
      const ratio = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
      const sizes = [...svg.querySelectorAll('text')].map((t) => parseFloat(getComputedStyle(t).fontSize) * ratio)
      return { overflow: table.scrollWidth - table.parentElement!.clientWidth, minText: Math.min(...sizes) }
    })
    expect(m.overflow).toBeLessThanOrEqual(0)
    expect(m.minText).toBeGreaterThanOrEqual(11)
    // Özellik adı kendi satırındadır; fark sütunu görünür alandadır.
    await expect(panel.locator('tbody th[scope="rowgroup"]').first()).toHaveText('Atom kütlesi')
  })

  test('yakınlaştırmada kule kutularındaki değer kesilmez; Klasik + panelde ad satırı kırpılmaz (K1, K2)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const clipped = () =>
      page.evaluate(() => {
        const vis = [...document.querySelectorAll('button[data-z]')].filter((t) => {
          const r = t.getBoundingClientRect()
          return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight
        })
        const count = (sel: string, wide: boolean) =>
          vis.filter((t) => {
            const e = t.querySelector<HTMLElement>(sel)
            if (!e || !e.offsetParent) return false
            return wide ? e.scrollWidth > e.clientWidth + 1 : e.scrollHeight > e.clientHeight + 1
          }).length
        return { metric: count('[class*="metric"]', true), name: count('[class*="name"]', false) }
      })

    await page.goto('/')
    for (let i = 0; i < 4; i += 1) {
      await page.getByRole('button', { name: 'Yakınlaştır', exact: true }).click()
      await page.waitForTimeout(500)
      expect(await clipped()).toEqual({ metric: 0, name: 0 })
    }

    await page.goto('/?mercek=klasik&el=Fe')
    await expect(page.locator('[data-inceleme]')).toBeVisible()
    await page.waitForTimeout(700)
    expect(await clipped()).toEqual({ metric: 0, name: 0 })
  })

  test('komşu düğmesinin erişilebilir adı "Ad (Sembol)" biçimindedir', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&el=Fe')
    await expect(page.locator('[data-inceleme]').getByRole('button', { name: 'Mangan (Mn)' })).toBeVisible()
  })

  test('pusula eksen adları noktaya binmez ve pusula kutusunda kalır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const r = await page.evaluate(() => {
      const svg = document.querySelector('svg[aria-label="3B yönelim pusulası"]')!
      const box = svg.closest('div')!.getBoundingClientRect()
      return [...svg.querySelectorAll('text')].map((t) => {
        const tb = t.getBoundingClientRect()
        return {
          size: parseFloat(getComputedStyle(t).fontSize),
          inside: tb.left >= box.left && tb.right <= box.right && tb.top >= box.top && tb.bottom <= box.bottom,
        }
      })
    })
    expect(r).toHaveLength(3)
    for (const t of r) {
      expect(t.size).toBeGreaterThanOrEqual(11)
      expect(t.inside).toBe(true)
    }
  })

  test('mobil Katman sayfası açıkken kule sayfanın üstüne sığar; etkin mercek şeritte görünür', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/?mercek=hatlar')
    const rail = page.getByRole('group', { name: 'Mercek seçimi' })
    const active = rail.locator('button[aria-pressed="true"]')
    await expect(active).toHaveText('Hatlar')
    await expect
      .poll(async () => {
        const [a, b] = await Promise.all([active.boundingBox(), rail.boundingBox()])
        return !!a && !!b && a.x >= b.x - 1 && a.x + a.width <= b.x + b.width + 1
      })
      .toBe(true)

    await page.goto('/')
    await page.getByRole('button', { name: 'Katman', exact: true }).click()
    const sheet = page.getByRole('region', { name: 'Renk ve katmanlar' })
    await expect(sheet).toBeVisible()
    await expect
      .poll(() =>
        page.evaluate(() => {
          const top = document.querySelector('section[aria-label="Renk ve katmanlar"]')!.getBoundingClientRect().top
          const tiles = [...document.querySelectorAll('button[data-z]')].map((t) => t.getBoundingClientRect().bottom)
          return Math.max(...tiles) <= top
        }),
      )
      .toBe(true)
  })
})
