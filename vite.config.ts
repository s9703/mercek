/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * GitHub Pages bilinmeyen yollarda 404.html sunar. Bu sayfa istenen yolu oturum deposuna yazıp
 * sitenin tabanına döner; uygulama açılışta yolu geri yükler (App.tsx, readRoute). Taban yolu
 * derlemeye göre değiştiği için (`--base=/mercek/`) sayfa derleme sırasında üretilir.
 */
function spaFallbackPage(): Plugin {
  let base = '/'
  return {
    name: 'mercek-404',
    apply: 'build',
    configResolved(config) {
      const raw = config.base || '/'
      base = raw.startsWith('/') ? (raw.endsWith('/') ? raw : `${raw}/`) : '/'
    },
    generateBundle() {
      const target = JSON.stringify(base)
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="UTF-8" />
    <title>Mercek</title>
    <script>
      (function () {
        var target = window.location.pathname + window.location.search + window.location.hash;
        try {
          window.sessionStorage.setItem('mercek:redirect', target);
        } catch (e) {}
        window.location.replace(${target});
      })();
    </script>
  </head>
  <body></body>
</html>
`,
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), spaFallbackPage()],
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
})
