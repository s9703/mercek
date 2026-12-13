import { tr } from '../i18n/tr.ts'
import type { Theme } from '../lib/theme.ts'
import styles from './ThemeSwitch.module.css'

interface ThemeSwitchProps {
  theme: Theme
  onChange: (theme: Theme) => void
}

/** Zemin teması: koyu (varsayılan) ve açık. Arama düğmesinin yanında durur (DESIGN.md §2.1). */
export function ThemeSwitch({ theme, onChange }: ThemeSwitchProps) {
  return (
    <div className={styles.switch} role="group" aria-label={tr.theme.groupLabel}>
      <button
        type="button"
        className={styles.option}
        aria-pressed={theme === 'koyu'}
        onClick={() => onChange('koyu')}
      >
        {tr.theme.dark}
      </button>
      <button
        type="button"
        className={styles.option}
        aria-pressed={theme === 'acik'}
        onClick={() => onChange('acik')}
      >
        {tr.theme.light}
      </button>
    </div>
  )
}
