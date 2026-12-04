import { expect, test } from '@playwright/test'

// 3B deneme (docs/plan/DENEME-3B.md): kalıcı 118 öğe, etkileşim ve geçiş akıcılığı.
test.describe('3B deneme — Kuantum kulesi', () => {
  test('118 element kalır, seçim ve sapma notu çalışır, konsol hatası yok', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/deneme-3b.html')
    await expect(page.locator('button[data-z]')).toHaveCount(118)

    await page.locator('button[data-symbol="Cu"]').click()
    await expect(page.getByText('Bakır (Cu)')).toBeVisible()
    await expect(page.getByText(/ideal dolum sırasından sapar/)).toBeVisible()

    await page.keyboard.press('2')
    await page.waitForTimeout(900)
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    await page.keyboard.press('1')
    await page.waitForTimeout(900)
    expect(errors).toEqual([])
  })

  test('ok tuşları ekrandaki komşuya odak taşır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/deneme-3b.html?bakis=onden')
    await page.locator('button[data-symbol="Na"]').focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('button[data-symbol="Mg"]')).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(page.locator('button[data-symbol="Be"]')).toBeFocused()
  })

  test('sürükleyince kamera döner (öğe konumları değişir)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/deneme-3b.html')
    const tile = page.locator('button[data-symbol="Fe"]')
    const before = await tile.evaluate((el) => el.style.transform)
    await page.mouse.move(720, 760)
    await page.mouse.down()
    await page.mouse.move(820, 740, { steps: 8 })
    await page.mouse.up()
    const after = await tile.evaluate((el) => el.style.transform)
    expect(after).not.toBe(before)
  })

  test('geçiş sırasında kare süresi çoğunlukla 60 fps bütçesinde', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/deneme-3b.html')
    await page.waitForTimeout(300)
    // Aynı tarayıcıda boşta kare süresi (karşılaştırma tabanı; başsız Chromium GPU'suz çalışır)
    const idle = await page.evaluate(async () => {
      const times: number[] = []
      let last = performance.now()
      await new Promise<void>((resolve) => {
        const loop = (t: number) => {
          times.push(t - last)
          last = t
          if (times.length < 40) requestAnimationFrame(loop)
          else resolve()
        }
        requestAnimationFrame(loop)
      })
      return times.slice(1).filter((d) => d > 20).length / (times.length - 1)
    })
    const frames = await page.evaluate(async () => {
      const times: number[] = []
      let last = performance.now()
      let running = true
      const loop = (t: number) => {
        times.push(t - last)
        last = t
        if (running) requestAnimationFrame(loop)
      }
      requestAnimationFrame(loop)
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }))
      await new Promise((r) => setTimeout(r, 700))
      running = false
      return times.slice(1)
    })
    const slow = frames.filter((d) => d > 20).length
    console.log(`kare sayısı ${frames.length}, 20 ms üstü ${slow}; boşta yavaş kare oranı ${idle.toFixed(2)}; yavaş kareler ${frames.map((d, i) => (d > 20 ? `${i}:${Math.round(d)}` : "")).filter(Boolean).join(" ")}`)
    expect(slow / frames.length).toBeLessThan(Math.max(0.1, idle + 0.1))
  })
})
