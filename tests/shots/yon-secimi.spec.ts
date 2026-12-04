import { test } from '@playwright/test'

// Aşama 2 yön ve font seçim matrisi (prompts/02-iskelet-klasik-yon-secimi.md, 1440×900).
const MATRIX = [
  { file: 'c-ogrenci.png', url: '/?yon=c&font=atkinson&derinlik=ogrenci' },
  { file: 'c-teknik.png', url: '/?yon=c&font=atkinson&derinlik=teknik' },
  { file: 'a-ogrenci.png', url: '/?yon=a&font=atkinson&derinlik=ogrenci' },
  { file: 'a-teknik.png', url: '/?yon=a&font=atkinson&derinlik=teknik' },
  { file: 'font-karsilastirma.png', url: '/?yon=a&karsilastir=font' },
] as const

for (const item of MATRIX) {
  test(`yön seçimi matrisi: ${item.file}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(item.url)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: `docs/shots/yon-secimi/${item.file}`,
      fullPage: false,
    })
  })
}
