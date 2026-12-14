import { useEffect, useRef } from 'react'
import { tr } from '../i18n/tr.ts'
import styles from './HelpDialog.module.css'

interface HelpDialogProps {
  open: boolean
  onClose: () => void
}

/**
 * "Nasıl kullanılır?" rehberi (DESIGN.md §6.7): merceklerin, seçeneklerin ve katmanların ne işe yaradığı.
 * Kısayol penceresiyle aynı davranış: odak tuzağı, Esc ile kapanma, kapanınca odağın önceki öğeye dönmesi.
 * Metin uzun olduğu için içerik bölgesi klavyeyle odaklanıp kaydırılabilir.
 */
export function HelpDialog({ open, onClose }: HelpDialogProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const bodyRef = useRef<HTMLDivElement | null>(null)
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
        // Penceredeki iki odak durağı (kapat düğmesi ve kaydırılabilir içerik) arasında döner.
        event.preventDefault()
        const next = document.activeElement === closeRef.current ? bodyRef.current : closeRef.current
        next?.focus()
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
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="rehber-baslik">
        <header className={styles.header}>
          <h2 id="rehber-baslik" className={styles.title}>
            {tr.help.title}
          </h2>
          <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
            {tr.help.close}
          </button>
        </header>
        <div ref={bodyRef} className={styles.body} tabIndex={0} aria-labelledby="rehber-baslik" role="region">
          <p className={styles.intro}>{tr.help.intro}</p>
          {tr.help.sections.map((section) => (
            <section key={section.id} className={styles.section} aria-labelledby={`rehber-${section.id}`}>
              <h3 id={`rehber-${section.id}`} className={styles.sectionTitle}>
                {section.title}
              </h3>
              <dl className={styles.list}>
                {section.items.map((item) => (
                  <div key={item.term} className={styles.row}>
                    <dt className={styles.term}>{item.term}</dt>
                    <dd className={styles.desc}>{item.desc}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <p className={styles.note}>{tr.help.shortcutsNote}</p>
        </div>
      </div>
    </div>
  )
}
