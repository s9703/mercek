import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { tr } from '../i18n/tr.ts'
import { ELEMENTS_BY_Z } from '../lib/data.ts'
import type { Theme } from '../lib/theme.ts'
import { trSentence } from '../lib/tr.ts'
import colorStyles from './ColorPanel.module.css'
import { ThemePicker } from './ThemePicker.tsx'
import styles from './MobileTopBar.module.css'
import { pathFor } from '../lib/route.ts'

interface MobileTopBarProps {
  lensLabel: string
  searchOpen: boolean
  query: string
  orderedMatches: readonly number[] | null
  theme: Theme
  onThemeChange: (theme: Theme) => void
  onOpenSearch: () => void
  onChangeQuery: (value: string) => void
  onCloseSearch: () => void
  onSelectMatch: (z: number) => void
  onSubmitFirst: () => void
  onOpenAbout: () => void
  onOpenMethod: () => void
  onCopyLink?: () => void
  linkCopied?: boolean
  onStartJourney?: (id: string) => void
  /** "Nasıl kullanılır?" rehberini açar */
  onOpenHelp?: () => void
}

function SearchIcon() {
  return (
    <svg
      className={styles.searchIcon}
      width="16"
      height="16"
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

function MenuIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <line x1="2.5" y1="4.5" x2="13.5" y2="4.5" strokeLinecap="round" />
      <line x1="2.5" y1="8" x2="13.5" y2="8" strokeLinecap="round" />
      <line x1="2.5" y1="11.5" x2="13.5" y2="11.5" strokeLinecap="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <line x1="2.5" y1="2.5" x2="9.5" y2="9.5" strokeLinecap="round" />
      <line x1="9.5" y1="2.5" x2="2.5" y2="9.5" strokeLinecap="round" />
    </svg>
  )
}

const MAX_MOBILE_RESULTS = 8

/**
 * Küçük ekranlar (≤ 860 px) için tek satırlı kompakt üst çubuk:
 * Marka + etkin mercek adı, tam genişlikli canlı sonuçlu arama ve taşma menüsü.
 */
export function MobileTopBar({
  lensLabel,
  searchOpen,
  query,
  orderedMatches,
  theme,
  onThemeChange,
  onOpenSearch,
  onChangeQuery,
  onCloseSearch,
  onSelectMatch,
  onSubmitFirst,
  onOpenAbout,
  onOpenMethod,
  onCopyLink,
  linkCopied = false,
  onStartJourney,
  onOpenHelp,
}: MobileTopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const menuBtnRef = useRef<HTMLButtonElement | null>(null)

  // Esc menüyü kapatır ve odağı menü düğmesine döndürür (klavyeli tabletler, ≤ 860 px).
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // Tema seçicinin paneli açıksa Esc önce onu kapatır (kendi dinleyicisi).
      if (document.querySelector('[data-mobil-menu] [role="radiogroup"]')) return
      event.preventDefault()
      event.stopImmediatePropagation()
      setMenuOpen(false)
      menuBtnRef.current?.focus()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [menuOpen])

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus()
    }
  }, [searchOpen])

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onCloseSearch()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      onSubmitFirst()
    }
  }

  const trimmed = query.trim()
  const visibleMatches = orderedMatches ? orderedMatches.slice(0, MAX_MOBILE_RESULTS) : []

  return (
    <>
      <header className={styles.header}>
        {!searchOpen ? (
          <div className={styles.row}>
            <div className={styles.brand}>
              <span className={styles.title}>{tr.app.title}</span>
              <span className={styles.lensDivider} aria-hidden="true" />
              <span className={styles.lensName}>{lensLabel}</span>
            </div>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label={tr.search.openLabel}
                onClick={() => {
                  setMenuOpen(false)
                  onOpenSearch()
                }}
              >
                <SearchIcon />
              </button>
              <button
                type="button"
                className={styles.iconBtn}
                ref={menuBtnRef}
                aria-label={tr.mobile.menuAria}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <MenuIcon />
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.searchRow} role="search">
            <SearchIcon />
            <input
              ref={inputRef}
              type="search"
              name="mobile-element-search"
              className={styles.searchInput}
              value={query}
              placeholder={tr.search.placeholder}
              aria-label={tr.search.inputLabel}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => onChangeQuery(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            {orderedMatches !== null && trimmed.length > 0 && (
              <span className={styles.searchCount} aria-live="polite">
                {orderedMatches.length}
              </span>
            )}
            <button
              type="button"
              className={styles.closeSearchBtn}
              aria-label={tr.search.closeLabel}
              onClick={onCloseSearch}
            >
              <CloseIcon />
            </button>
          </div>
        )}

        {searchOpen && trimmed.length > 0 && (
          <div className={styles.results} role="region" aria-label={tr.search.inputLabel}>
            {visibleMatches.length === 0 ? (
              <p className={styles.noResults}>{tr.search.noMatch}</p>
            ) : (
              visibleMatches.map((z) => {
                const el = ELEMENTS_BY_Z.get(z)
                if (!el) return null
                return (
                  <button
                    key={z}
                    type="button"
                    className={styles.resultBtn}
                    onClick={() => {
                      onSelectMatch(z)
                      onCloseSearch()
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
              })
            )}
          </div>
        )}
      </header>

      {menuOpen && (
        <>
          <div className={styles.menuBackdrop} onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <div className={styles.menuPanel} role="dialog" aria-label={tr.mobile.menuLabel} data-mobil-menu="">
            <div className={styles.menuRow}>
              <span className={styles.menuLabel}>{tr.mobile.themeLabel}</span>
              <ThemePicker theme={theme} onChange={onThemeChange} />
            </div>

            <div className={styles.menuLinks}>
              {onCopyLink ? (
                <button
                  type="button"
                  className={styles.menuLink}
                  onClick={() => {
                    onCopyLink()
                    setMenuOpen(false)
                  }}
                >
                  <span>{linkCopied ? tr.share.copied : tr.share.copyLink}</span>
                </button>
              ) : null}
              {onStartJourney ? <p className={styles.menuGroupTitle}>{tr.mobile.menuJourneys}</p> : null}
              {onStartJourney
                ? tr.journeys.items.map((j) => (
                    <button
                      key={j.id}
                      type="button"
                      className={styles.menuLink}
                      onClick={() => {
                        setMenuOpen(false)
                        onStartJourney(j.id)
                      }}
                    >
                      <span>{j.title}</span>
                    </button>
                  ))
                : null}
              <p className={styles.menuGroupTitle}>{tr.mobile.menuPages}</p>
              {onOpenHelp ? (
                <button
                  type="button"
                  className={styles.menuLink}
                  onClick={() => {
                    setMenuOpen(false)
                    // Rehber kapanınca odak, kaybolan menü maddesine değil menü düğmesine dönsün.
                    menuBtnRef.current?.focus()
                    onOpenHelp()
                  }}
                >
                  <span>{tr.help.buttonLabel}</span>
                </button>
              ) : null}
              <a
                href={pathFor('about')}
                className={styles.menuLink}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  setMenuOpen(false)
                  onOpenAbout()
                }}
              >
                <span>{tr.controls.aboutLink}</span>
              </a>
              <a
                href={pathFor('method')}
                className={styles.menuLink}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  setMenuOpen(false)
                  onOpenMethod()
                }}
              >
                <span>{tr.controls.methodLink}</span>
              </a>
            </div>

            <div className={styles.touchGuide}>
              <p className={styles.touchGuideTitle}>{tr.mobile.touchHintTitle}</p>
              <p className={styles.touchGuideBody}>{tr.mobile.touchHintBody}</p>
            </div>
          </div>
        </>
      )}
    </>
  )
}
