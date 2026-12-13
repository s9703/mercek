import { forwardRef, useEffect, useRef, type ReactNode } from 'react'
import { tr } from '../i18n/tr.ts'
import type { IsoBridgeResult } from '../lib/bridges.ts'
import type { ElementComparison } from '../lib/compare.ts'
import { ELEMENTS_BY_Z, PROPERTIES, type ElementRecord } from '../lib/data.ts'
import { NBSP, formatNumber, trSentence, trUpper } from '../lib/tr.ts'
import type { NeighborView } from './useNeighbors.ts'
import { configParts, formatPanelValue, sentenceCase, sourceInfo, statusNote } from './format.ts'
import { ComparePanel } from './ComparePanel.tsx'
import { DiagonalSection } from './DiagonalSection.tsx'
import { OrbitalBoxes, OrbitalShape, ShellDiagram } from './ElectronDiagrams.tsx'
import { IsotopeStrip } from './IsotopeStrip.tsx'
import { RelativitySection } from './RelativitySection.tsx'
import styles from './Inspector.module.css'

export type InspectorLens = 'tower' | 'property' | 'similarity' | 'classic' | 'lines'

interface InspectorProps {
  element: ElementRecord
  lens: InspectorLens
  lensName: string
  anomaly: boolean
  showEstimates?: boolean
  neighbors: NeighborView | null
  bridges?: IsoBridgeResult | null
  comparison?: ElementComparison | null
  comparePicking?: boolean
  onStartCompare?: () => void
  onSwapCompare?: () => void
  onExitCompare?: () => void
  onClose: () => void
  onSelect: (z: number) => void
  onOpenSource?: (sourceId: string) => void
}

const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
}

function sup(n: number): string {
  return String(n)
    .split('')
    .map((c) => SUPERSCRIPT[c] ?? c)
    .join('')
}

function Configuration({ text }: { text: string }) {
  return (
    <span className={styles.config} translate="no">
      {configParts(text).map((p, i) =>
        p.kind === 'core' ? (
          <span key={i}>{p.text}</span>
        ) : (
          <span key={i}>
            {p.n}
            {p.letter}
            <sup>{p.electrons}</sup>
          </span>
        ),
      )}
    </span>
  )
}

function Row({ label, children, note }: { label: string; children: ReactNode; note?: ReactNode }) {
  return (
    <div className={styles.row}>
      <dt>{label}</dt>
      <dd>
        <span>{children}</span>
        {note ? <span className={styles.note}>{note}</span> : null}
      </dd>
    </div>
  )
}

function formatBridgeDelta(delta: number, unit: string | null): string {
  const sign = delta > 0 ? '+' : delta < 0 ? '−' : ''
  const abs = Math.abs(delta)
  const text = formatNumber(abs, { maximumFractionDigits: abs < 1 ? 3 : 1 })
  return unit ? `${tr.bridges.deltaPrefix}${NBSP}${sign}${text}${NBSP}${unit}` : `${tr.bridges.deltaPrefix}${NBSP}${sign}${text}`
}

/**
 * Sağdan açılan inceleme paneli (tek teknik standart; karşılaştırma ve eş-değer köprüleri dahil).
 * Panel başlığı odak alır (tabIndex -1); kapanınca odak sahnedeki kutuya döner (App).
 */
export const Inspector = forwardRef<HTMLHeadingElement, InspectorProps>(function Inspector(
  {
    element,
    lens,
    lensName,
    anomaly,
    showEstimates = false,
    neighbors,
    bridges = null,
    comparison = null,
    comparePicking = false,
    onStartCompare,
    onSwapCompare,
    onExitCompare,
    onClose,
    onSelect,
    onOpenSource,
  },
  headingRef,
) {
  const econf = element.electron_configuration
  const mass = element.properties.atomic_mass
  const iso = element.reference_isotope
  const diff = neighbors?.diff ?? null
  const states = diff?.overlap
    ? [
        ...diff.kept.map((z) => ({ z, state: 'kept' as const })),
        ...diff.added.map((z) => ({ z, state: 'added' as const })),
        ...diff.lost.map((z) => ({ z, state: 'lost' as const })),
      ]
    : (diff?.kept ?? []).map((z) => ({ z, state: null }))

  const internalHeadingRef = useRef<HTMLHeadingElement | null>(null)
  useEffect(() => {
    internalHeadingRef.current?.focus({ preventScroll: true })
  }, [])
  const setHeadingRef = (node: HTMLHeadingElement | null) => {
    internalHeadingRef.current = node
    if (typeof headingRef === 'function') headingRef(node)
    else if (headingRef) headingRef.current = node
  }

  if (comparison && onSwapCompare && onExitCompare) {
    return (
      <aside className={styles.drawer} aria-labelledby="inceleme-baslik" data-inceleme="">
        <ComparePanel
          comparison={comparison}
          showEstimates={showEstimates}
          headingRef={setHeadingRef}
          onSwap={onSwapCompare}
          onExitCompare={onExitCompare}
          onClose={onClose}
          onSelectSingle={(z) => {
            onExitCompare()
            onSelect(z)
          }}
        />
      </aside>
    )
  }

  return (
    <aside className={styles.drawer} aria-labelledby="inceleme-baslik" data-inceleme="">
      <header className={styles.header}>
        <div className={styles.title}>
          <span className={styles.symbol} translate="no">
            {element.symbol}
          </span>
          <h2 id="inceleme-baslik" ref={setHeadingRef} tabIndex={-1} className={styles.name}>
            {element.name_tr}
          </h2>
          <span className={styles.ordinal}>
            {element.z}
            {tr.inspector.ordinalSuffix}
          </span>
        </div>
        <div className={styles.headerActions}>
          {onStartCompare ? (
            <button
              type="button"
              className={styles.close}
              aria-pressed={comparePicking}
              onClick={onStartCompare}
            >
              {comparePicking ? tr.compare.buttonActive : tr.compare.button}
            </button>
          ) : null}
          <button type="button" className={styles.close} onClick={onClose}>
            {tr.inspector.close}
          </button>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="inceleme-kimlik">
        <h3 id="inceleme-kimlik">{tr.inspector.identity}</h3>
        <dl className={styles.list}>
          <Row label={tr.inspector.atomicNumber}>{element.z}</Row>
          <Row
            label={tr.inspector.atomicMass}
            note={
              mass.value === null && iso
                ? trSentence(`${tr.inspector.noStandardWeight}; ${tr.inspector.referenceIsotope} ${sup(iso.mass_number)}${element.symbol}`)
                : mass.value === null
                  ? trSentence(tr.inspector.noStandardWeight)
                  : (() => {
                      const src = sourceInfo(mass.source)
                      return (
                        <>
                          {tr.inspector.sourcePrefix}{' '}
                          {onOpenSource ? (
                            <a
                              href={`/yontem#kaynak-${mass.source}`}
                              title={src.title}
                              onClick={(e) => {
                                e.preventDefault()
                                onOpenSource(mass.source)
                              }}
                            >
                              {src.name}
                            </a>
                          ) : (
                            src.name
                          )}
                        </>
                      )
                    })()
            }
          >
            {mass.value === null
              ? tr.element.noDataDash
              : element.precision?.atomic_mass !== undefined
                ? formatNumber(mass.value, {
                    minimumFractionDigits: element.precision.atomic_mass,
                    maximumFractionDigits: element.precision.atomic_mass,
                  })
                : formatNumber(mass.value, { maximumFractionDigits: 6 })}
          </Row>
          <Row label={tr.inspector.category}>{trSentence(tr.categorySingular[element.category.code])}</Row>
          <Row label={tr.inspector.block}>
            {trUpper(element.block)}
            {tr.inspector.blockSuffix}
          </Row>
          <Row label={tr.inspector.group}>{element.group ?? tr.element.noDataDash}</Row>
          <Row label={tr.inspector.period}>{element.period}</Row>
          <Row
            label={tr.inspector.discoveryYear}
            note={(() => {
              const src = sourceInfo(element.discovery.source)
              const srcLink = onOpenSource ? (
                <a
                  href={`/yontem#kaynak-${element.discovery.source}`}
                  title={src.title}
                  onClick={(e) => {
                    e.preventDefault()
                    onOpenSource(element.discovery.source)
                  }}
                >
                  {src.name}
                </a>
              ) : (
                src.name
              )
              return (
                <>
                  {element.discovery.note_tr ? <span data-kesif-not="">{element.discovery.note_tr} </span> : null}
                  {tr.inspector.sourcePrefix} {srcLink}
                </>
              )
            })()}
          >
            <span data-kesif-yili="">
              {element.discovery.ancient || element.discovery.year === null
                ? tr.inspector.discoveryAncient
                : String(element.discovery.year)}
            </span>
          </Row>
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="inceleme-dizilim">
        <h3 id="inceleme-dizilim">{tr.inspector.configuration}</h3>
        <p className={styles.configLine}>
          <Configuration text={econf.shorthand} />
        </p>
        {econf.full !== econf.shorthand ? (
          <p className={styles.configFull}>
            <span className={styles.note}>{tr.inspector.configurationFull}</span> <Configuration text={econf.full} />
          </p>
        ) : null}
        {anomaly ? <p className={styles.remark}>{tr.inspector.anomaly}</p> : null}
        {econf.status === 'calculated' ? <p className={styles.remark}>{tr.inspector.configurationCalculated}</p> : null}
        {econf.note === 'sato2015_relativistic_7p1' ? (
          <p className={styles.remark}>{tr.inspector.lrConfigNote}</p>
        ) : null}
      </section>

      <section className={styles.section} aria-labelledby="inceleme-kabuk">
        <h3 id="inceleme-kabuk">{tr.inspector.shells}</h3>
        <ShellDiagram element={element} />
      </section>

      <section className={styles.section} aria-labelledby="inceleme-kutu">
        <h3 id="inceleme-kutu">{tr.inspector.boxes}</h3>
        <OrbitalBoxes element={element} />
      </section>

      <section className={styles.section} aria-labelledby="inceleme-orbital">
        <h3 id="inceleme-orbital">{tr.inspector.orbitalShape}</h3>
        <OrbitalShape element={element} />
      </section>

      <section className={styles.section} aria-labelledby="inceleme-izotop">
        <h3 id="inceleme-izotop">{tr.inspector.isotopes}</h3>
        <IsotopeStrip element={element} onOpenSource={onOpenSource} />
      </section>

      <RelativitySection element={element} onOpenSource={onOpenSource} />

      <section className={styles.section} aria-labelledby="inceleme-ozellik">
        <h3 id="inceleme-ozellik">{tr.inspector.properties}</h3>
        <dl className={styles.list}>
          {PROPERTIES.filter((p) => p.id !== 'atomic_mass').map((p) => {
            const val = element.properties[p.id]
            const status = statusNote(val, showEstimates)
            const source = val.value !== null ? sourceInfo(val.source) : null
            const sourceEl = source ? (
              onOpenSource ? (
                <a
                  href={`/yontem#kaynak-${val.source}`}
                  title={source.title}
                  onClick={(e) => {
                    e.preventDefault()
                    onOpenSource(val.source)
                  }}
                >
                  {source.name}
                </a>
              ) : source.url ? (
                <a href={source.url} title={source.title} target="_blank" rel="noreferrer">
                  {source.name}
                </a>
              ) : (
                source.name
              )
            ) : null
            return (
              <Row
                key={p.id}
                label={sentenceCase(tr.properties[p.id])}
                note={
                  status || sourceEl ? (
                    <>
                      {status ? trSentence(status) : null}
                      {status && sourceEl ? '; ' : null}
                      {sourceEl}
                    </>
                  ) : null
                }
              >
                <span data-ozellik={p.id}>
                  {formatPanelValue(val, showEstimates, element.precision?.[p.id])}
                </span>
              </Row>
            )
          })}
        </dl>
      </section>

      {bridges ? (
        <section className={styles.section} aria-labelledby="inceleme-kopru" data-kopru-panel="">
          <h3 id="inceleme-kopru">{tr.bridges.panelTitle}</h3>
          <p className={styles.remark}>
            {`${tr.bridges.metricPrefix} ${trSentence(tr.properties[bridges.property])}. ${tr.bridges.bandNote}`}
          </p>
          {bridges.sourceValue === null ? (
            <p className={styles.remark}>{tr.bridges.missingSource}</p>
          ) : bridges.matches.length === 0 ? (
            <p className={styles.remark}>{tr.bridges.noMatches}</p>
          ) : (
            <ul className={styles.neighbors}>
              {bridges.matches.map((m) => {
                const target = ELEMENTS_BY_Z.get(m.z)
                if (!target) return null
                return (
                  <li key={m.z} data-kopru-liste={m.z}>
                    <button type="button" className={styles.neighbor} onClick={() => onSelect(m.z)}>
                      <span className={styles.neighborSymbol} translate="no">
                        {target.symbol}
                      </span>
                      <span>{target.name_tr}</span>
                    </button>
                    <span className={styles.bridgeMeta}>{formatBridgeDelta(m.delta, m.unit)}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      ) : null}

      <section className={styles.section} aria-labelledby="inceleme-komsu">
        <h3 id="inceleme-komsu">
          {tr.inspector.neighbors}{' '}
          <span className={styles.headingNote}>
            ({lensName} {tr.inspector.neighborsIn})
          </span>
        </h3>
        <p className={styles.remark}>{tr.inspector.neighborRule[lens]}</p>
        {diff?.overlap ? (
          <p className={styles.overlap} data-ortusme={`${diff.overlap.kept}/${diff.overlap.previous}`}>
            {tr.inspector.overlap}: {diff.overlap.kept}/{diff.overlap.previous}
            <span className={styles.note}> ({tr.inspector.overlapNote})</span>
          </p>
        ) : null}
        {states.length === 0 ? (
          <p className={styles.remark}>{tr.inspector.noNeighbors}</p>
        ) : (
          <ul className={styles.neighbors}>
            {states.map(({ z, state }) => {
              const n = ELEMENTS_BY_Z.get(z)
              if (!n) return null
              return (
                <li key={z} data-komsu-liste={state ?? 'plain'}>
                  <button type="button" className={styles.neighbor} onClick={() => onSelect(z)}>
                    <span className={styles.neighborSymbol} translate="no">
                      {n.symbol}
                    </span>
                    <span>{n.name_tr}</span>
                  </button>
                  {state ? (
                    <span className={styles.state} data-durum={state}>
                      <svg className={styles.stateSample} viewBox="0 0 20 6" aria-hidden="true">
                        <line x1="2" y1="3" x2="18" y2="3" className={styles[`line_${state}`]} />
                      </svg>
                      {trSentence(tr.inspector.neighborState[state])}
                    </span>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <DiagonalSection element={element} onSelect={onSelect} onOpenSource={onOpenSource} />
    </aside>
  )
})

export default Inspector
