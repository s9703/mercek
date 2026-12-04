import { test } from '@playwright/test'

// Standart ekran boyutları (AGENTS.md §8).
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
] as const

for (const viewport of VIEWPORTS) {
  test(`ana sayfa ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: `docs/shots/ana-${viewport.width}x${viewport.height}.png`,
      fullPage: false,
    })
  })
}
