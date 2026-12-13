import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { tr } from '../i18n/tr.ts'
import styles from './SearchBar.module.css'

interface SearchBarProps {
  open: boolean
  query: string
  matchCount: number | null
  onOpen: () => void
  onChange: (value: string) => void
  onSubmitFirst: () => void
  onClose: () => void
  /** Arama düğmesinin solunda duran yardımcı denetim (ör. tema) */
  leading?: ReactNode
}

function SearchIcon() {
  return (
    <svg
      className={styles.icon}
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="7" cy="7" r="4.75" />
      <line x1="10.6" y1="10.6" x2="14" y2="14" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <line x1="2.5" y1="2.5" x2="9.5" y2="9.5" strokeLinecap="round" />
      <line x1="9.5" y1="2.5" x2="2.5" y2="9.5" strokeLinecap="round" />
    </svg>
  )
}

export function SearchBar({
  open,
  query,
  matchCount,
  onOpen,
  onChange,
  onSubmitFirst,
  onClose,
  leading,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
      inputRef.current?.focus()
    }
  }, [open])

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      onSubmitFirst()
    }
  }

  return (
    <div className={styles.wrap}>
      {leading}
      {!open ? (
        <button
          type="button"
          className={styles.trigger}
          aria-label={tr.search.openLabel}
          onClick={onOpen}
        >
          <SearchIcon />
          <span>{tr.search.openLabel}</span>
          <span className={styles.shortcut} aria-hidden="true">
            {tr.search.shortcutHint}
          </span>
        </button>
      ) : (
        <div className={styles.box} role="search">
          <SearchIcon />
          <input
            ref={inputRef}
            type="text"
            name="element-search"
            className={styles.input}
            value={query}
            placeholder={tr.search.placeholder}
            aria-label={tr.search.inputLabel}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {matchCount !== null && (
            <span className={styles.count} aria-live="polite">
              {matchCount === 0
                ? tr.search.noMatch
                : `${matchCount} ${tr.search.matchCountSuffix}`}
            </span>
          )}
          <button
            type="button"
            className={styles.closeBtn}
            aria-label={tr.search.closeLabel}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>
      )}
    </div>
  )
}
