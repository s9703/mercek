import { expect, test, type Page } from '@playwright/test'

// Aşama 3 G2 — Kuantum kulesi ana uygulamada (prompts/03 kabul kriterleri).
async function tileBox(page: Page, symbol: string) {
  const box = await page.locator(`button[data-symbol="${symbol}"]`).boundingBox()
  if (!box) throw new Error(symbol)
  return box
}

test.describe('Kuantum kulesi (1, varsayılan)', () => {
  test('site kuleyle açılır, 4 ile Klasik, 1 ile geri; 118 öğe hep kalır', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('button', { name: /Kuantum kulesi/ })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('s-bloğu')).toBeVisible()

    // Kulede He, Be'nin hemen üstünde (s-bloğu)
    const he = await tileBox(page, 'He')
    const be = await tileBox(page, 'Be')
    expect(Math.abs(he.x - be.x)).toBeLessThan(he.width * 0.6)
    expect(he.y).toBeLessThan(be.y)

    await page.keyboard.press('4')
    await page.waitForTimeout(900)
    await expect(page.getByText('57–71')).toBeVisible()
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    // Klasik'te He, Ne'nin üstünde (soy gazlar)
    const he2 = await tileBox(page, 'He')
    const ne = await tileBox(page, 'Ne')
    expect(Math.abs(he2.x - ne.x)).toBeLessThan(2)

    await page.keyboard.press('1')
    await page.waitForTimeout(900)
    await expect(page.getByText('57–71')).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('hazır bakışlarda hiçbir element sembolü kapanmaz (1440×900 ve 1280×720)', async ({ page }) => {
    for (const size of [
      { width: 1440, height: 900 },
      { width: 1280, height: 720 },
    ]) {
      for (const bakis of ['onden', 'egik', 'yandan', 'ustten']) {
        await page.setViewportSize(size)
        await page.goto(`/?bakis=${bakis}`)
        await page.waitForTimeout(150)
        // Sembolün dört köşesinde ve ortasında en üstteki öğe o kutunun kendisi olmalı.
        const hidden = await page.evaluate(() => {
          const out: string[] = []
          for (const tile of document.querySelectorAll<HTMLElement>('button[data-z]')) {
            const sym = tile.querySelector('span[translate="no"]')
            if (!sym) continue
            const r = sym.getBoundingClientRect()
            const tw = Math.min(r.width, 22) / 2
            const cx = r.left + r.width / 2
            const cy = r.top + r.height / 2
            const pts = [
              [cx, cy],
              [cx - tw + 1, r.top + 2],
              [cx + tw - 1, r.top + 2],
              [cx - tw + 1, r.bottom - 2],
              [cx + tw - 1, r.bottom - 2],
            ]
            for (const [x, y] of pts) {
              const hit = document.elementFromPoint(x!, y!)
              if (!hit || !tile.contains(hit)) {
                out.push(tile.dataset.symbol ?? '?')
                break
              }
            }
          }
          return out
        })
        expect(hidden, `${size.width}x${size.height} ${bakis}`).toEqual([])
      }
    }
  })

  test('sapan elementler işaretli, bakış seçicisi ve sürükleme çalışır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.locator('button[data-symbol="Cu"]')).toHaveAttribute('title', /ideal dolum sırasından sapar/)
    await expect(page.locator('button[data-symbol="Fe"]')).not.toHaveAttribute('title', /sapar/)

    await page.locator('[data-acilir="options"]').click()
    await page.getByRole('button', { name: 'Önden', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Önden', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await page.waitForTimeout(900)

    const fe = page.locator('button[data-symbol="Fe"]')
    const before = await fe.evaluate((el) => el.style.transform)
    await page.mouse.move(720, 780)
    await page.mouse.down()
    await page.mouse.move(840, 760, { steps: 8 })
    await page.mouse.up()
    expect(await fe.evaluate((el) => el.style.transform)).not.toBe(before)
    // Sürükleme panelin dışına basıldığı için açılır paneli kapatır; yeniden açılıp bakılır.
    await page.locator('[data-acilir="options"]').click()
    await expect(page.getByRole('button', { name: 'Önden', exact: true })).toHaveAttribute('aria-pressed', 'false')
  })

  test('ok tuşları önden bakışta Janet komşularına gider', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?bakis=onden')
    await page.locator('button[data-symbol="Na"]').focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('button[data-symbol="Mg"]')).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(page.locator('button[data-symbol="Be"]')).toBeFocused()
  })

  test('dar ekranlarda paneller birbirine ve kutulara binmez', async ({ page }) => {
    for (const size of [
      { width: 1024, height: 768 },
      { width: 800, height: 900 },
    ]) {
      await page.setViewportSize(size)
      await page.goto('/')
      await page.waitForTimeout(200)
      const hits = await page.evaluate(() => {
        const rect = (sel: string) => document.querySelector(sel)?.getBoundingClientRect() ?? null
        const dock = rect('nav[aria-label="Sahne kontrolleri"]')
        // ≤ 860 px'de Katmanlar paneli alt çubuktaki "Katman" düğmesiyle açılır; varsayılan olarak kapalıdır.
        const panel = rect('section[aria-label="Katmanlar"]')
        const meet = (a: DOMRect | null, b: DOMRect | null) =>
          !!a && !!b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
        const out: string[] = []
        if (!dock) out.push('dock yok')
        if (meet(dock, panel)) out.push('dock×panel')
        for (const t of document.querySelectorAll('button[data-z]')) {
          const r = t.getBoundingClientRect()
          if (meet(r, dock)) out.push(`dock:${t.getAttribute('data-symbol')}`)
          if (meet(r, panel)) out.push(`panel:${t.getAttribute('data-symbol')}`)
          const sym = t.querySelector('span[translate="no"]')!.getBoundingClientRect()
          const hit = document.elementFromPoint(sym.left + sym.width / 2, sym.top + sym.height / 2)
          if (!hit || !t.contains(hit)) out.push(`kapalı:${t.getAttribute('data-symbol')}`)
        }
        return out
      })
      expect(hits, `${size.width}x${size.height}`).toEqual([])
    }
  })
})
