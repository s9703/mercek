import { useEffect, useRef } from 'react'
import { tr } from '../i18n/tr.ts'
import styles from './ShortcutsDialog.module.css'

interface ShortcutsDialogProps {
  open: boolean
  onClose: () => void
}

/**
 * Klavye kısayolları penceresi (`?`; AGENTS.md §3.5; DESIGN.md §6.7).
 * Odak tuzağı içerir; kapanınca odağı açılmadan önceki öğeye geri verir.
 */
export function ShortcutsDialog({ open, onClose }: ShortcutsDialogProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const prevFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      } else if (event.key === 'Tab') {
        // Penceredeki tek odaklanabilir öğe kapat düğmesidir; odak dışarı kaçmaz.
        event.preventDefault()
        closeRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      prevFocusRef.current?.focus()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="kisayol-baslik">
        <header className={styles.header}>
          <h2 id="kisayol-baslik" className={styles.title}>
            {tr.shortcuts.title}
          </h2>
          <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
            {tr.shortcuts.close}
          </button>
        </header>
        <dl className={styles.list}>
          {tr.shortcuts.items.map((item) => (
            <div key={item.keys} className={styles.row}>
              <dt>
                <kbd className={styles.key}>{item.keys}</kbd>
              </dt>
              <dd>{item.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
