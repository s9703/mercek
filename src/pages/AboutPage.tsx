import { useEffect, useRef } from 'react'
import type { LensId } from '../App.tsx'
import rawSources from '../data/sources.json'
import { tr } from '../i18n/tr.ts'
import { DIAGONAL_PAIRS, ELEMENTS, RELATIVITY_Z_SET } from '../lib/data.ts'
import type { Theme } from '../lib/theme.ts'
import { formatNumber } from '../lib/tr.ts'
import { madelungAnomalies } from '../lenses/tower.ts'
import { ThemePicker } from '../controls/ThemePicker.tsx'
import { NeighborDiagram, ProjectionDiagram, TowerSectionDiagram } from './AboutDiagrams.tsx'
import styles from './AboutPage.module.css'
import { JOURNEYS } from '../lib/journeys.ts'
import { pathFor } from '../lib/route.ts'

const ANOMALY_COUNT = madelungAnomalies().size
const SOURCE_COUNT = (rawSources as readonly unknown[]).length

interface AboutPageProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  onBack: () => void
  onOpenLens: (lens: LensId) => void
  onOpenMethod: () => void
  onStartJourney?: (id: string) => void
}

/**
 * Hakkında sayfası (/hakkinda).
 * Mercek tasarım dilinde (DESIGN.md) asimetrik iki sütunlu editoryal monografi:
 * geliştirme amacı, bilimsel özgünlük ayrımı, beş mercek dizini ve veri dürüstlüğü ilkeleri.
 */
export function AboutPage({ theme, onThemeChange, onBack, onOpenLens, onOpenMethod, onStartJourney }: AboutPageProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  const facts = [
    { value: ELEMENTS.length, label: tr.about.facts.elements },
    { value: SOURCE_COUNT, label: tr.about.facts.sources },
    { value: ANOMALY_COUNT, label: tr.about.facts.anomalies },
    { value: RELATIVITY_Z_SET.size, label: tr.about.facts.relativity },
    { value: DIAGONAL_PAIRS.length, label: tr.about.facts.diagonals },
  ]

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <div className={styles.topNav}>
          <button type="button" className={styles.backBtn} onClick={onBack}>
            {tr.about.backToStage}
          </button>
          <a
            href={pathFor('method')}
            className={styles.navLink}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              onOpenMethod()
            }}
          >
            {tr.about.openMethod}
          </a>
        </div>
        <ThemePicker theme={theme} onChange={onThemeChange} />
      </header>

      <article className={styles.article} aria-labelledby="hakkinda-baslik">
        <header className={styles.opening}>
          <div className={styles.openingText}>
            <h1 id="hakkinda-baslik" ref={headingRef} tabIndex={-1} className={styles.title}>
              {tr.about.headline}
            </h1>
            <p className={styles.lead}>{tr.about.lead}</p>
          </div>
          <ProjectionDiagram />
        </header>

        <section className={styles.band} aria-labelledby="hakkinda-amac">
          <div className={styles.rail}>
            <h2 id="hakkinda-amac" className={styles.heading}>
              {tr.about.purposeTitle}
            </h2>
            <p className={styles.sideNote}>{tr.about.purposeSide}</p>
          </div>
          <div className={styles.main}>
            <p className={styles.body}>{tr.about.purposeBody1}</p>
            <p className={styles.body}>{tr.about.purposeBody2}</p>
          </div>
        </section>

        <section className={styles.band} aria-labelledby="hakkinda-ozgunluk">
          <div className={styles.rail}>
            <h2 id="hakkinda-ozgunluk" className={styles.heading}>
              {tr.about.originalityTitle}
            </h2>
            <p className={styles.sideNote}>{tr.about.originalitySide}</p>
          </div>
          <div className={styles.main}>
            <p className={styles.body}>{tr.about.originalityIntro}</p>
            <p className={styles.bodyStrong}>{tr.about.originalityLead}</p>

            <ol className={styles.pillarList}>
              {tr.about.pillars.map((pillar) => (
                <li key={pillar.title} className={styles.pillarItem}>
                  <div className={styles.pillarContent}>
                    <h3 className={styles.pillarTitle}>{pillar.title}</h3>
                    <p className={styles.body}>{pillar.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <TowerSectionDiagram />
            <NeighborDiagram />
          </div>
        </section>

        <section className={styles.band} aria-labelledby="hakkinda-mercekler">
          <div className={styles.rail}>
            <h2 id="hakkinda-mercekler" className={styles.heading}>
              {tr.about.lensesTitle}
            </h2>
            <p className={styles.sideNote}>{tr.about.lensesSide}</p>
          </div>
          <div className={styles.main}>
            <p className={styles.body}>{tr.about.lensesIntro}</p>
            <ul className={styles.lensList}>
              {tr.about.lensItems.map((item) => (
                <li key={item.id} className={styles.lensRow}>
                  <div className={styles.lensHead}>
                    <div className={styles.lensIdentity}>
                      <span className={styles.lensKey}>{item.key}</span>
                      <h3 className={styles.lensName}>{item.name}</h3>
                    </div>
                    <button type="button" className={styles.lensAction} onClick={() => onOpenLens(item.id)}>
                      {tr.about.openInLens}
                    </button>
                  </div>
                  <p className={styles.body}>{item.reveals}</p>
                  <p className={styles.lensTradeOff}>{item.tradesOff}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {onStartJourney ? (
          <section className={styles.band} aria-labelledby="hakkinda-kesifler">
            <div className={styles.rail}>
              <h2 id="hakkinda-kesifler" className={styles.heading}>
                {tr.journeys.menuLabel}
              </h2>
            </div>
            <div className={styles.main}>
              <ul className={styles.lensList}>
                {JOURNEYS.map((j, idx) => (
                  <li key={j.id} className={styles.lensRow}>
                    <div className={styles.lensHead}>
                      <div className={styles.lensIdentity}>
                        <span className={styles.lensKey}>{idx + 1}</span>
                        <h3 className={styles.lensName}>{j.title}</h3>
                      </div>
                      <button type="button" className={styles.lensAction} onClick={() => onStartJourney(j.id)}>
                        {tr.about.openInLens}
                      </button>
                    </div>
                    <p className={styles.body}>{j.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <section className={styles.band} aria-labelledby="hakkinda-durustluk">
          <div className={styles.rail}>
            <h2 id="hakkinda-durustluk" className={styles.heading}>
              {tr.about.rigorTitle}
            </h2>
            <p className={styles.sideNote}>{tr.about.rigorSide}</p>
          </div>
          <div className={styles.main}>
            <p className={styles.body}>{tr.about.rigorIntro}</p>

            <figure className={styles.figure} aria-label={tr.about.specimenAria}>
              <ul className={styles.specimenGrid}>
                {tr.about.specimens.map((s) => (
                  <li key={s.kind} className={styles.specimenItem}>
                    <div className={styles.specimenTile} data-durum={s.kind} aria-hidden="true">
                      <span className={styles.specimenZ}>{s.z}</span>
                      <span className={styles.specimenSymbol} translate="no">
                        {s.symbol}
                      </span>
                      <span className={styles.specimenName}>{s.name}</span>
                    </div>
                    <div className={styles.specimenMeta}>
                      <span className={styles.specimenState}>{s.state}</span>
                      <span className={styles.specimenNote}>{s.note}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <figcaption className={styles.figcaption}>{tr.about.specimenCaption}</figcaption>
            </figure>

            <dl className={styles.ruleList}>
              {tr.about.rigorRules.map((rule) => (
                <div key={rule.title} className={styles.ruleRow}>
                  <dt className={styles.ruleTerm}>{rule.title}</dt>
                  <dd className={styles.ruleDesc}>{rule.body}</dd>
                </div>
              ))}
            </dl>

            <div className={styles.factsBlock}>
              <h3 className={styles.factsHeading}>{tr.about.factsTitle}</h3>
              <dl className={styles.factsList}>
                {facts.map((fact) => (
                  <div key={fact.label} className={styles.factRow}>
                    <dt className={styles.factLabel}>{fact.label}</dt>
                    <dd className={styles.factValue}>{formatNumber(fact.value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <footer className={styles.footer}>
          <p className={styles.footerText}>{tr.about.footerPrompt}</p>
          <div className={styles.footerActions}>
            <button type="button" className={styles.backBtn} onClick={onBack}>
              {tr.about.backToStage}
            </button>
            <a
              href={pathFor('method')}
              className={styles.navLink}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                onOpenMethod()
              }}
            >
              {tr.about.openMethod}
            </a>
          </div>
        </footer>
      </article>
    </div>
  )
}

export default AboutPage
