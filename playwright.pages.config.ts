import { defineConfig, devices } from '@playwright/test'

// Alt yolda yayın denemesi (npm run test:pages): site /mercek/ tabanıyla derlenir ve
// GitHub Pages gibi davranan statik sunucuda açılır (tests/pages/server.mjs).
const PORT = 4174

export default defineConfig({
  testDir: './tests/pages',
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'tr-TR',
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: `npm run build:pages && node tests/pages/server.mjs`,
    url: `http://localhost:${PORT}/mercek/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { PORT: String(PORT) },
  },
})
