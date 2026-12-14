import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { tr } from '../i18n/tr.ts'
import { JOURNEYS } from '../lib/journeys.ts'
import { pathFor } from '../lib/route.ts'
import type { Theme } from '../lib/theme.ts'
import { ThemePicker } from './ThemePicker.tsx'
import styles from './MainMenu.module.css'

interface MainMenuProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  activeJourneyId: string | null
  linkCopied: boolean
  onStartJourney: (id: string) => void
  onCopyLink: () => void
  onExportSvg: () => void
  onExportPng: () => void
  onOpenHelp: () => void
  onOpenShortcuts: () => void
  onOpenAbout: () => void
  onOpenMethod: () => void
}

/**
 * Masaüstü üst menüsü (DESIGN.md §6.1, tam ekran sahne düzeni): sağ üstte aramanın yanında tek düğme.
 * Keşifler, paylaşım, dışa aktarım, rehber, kısayollar, Hakkında, Yöntem ve tema bu panelde toplanır;
 * sahnenin üstünde yalnızca arama ve bu düğme kalır.
 * Panelden bir pencere açılınca odak önce Menü düğmesine döner, pencere kapanınca da oraya geri gelir.
 */
export function MainMenu({
  theme,
  onThemeChange,
  activeJourneyId,
  linkCopied,
  onStartJourney,
  onCopyLink,
  onExportSvg,
  onExportPng,
  onOpenHelp,
  onOpenShortcuts,
  onOpenAbout,
  onOpenMethod,
}: MainMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    // Odak dışarı geçip menü kapanmaya karar verdiğinde, React yeniden çizene kadar gelen Esc
    // artık menünün değildir (ör. "/" ile açılan aramayı kapatır); dinleyiciler hemen susar.
    let active = true
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!active || event.key !== 'Escape') return
      // Tema seçicinin paneli açıksa Esc önce onu kapatır (kendi dinleyicisi).
      if (rootRef.current?.querySelector('[role="radiogroup"]')) return
      event.preventDefault()
      event.stopImmediatePropagation()
      setOpen(false)
      triggerRef.current?.focus()
    }
    // Odak klavyeyle menünün dışına geçince (Tab, "/" ile arama, kısayolla açılan pencere) menü kapanır;
    // yoksa panel arama sonuçlarının ve inceleme panelinin üstünde açık kalıyordu.
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null
      if (target && target !== document.body && !rootRef.current?.contains(target)) {
        active = false
        setOpen(false)
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('focusin', onFocusIn)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('focusin', onFocusIn)
      active = false
    }
  }, [open])

  /** Menüyü kapatır, odağı düğmeye verir, sonra eylemi çalıştırır (açılan pencere odağı buraya döndürür). */
  const run = (action: () => void) => () => {
    setOpen(false)
    triggerRef.current?.focus()
    action()
  }

  const followPage = (action: () => void) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setOpen(false)
    action()
  }

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={tr.mobile.menuAria}
        onClick={() => setOpen((prev) => !prev)}
      >
        {tr.mobile.menuButton}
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
        <div className={styles.panel} role="dialog" aria-label={tr.mobile.menuLabel} data-ana-menu="">
          <section className={styles.section} aria-label={tr.journeys.menuLabel}>
            <p className={styles.sectionTitle}>{tr.mobile.menuJourneys}</p>
            {JOURNEYS.map((j) => (
              <button
                key={j.id}
                type="button"
                className={styles.item}
                aria-pressed={activeJourneyId === j.id}
                onClick={run(() => onStartJourney(j.id))}
              >
                <span className={styles.itemTitle}>{j.title}</span>
                <span className={styles.itemDesc}>{j.summary}</span>
              </button>
            ))}
          </section>

          <section className={styles.section}>
            <p className={styles.sectionTitle}>{tr.mobile.menuShare}</p>
            <button type="button" className={styles.item} aria-label={tr.share.copyLinkAria} onClick={onCopyLink}>
              {linkCopied ? tr.share.copied : tr.share.copyLink}
            </button>
            <button type="button" className={styles.item} onClick={run(onExportSvg)}>
              {tr.share.exportSvg}
            </button>
            <button type="button" className={styles.item} onClick={run(onExportPng)}>
              {tr.share.exportPng}
            </button>
          </section>

          <section className={styles.section}>
            <p className={styles.sectionTitle}>{tr.mobile.menuPages}</p>
            <button type="button" className={styles.item} aria-label={tr.help.buttonAria} onClick={run(onOpenHelp)}>
              {tr.help.buttonLabel}
            </button>
            <button type="button" className={styles.item} aria-label={tr.controls.shortcutsAria} onClick={run(onOpenShortcuts)}>
              {tr.mobile.shortcutsItem}
            </button>
            <a
              href={pathFor('about')}
              className={styles.item}
              aria-label={tr.controls.aboutAria}
              onClick={followPage(onOpenAbout)}
            >
              {tr.controls.aboutLink}
            </a>
            <a
              href={pathFor('method')}
              className={styles.item}
              aria-label={tr.controls.methodAria}
              onClick={followPage(onOpenMethod)}
            >
              {tr.controls.methodLink}
            </a>
          </section>

          <div className={styles.themeRow}>
            <span className={styles.sectionTitle}>{tr.mobile.themeLabel}</span>
            <ThemePicker theme={theme} onChange={onThemeChange} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
