import { expect, test } from '@playwright/test'

// Akıcılık ölçümü (AGENTS.md §3.4). Diğer tarayıcı testleri bittikten sonra tek başına çalışır
// (playwright.config.ts → 'perf' projesi), çünkü paralel testler kare sürelerini şişirir.
test.describe('geçiş akıcılığı', () => {
  test('kule ↔ Klasik geçişinde kare süresi çoğunlukla 60 fps bütçesinde', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await page.waitForTimeout(300)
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
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '4' }))
      await new Promise((r) => setTimeout(r, 700))
      running = false
      return times.slice(1)
    })
    // İlk kare: mercek değişiminin React ve yerleşim işi (kutular büyüyüp adlar görünür) — ayrıca sınırlanır.
    const [first = 0, ...rest] = frames
    const slow = rest.filter((d) => d > 20).length
    console.log(`geçiş: ilk kare ${Math.round(first)} ms, sonraki ${rest.length} karenin ${slow} tanesi 20 ms üstü`)
    expect(first).toBeLessThan(150)
    // GPU'suz başsız Chromium'da çalıştırmadan çalıştırmaya 0–6/32 yavaş kare dalgalanır
    // (2026-12-04). Sınır, belirgin gerilemeyi yakalayacak ama gürültüde kırılmayacak düzeyde.
    expect(slow / rest.length).toBeLessThan(0.3)
  })
})
