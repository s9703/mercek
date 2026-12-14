import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { tr } from '../i18n/tr.ts'
import { ELEMENTS_BY_Z } from '../lib/data.ts'
import { trSentence } from '../lib/tr.ts'
import colorStyles from './ColorPanel.module.css'
import styles from './SearchBar.module.css'

const MAX_DESKTOP_RESULTS = 8

interface SearchBarProps {
  open: boolean
  query: string
  matchCount: number | null
  orderedMatches?: readonly number[] | null
  onOpen: () => void
  onChange: (value: string) => void
  onSelectMatch?: (z: number) => void
  onSubmitFirst: () => void
  onClose: () => void
  /** Arama düğmesinin solunda duran yardımcı denetimler (Keşifler, Bağlantı, Dışa aktar, Hakkında, Yöntem, Tema) */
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
  orderedMatches = null,
  onOpen,
  onChange,
  onSelectMatch,
  onSubmitFirst,
  onClose,
  leading,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [activeIdx, setActiveIdx] = useState(0)

  const trimmed = query.trim()
  const visibleMatches = open && trimmed.length > 0 && orderedMatches ? orderedMatches.slice(0, MAX_DESKTOP_RESULTS) : []
  const clampedIdx = visibleMatches.length > 0 ? Math.min(activeIdx, visibleMatches.length - 1) : 0

  useEffect(() => {
    if (open) {
      inputRef.current?.focus()
    }
  }, [open])

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'ArrowDown' && visibleMatches.length > 0) {
      event.preventDefault()
      setActiveIdx((prev) => (prev + 1) % visibleMatches.length)
    } else if (event.key === 'ArrowUp' && visibleMatches.length > 0) {
      event.preventDefault()
      setActiveIdx((prev) => (prev - 1 + visibleMatches.length) % visibleMatches.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const chosen = visibleMatches[clampedIdx]
      if (chosen !== undefined && onSelectMatch) {
        onSelectMatch(chosen)
        onClose()
      } else {
        onSubmitFirst()
      }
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
        <div className={styles.searchHost}>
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
              aria-expanded={visibleMatches.length > 0}
              aria-controls={visibleMatches.length > 0 ? 'arama-sonuclari' : undefined}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setActiveIdx(0)
                onChange(e.target.value)
              }}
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
          {visibleMatches.length > 0 && onSelectMatch ? (
            <div
              id="arama-sonuclari"
              className={styles.dropdown}
              role="listbox"
              aria-label={tr.search.resultsLabel}
              data-arama-listesi=""
            >
              {visibleMatches.map((z, idx) => {
                const el = ELEMENTS_BY_Z.get(z)
                if (!el) return null
                const active = idx === clampedIdx
                return (
                  <button
                    key={z}
                    type="button"
                    role="option"
                    aria-selected={active}
                    className={active ? `${styles.resultBtn} ${styles.resultActive}` : styles.resultBtn}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => {
                      onSelectMatch(z)
                      onClose()
                    }}
                  >
                    <span className={colorStyles.swatch} data-kategori={el.category.code} aria-hidden="true" />
                    <span className={styles.resultZ}>{el.z}</span>
                    <span className={styles.resultSymbol} translate="no">
                      {el.symbol}
                    </span>
                    <span className={styles.resultName}>{el.name_tr}</span>
                    <span className={styles.resultCat}>{trSentence(tr.categorySingular[el.category.code])}</span>
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
