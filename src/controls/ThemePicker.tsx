import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { tr } from '../i18n/tr.ts'
import { THEMES, type Theme } from '../lib/theme.ts'
import styles from './ThemePicker.module.css'

interface ThemePickerProps {
  theme: Theme
  onChange: (theme: Theme) => void
  /** Açılır panelin hizası: sağ üstte sağa, sayfa başlığında sola yaslı */
  align?: 'start' | 'end'
}

/** Önizlemedeki dört küçük kutu: aynı ton açıları her temada farklı açıklıkta çizilir. */
const PREVIEW_TILES = [
  { symbol: 'Na', category: 'alkali_metal' },
  { symbol: 'Fe', category: 'transition_metal' },
  { symbol: 'Cl', category: 'halogen' },
  { symbol: 'Ne', category: 'noble_gas' },
] as const

/**
 * Tema seçici (DESIGN.md §2, §6.9). Düğme geçerli temayı yazar; açılan panelde her tema kendi
 * token'larıyla çizilmiş küçük bir önizleme ve tek satırlık dünyasıyla listelenir. Radyo grubu
 * gibi davranır: ok tuşları temayı hemen uygular (canlı önizleme), Esc paneli kapatır.
 */
export function ThemePicker({ theme, onChange, align = 'end' }: ThemePickerProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const optionRefs = useRef(new Map<Theme, HTMLButtonElement | null>())

  // Açılınca odak seçili temaya; dışarı tıklama ve Esc kapatır.
  // Esc, App'in pencere dinleyicisinden önce (capture) yakalanır ki paneli veya aramayı kapatmasın.
  useEffect(() => {
    if (!open) return
    optionRefs.current.get(theme)?.focus()
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onWindowKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopImmediatePropagation()
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onWindowKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onWindowKeyDown, true)
    }
    // Odak yalnızca açılışta taşınır; tema değişince yeniden taşınmaz (ok tuşu kendi taşır).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const close = (returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  const onOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: Theme) => {
    const idx = THEMES.indexOf(current)
    let next: Theme | null = null
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = THEMES[(idx + 1) % THEMES.length]!
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft')
      next = THEMES[(idx - 1 + THEMES.length) % THEMES.length]!
    else if (event.key === 'Home') next = THEMES[0]
    else if (event.key === 'End') next = THEMES[THEMES.length - 1]!
    else if (event.key === 'Enter') {
      event.preventDefault()
      close(true)
      return
    }
    if (next) {
      event.preventDefault()
      event.stopPropagation()
      onChange(next)
      optionRefs.current.get(next)?.focus()
    }
  }

  return (
    <div ref={wrapRef} className={styles.wrap} data-tema-secici="">
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${tr.theme.groupLabel}: ${tr.theme.names[theme]}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>{tr.theme.names[theme]}</span>
        <svg className={styles.chevron} width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <polyline
            points={open ? '2,6.5 5,3.5 8,6.5' : '2,3.5 5,6.5 8,3.5'}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open ? (
        <div
          id={panelId}
          className={`${styles.panel} ${align === 'start' ? styles.alignStart : ''}`}
          role="radiogroup"
          aria-label={tr.theme.groupLabel}
        >
          {THEMES.map((id) => {
            const checked = id === theme
            return (
              <button
                key={id}
                ref={(node) => {
                  optionRefs.current.set(id, node)
                }}
                type="button"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                className={styles.option}
                data-tema-secenek={id}
                onClick={() => onChange(id)}
                onKeyDown={(event) => onOptionKeyDown(event, id)}
              >
                <span className={styles.preview} data-tema-onizleme={id} aria-hidden="true">
                  {PREVIEW_TILES.map((t) => (
                    <span key={t.symbol} className={styles.previewTile} data-kategori={t.category}>
                      {t.symbol}
                    </span>
                  ))}
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{tr.theme.names[id]}</span>
                  <span className={styles.world}>{tr.theme.worlds[id]}</span>
                </span>
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
