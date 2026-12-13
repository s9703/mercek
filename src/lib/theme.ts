/**
 * Zemin teması (DESIGN.md §2.1): varsayılan koyu, isteğe bağlı açık.
 * Seçim tarayıcıda saklanır; tema `<html data-tema>` özniteliğiyle uygulanır, böylece
 * bütün renkler tokens.css'teki tek kaynaktan gelir.
 */

export type Theme = 'koyu' | 'acik'

const STORAGE_KEY = 'mercek-tema'

export function readStoredTheme(): Theme {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'acik' ? 'acik' : 'koyu'
  } catch {
    // Depolama kapalıysa (gizli pencere, kısıtlı tarayıcı) varsayılan tema.
    return 'koyu'
  }
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  if (theme === 'acik') root.dataset.tema = 'acik'
  else delete root.dataset.tema
}

export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Saklanamazsa tema yalnızca bu oturumda geçerli olur.
  }
}
