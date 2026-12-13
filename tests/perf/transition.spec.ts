import { expect, test } from '@playwright/test'

// Akıcılık ölçümü (AGENTS.md §3.4). Diğer tarayıcı testleri bittikten sonra tek başına çalışır
// (playwright.config.ts → 'perf' projesi), çünkü paralel testler kare sürelerini şişirir.
test.describe('geçiş akıcılığı', () => {
  test('kule ↔ Klasik geçişinde kare süresi çoğunlukla 60 fps bütçesinde', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await page.waitForTimeout(300)

    // Tek ölçüm makinenin anlık yüküne çok duyarlı: 2026-12-13'te değişmemiş sürüm de tek
    // ölçümde 5 denemenin 3'ünde sınırı aştı. Bu yüzden üç geçiş (kule → Klasik → kule → Klasik)
    // ölçülür ve ortanca değerlendirilir.
    const runs: { first: number; slow: number; count: number }[] = []
    for (const key of ['4', '1', '4']) {
      const frames = await page.evaluate(async (k) => {
        const times: number[] = []
        let last = performance.now()
        let running = true
        const loop = (t: number) => {
          times.push(t - last)
          last = t
          if (running) requestAnimationFrame(loop)
        }
        requestAnimationFrame(loop)
        window.dispatchEvent(new KeyboardEvent('keydown', { key: k }))
        await new Promise((r) => setTimeout(r, 700))
        running = false
        return times.slice(1)
      }, key)
      // İlk kare: mercek değişiminin React ve yerleşim işi (kutular büyüyüp adlar görünür) — ayrıca sınırlanır.
      const [first = 0, ...rest] = frames
      runs.push({ first, slow: rest.filter((d) => d > 20).length, count: rest.length })
      await page.waitForTimeout(200)
    }
    for (const r of runs) {
      console.log(`geçiş: ilk kare ${Math.round(r.first)} ms, sonraki ${r.count} karenin ${r.slow} tanesi 20 ms üstü`)
    }
    const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!
    expect(median(runs.map((r) => r.first))).toBeLessThan(150)
    // GPU'suz başsız Chromium'da çalıştırmadan çalıştırmaya 0–6/32 yavaş kare dalgalanır
    // (2026-12-04). Sınır, belirgin gerilemeyi yakalayacak ama gürültüde kırılmayacak düzeyde.
    expect(median(runs.map((r) => r.slow / r.count))).toBeLessThan(0.3)
  })
})
