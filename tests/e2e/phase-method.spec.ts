import { expect, test } from '@playwright/test'

// Aşama 6 & Aşama 7: Faz katmanı (1 atm), /yontem rotası, ? kısayolları ve dar ekran uyumu.
test.describe('faz katmanı, yöntem sayfası, kısayollar ve dar ekran', () => {
  test('faz katmanı: 1 atm sıcaklık kaydırıcısı, C/As süblimleşmesi ve He 0 K sıvı davranışı', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&renk=faz&sicaklik=298')

    await expect(page.locator('button[data-z="26"]')).toHaveAttribute('data-faz', 'solid')
    await expect(page.locator('button[data-z="80"]')).toHaveAttribute('data-faz', 'liquid')
    await expect(page.locator('button[data-z="7"]')).toHaveAttribute('data-faz', 'gas')

    await page.goto('/?mercek=klasik&renk=faz&sicaklik=0')
    await expect(page.locator('button[data-z="2"]')).toHaveAttribute('data-faz', 'liquid')

    await page.goto('/?mercek=klasik&renk=faz&sicaklik=900')
    await expect(page.locator('button[data-z="33"]')).toHaveAttribute('data-faz', 'gas') // As süblimleşti
  })

  test('yöntem sayfası üst çubuktan ve inceleme kaynak bağlantısından açılır, geri dönülür', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/?mercek=klasik&derinlik=teknik')

    await page.locator('button[data-z="26"]').click()
    const panel = page.locator('[data-inceleme]')
    await expect(panel).toBeVisible()
    await panel.locator('a[href="/yontem#kaynak-ciaaw"]').first().click()

    await expect(page).toHaveURL(/\/yontem#kaynak-ciaaw/)
    await expect(page.getByRole('heading', { level: 1, name: 'Yöntem ve kaynaklar' })).toBeVisible()
    await expect(page.locator('#kaynak-ciaaw')).toHaveAttribute('data-vurgulu', 'true')

    await page.getByRole('button', { name: 'Sahneye dön' }).click()
    await expect(page.locator('button[data-z]')).toHaveCount(118)
  })

  test('? tuşu klavye kısayolları penceresini açar, Esc kapatır', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    // Kısayol dinleyicisi sahne kurulunca bağlanır; paralel koşuda tuş erken basılınca test ara sıra kırmızıydı.
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    await page.keyboard.press('?')
    const dialog = page.getByRole('dialog', { name: 'Klavye kısayolları' })
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  })

  test('1280x720: panel açıkken sahne kalan genişliğe sığar, hiçbir kutu panelin altında kalmaz', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    for (const url of ['/?mercek=klasik', '/?bakis=egik', '/?bakis=yandan']) {
      await page.goto(url)
      await page.locator('button[data-z="26"]').click()
      const drawer = page.locator('[data-inceleme]')
      await expect(drawer).toBeVisible()
      const inset = await page.locator('main').evaluate((el) => getComputedStyle(el).getPropertyValue('--cekmece-payi').trim())
      expect(inset).toBe('320px')
      // Yeniden sığdırma yayı bitsin.
      await page.waitForTimeout(900)
      const drawerLeft = (await drawer.boundingBox())!.x
      const rightmost = await page.evaluate(() =>
        Math.max(...[...document.querySelectorAll('button[data-z]')].map((b) => b.getBoundingClientRect().right)),
      )
      expect(rightmost).toBeLessThan(drawerLeft)
    }
  })
})
