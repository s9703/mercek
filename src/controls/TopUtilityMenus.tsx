import { useEffect, useRef, useState } from 'react'
import { tr } from '../i18n/tr.ts'
import { JOURNEYS } from '../lib/journeys.ts'
import searchStyles from './SearchBar.module.css'

type OpenMenu = 'journeys' | 'export' | null

interface TopUtilityMenusProps {
  activeJourneyId: string | null
  linkCopied: boolean
  onStartJourney: (id: string) => void
  onCopyLink: () => void
  onExportSvg: () => void
  onExportPng: () => void
}

/**
 * Masaüstü üst yardımcı araçları: Keşifler (4 rehberli yolculuk), Bağlantı kopyalama ve SVG/PNG dışa aktarım.
 * Capture-phase Escape dinleyicisiyle açılır menü kapanınca alttaki inceleme paneli kapanmaz.
 */
export function TopUtilityMenus({
  activeJourneyId,
  linkCopied,
  onStartJourney,
  onCopyLink,
  onExportSvg,
  onExportPng,
}: TopUtilityMenusProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!openMenu) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenMenu(null)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopImmediatePropagation()
        setOpenMenu(null)
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [openMenu])

  return (
    <div ref={rootRef} className={searchStyles.utilGroup}>
      <div className={searchStyles.utilMenuWrap}>
        <button
          type="button"
          className={searchStyles.utilBtn}
          aria-expanded={openMenu === 'journeys'}
          aria-pressed={activeJourneyId !== null}
          aria-label={tr.journeys.menuLabel}
          onClick={() => setOpenMenu((prev) => (prev === 'journeys' ? null : 'journeys'))}
        >
          {tr.journeys.button}
        </button>
        {openMenu === 'journeys' ? (
          <div className={`${searchStyles.utilMenu} ${searchStyles.utilMenuWide}`} role="menu" aria-label={tr.journeys.menuLabel}>
            {JOURNEYS.map((j) => (
              <button
                key={j.id}
                type="button"
                role="menuitem"
                className={searchStyles.utilMenuItem}
                onClick={() => {
                  onStartJourney(j.id)
                  setOpenMenu(null)
                }}
              >
                <span className={searchStyles.utilMenuTitle}>{j.title}</span>
                <span className={searchStyles.utilMenuDesc}>{j.summary}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <button
        type="button"
        className={searchStyles.utilBtn}
        aria-label={tr.share.copyLinkAria}
        onClick={onCopyLink}
      >
        {linkCopied ? tr.share.copied : tr.share.copyLink}
      </button>

      <div className={searchStyles.utilMenuWrap}>
        <button
          type="button"
          className={searchStyles.utilBtn}
          aria-expanded={openMenu === 'export'}
          aria-label={tr.share.exportAria}
          onClick={() => setOpenMenu((prev) => (prev === 'export' ? null : 'export'))}
        >
          {tr.share.exportBtn}
        </button>
        {openMenu === 'export' ? (
          <div className={searchStyles.utilMenu} role="menu" aria-label={tr.share.exportAria}>
            <button
              type="button"
              role="menuitem"
              className={searchStyles.utilMenuItem}
              onClick={() => {
                onExportSvg()
                setOpenMenu(null)
              }}
            >
              <span className={searchStyles.utilMenuTitle}>{tr.share.exportSvg}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className={searchStyles.utilMenuItem}
              onClick={() => {
                onExportPng()
                setOpenMenu(null)
              }}
            >
              <span className={searchStyles.utilMenuTitle}>{tr.share.exportPng}</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
