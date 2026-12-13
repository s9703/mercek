import js from '@eslint/js'
import i18next from 'eslint-plugin-i18next'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Türkçe büyük/küçük harf dönüşümü yalnızca src/lib/tr.ts üzerinden yapılır (AGENTS.md §5).
const turkishCaseRules = [
  {
    selector: "CallExpression[callee.property.name=/^to(Upper|Lower)Case$/]",
    message:
      "toUpperCase()/toLowerCase() Türkçede 'i' ve 'ı' harflerini bozar. src/lib/tr.ts içindeki trUpper()/trLower() kullanın.",
  },
  {
    selector: "CallExpression[callee.property.name=/^toLocale(Upper|Lower)Case$/][arguments.length=0]",
    message:
      "Dil belirtilmeden toLocaleUpperCase()/toLocaleLowerCase() kullanılmaz. src/lib/tr.ts içindeki trUpper()/trLower() kullanın.",
  },
]

export default defineConfig([
  globalIgnores(['dist', 'dist-pages', 'node_modules', 'pipeline', 'playwright-report', 'test-results', '.agents', '.claude']),
  {
    files: ['**/*.{ts,tsx,js}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2023,
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      'no-restricted-syntax': ['error', ...turkishCaseRules],
    },
  },
  {
    files: ['src/**/*.tsx'],
    extends: [reactHooks.configs.flat['recommended-latest'], reactRefresh.configs.vite],
    plugins: { i18next },
    rules: {
      // JSX içine gömülü düz metin uyarı verir; metinler src/i18n/tr.ts'ten gelmeli.
      'i18next/no-literal-string': ['warn', { mode: 'jsx-only' }],
    },
  },
])
