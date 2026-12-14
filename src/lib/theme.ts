/**
 * Temalar (DESIGN.md §2): varsayılan Ayıraç etiketi, beş isteğe bağlı tema.
 * Seçim tarayıcıda saklanır; tema `<html data-tema>` özniteliğiyle uygulanır, böylece
 * bütün renkler tokens.css'teki tek kaynaktan gelir.
 */

/** Tema kodları; arayüzdeki adlar ve dünyaları `tr.theme` içindedir. Sıra seçicideki sıradır. */
export const THEMES = ['etiket', 'koyu', 'acik', 'tahta', 'mavi', 'projeksiyon'] as const

export type Theme = (typeof THEMES)[number]

const STORAGE_KEY = 'mercek-tema'

export function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value)
}

export function readStoredTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    // Eski kayıt "acik" (iki temalı sürüm) aynı kodla Kâğıt'a açılır.
    return isTheme(stored) ? stored : 'etiket'
  } catch {
    // Depolama kapalıysa (gizli pencere, kısıtlı tarayıcı) varsayılan tema.
    return 'etiket'
  }
}

/** Tarayıcı çubuğunun rengi temanın zeminiyle aynı olsun (`<meta name="theme-color">`). */
function syncThemeColor(): void {
  const zemin = getComputedStyle(document.documentElement).getPropertyValue('--zemin').trim()
  if (!zemin) return
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.content = zemin
  }
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  if (theme === 'etiket') delete root.dataset.tema
  else root.dataset.tema = theme
  syncThemeColor()
}

interface ViewTransitionDocument {
  startViewTransition?: (update: () => void) => unknown
}

/**
 * Tema değişimi: destekleyen tarayıcıda kısa bir çapraz solma (DESIGN.md §7, `--hareket-tema`),
 * azaltılmış harekette ve desteklemeyen tarayıcıda anında.
 */
export function applyThemeWithTransition(theme: Theme, update: () => void = () => {}): void {
  const run = () => {
    applyTheme(theme)
    update()
  }
  const doc = document as Document & ViewTransitionDocument
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  if (reduced || typeof doc.startViewTransition !== 'function') {
    run()
    return
  }
  doc.startViewTransition(run)
}

export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Saklanamazsa tema yalnızca bu oturumda geçerli olur.
  }
}
