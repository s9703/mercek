import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { THEMES } from '../../src/lib/theme.ts'

/**
 * Otomatik erişilebilirlik taraması (axe-core; WCAG 2.0 ve 2.1, A ve AA kuralları).
 * v2.0 eleştirisi §5.3: "mimari ekran okuyucuya uygun" iddiasını ölçülebilir kılar.
 * Bir ekran okuyucuyla (NVDA, VoiceOver) elle denemenin yerini tutmaz.
 */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

/**
 * Element kutularında `label-content-name-mismatch` ayrı taranır: kutunun adı "Fe, Demir, atom numarası 26, …"
 * görünen sembolle başlar (WCAG 2.5.3), ama kutuda ayrıca atom numarası ve seçili özelliğin değeri yazar.
 * Bunlar etiket değil veridir; kural ise görünen bütün yazının adda bitişik geçmesini ister. Kutuların adının
 * sembolle başladığını birim testi denetler (`classic-stage.test.ts`); öteki bütün düğmeler bu kuralla taranır.
 */
const LABEL_RULE = 'label-content-name-mismatch'

async function violations(page: Page) {
  const all = await new AxeBuilder({ page }).withTags(TAGS).disableRules([LABEL_RULE]).analyze()
  const label = await new AxeBuilder({ page }).withRules([LABEL_RULE]).exclude('button[data-z]').analyze()
  return [...all.violations, ...label.violations].map((v) => ({
    id: v.id,
    help: v.help,
    count: v.nodes.length,
    nodes: v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)),
  }))
}

interface Screen {
  name: string
  url: string
  width?: number
  height?: number
  theme?: string
  act?: (page: Page) => Promise<void>
}

const openMenu = (page: Page) => page.getByRole('button', { name: 'Menüyü aç veya kapat' }).click()

const SCREENS: Screen[] = [
  ...THEMES.map((theme) => ({ name: `Klasik + Fe paneli, ${theme} teması`, url: '/?mercek=klasik&el=Fe', theme })),
  { name: 'Kuantum kulesi açılışı', url: '/' },
  { name: 'Özellik uzayı', url: '/?mercek=ozellik' },
  { name: 'Benzerlik haritası', url: '/?mercek=benzerlik' },
  { name: 'Kimyasal hatlar', url: '/?mercek=hatlar' },
  { name: 'karşılaştırma ve komşuluk yolu', url: '/?mercek=klasik&el=Na&karsilastir=Cl' },
  { name: 'faz katmanı', url: '/?mercek=klasik&renk=faz' },
  { name: 'zaman katmanı', url: '/?mercek=klasik&zaman=1800' },
  { name: 'Menü açık', url: '/', act: openMenu },
  {
    name: 'Nasıl kullanılır? penceresi',
    url: '/',
    act: async (page) => {
      await openMenu(page)
      await page.getByRole('button', { name: 'Nasıl kullanılır?' }).click()
      await page.getByRole('dialog', { name: 'Nasıl kullanılır?' }).waitFor()
    },
  },
  { name: 'Hakkında', url: '/hakkinda' },
  { name: 'Yöntem', url: '/yontem' },
  { name: 'telefon, kule', url: '/', width: 390, height: 844 },
  { name: 'telefon, Klasik + Fe sayfası', url: '/?mercek=klasik&el=Fe', width: 390, height: 844 },
]

test.describe('erişilebilirlik taraması (axe-core, WCAG A/AA)', () => {
  for (const s of SCREENS) {
    test(`${s.name}: ihlal yok`, async ({ page }) => {
      if (s.theme) await page.addInitScript((t) => localStorage.setItem('mercek-tema', t), s.theme)
      await page.setViewportSize({ width: s.width ?? 1440, height: s.height ?? 900 })
      await page.goto(s.url)
      await page.locator('button[data-z="1"], h1').first().waitFor()
      if (s.act) await s.act(page)
      // Sahne geçişi ve panel açılışı bitsin (kutular hareket ederken kontrast ölçümü yanılır).
      await page.waitForTimeout(700)
      const found = await violations(page)
      expect(found, JSON.stringify(found, null, 2)).toEqual([])
    })
  }
})
