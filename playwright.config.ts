import { defineConfig, devices } from '@playwright/test'

const PORT = 5173

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'tr-TR',
  },
  projects: [
    {
      // npm run test:e2e
      name: 'e2e',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Akıcılık ölçümü: e2e bittikten sonra, tek başına (npm run test:e2e içinde)
      name: 'perf',
      testDir: './tests/perf',
      fullyParallel: false,
      dependencies: ['e2e'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // npm run shots — standart ekran görüntüleri docs/shots/ altına
      name: 'shots',
      testDir: './tests/shots',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
})
