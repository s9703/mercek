import { test } from '@playwright/test'

// Standart ekran görüntüleri (AGENTS.md §8): varsayılan mercek (Kuantum kulesi) ve Klasik.
// `tema: 'acik'` olan sayfalar açık temayla (DESIGN.md §2.1) alınır.
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
] as const

/**
 * `secim`: sayfa açıldıktan sonra tıklanacak element (inceleme paneli); `tus`: ardından basılacak tuşlar;
 * `acilir`: alt çubukta açılacak panel (`data-acilir` değeri, ör. renk lejantı)
 */
type ShotPage = { name: string; url: string; tema?: 'acik'; secim?: number; tus?: string[]; acilir?: string }

const PAGES: readonly ShotPage[] = [
  { name: 'ana', url: '/' },
  { name: 'ana-teknik', url: '/?derinlik=teknik' },
  { name: 'kule-onden', url: '/?bakis=onden' },
  { name: 'kule-yandan', url: '/?bakis=yandan' },
  { name: 'klasik', url: '/?mercek=klasik' },
  { name: 'renk-ozellik', url: '/?renk=ozellik&derinlik=teknik' },
  { name: 'renk-blok-klasik', url: '/?renk=blok&mercek=klasik' },
  { name: 'zaman-1869', url: '/?zaman=1869' },
  { name: 'ozellik-uzayi', url: '/?mercek=ozellik' },
  { name: 'ozellik-uzayi-teknik', url: '/?mercek=ozellik&derinlik=teknik' },
  { name: 'benzerlik', url: '/?mercek=benzerlik' },
  { name: 'ana-acik', url: '/', tema: 'acik' },
  { name: 'klasik-acik', url: '/?mercek=klasik', tema: 'acik' },
  { name: 'ozellik-uzayi-acik', url: '/?mercek=ozellik', tema: 'acik' },
  { name: 'panel-kule', url: '/', secim: 11 },
  { name: 'panel-klasik-kuleye', url: '/?mercek=klasik&derinlik=teknik', secim: 11, tus: ['1'] },
  { name: 'panel-benzerlik-acik', url: '/?mercek=benzerlik', secim: 5, tema: 'acik' },
  { name: 'lejant-acik', url: '/', acilir: 'color' },
  { name: 'lejant-ozellik-klasik', url: '/?mercek=klasik&renk=ozellik', acilir: 'color' },
]

// Mobil (DESIGN.md §6.3): yarı açık inceleme sayfası, sahne sayfanın üstüne sığmış.
const MOBILE_VIEWPORT = { width: 390, height: 844 } as const
const MOBILE_PAGES: readonly ShotPage[] = [
  { name: 'mobil-panel-kule', url: '/', secim: 26 },
  { name: 'mobil-panel-klasik', url: '/?mercek=klasik', secim: 26 },
]

const RUNS = [
  ...VIEWPORTS.map((viewport) => ({ viewport, pages: PAGES })),
  { viewport: MOBILE_VIEWPORT, pages: MOBILE_PAGES },
]

for (const { viewport, pages } of RUNS) {
  for (const p of pages) {
    test(`${p.name} ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      if (p.tema) {
        await page.addInitScript((tema) => window.localStorage.setItem('mercek-tema', tema), p.tema)
      }
      await page.goto(p.url)
      await page.waitForLoadState('networkidle')
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(100)
      if (p.secim !== undefined) {
        await page.locator(`button[data-z="${p.secim}"]`).click()
        for (const key of p.tus ?? []) await page.keyboard.press(key)
        // Çekmece ve sahnenin yeniden sığdırılması bitsin.
        await page.waitForTimeout(900)
      }
      if (p.acilir) await page.locator(`[data-acilir="${p.acilir}"]`).click()
      await page.screenshot({
        path: `docs/shots/${p.name}-${viewport.width}x${viewport.height}.png`,
        fullPage: false,
      })
    })
  }
}
