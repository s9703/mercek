import { test, type Page } from '@playwright/test'

// 3B deneme ekran görüntüleri (docs/plan/DENEME-3B.md) → docs/shots/deneme-3b/
const SHOTS = [
  { file: 'c-egik-1440.png', url: '/deneme-3b.html?yon=c', size: { width: 1440, height: 900 } },
  { file: 'c-egik-1280.png', url: '/deneme-3b.html?yon=c', size: { width: 1280, height: 720 } },
  { file: 'c-onden.png', url: '/deneme-3b.html?yon=c&bakis=onden', size: { width: 1440, height: 900 } },
  { file: 'c-yandan.png', url: '/deneme-3b.html?yon=c&bakis=yandan', size: { width: 1440, height: 900 } },
  { file: 'c-egik-teknik.png', url: '/deneme-3b.html?yon=c&derinlik=teknik', size: { width: 1440, height: 900 } },
  { file: 'a-egik-1440.png', url: '/deneme-3b.html?yon=a', size: { width: 1440, height: 900 } },
  { file: 'c-ortali-egik.png', url: '/deneme-3b.html?yon=c&kule=ortali', size: { width: 1440, height: 900 } },
  { file: 'c-ortali-yandan.png', url: '/deneme-3b.html?yon=c&kule=ortali&bakis=yandan', size: { width: 1440, height: 900 } },
  { file: 'c-klasik.png', url: '/deneme-3b.html?yon=c&duzen=klasik', size: { width: 1440, height: 900 } },
] as const

async function open(page: Page, url: string, size: { width: number; height: number }) {
  await page.setViewportSize(size)
  await page.goto(url)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(100)
}

for (const shot of SHOTS) {
  test(`3B deneme: ${shot.file}`, async ({ page }) => {
    await open(page, shot.url, shot.size)
    await page.screenshot({ path: `docs/shots/deneme-3b/${shot.file}` })
  })
}

test('3B deneme: geçiş anı (kule → klasik)', async ({ page }) => {
  await open(page, '/deneme-3b.html?yon=c', { width: 1440, height: 900 })
  await page.keyboard.press('2')
  await page.waitForTimeout(180)
  await page.screenshot({ path: 'docs/shots/deneme-3b/c-gecis.png' })
})
