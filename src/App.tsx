import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { CornerControl } from './controls/CornerControl.tsx'
import { SearchBar } from './controls/SearchBar.tsx'
import searchStyles from './controls/SearchBar.module.css'
import { ShortcutsDialog } from './controls/ShortcutsDialog.tsx'
import { ThemeSwitch } from './controls/ThemeSwitch.tsx'
import { applyTheme, readStoredTheme, storeTheme, type Theme } from './lib/theme.ts'
import { tr } from './i18n/tr.ts'
import { getClassicScene } from './lenses/classic.ts'
import { TOWER_CAMERAS, getTowerScene, madelungAnomalies, type TowerView } from './lenses/tower.ts'
import { LensCaption } from './controls/LensCaption.tsx'
import {
  DIAGONAL_BY_Z,
  ELEMENTS,
  ELEMENTS_BY_Z,
  PROPERTIES,
  RELATIVITY_Z_SET,
  type ClassicColumns,
  type DepthMode,
  type Group3Option,
  type PropertyId,
} from './lib/data.ts'
import { searchElements } from './lib/search.ts'
import { colorableValue, normalize, propertyDomain, sequentialColor, type ColorMode } from './lib/palette.ts'
import { ColorPanel } from './controls/ColorPanel.tsx'
import { PHASE_MAX_K, PHASE_MIN_K, ROOM_TEMP_K, classifyPhase, type Phase } from './lib/phase.ts'
import { timeRange, undiscoveredAt } from './lib/time.ts'
import type { Camera } from './stage/projection.ts'
import { Stage } from './stage/Stage.tsx'
import { getPropertyScene } from './lenses/property.ts'
import {
  getSimilarityScene,
  isSimilarityLoaded,
  loadSimilarity,
  similarityNotes,
  type VectorSet,
} from './lenses/similarity.ts'
import { PropertyOptions, SimilarityOptions } from './controls/LensOptions.tsx'
import { classicLayout, type NeighborSpec } from './lib/neighbors.ts'
import { useNeighbors } from './inspector/useNeighbors.ts'

const LazyInspector = lazy(() => import('./inspector/Inspector.tsx'))
const LazyMethodPage = lazy(() => import('./pages/MethodPage.tsx'))
const LazyAboutPage = lazy(() => import('./pages/AboutPage.tsx'))

const METHOD_PATH = '/yontem'
const ABOUT_PATH = '/hakkinda'
const SOURCE_HASH_PREFIX = '#kaynak-'
const REDIRECT_KEY = 'mercek:redirect'

type AppPage = 'stage' | 'method' | 'about'

function readRoute(): { page: AppPage; sourceId: string | null } {
  if (typeof window === 'undefined') return { page: 'stage', sourceId: null }
  try {
    const redirected = window.sessionStorage.getItem(REDIRECT_KEY)
    if (redirected) {
      window.sessionStorage.removeItem(REDIRECT_KEY)
      if (redirected.startsWith('/')) {
        window.history.replaceState(null, '', redirected)
      }
    }
  } catch {
    // Depolama erişimi kısıtlı ortamlarda sessizce geçilir.
  }
  const pathname = window.location.pathname.replace(/\/+$/, '')
  if (pathname === ABOUT_PATH) return { page: 'about', sourceId: null }
  const isMethod = pathname === METHOD_PATH
  const hash = window.location.hash
  const sourceId = isMethod && hash.startsWith(SOURCE_HASH_PREFIX) ? decodeURIComponent(hash.slice(SOURCE_HASH_PREFIX.length)) : null
  return { page: isMethod ? 'method' : 'stage', sourceId }
}

export type LensId = 'tower' | 'property' | 'similarity' | 'classic'

const LENS_BY_KEY: Readonly<Record<string, LensId>> = { '1': 'tower', '2': 'property', '3': 'similarity', '4': 'classic' }
const LENS_PARAM: Readonly<Record<string, LensId>> = { kule: 'tower', ozellik: 'property', benzerlik: 'similarity', klasik: 'classic' }
const LENS_ANNOUNCE: Readonly<Record<LensId, string>> = {
  tower: tr.announce.lensTower,
  property: tr.announce.lensProperty,
  similarity: tr.announce.lensSimilarity,
  classic: tr.announce.lensClassic,
}

interface InitialParams {
  year: number | null
  relativity: boolean
  color: ColorMode
  phaseTempK: number
  lens: LensId
  view: TowerView
  depth: DepthMode
  columns: ClassicColumns
  group3: Group3Option
}

function readInitialParams(): InitialParams {
  if (typeof window === 'undefined') {
    return {
      year: null,
      relativity: false,
      color: 'category',
      phaseTempK: ROOM_TEMP_K,
      lens: 'tower',
      view: 'oblique',
      depth: 'student',
      columns: 18,
      group3: 'iupac',
    }
  }
  const params = new URLSearchParams(window.location.search)
  const derinlik = params.get('derinlik')
  const sutun = params.get('sutun')
  const grup3 = params.get('grup3')
  const bakis = params.get('bakis')
  const renk = params.get('renk')
  const zaman = Number(params.get('zaman'))
  const sicaklikRaw = params.get('sicaklik')
  const sicaklik = sicaklikRaw !== null && sicaklikRaw !== '' ? Number(sicaklikRaw) : NaN
  return {
    year: Number.isInteger(zaman) && zaman > 0 ? zaman : null,
    relativity: params.get('gorelilik') === '1',
    color: renk === 'blok' ? 'block' : renk === 'ozellik' ? 'property' : renk === 'faz' ? 'phase' : 'category',
    phaseTempK: Number.isFinite(sicaklik) && sicaklik >= PHASE_MIN_K && sicaklik <= PHASE_MAX_K ? sicaklik : ROOM_TEMP_K,
    lens: LENS_PARAM[params.get('mercek') ?? ''] ?? 'tower',
    view: bakis === 'onden' ? 'front' : bakis === 'yandan' ? 'side' : 'oblique',
    depth: derinlik === 'teknik' ? 'technical' : 'student',
    columns: sutun === '32' ? 32 : 18,
    group3: grup3 === 'la_ac' || grup3 === 'lu_lr' ? grup3 : 'iupac',
  }
}

const TECHNICAL_SAMPLE_PROPERTY: PropertyId = 'en_pauling'
const TOWER_LABELS = {
  blockSuffix: tr.tower.blockSuffix,
  lPrefix: tr.tower.lPrefix,
  rowPrefix: tr.tower.rowPrefix,
}
const ANOMALIES = madelungAnomalies()
const TIME_RANGE = timeRange(ELEMENTS)
/** Zaman katmanı açılınca başlangıç yılı: Mendeleev'in tablosu (1869) */
const TIME_START = 1869
const LETTER_RE = /^\p{L}$/u

export function App() {
  const initial = useMemo(() => readInitialParams(), [])

  const [lens, setLens] = useState<LensId>(initial.lens)
  const [towerView, setTowerView] = useState<TowerView | null>(initial.view)
  const [towerCamera, setTowerCamera] = useState<Camera>(TOWER_CAMERAS[initial.view])
  const [colorMode, setColorMode] = useState<ColorMode>(initial.color)
  const [colorProperty, setColorProperty] = useState<PropertyId>('ionization_energy_1')
  const [colorLog, setColorLog] = useState<boolean>(false)
  const [phaseTempK, setPhaseTempK] = useState<number>(initial.phaseTempK)
  const [timeOn, setTimeOn] = useState<boolean>(initial.year !== null)
  const [year, setYear] = useState<number>(initial.year ?? TIME_START)
  const [relativityOn, setRelativityOn] = useState<boolean>(initial.relativity)
  const undiscovered = useMemo(() => (timeOn ? undiscoveredAt(ELEMENTS, year) : null), [timeOn, year])
  const [columns, setColumns] = useState<ClassicColumns>(initial.columns)
  const [group3, setGroup3] = useState<Group3Option>(initial.group3)
  const [depth, setDepth] = useState<DepthMode>(initial.depth)
  const [selectedZ, setSelectedZ] = useState<number | null>(null)
  const [focusedZ, setFocusedZ] = useState<number>(1)
  const [searchOpen, setSearchOpen] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false)
  const [route, setRoute] = useState(readRoute)
  const [announcement, setAnnouncement] = useState<string>('')
  const [theme, setTheme] = useState<Theme>(readStoredTheme)
  const handleThemeChange = useCallback((next: Theme) => {
    applyTheme(next)
    storeTheme(next)
    setTheme(next)
  }, [])

  // Tarayıcı geri/ileri tuşlarıyla / ↔ /hakkinda ↔ /yontem senkronizasyonu ve belge başlığı
  useEffect(() => {
    const onPopState = () => setRoute(readRoute())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    document.title =
      route.page === 'method'
        ? `${tr.method.pageTitle} — ${tr.app.title}`
        : route.page === 'about'
          ? `${tr.about.pageTitle} — ${tr.app.title}`
          : tr.app.pageTitle
  }, [route.page])

  const openMethod = useCallback((sourceId?: string) => {
    const hash = sourceId ? `${SOURCE_HASH_PREFIX}${encodeURIComponent(sourceId)}` : ''
    window.history.pushState(null, '', `${METHOD_PATH}${hash}`)
    setRoute({ page: 'method', sourceId: sourceId ?? null })
    setAnnouncement(tr.announce.methodOpened)
  }, [])

  const openAbout = useCallback(() => {
    window.history.pushState(null, '', ABOUT_PATH)
    setRoute({ page: 'about', sourceId: null })
    setAnnouncement(tr.announce.aboutOpened)
  }, [])

  const closeSubpage = useCallback(() => {
    window.history.pushState(null, '', '/')
    setRoute({ page: 'stage', sourceId: null })
    setAnnouncement(tr.announce.stageOpened)
  }, [])

  const openLensFromAbout = useCallback((next: LensId) => {
    setLens(next)
    window.history.pushState(null, '', '/')
    setRoute({ page: 'stage', sourceId: null })
    setAnnouncement(LENS_ANNOUNCE[next])
  }, [])

  // İnceleme çekmecesi ve dar ekran eşikleri (DESIGN.md §6.3, §6.4):
  // ≤ 1320 px çekmece sahnenin üstüne biner; ≤ 1100 px kulede f-bloğu alt bölüme iner.
  const [drawerWidth, setDrawerWidth] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(() => (typeof window === 'undefined' ? 1440 : window.innerWidth))
  useLayoutEffect(() => {
    const read = () => {
      const token = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cekmece-genislik'))
      setDrawerWidth(Math.min(Number.isFinite(token) ? token : 0, window.innerWidth))
      setViewportWidth(window.innerWidth)
    }
    read()
    window.addEventListener('resize', read)
    return () => window.removeEventListener('resize', read)
  }, [])
  const overlayDrawer = viewportWidth <= 1320
  const compactTower = viewportWidth <= 1100
  const rightInset = selectedZ !== null && !overlayDrawer ? drawerWidth : 0

  const classicScene = useMemo(() => getClassicScene(columns, group3), [columns, group3])
  const towerScene = useMemo(
    () => getTowerScene(towerCamera, depth === 'technical', TOWER_LABELS, compactTower),
    [towerCamera, depth, compactTower],
  )
  // Özellik uzayı (2) ve Benzerlik haritası (3)
  const [axisX, setAxisX] = useState<PropertyId>('atomic_radius')
  const [axisY, setAxisY] = useState<PropertyId>('ionization_energy_1')
  const [axisXLog, setAxisXLog] = useState(false)
  const [axisYLog, setAxisYLog] = useState(false)
  const [showEstimates, setShowEstimates] = useState(false)
  const effectiveShowEstimates = depth === 'technical' && showEstimates
  const [vectors, setVectors] = useState<VectorSet>('magpie')
  const [similarityReady, setSimilarityReady] = useState(isSimilarityLoaded)
  useEffect(() => {
    if (lens !== 'similarity' || similarityReady) return
    let active = true
    void loadSimilarity().then(() => {
      if (active) setSimilarityReady(true)
    })
    return () => {
      active = false
    }
  }, [lens, similarityReady])

  const logOk = (p: PropertyId) => PROPERTIES.find((m) => m.id === p)?.log_allowed ?? false
  const propertyScene = useMemo(
    () =>
      getPropertyScene({
        x: axisX,
        y: axisY,
        xLog: axisXLog && logOk(axisX),
        yLog: axisYLog && logOk(axisY),
        showEstimates: effectiveShowEstimates,
        depth,
      }),
    [axisX, axisY, axisXLog, axisYLog, effectiveShowEstimates, depth],
  )
  const similarityScene = useMemo(
    () => (similarityReady ? getSimilarityScene(vectors) : null),
    [vectors, similarityReady],
  )

  const scene =
    lens === 'tower'
      ? towerScene
      : lens === 'property'
        ? propertyScene.scene
        : lens === 'similarity'
          ? (similarityScene ?? towerScene)
          : classicScene
  const neighborSpec: NeighborSpec =
    lens === 'tower'
      ? { kind: 'grid', layout: 'janet' }
      : lens === 'classic'
        ? { kind: 'grid', layout: classicLayout(columns, group3) }
        : lens === 'similarity'
          ? { kind: 'similarity', vectors }
          : {
              kind: 'property',
              x: axisX,
              y: axisY,
              xLog: axisXLog && logOk(axisX),
              yLog: axisYLog && logOk(axisY),
              showEstimates: effectiveShowEstimates,
            }
  const neighbors = useNeighbors(neighborSpec, selectedZ)
  const stageNeighborLinks = useMemo(() => {
    const base = neighbors?.links ?? null
    if (lens !== 'classic' || selectedZ === null) return base
    const diag = DIAGONAL_BY_Z.get(selectedZ)
    if (!diag) return base
    if (base?.some((l) => l.z === diag.partnerZ)) return base
    return [...(base ?? []), { z: diag.partnerZ, state: 'diagonal' as const }]
  }, [neighbors, lens, selectedZ])
  const selectedElement = selectedZ === null ? null : (ELEMENTS_BY_Z.get(selectedZ) ?? null)

  const tileNotes =
    depth !== 'technical'
      ? null
      : lens === 'property'
        ? propertyScene.notes
        : lens === 'similarity' && similarityReady
          ? similarityNotes(vectors)
          : null

  // Alttaki köşe kontrolü ve renk paneli sahneyi örtmesin: gerçek yükseklikleri ölçülür.
  const dockRef = useRef<HTMLElement | null>(null)
  const colorPanelRef = useRef<HTMLElement | null>(null)
  const [bottomInset, setBottomInset] = useState(0)
  // Dar ekranda renk paneli köşe kontrolünün yanına sığmazsa onun üstüne yığılır.
  const [panelStackBottom, setPanelStackBottom] = useState<number | null>(null)
  useLayoutEffect(() => {
    const measure = () => {
      const dock = dockRef.current?.getBoundingClientRect()
      const panel = colorPanelRef.current?.getBoundingClientRect()
      if (dock && panel) {
        const fits = dock.width + panel.width + 48 <= window.innerWidth - rightInset
        setPanelStackBottom(fits ? null : Math.round(window.innerHeight - dock.top + 8))
      }
      const h = Math.max(
        dockRef.current ? window.innerHeight - dockRef.current.getBoundingClientRect().top : 0,
        colorPanelRef.current ? window.innerHeight - colorPanelRef.current.getBoundingClientRect().top : 0,
      )
      setBottomInset(Math.round(h))
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (dockRef.current) observer.observe(dockRef.current)
    if (colorPanelRef.current) observer.observe(colorPanelRef.current)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [rightInset])

  const colorPropMeta = PROPERTIES.find((p) => p.id === colorProperty)
  const effectiveLog = colorLog && (colorPropMeta?.log_allowed ?? false)
  const colorDomain = useMemo(
    () => (colorMode === 'property' ? propertyDomain(ELEMENTS, colorProperty, effectiveLog, effectiveShowEstimates) : null),
    [colorMode, colorProperty, effectiveLog, effectiveShowEstimates],
  )
  const fills = useMemo(() => {
    if (colorMode !== 'property' || !colorDomain) return null
    const out = new Map<number, string | null>()
    for (const e of ELEMENTS) {
      const v = colorableValue(e.properties[colorProperty], colorDomain.log, effectiveShowEstimates)
      out.set(e.z, v === null ? null : sequentialColor(normalize(v, colorDomain)))
    }
    return out
  }, [colorMode, colorProperty, colorDomain, effectiveShowEstimates])
  const phases = useMemo(() => {
    if (colorMode !== 'phase') return null
    const out = new Map<number, Phase | null>()
    for (const e of ELEMENTS) {
      out.set(e.z, classifyPhase(e, phaseTempK, effectiveShowEstimates))
    }
    return out
  }, [colorMode, phaseTempK, effectiveShowEstimates])
  // Teknik modda kutuda gösterilen değer: özellik renklendiriliyorsa o özellik.
  const metricProperty: PropertyId = colorMode === 'property' ? colorProperty : TECHNICAL_SAMPLE_PROPERTY

  const handleLensChange = useCallback((next: LensId) => {
    setLens(next)
    setAnnouncement(LENS_ANNOUNCE[next])
  }, [])

  const handleViewChange = useCallback((next: TowerView) => {
    setLens('tower')
    setTowerView(next)
    setTowerCamera(TOWER_CAMERAS[next])
    setAnnouncement(`${tr.announce.viewPrefix} ${tr.tower[next]}`)
  }, [])

  const handleUserRotate = useCallback((camera: Camera) => {
    setTowerView(null)
    setTowerCamera(camera)
  }, [])
  const searchResult = useMemo(
    () => (searchOpen ? searchElements(ELEMENTS, searchQuery) : null),
    [searchOpen, searchQuery],
  )

  const handleColumnsChange = useCallback((next: ClassicColumns) => {
    setColumns(next)
    setAnnouncement(next === 18 ? tr.announce.classic18 : tr.announce.classic32)
  }, [])

  const handleGroup3Change = useCallback((next: Group3Option) => {
    setGroup3(next)
  }, [])

  const handleDepthChange = useCallback((next: DepthMode) => {
    setDepth(next)
    setAnnouncement(next === 'student' ? tr.announce.depthStudent : tr.announce.depthTechnical)
  }, [])

  const handleSelect = useCallback((z: number) => {
    setFocusedZ(z)
    setSelectedZ((prev) => {
      if (prev === z) {
        setAnnouncement(tr.announce.selectionCleared)
        return null
      }
      const el = ELEMENTS_BY_Z.get(z)
      if (el) {
        setAnnouncement(`${tr.announce.selectedPrefix} ${el.name_tr}`)
      }
      return z
    })
  }, [])

  const handleCloseInspector = useCallback(() => {
    setSelectedZ(null)
    setAnnouncement(tr.announce.selectionCleared)
  }, [])

  // Odak: panel açılınca başlığına, kapanınca elementin kutusuna (DESIGN.md §6.3; prompts/05).
  const inspectorHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const prevSelectedRef = useRef<number | null>(selectedZ)
  useEffect(() => {
    const prev = prevSelectedRef.current
    prevSelectedRef.current = selectedZ
    if (prev === null && selectedZ !== null) {
      inspectorHeadingRef.current?.focus({ preventScroll: true })
    } else if (prev !== null && selectedZ === null) {
      const tile = document.querySelector<HTMLButtonElement>(`button[data-z="${prev}"]`)
      if (tile && !tile.contains(document.activeElement)) tile.focus({ preventScroll: true })
    }
  }, [selectedZ])

  // Paneldeki komşu listesinden seçim: seçim değişir, panel açık kalır (aynı elemente tıklamak kapatmaz).
  const handleSelectFromPanel = useCallback((z: number) => {
    setFocusedZ(z)
    setSelectedZ(z)
    const el = ELEMENTS_BY_Z.get(z)
    if (el) setAnnouncement(`${tr.announce.selectedPrefix} ${el.name_tr}`)
  }, [])

  const handleCloseSearch = useCallback(() => {
    setSearchOpen(false)
    setSearchQuery('')
  }, [])

  const handleSubmitFirstMatch = useCallback(() => {
    if (!searchResult || searchResult.orderedIds.length === 0) return
    const firstZ = searchResult.orderedIds[0]
    if (firstZ === undefined) return
    setFocusedZ(firstZ)
    setSelectedZ(firstZ)
    const el = ELEMENTS_BY_Z.get(firstZ)
    if (el) {
      setAnnouncement(`${tr.announce.selectedPrefix} ${el.name_tr}`)
    }
    const button = document.querySelector<HTMLButtonElement>(`button[data-z="${firstZ}"]`)
    button?.focus()
  }, [searchResult])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (route.page !== 'stage') return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target as HTMLElement | null
      const inInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT'

      if (event.key === 'Escape') {
        if (shortcutsOpen) {
          event.preventDefault()
          setShortcutsOpen(false)
        } else if (searchOpen) {
          event.preventDefault()
          handleCloseSearch()
        } else if (selectedZ !== null) {
          event.preventDefault()
          setSelectedZ(null)
          setAnnouncement(tr.announce.selectionCleared)
        }
        return
      }

      if (inInput) return

      if (event.key === '?') {
        event.preventDefault()
        setShortcutsOpen((prev) => !prev)
        return
      }

      if (shortcutsOpen) return

      // Rakamlar arama kapalıyken mercek değiştirir (AGENTS.md §3.5).
      const lensForKey = LENS_BY_KEY[event.key]
      if (lensForKey) {
        event.preventDefault()
        handleLensChange(lensForKey)
        return
      }

      if (event.key === '/') {
        event.preventDefault()
        setSearchOpen(true)
        return
      }

      // Büyük D (Shift+D): Derinlik Öğrenci ↔ Teknik (AGENTS.md §3.5).
      // Küçük 'd' ise "demir" gibi ad aramasına doğrudan başlar.
      if (event.key === 'D') {
        event.preventDefault()
        setDepth((prev) => {
          const next = prev === 'student' ? 'technical' : 'student'
          setAnnouncement(next === 'student' ? tr.announce.depthStudent : tr.announce.depthTechnical)
          return next
        })
        return
      }

      if (LETTER_RE.test(event.key)) {
        event.preventDefault()
        setSearchOpen(true)
        setSearchQuery(event.key)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [route.page, shortcutsOpen, searchOpen, selectedZ, handleCloseSearch, handleLensChange])

  if (route.page === 'about') {
    return (
      <main aria-label={tr.about.pageTitle}>
        <div className="srOnly" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
        <Suspense fallback={null}>
          <LazyAboutPage
            theme={theme}
            onThemeChange={handleThemeChange}
            onBack={closeSubpage}
            onOpenLens={openLensFromAbout}
            onOpenMethod={() => openMethod()}
          />
        </Suspense>
      </main>
    )
  }

  if (route.page === 'method') {
    return (
      <main aria-label={tr.method.pageTitle}>
        <div className="srOnly" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
        <Suspense fallback={null}>
          <LazyMethodPage
            theme={theme}
            onThemeChange={handleThemeChange}
            onBack={closeSubpage}
            onOpenAbout={openAbout}
            focusSourceId={route.sourceId}
          />
        </Suspense>
      </main>
    )
  }

  return (
    <main aria-label={tr.app.title} style={{ '--cekmece-payi': `${rightInset}px` } as CSSProperties}>
      <div className="srOnly" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <SearchBar
        open={searchOpen}
        query={searchQuery}
        matchCount={searchResult ? searchResult.orderedIds.length : null}
        onOpen={() => setSearchOpen(true)}
        onChange={setSearchQuery}
        onSubmitFirst={handleSubmitFirstMatch}
        onClose={handleCloseSearch}
        leading={
          <>
            <a
              href={ABOUT_PATH}
              className={searchStyles.utilBtn}
              aria-label={tr.controls.aboutAria}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                openAbout()
              }}
            >
              {tr.controls.aboutLink}
            </a>
            <a
              href={METHOD_PATH}
              className={searchStyles.utilBtn}
              aria-label={tr.controls.methodAria}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                openMethod()
              }}
            >
              {tr.controls.methodLink}
            </a>
            <button
              type="button"
              className={`${searchStyles.utilBtn} ${searchStyles.utilIcon}`}
              aria-label={tr.controls.shortcutsAria}
              aria-expanded={shortcutsOpen}
              onClick={() => setShortcutsOpen((prev) => !prev)}
            >
              {tr.controls.shortcutsLabel}
            </button>
            <ThemeSwitch theme={theme} onChange={handleThemeChange} />
          </>
        }
      />

      <Stage
        elements={ELEMENTS}
        scene={scene}
        markedIds={lens === 'tower' ? ANOMALIES : null}
        onUserRotate={handleUserRotate}
        depth={depth}
        metricProperty={metricProperty}
        colorMode={colorMode}
        fills={fills}
        phases={phases}
        bottomInset={bottomInset}
        rightInset={rightInset}
        onBackgroundClick={selectedZ !== null ? handleCloseInspector : undefined}
        undiscoveredIds={undiscovered}
        tileNotes={tileNotes}
        dashedIds={lens === 'property' ? propertyScene.estimatedIds : null}
        relativityIds={relativityOn ? RELATIVITY_Z_SET : null}
        neighborLinks={stageNeighborLinks}
        selectedZ={selectedZ}
        focusedZ={focusedZ}
        matchedIds={searchResult ? searchResult.matchedIds : null}
        onSelect={handleSelect}
        onFocusZ={setFocusedZ}
      />

      <LensCaption
        lens={lens}
        depth={depth}
        metric={metricProperty}
        similarityLoading={lens === 'similarity' && !similarityReady}
      />
      {selectedElement ? (
        <Suspense fallback={null}>
          <LazyInspector
            ref={inspectorHeadingRef}
            element={selectedElement}
            depth={depth}
            lens={lens}
            lensName={tr.lenses[lens]}
            anomaly={ANOMALIES.has(selectedElement.z)}
            showEstimates={effectiveShowEstimates}
            neighbors={neighbors}
            onClose={handleCloseInspector}
            onSelect={handleSelectFromPanel}
            onOpenSource={openMethod}
          />
        </Suspense>
      ) : null}
      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <ColorPanel
        ref={colorPanelRef}
        stackBottom={panelStackBottom}
        mode={colorMode}
        property={colorProperty}
        log={effectiveLog}
        domain={colorDomain}
        depth={depth}
        onModeChange={setColorMode}
        onPropertyChange={setColorProperty}
        onLogChange={setColorLog}
        timeOn={timeOn}
        year={year}
        range={TIME_RANGE}
        onTimeOnChange={setTimeOn}
        onYearChange={setYear}
        relativityOn={relativityOn}
        onRelativityOnChange={setRelativityOn}
        phaseTempK={phaseTempK}
        onPhaseTempChange={setPhaseTempK}
      />

      <CornerControl
        lens={lens}
        towerView={towerView}
        onLensChange={handleLensChange}
        lensOptions={
          lens === 'property' ? (
            <PropertyOptions
              depth={depth}
              x={axisX}
              y={axisY}
              xLog={axisXLog && logOk(axisX)}
              yLog={axisYLog && logOk(axisY)}
              showEstimates={showEstimates}
              onX={setAxisX}
              onY={setAxisY}
              onXLog={setAxisXLog}
              onYLog={setAxisYLog}
              onShowEstimates={setShowEstimates}
            />
          ) : lens === 'similarity' ? (
            <SimilarityOptions value={vectors} onChange={setVectors} />
          ) : undefined
        }
        onViewChange={handleViewChange}
        ref={dockRef}
        columns={columns}
        group3={group3}
        iupacFallbackToLuLr={lens === 'classic' && classicScene.iupacFallbackToLuLr}
        depth={depth}
        onColumnsChange={handleColumnsChange}
        onGroup3Change={handleGroup3Change}
        onDepthChange={handleDepthChange}
      />
    </main>
  )
}
