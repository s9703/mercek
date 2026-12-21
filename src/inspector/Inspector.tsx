import {
  forwardRef,
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { tr } from '../i18n/tr.ts'
import type { IsoBridgeResult } from '../lib/bridges.ts'
import type { ElementComparison } from '../lib/compare.ts'
import { ELEMENTS_BY_Z, PROPERTIES, type ElementRecord, type PropertyId } from '../lib/data.ts'
import { NBSP, formatNumber, trSentence } from '../lib/tr.ts'
import type { NeighborView } from './useNeighbors.ts'
import { configParts, formatPanelValue, sentenceCase, shellCountsText, sourceInfo, statusNote } from './format.ts'
import { ComparePanel } from './ComparePanel.tsx'
import type { NeighborPathView } from '../lib/neighborPath.ts'
import { DiagonalSection } from './DiagonalSection.tsx'
import { OrbitalBoxes, OrbitalShape, ShellDiagram } from './ElectronDiagrams.tsx'
import { IsotopeStrip } from './IsotopeStrip.tsx'
import { RelativitySection } from './RelativitySection.tsx'
import styles from './Inspector.module.css'
import { sourceHref } from '../lib/route.ts'

const SpectrumStrip = lazy(() => import('./SpectrumStrip.tsx'))
const SPECTRUM_SECTION_ID = 'tayf' as const

export type InspectorLens = 'tower' | 'property' | 'similarity' | 'classic' | 'lines'

type SheetDetent = 'peek' | 'full'

interface InspectorProps {
  element: ElementRecord
  lens: InspectorLens
  lensName: string
  anomaly: boolean
  showEstimates?: boolean
  mobileSheet?: boolean
  neighbors: NeighborView | null
  /** Benzerlik haritasında yakın görünen ama komşu sayılmayan elementler; başka mercekte null */
  mapNear?: readonly number[] | null
  bridges?: IsoBridgeResult | null
  comparison?: ElementComparison | null
  /** Karşılaştırmada komşuluk yolu: sahnedeki yol ve her mercekte adım sayısı */
  neighborPaths?: NeighborPathView<InspectorLens> | null
  comparePicking?: boolean
  onStartCompare?: () => void
  onSwapCompare?: () => void
  onExitCompare?: () => void
  onClose: () => void
  onSelect: (z: number) => void
  onOpenSource?: (sourceId: string) => void
  onCopyLink?: () => void
  linkCopied?: boolean
  /** Mobilde yarı açık alt sayfanın yüksekliği (px); sahne bunun üstüne sığdırılır. Kapanınca 0. */
  onSheetHeightChange?: (height: number) => void
}

/** Mobilde yarı açık sayfada gösterilen üç temel özellik: periyodik eğilimlerin klasik üçlüsü. */
const PEEK_PROPERTIES: readonly PropertyId[] = ['atomic_radius', 'ionization_energy_1', 'en_pauling']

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

function ChevronLeftIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <polyline points="7.5,2.5 4,6 7.5,9.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <polyline points="4.5,2.5 8,6 4.5,9.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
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

type SectionId = 'dizilim' | 'kutu' | 'komsu' | 'ozellik' | 'tayf'

const COLLAPSED_STORAGE_KEY = 'mercek-panel-kapali'
const VALID_SECTIONS: ReadonlySet<string> = new Set<SectionId>(['dizilim', 'kutu', 'komsu', 'ozellik', 'tayf'])

function readCollapsedSections(): Set<SectionId> {
  try {
    const raw = window.sessionStorage.getItem(COLLAPSED_STORAGE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((item): item is SectionId => typeof item === 'string' && VALID_SECTIONS.has(item)))
  } catch {
    return new Set()
  }
}

function writeCollapsedSections(next: ReadonlySet<SectionId>): void {
  try {
    window.sessionStorage.setItem(COLLAPSED_STORAGE_KEY, JSON.stringify([...next]))
  } catch {
    // Oturum deposu kapalıysa sessizce devam et.
  }
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg className={styles.sectionChevron} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <polyline
        points={open ? '3,7.5 6,4.5 9,7.5' : '3,4.5 6,7.5 9,4.5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Katlanabilir panel bölümü: başlık bir düğmedir (aria-expanded), içerik kapalıyken gizlenir. */
function Section({
  id,
  title,
  note,
  closed,
  onToggle,
  children,
}: {
  id: SectionId
  title: string
  note?: string
  /** Katlanmış bölümler */
  closed: ReadonlySet<SectionId>
  onToggle: (id: SectionId) => void
  children: ReactNode
}) {
  const open = !closed.has(id)
  const headingId = `inceleme-${id}`
  const bodyId = `inceleme-${id}-icerik`
  return (
    <section className={styles.section} aria-labelledby={headingId} data-bolum={id}>
      <h3 className={styles.sectionHeading}>
        <button
          type="button"
          id={headingId}
          className={styles.sectionToggle}
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => onToggle(id)}
        >
          <span>
            {title}
            {note ? <span className={styles.headingNote}> {note}</span> : null}
          </span>
          <ChevronIcon open={open} />
        </button>
      </h3>
      <div id={bodyId} hidden={!open}>
        {children}
      </div>
    </section>
  )
}

interface SheetDragState {
  pointerId: number
  startY: number
  startHeight: number
  startTime: number
  lastY: number
}

/**
 * Sağdan açılan inceleme paneli (masaüstü) veya iki duraklı sürüklenebilir alt sayfa (mobil ≤ 860 px).
 * Panel başlığı odak alır (tabIndex -1); kapanınca odak sahnedeki kutuya döner (App).
 */
export const Inspector = forwardRef<HTMLHeadingElement, InspectorProps>(function Inspector(
  {
    element,
    lens,
    lensName,
    anomaly,
    showEstimates = false,
    mobileSheet = false,
    neighbors,
    mapNear = null,
    bridges = null,
    comparison = null,
    neighborPaths = null,
    comparePicking = false,
    onStartCompare,
    onSwapCompare,
    onExitCompare,
    onClose,
    onSelect,
    onOpenSource,
    onCopyLink,
    linkCopied = false,
    onSheetHeightChange,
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

  const [closedSections, setClosedSections] = useState<ReadonlySet<SectionId>>(() => readCollapsedSections())
  const toggleSection = (id: SectionId) => {
    setClosedSections((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      writeCollapsedSections(next)
      return next
    })
  }

  const [detent, setDetent] = useState<SheetDetent>('peek')
  const [dragging, setDragging] = useState(false)
  const drawerRef = useRef<HTMLElement | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<SheetDragState | null>(null)

  const internalHeadingRef = useRef<HTMLHeadingElement | null>(null)
  useEffect(() => {
    internalHeadingRef.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [element.z, comparison])

  const setHeadingRef = (node: HTMLHeadingElement | null) => {
    internalHeadingRef.current = node
    if (typeof headingRef === 'function') headingRef(node)
    else if (headingRef) headingRef.current = node
  }

  const handleDragStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!mobileSheet) return
    if ((event.target as HTMLElement | null)?.closest('button')) return
    const aside = drawerRef.current
    if (!aside) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startHeight: aside.getBoundingClientRect().height,
      startTime: performance.now(),
      lastY: event.clientY,
    }
    setDragging(true)
  }

  const handleDragMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    const aside = drawerRef.current
    if (!d || d.pointerId !== event.pointerId || !aside) return
    d.lastY = event.clientY
    const dy = event.clientY - d.startY
    const vh = window.innerHeight
    const maxH = vh * 0.92
    if (detent === 'peek' && dy > 0) {
      // Kapatma sürüklemesi: yalnızca GPU transform ile aşağı kaydır.
      aside.style.height = ''
      aside.style.transform = `translate3d(0, ${Math.round(dy)}px, 0)`
    } else {
      aside.style.transform = ''
      const nextH = Math.max(140, Math.min(maxH, d.startHeight - dy))
      aside.style.height = `${Math.round(nextH)}px`
    }
  }

  const handleDragEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current
    const aside = drawerRef.current
    if (!d || d.pointerId !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    const dy = event.clientY - d.startY
    const dt = Math.max(16, performance.now() - d.startTime)
    const velocity = dy / dt
    dragRef.current = null
    setDragging(false)
    if (aside) {
      aside.style.height = ''
      aside.style.transform = ''
    }
    if (detent === 'peek') {
      if (dy < -52 || velocity < -0.45) {
        setDetent('full')
      } else if (dy > 84 || velocity > 0.55) {
        onClose()
      }
    } else {
      if (dy > 260 || (dy > 130 && velocity > 0.75)) {
        onClose()
      } else if (dy > 58 || velocity > 0.45) {
        setDetent('peek')
      }
    }
  }

  // Yarı açık sayfanın yüksekliği sahneye bildirilir (sürüklerken değil; tam açıkken son yarı açık değer kalır).
  useLayoutEffect(() => {
    const el = drawerRef.current
    if (!mobileSheet || detent !== 'peek' || !el || !onSheetHeightChange) return
    const report = () => {
      if (dragRef.current === null) onSheetHeightChange(Math.round(el.getBoundingClientRect().height))
    }
    report()
    const observer = new ResizeObserver(report)
    observer.observe(el)
    return () => observer.disconnect()
  }, [mobileSheet, detent, onSheetHeightChange])
  useEffect(() => () => onSheetHeightChange?.(0), [onSheetHeightChange])

  const toggleDetent = () => {
    setDetent((prev) => (prev === 'peek' ? 'full' : 'peek'))
  }

  const drawerClass = mobileSheet
    ? `${styles.drawer} ${styles.sheet} ${detent === 'full' ? styles.sheetFull : styles.sheetPeek} ${dragging ? styles.sheetDragging : ''}`
    : styles.drawer

  const sheetHandleBar = mobileSheet ? (
    <div
      className={styles.sheetBar}
      onPointerDown={handleDragStart}
      onPointerMove={handleDragMove}
      onPointerUp={handleDragEnd}
      onPointerCancel={handleDragEnd}
      aria-label={tr.mobile.dragSheetAria}
    >
      <div className={styles.sheetStepGroup}>
        {!comparison ? (
          <>
            <button
              type="button"
              className={styles.sheetStepBtn}
              aria-label={tr.mobile.prevElement}
              disabled={element.z <= 1}
              onClick={() => onSelect(element.z - 1)}
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              className={styles.sheetStepBtn}
              aria-label={tr.mobile.nextElement}
              disabled={element.z >= 118}
              onClick={() => onSelect(element.z + 1)}
            >
              <ChevronRightIcon />
            </button>
          </>
        ) : null}
      </div>
      <span className={styles.sheetGrabber} aria-hidden="true" />
      <button type="button" className={styles.sheetDetentBtn} onClick={toggleDetent}>
        {detent === 'peek' ? tr.mobile.expandSheet : tr.mobile.collapseSheet}
      </button>
    </div>
  ) : null

  if (comparison && onSwapCompare && onExitCompare) {
    const compareContent = (
      <ComparePanel
        comparison={comparison}
        neighborPaths={neighborPaths}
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
    )
    return (
      <aside ref={drawerRef} className={drawerClass} aria-labelledby="inceleme-baslik" data-inceleme="">
        {sheetHandleBar}
        {mobileSheet ? (
          <div ref={scrollRef} className={styles.sheetScroll}>
            {compareContent}
          </div>
        ) : (
          compareContent
        )}
      </aside>
    )
  }

  const sourceLink = (sourceId: string) => {
    const src = sourceInfo(sourceId)
    return onOpenSource ? (
      <a
        href={sourceHref(sourceId)}
        title={src.title}
        onClick={(e) => {
          e.preventDefault()
          onOpenSource(sourceId)
        }}
      >
        {src.name}
      </a>
    ) : src.url ? (
      <a href={src.url} title={src.title} target="_blank" rel="noreferrer">
        {src.name}
      </a>
    ) : (
      src.name
    )
  }

  const propertyRow = (id: PropertyId) => {
    const val = element.properties[id]
    const status = statusNote(val, showEstimates)
    const sourceEl = val.value !== null ? sourceLink(val.source) : null
    return (
      <Row
        key={id}
        label={sentenceCase(tr.properties[id])}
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
        <span data-ozellik={id}>{formatPanelValue(val, showEstimates, element.precision?.[id])}</span>
      </Row>
    )
  }

  const isIupacBracket = mass.value === null && iso !== null
  const massValue =
    mass.value === null
      ? iso
        ? `[${iso.mass_number}]`
        : tr.element.noDataDash
      : element.precision?.atomic_mass !== undefined
        ? formatNumber(mass.value, {
            minimumFractionDigits: element.precision.atomic_mass,
            maximumFractionDigits: element.precision.atomic_mass,
          })
        : formatNumber(mass.value, { maximumFractionDigits: 6 })

  // Başlık: sembol, ad, sıra; altında kategori, blok ve periyot ayrı etiketli satırlarda (nokta ayraçlı tek satır değil).
  const header = (
    <header
      className={styles.header}
      // Etiket şeridi kategorinin çizgi rengini taşır (DESIGN.md §6.3); renk token'dan gelir.
      style={{ '--serit-renk': `var(--kat-${element.category.code}-cizgi)` } as CSSProperties}
    >
      <div className={styles.headerTop}>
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
        <button type="button" className={styles.close} onClick={onClose}>
          {tr.inspector.close}
        </button>
      </div>
      <div className={styles.headerFacts}>
        <dl className={styles.facts} data-ozet-satirlari="">
          <div>
            <dt>{tr.inspector.category}</dt>
            <dd>{trSentence(tr.categorySingular[element.category.code])}</dd>
          </div>
          <div>
            <dt>{tr.inspector.block}</dt>
            <dd translate="no">{element.block}</dd>
          </div>
          <div>
            <dt>{tr.inspector.period}</dt>
            <dd>{element.period}</dd>
          </div>
        </dl>
        <div className={styles.headerActions}>
          {onCopyLink ? (
            <button type="button" className={styles.close} onClick={onCopyLink} aria-label={tr.share.copyLinkAria}>
              {linkCopied ? tr.share.copied : tr.share.copyLink}
            </button>
          ) : null}
          {onStartCompare ? (
            <button type="button" className={styles.close} aria-pressed={comparePicking} onClick={onStartCompare}>
              {comparePicking ? tr.compare.buttonActive : tr.compare.button}
            </button>
          ) : null}
        </div>
      </div>
    </header>
  )

  const peekContent = (
    <>
      {header}
      <dl className={styles.peekGrid} aria-label={tr.inspector.keyProperties} data-temel-ozellikler="">
        {PEEK_PROPERTIES.map((id) => {
          const val = element.properties[id]
          const status = statusNote(val, showEstimates)
          return (
            <div key={id}>
              <dt>{sentenceCase(tr.properties[id])}</dt>
              <dd className={styles.peekValue}>
                <span data-ozellik={id}>{formatPanelValue(val, showEstimates, element.precision?.[id])}</span>
              </dd>
              <dd className={styles.note}>
                {status ? trSentence(status) : null}
                {status && val.value !== null ? '; ' : null}
                {val.value !== null ? sourceLink(val.source) : null}
              </dd>
            </div>
          )
        })}
      </dl>
    </>
  )

  const singleContent = (
    <>
      {header}

      <Section id="dizilim" title={tr.inspector.configuration} closed={closedSections} onToggle={toggleSection}>
        <div className={styles.configGrid}>
          <div className={styles.configText}>
            <p className={styles.configLine}>
              <Configuration text={econf.shorthand} />
            </p>
            {econf.full !== econf.shorthand ? (
              <p className={styles.configFull}>
                <span className={styles.note}>{tr.inspector.configurationFull}</span> <Configuration text={econf.full} />
              </p>
            ) : null}
            <p className={styles.remark} data-kabuk-sayilari="">
              {shellCountsText(element)}
            </p>
          </div>
          <ShellDiagram element={element} compact />
        </div>
        {anomaly ? <p className={styles.remark}>{tr.inspector.anomaly}</p> : null}
        {econf.status === 'calculated' ? <p className={styles.remark}>{tr.inspector.configurationCalculated}</p> : null}
        {econf.note === 'sato2015_relativistic_7p1' ? <p className={styles.remark}>{tr.inspector.lrConfigNote}</p> : null}
      </Section>

      <Section id="kutu" title={tr.inspector.boxes} closed={closedSections} onToggle={toggleSection}>
        <OrbitalBoxes element={element} />
      </Section>

      <Section
        id="komsu"
        title={tr.inspector.neighbors}
        note={`(${tr.inspector.neighborsIn} ${lensName})`}
        closed={closedSections}
        onToggle={toggleSection}
      >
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
                  <button
                    type="button"
                    className={styles.neighbor}
                    onClick={() => onSelect(z)}
                  >
                    <span className={styles.neighborSymbol} translate="no">
                      {n.symbol}
                    </span>{' '}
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
        {mapNear && mapNear.length > 0 ? (
          <div data-harita-yakin="">
            <p className={styles.remark}>{tr.inspector.mapNearNote}</p>
            <ul className={styles.neighbors}>
              {mapNear.map((z) => {
                const n = ELEMENTS_BY_Z.get(z)
                if (!n) return null
                return (
                  <li key={z} data-komsu-liste="mapNear">
                    <button type="button" className={styles.neighbor} onClick={() => onSelect(z)}>
                      <span className={styles.neighborSymbol} translate="no">
                        {n.symbol}
                      </span>{' '}
                      <span>{n.name_tr}</span>
                    </button>
                    <span className={styles.state} data-durum="mapNear">
                      <svg className={styles.stateSample} viewBox="0 0 20 6" aria-hidden="true">
                        <line x1="2" y1="3" x2="18" y2="3" className={styles.line_mapNear} />
                      </svg>
                      {trSentence(tr.inspector.mapNearState)}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}
      </Section>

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
                    <button
                      type="button"
                      className={styles.neighbor}
                      onClick={() => onSelect(m.z)}
                    >
                      <span className={styles.neighborSymbol} translate="no">
                        {target.symbol}
                      </span>{' '}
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

      <Section id="ozellik" title={tr.inspector.keyProperties} closed={closedSections} onToggle={toggleSection}>
        <dl className={styles.list}>{PROPERTIES.filter((p) => p.id !== 'atomic_mass').map((p) => propertyRow(p.id))}</dl>
      </Section>

      <RelativitySection element={element} onOpenSource={onOpenSource} />

      <section className={styles.section} aria-labelledby="inceleme-kimlik">
        <h3 id="inceleme-kimlik">{tr.inspector.identity}</h3>
        <dl className={styles.list}>
          <Row label={tr.inspector.atomicNumber}>{element.z}</Row>
          <Row
            label={tr.inspector.atomicMass}
            note={
              isIupacBracket && iso
                ? `${tr.inspector.iupacBracketNote} (${sup(iso.mass_number)}${element.symbol})`
                : mass.value === null
                  ? trSentence(tr.inspector.noStandardWeight)
                  : (
                      <>
                        {tr.inspector.sourcePrefix} {sourceLink(mass.source)}
                      </>
                    )
            }
          >
            <span data-atom-kutlesi="">{massValue}</span>
          </Row>
          <Row label={tr.inspector.group}>{element.group ?? tr.element.noDataDash}</Row>
          <Row
            label={tr.inspector.discoveryYear}
            note={
              <>
                {element.discovery.note_tr ? <span data-kesif-not="">{element.discovery.note_tr} </span> : null}
                {tr.inspector.sourcePrefix} {sourceLink(element.discovery.source)}
              </>
            }
          >
            <span data-kesif-yili="">
              {element.discovery.ancient || element.discovery.year === null
                ? tr.inspector.discoveryAncient
                : String(element.discovery.year)}
            </span>
          </Row>
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="inceleme-orbital">
        <h3 id="inceleme-orbital">{tr.inspector.orbitalShape}</h3>
        <OrbitalShape element={element} />
      </section>

      <Section id={SPECTRUM_SECTION_ID} title={tr.inspector.spectrumTitle} closed={closedSections} onToggle={toggleSection}>
        {!closedSections.has(SPECTRUM_SECTION_ID) ? (
          <Suspense fallback={<p className={styles.remark}>{tr.inspector.spectrumLoading}</p>}>
            <SpectrumStrip z={element.z} onOpenSource={onOpenSource} />
          </Suspense>
        ) : null}
      </Section>

      <section className={styles.section} aria-labelledby="inceleme-izotop">
        <h3 id="inceleme-izotop">{tr.inspector.isotopes}</h3>
        <IsotopeStrip element={element} onOpenSource={onOpenSource} />
      </section>

      <DiagonalSection element={element} onSelect={onSelect} onOpenSource={onOpenSource} />
    </>
  )

  return (
    <aside ref={drawerRef} className={drawerClass} aria-labelledby="inceleme-baslik" data-inceleme="">
      {sheetHandleBar}
      {mobileSheet ? (
        <div ref={scrollRef} className={styles.sheetScroll}>
          {detent === 'peek' ? peekContent : singleContent}
        </div>
      ) : (
        singleContent
      )}
    </aside>
  )
})

export default Inspector
