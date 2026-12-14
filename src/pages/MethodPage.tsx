import { useEffect, useRef } from 'react'
import rawSources from '../data/sources.json'
import { tr } from '../i18n/tr.ts'
import type { Theme } from '../lib/theme.ts'
import { ThemePicker } from '../controls/ThemePicker.tsx'
import { LensMatrix } from './LensMatrix.tsx'
import styles from './MethodPage.module.css'
import { pathFor } from '../lib/route.ts'

interface UpstreamSource {
  name: string
  citation?: string
  license?: string | null
  note?: string
  url?: string
}

interface SourceEntry {
  id: string
  name: string
  version: string | null
  retrieved: string
  url: string
  license: string
  license_note: string
  citation: string
  stored_in_repo: boolean
  upstream: UpstreamSource[]
}

const SOURCES = rawSources as unknown as readonly SourceEntry[]
const SOURCE_ID_PREFIX = 'kaynak-'

interface MethodPageProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  onBack: () => void
  onOpenAbout?: () => void
  focusSourceId: string | null
}

/**
 * Yöntem ve kaynaklar sayfası (/yontem; PRODUCT.md "Yöntem ve kaynaklar"; DESIGN.md §6.7).
 * Tek sütunlu, renksiz okuma düzeni; kaynak tablosu doğrudan src/data/sources.json'dan üretilir.
 */
export function MethodPage({ theme, onThemeChange, onBack, onOpenAbout, focusSourceId }: MethodPageProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null)

  useEffect(() => {
    if (focusSourceId) {
      const target = document.getElementById(`${SOURCE_ID_PREFIX}${focusSourceId}`)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        target.focus({ preventScroll: true })
        return
      }
    }
    window.scrollTo({ top: 0 })
    headingRef.current?.focus({ preventScroll: true })
  }, [focusSourceId])

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <div className={styles.topNav}>
          <button type="button" className={styles.backBtn} onClick={onBack}>
            {tr.method.backToStage}
          </button>
          {onOpenAbout ? (
            <a
              href={pathFor('about')}
              className={styles.navLink}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                onOpenAbout()
              }}
            >
              {tr.controls.aboutLink}
            </a>
          ) : null}
        </div>
        <ThemePicker theme={theme} onChange={onThemeChange} />
      </header>

      <article className={styles.article} aria-labelledby="yontem-baslik">
        <header className={styles.hero}>
          <h1 id="yontem-baslik" ref={headingRef} tabIndex={-1} className={styles.title}>
            {tr.method.pageTitle}
          </h1>
          <p className={styles.subtitle}>{tr.method.subtitle}</p>
        </header>

        <section className={styles.section} aria-labelledby="yontem-sistem">
          <h2 id="yontem-sistem" className={styles.heading}>
            {tr.method.systemTitle}
          </h2>
          <p className={styles.body}>{tr.method.systemBody}</p>
          <h3 className={styles.subHeading}>{tr.method.referencesTitle}</h3>
          <ul className={styles.list}>
            {tr.method.references.map((ref) => (
              <li key={ref.label} className={styles.listItem}>
                <strong className={styles.strong}>{ref.label}</strong>
                {ref.detail ? <span>{` — ${ref.detail}`}</span> : null}
                {ref.url ? (
                  <>
                    {' '}
                    <a className={styles.link} href={ref.url} target="_blank" rel="noreferrer">
                      {tr.method.sourceLinkLabel}
                    </a>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="yontem-mercekler">
          <h2 id="yontem-mercekler" className={styles.heading}>
            {tr.method.lensesTitle}
          </h2>
          <dl className={styles.defList}>
            {tr.method.lensesList.map((item) => (
              <div key={item.title} className={styles.defRow}>
                <dt className={styles.defTerm}>{item.title}</dt>
                <dd className={styles.defDesc}>{item.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.section} aria-labelledby="yontem-uyum">
          <h2 id="yontem-uyum" className={styles.heading}>
            {tr.method.matrixTitle}
          </h2>
          <p className={styles.body}>{tr.method.matrixIntro}</p>
          <LensMatrix />
          <p className={styles.note}>{tr.method.matrixNote}</p>
        </section>

        <section className={styles.section} aria-labelledby="yontem-yol">
          <h2 id="yontem-yol" className={styles.heading}>
            {tr.method.pathTitle}
          </h2>
          <p className={styles.body}>{tr.method.pathBody}</p>
        </section>

        <section className={styles.section} aria-labelledby="yontem-kaynaklar">
          <h2 id="yontem-kaynaklar" className={styles.heading}>
            {tr.method.sourcesTitle}
          </h2>
          <p className={styles.body}>{tr.method.sourcesIntro}</p>

          <ul className={styles.sourceList}>
            {SOURCES.map((s) => {
              const anchorId = `${SOURCE_ID_PREFIX}${s.id}`
              const highlighted = focusSourceId === s.id
              return (
                <li
                  key={s.id}
                  id={anchorId}
                  tabIndex={-1}
                  className={styles.sourceItem}
                  data-vurgulu={highlighted ? 'true' : undefined}
                >
                  <div className={styles.sourceHead}>
                    <h3 className={styles.sourceName}>{s.name}</h3>
                    <a className={styles.link} href={s.url} target="_blank" rel="noreferrer">
                      {tr.method.sourceLinkLabel}
                    </a>
                  </div>
                  <p className={styles.citation}>{s.citation}</p>
                  <dl className={styles.metaGrid}>
                    <div className={styles.metaRow}>
                      <dt>{tr.method.sourceColVersion}</dt>
                      <dd>{s.version ? `${s.version} (${s.retrieved})` : s.retrieved}</dd>
                    </div>
                    <div className={styles.metaRow}>
                      <dt>{tr.method.sourceColLicense}</dt>
                      <dd>{s.license}</dd>
                    </div>
                    <div className={styles.metaRow}>
                      <dt>{tr.method.sourceColStorage}</dt>
                      <dd>{s.stored_in_repo ? tr.method.sourceStoredYes : tr.method.sourceStoredNo}</dd>
                    </div>
                  </dl>
                  {s.license_note ? <p className={styles.note}>{s.license_note}</p> : null}
                  {s.upstream.length > 0 ? (
                    <div className={styles.upstream}>
                      <p className={styles.upstreamLabel}>{tr.method.sourceUpstreamLabel}</p>
                      <ul className={styles.upstreamList}>
                        {s.upstream.map((u) => (
                          <li key={u.name} className={styles.upstreamItem}>
                            <strong className={styles.strong}>{u.name}</strong>
                            {u.citation ? <span>{`: ${u.citation}`}</span> : null}
                            {u.note ? <span className={styles.noteInline}>{` (${u.note})`}</span> : null}
                            {u.url ? (
                              <>
                                {' '}
                                <a className={styles.link} href={u.url} target="_blank" rel="noreferrer">
                                  {tr.method.sourceLinkLabel}
                                </a>
                              </>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="yontem-sinirlamalar">
          <h2 id="yontem-sinirlamalar" className={styles.heading}>
            {tr.method.limitationsTitle}
          </h2>
          <ul className={styles.list}>
            {tr.method.limitations.map((item, idx) => (
              <li key={idx} className={styles.listItem}>
                {item}
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  )
}

export default MethodPage
