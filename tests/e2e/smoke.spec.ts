import { expect, test } from '@playwright/test'

test('sayfa Türkçe ve hatasız açılır', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })

  await page.goto('/')

  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  await expect(page).toHaveTitle(/^Mercek/)
  await expect(page.getByRole('main', { name: 'Mercek' })).toBeAttached()
  expect(errors).toEqual([])
})
