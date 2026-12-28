import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { flushSync } from 'react-dom'
import { BottomBar, type PhaseBarState } from './controls/BottomBar.tsx'
import { ClassicOptions, LinesOptions, PropertyOptions, SimilarityOptions, TowerOptions } from './controls/LensOptions.tsx'
import { MobileBottomDock, type MobileSheet } from './controls/MobileBottomDock.tsx'
import { MobileTopBar } from './controls/MobileTopBar.tsx'
import { SearchBar } from './controls/SearchBar.tsx'
import { ShortcutsDialog } from './controls/ShortcutsDialog.tsx'
import { HelpDialog } from './controls/HelpDialog.tsx'
import { MainMenu } from './controls/MainMenu.tsx'
import { LensCaption } from './controls/LensCaption.tsx'
import { TransitionNote } from './controls/TransitionNote.tsx'
import { useLensTransition } from './controls/useLensTransition.ts'
import { ColorPanel, type LegendHighlight } from './controls/ColorPanel.tsx'
import { tr } from './i18n/tr.ts'
import { trSentence } from './lib/tr.ts'
import { applyThemeWithTransition, readStoredTheme, storeTheme, type Theme } from './lib/theme.ts'
import { appStateReducer, readInitialAppState, toShareState } from './lib/appState.ts'
import { buildSearch, LENS_SLUG } from './lib/urlState.ts'
import { downloadPng, downloadSvg } from './lib/exportView.ts'
import {
  DIAGONAL_BY_Z,
  ELEMENTS,
  ELEMENTS_BY_Z,
  PROPERTIES,
  RELATIVITY_Z_SET,
  type CategoryCode,
  type ClassicColumns,
  type Group3Option,
  type PropertyId,
  metricCaptionName,
} from './lib/data.ts'
import { pageFromPath, pathFor, sourceHref, sourceIdFromHash, type AppPage } from './lib/route.ts'
import { searchElements } from './lib/search.ts'
import { colorableValue, normalize, propertyDomain, sequentialColor, type ColorMode } from './lib/palette.ts'
import { classifyPhase, type Phase } from './lib/phase.ts'
import { timeRange, undiscoveredAt } from './lib/time.ts'
import { classicLayout, neighborSpecKey, neighborsOf, type NeighborSpec } from './lib/neighbors.ts'
import { pathSteps, shortestNeighborPath, type NeighborPathView } from './lib/neighborPath.ts'
import { computeIsoBridges } from './lib/bridges.ts'
import { computeFocusSet, computeSecondaryFocusSet } from './lib/focus.ts'
import { compareElements } from './lib/compare.ts'
import { getClassicScene } from './lenses/classic.ts'
import { getTowerScene, madelungAnomalies, type BlockLetter, type TowerView } from './lenses/tower.ts'
import { getPropertyScene, type Property3DPreset } from './lenses/property.ts'
import type { Scatter3DView } from './lenses/scatter.ts'
import { getLinesScene, type Lines3DView } from './lenses/lines.ts'
import {
  getSimilarityScene,
  isSimilarityLoaded,
  loadSimilarity,
  mapNearest,
  similarityNotes,
  type VectorSet,
} from './lenses/similarity.ts'
import type { Camera } from './stage/projection.ts'
import { MOBILE_BREAKPOINT, PORTRAIT_TOWER_MIN_HEIGHT, isPortraitPhone } from './stage/responsive.ts'
import { Stage, type StageHandle, type StageViewportInfo } from './stage/Stage.tsx'
import stageStyles from './stage/Stage.module.css'
import { ViewportHud, type ViewPresetItem, type ViewportHudHandle } from './stage/ViewportHud.tsx'
import { HoverProbe } from './stage/HoverProbe.tsx'
import { useNeighbors } from './inspector/useNeighbors.ts'

/** Sol üstteki sabit lejandın sırası: renk panelindeki kategori sırasıyla aynı (ELEMENTS'teki ilk görünüş). */
const LEGEND_CATEGORIES = [...new Set(ELEMENTS.map((e) => e.category.code))] as CategoryCode[]
const LEGEND_BLOCKS = ['s', 'p', 'd', 'f'] as const

const LazyInspector = lazy(() => import('./inspector/Inspector.tsx'))
const LazyMethodPage = lazy(() => import('./pages/MethodPage.tsx'))
const LazyAboutPage = lazy(() => import('./pages/AboutPage.tsx'))

const REDIRECT_KEY = 'mercek:redirect'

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
  const page = pageFromPath(window.location.pathname)
  return { page, sourceId: page === 'method' ? sourceIdFromHash(window.location.hash) : null }
}

export type LensId = 'tower' | 'property' | 'similarity' | 'classic' | 'lines'

/** Mercek sırası (klavye 1–5 ile aynı) */
const LENS_ORDER: readonly LensId[] = ['tower', 'property', 'similarity', 'classic', 'lines']

const LENS_BY_KEY: Readonly<Record<string, LensId>> = {
  '1': 'tower',
  '2': 'property',
  '3': 'similarity',
  '4': 'classic',
  '5': 'lines',
}

const LENS_ANNOUNCE: Readonly<Record<LensId, string>> = {
  tower: tr.announce.lensTower,
  property: tr.announce.lensProperty,
  similarity: tr.announce.lensSimilarity,
  classic: tr.announce.lensClassic,
  lines: tr.announce.lensLines,
}

const DEFAULT_METRIC_PROPERTY: PropertyId = 'en_pauling'
const TOWER_LABELS = {
  blockSuffix: tr.tower.blockSuffix,
  lPrefix: tr.tower.lPrefix,
  rowPrefix: tr.tower.rowPrefix,
}
const ANOMALIES = madelungAnomalies()
const TIME_RANGE = timeRange(ELEMENTS)
const LETTER_RE = /^\p{L}$/u
const logOk = (p: PropertyId) => PROPERTIES.find((m) => m.id === p)?.log_allowed ?? false

export function App() {
  const [state, dispatch] = useReducer(appStateReducer, undefined, () => readInitialAppState())

  const stageRef = useRef<StageHandle | null>(null)
  const hudRef = useRef<ViewportHudHandle | null>(null)

  const [tileValuesVisible, setTileValuesVisible] = useState(true)
  const [pinnedLegend, setPinnedLegend] = useState<LegendHighlight>(null)
  const [hoveredLegend, setHoveredLegend] = useState<LegendHighlight>(null)
  const [viewportInfo, setViewportInfo] = useState<StageViewportInfo>({ zoomPct: 100, transformed: false })

  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [mobileSheet, setMobileSheet] = useState<MobileSheet>(null)
  const [touchLoupeActive, setTouchLoupeActive] = useState(false)
  const [route, setRoute] = useState(readRoute)
  const [announcement, setAnnouncement] = useState('')
  const [theme, setTheme] = useState<Theme>(readStoredTheme)
  const [similarityReady, setSimilarityReady] = useState(isSimilarityLoaded)
  const [linkCopied, setLinkCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  const {
    lens,
    towerView,
    towerCamera,
    towerBlockFocus,
    columns,
    group3,
    property3d,
    axisX,
    axisY,
    axisZ,
    axisXLog,
    axisYLog,
    axisZLog,
    exactPositions,
    trendMode,
    propertyView,
    propertyCamera,
    vectors,
    lines3d,
    linesOrder,
    elevationProp,
    elevationLog,
    selectedFamilies,
    linesView,
    linesCamera,
    colorMode,
    colorProperty,
    colorLog,
    phaseTempK,
    timeOn,
    year,
    relativityOn,
    focusOn,
    showEstimates,
    bridgesOn,
    selectedZ,
    compareZ,
    comparePicking,
    inspectorOpen,
    focusedZ,
  } = state

  const undiscovered = useMemo(() => (timeOn ? undiscoveredAt(ELEMENTS, year) : null), [timeOn, year])

  const handleThemeChange = useCallback((next: Theme) => {
    applyThemeWithTransition(next, () => flushSync(() => setTheme(next)))
    storeTheme(next)
  }, [])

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

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
    },
    [],
  )

  const openMethod = useCallback((sourceId?: string) => {
    window.history.pushState(null, '', sourceId ? sourceHref(sourceId) : pathFor('method'))
    setRoute({ page: 'method', sourceId: sourceId ?? null })
    setAnnouncement(tr.announce.methodOpened)
  }, [])

  const openHelp = useCallback(() => setHelpOpen(true), [])
  const closeHelp = useCallback(() => setHelpOpen(false), [])

  const openAbout = useCallback(() => {
    window.history.pushState(null, '', pathFor('about'))
    setRoute({ page: 'about', sourceId: null })
    setAnnouncement(tr.announce.aboutOpened)
  }, [])

  const closeSubpage = useCallback(() => {
    window.history.pushState(null, '', pathFor('stage'))
    setRoute({ page: 'stage', sourceId: null })
    setAnnouncement(tr.announce.stageOpened)
  }, [])

  const openLensFromAbout = useCallback((next: LensId) => {
    dispatch({ type: 'SET_LENS', lens: next })
    window.history.pushState(null, '', pathFor('stage'))
    setRoute({ page: 'stage', sourceId: null })
    setAnnouncement(LENS_ANNOUNCE[next])
  }, [])

  const handleCopyLink = useCallback(() => {
    const href = window.location.href
    const finish = () => {
      setLinkCopied(true)
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setLinkCopied(false), 1800)
    }
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(href).then(finish, finish)
    } else {
      finish()
    }
  }, [])

  const handleExport = useCallback(
    (format: 'svg' | 'png') => {
      const snap = stageRef.current?.getExportSnapshot()
      if (!snap) return
      const title = `${tr.captionUi.brand} — ${tr.lenses[lens]}`
      const subtitle = tr.share.exportFooter
      const filename = `mercek-${LENS_SLUG[lens]}.${format}`
      if (format === 'svg') {
        downloadSvg(snap, title, subtitle, filename)
      } else {
        void downloadPng(snap, title, subtitle, filename)
      }
    },
    [lens],
  )
  const handleExportSvg = useCallback(() => handleExport('svg'), [handleExport])
  const handleExportPng = useCallback(() => handleExport('png'), [handleExport])

  const [drawerWidth, setDrawerWidth] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(() => (typeof window === 'undefined' ? 1440 : window.innerWidth))
  const [viewportHeight, setViewportHeight] = useState(() => (typeof window === 'undefined' ? 900 : window.innerHeight))
  useLayoutEffect(() => {
    const read = () => {
      const token = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cekmece-genislik'))
      setDrawerWidth(Math.min(Number.isFinite(token) ? token : 0, window.innerWidth))
      setViewportWidth(window.innerWidth)
      setViewportHeight(window.innerHeight)
    }
    read()
    window.addEventListener('resize', read)
    return () => window.removeEventListener('resize', read)
  }, [])
  const isMobile = viewportWidth <= MOBILE_BREAKPOINT
  const compactTower = viewportWidth <= 1100
  // Dik tutulan telefonda sahne ekranın boyuna çevrilir (DESIGN.md §6.0, kullanıcı kararı 2026-12-28).
  const portraitPhone = isPortraitPhone(viewportWidth, viewportHeight)
  const selectedElement = selectedZ === null ? null : (ELEMENTS_BY_Z.get(selectedZ) ?? null)
  const showInspector = selectedElement !== null && inspectorOpen && !(isMobile && comparePicking)
  const rightInset = !isMobile && showInspector ? drawerWidth : 0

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

  const classicScene = useMemo(() => getClassicScene(columns, group3, portraitPhone), [columns, group3, portraitPhone])
  const towerScene = useMemo(
    () =>
      getTowerScene(
        towerCamera,
        TOWER_LABELS,
        portraitPhone && viewportHeight >= PORTRAIT_TOWER_MIN_HEIGHT ? 'portrait' : compactTower ? 'compact' : 'wide',
      ),
    [towerCamera, compactTower, portraitPhone, viewportHeight],
  )
  const propertyScene = useMemo(
    () =>
      getPropertyScene({
        is3d: property3d,
        x: axisX,
        y: axisY,
        z: axisZ,
        xLog: axisXLog && logOk(axisX),
        yLog: axisYLog && logOk(axisY),
        zLog: axisZLog && logOk(axisZ),
        showEstimates,
        exactPositions,
        trendMode,
        camera: propertyCamera,
        portrait: portraitPhone,
      }),
    [portraitPhone, property3d, axisX, axisY, axisZ, axisXLog, axisYLog, axisZLog, showEstimates, exactPositions, trendMode, propertyCamera],
  )
  const similarityScene = useMemo(
    () => (similarityReady ? getSimilarityScene(vectors, portraitPhone) : null),
    [vectors, similarityReady, portraitPhone],
  )
  const linesScene = useMemo(
    () =>
      getLinesScene({
        is3d: lines3d,
        order: linesOrder,
        elevationProp,
        elevationLog: elevationLog && logOk(elevationProp),
        showEstimates,
        camera: linesCamera,
        compact: isMobile,
      }),
    [lines3d, linesOrder, elevationProp, elevationLog, showEstimates, linesCamera, isMobile],
  )

  const scene =
    lens === 'tower'
      ? towerScene
      : lens === 'property'
        ? propertyScene.scene
        : lens === 'similarity'
          ? (similarityScene ?? towerScene)
          : lens === 'lines'
            ? linesScene.scene
            : classicScene

  const lensNeighborSpecs: Record<LensId, NeighborSpec> = {
    tower: { kind: 'grid', layout: 'janet' },
    property: {
      kind: 'property',
      x: axisX,
      y: axisY,
      z: property3d ? axisZ : undefined,
      xLog: axisXLog && logOk(axisX),
      yLog: axisYLog && logOk(axisY),
      zLog: property3d ? axisZLog && logOk(axisZ) : undefined,
      showEstimates,
    },
    similarity: { kind: 'similarity', vectors },
    classic: { kind: 'grid', layout: classicLayout(columns, group3) },
    lines: { kind: 'lines', order: linesOrder },
  }
  const neighborSpec: NeighborSpec = lensNeighborSpecs[lens]
  const lensSpecsKey = LENS_ORDER.map((id) => neighborSpecKey(lensNeighborSpecs[id])).join('|')

  const neighbors = useNeighbors(neighborSpec, selectedZ)
  const lensTransition = useLensTransition(lens, neighborSpec)

  // Paylaşılabilir bağlantı: sahnenin tam durumu adres çubuğuna yazılır (geçmişe kayıt eklenmez).
  useEffect(() => {
    if (route.page !== 'stage') return
    const search = buildSearch(toShareState(state))
    if (search !== window.location.search) {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${search}`)
    }
  }, [route.page, state])

  /** Benzerlik haritasında yakın görünen ama komşu sayılmayan elementler (komşular çok boyutlu uzaydan gelir). */
  const mapNearOnly = useMemo(() => {
    if (lens !== 'similarity' || selectedZ === null || !similarityReady) return null
    const real = new Set(neighborsOf({ kind: 'similarity', vectors }, selectedZ))
    return mapNearest(vectors, selectedZ).filter((z) => !real.has(z))
  }, [lens, selectedZ, similarityReady, vectors])

  const stageNeighborLinks = useMemo(() => {
    const base = neighbors?.links ?? null
    if (mapNearOnly && mapNearOnly.length > 0) {
      const shown = new Set(base?.map((l) => l.z))
      const extra = mapNearOnly.filter((z) => !shown.has(z)).map((z) => ({ z, state: 'mapNear' as const }))
      return [...(base ?? []), ...extra]
    }
    if (lens !== 'classic' || selectedZ === null) return base
    const diag = DIAGONAL_BY_Z.get(selectedZ)
    if (!diag) return base
    if (base?.some((l) => l.z === diag.partnerZ)) return base
    return [...(base ?? []), { z: diag.partnerZ, state: 'diagonal' as const }]
  }, [neighbors, lens, selectedZ, mapNearOnly])

  const bridgesAvailable = lens === 'classic' || lens === 'lines'
  const colorPropMeta = PROPERTIES.find((p) => p.id === colorProperty)
  const effectiveLog = colorLog && (colorPropMeta?.log_allowed ?? false)

  const bridgeProperty: PropertyId =
    lens === 'lines' && lines3d ? elevationProp : colorMode === 'property' ? colorProperty : DEFAULT_METRIC_PROPERTY
  const bridgeLog =
    lens === 'lines' && lines3d ? elevationLog && logOk(elevationProp) : colorMode === 'property' ? effectiveLog : false

  const isoBridges = useMemo(() => {
    if (!bridgesOn || !bridgesAvailable || selectedZ === null) return null
    return computeIsoBridges(selectedZ, bridgeProperty, bridgeLog, showEstimates)
  }, [bridgesOn, bridgesAvailable, selectedZ, bridgeProperty, bridgeLog, showEstimates])

  const stageBridgeLinks = useMemo(() => {
    if (!isoBridges || isoBridges.matches.length === 0) return null
    return isoBridges.matches.map((m) => m.z)
  }, [isoBridges])

  const comparison = useMemo(() => {
    if (selectedZ === null || compareZ === null || selectedZ === compareZ) return null
    const neighborSet = new Set<number>(neighbors ? [...neighbors.diff.kept, ...neighbors.diff.added] : [])
    return compareElements(selectedZ, compareZ, neighborSet, showEstimates)
  }, [selectedZ, compareZ, neighbors, showEstimates])

  const neighborPaths = useMemo<NeighborPathView<LensId> | null>(() => {
    if (selectedZ === null || compareZ === null || selectedZ === compareZ) return null
    let path: number[] | null = null
    const rows = LENS_ORDER.map((id) => {
      const p = shortestNeighborPath(lensNeighborSpecs[id], selectedZ, compareZ)
      if (id === lens) path = p
      return { lens: id, steps: pathSteps(p), current: id === lens }
    })
    return { path, rows }
    // lensNeighborSpecs her çizimde yeniden kurulur; içeriği lensSpecsKey ile izlenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedZ, compareZ, lens, lensSpecsKey])

  const linkedZList = useMemo(() => stageNeighborLinks?.map((l) => l.z) ?? [], [stageNeighborLinks])

  const focusIds = useMemo(
    () =>
      computeFocusSet({
        enabled: focusOn,
        selectedZ,
        linkedZ: linkedZList,
        compareZ,
        bridgeZ: stageBridgeLinks ?? [],
        pathZ: neighborPaths?.path ?? [],
      }),
    [focusOn, selectedZ, linkedZList, compareZ, stageBridgeLinks, neighborPaths],
  )

  const secondaryFocusIds = useMemo(
    () =>
      computeSecondaryFocusSet({
        enabled: focusOn,
        selectedZ,
        linkedZ: linkedZList,
        compareZ,
        bridgeZ: stageBridgeLinks ?? [],
        pathZ: neighborPaths?.path ?? [],
      }),
    [focusOn, selectedZ, linkedZList, compareZ, stageBridgeLinks, neighborPaths],
  )

  const comparePair = useMemo(
    () => (selectedZ !== null && compareZ !== null && selectedZ !== compareZ ? ([selectedZ, compareZ] as const) : null),
    [selectedZ, compareZ],
  )

  const tileNotes =
    lens === 'property'
      ? propertyScene.notes
      : lens === 'similarity' && similarityReady
        ? similarityNotes(vectors)
        : lens === 'lines' && lines3d
          ? linesScene.notes
          : null

  const dashedIds =
    lens === 'property'
      ? propertyScene.estimatedIds
      : lens === 'lines' && lines3d
        ? linesScene.estimatedIds
        : null

  const dockRef = useRef<HTMLElement | null>(null)
  const [bottomInset, setBottomInset] = useState(0)
  const [mobileSheetHeight, setMobileSheetHeight] = useState(0)
  const [dockSheetHeight, setDockSheetHeight] = useState(0)
  const [loupeTipHeight, setLoupeTipHeight] = useState(0)
  const [captionBottom, setCaptionBottom] = useState(0)
  const [captionCorner, setCaptionCorner] = useState<ReadonlyArray<{ right: number; bottom: number }>>([])

  useLayoutEffect(() => {
    const el = dockRef.current
    if (!el) {
      setBottomInset(0)
      return
    }
    const measure = () => setBottomInset(Math.round(window.innerHeight - el.getBoundingClientRect().top))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [isMobile])

  const colorDomain = useMemo(
    () => (colorMode === 'property' ? propertyDomain(ELEMENTS, colorProperty, effectiveLog, showEstimates) : null),
    [colorMode, colorProperty, effectiveLog, showEstimates],
  )
  const fills = useMemo(() => {
    if (colorMode !== 'property' || !colorDomain) return null
    const out = new Map<number, string | null>()
    for (const e of ELEMENTS) {
      const v = colorableValue(e.properties[colorProperty], colorDomain.log, showEstimates)
      out.set(e.z, v === null ? null : sequentialColor(normalize(v, colorDomain)))
    }
    return out
  }, [colorMode, colorProperty, colorDomain, showEstimates])

  const { phases, phaseCounts } = useMemo(() => {
    if (colorMode !== 'phase') return { phases: null, phaseCounts: null }
    const out = new Map<number, Phase | null>()
    const counts: Record<Phase, number> = { solid: 0, liquid: 0, gas: 0 }
    for (const e of ELEMENTS) {
      const ph = classifyPhase(e, phaseTempK, showEstimates)
      out.set(e.z, ph)
      if (ph) counts[ph] += 1
    }
    return { phases: out, phaseCounts: counts }
  }, [colorMode, phaseTempK, showEstimates])

  const phaseBar: PhaseBarState | null = useMemo(() => {
    if (colorMode !== 'phase' || !phaseCounts) return null
    return {
      tempK: phaseTempK,
      counts: phaseCounts,
      onTempChange: (tempK: number) => dispatch({ type: 'SET_PHASE_TEMP', tempK }),
    }
  }, [colorMode, phaseCounts, phaseTempK])

  const metricProperty: PropertyId =
    lens === 'lines' && lines3d ? elevationProp : colorMode === 'property' ? colorProperty : DEFAULT_METRIC_PROPERTY

  const handleColorModeChange = useCallback((next: ColorMode) => {
    dispatch({ type: 'SET_COLOR_MODE', mode: next })
    setPinnedLegend(null)
    setHoveredLegend(null)
  }, [])

  const handleToggleLegend = useCallback((target: Exclude<LegendHighlight, null>) => {
    setPinnedLegend((prev) => {
      if (
        prev &&
        prev.kind === target.kind &&
        ((prev.kind === 'category' && target.kind === 'category' && prev.code === target.code) ||
          (prev.kind === 'block' && target.kind === 'block' && prev.block === target.block))
      ) {
        return null
      }
      return target
    })
  }, [])

  const handleLensChange = useCallback((next: LensId) => {
    dispatch({ type: 'SET_LENS', lens: next })
    setAnnouncement(LENS_ANNOUNCE[next])
  }, [])

  const handleViewChange = useCallback((next: TowerView) => {
    dispatch({ type: 'SET_TOWER_VIEW', view: next })
    setAnnouncement(`${tr.announce.viewPrefix} ${tr.tower[next]}`)
  }, [])

  const handleTowerBlockFocus = useCallback((block: BlockLetter | null) => {
    dispatch({ type: 'SET_TOWER_BLOCK_FOCUS', block })
    if (block === null) {
      stageRef.current?.resetViewport()
    } else {
      const zs = ELEMENTS.filter((e) => e.block === block).map((e) => e.z)
      stageRef.current?.focusElements(zs)
    }
  }, [])

  const handlePropertyViewChange = useCallback((next: Scatter3DView) => {
    dispatch({ type: 'SET_PROPERTY_VIEW', view: next })
  }, [])

  const handleLinesViewChange = useCallback((next: Lines3DView) => {
    dispatch({ type: 'SET_LINES_VIEW', view: next })
  }, [])

  const handleApplyPropertyPreset = useCallback((preset: Property3DPreset) => {
    dispatch({ type: 'APPLY_PROPERTY_PRESET', preset })
  }, [])

  const handleUserRotate = useCallback(
    (camera: Camera) => {
      if (lens === 'tower') dispatch({ type: 'SET_TOWER_CAMERA', camera })
      else if (lens === 'property') dispatch({ type: 'SET_PROPERTY_CAMERA', camera })
      else if (lens === 'lines') dispatch({ type: 'SET_LINES_CAMERA', camera })
    },
    [lens],
  )

  const handleCameraFrame = useCallback((camera: Camera) => {
    hudRef.current?.updateCamera(camera)
  }, [])

  const handleResetAll = useCallback(() => {
    stageRef.current?.resetViewport()
    dispatch({ type: 'RESET_CAMERA' })
  }, [])

  const handleToggleFamily = useCallback((code: CategoryCode) => {
    dispatch({ type: 'TOGGLE_FAMILY', code })
  }, [])

  const handleClearFamilies = useCallback(() => {
    dispatch({ type: 'CLEAR_FAMILIES' })
  }, [])

  const searchResult = useMemo(
    () => (searchOpen ? searchElements(ELEMENTS, searchQuery) : null),
    [searchOpen, searchQuery],
  )

  const effectiveMatchedIds = useMemo(() => {
    const sets: ReadonlySet<number>[] = []
    if (searchResult) sets.push(searchResult.matchedIds)
    if (lens === 'lines' && linesOrder === 'category' && selectedFamilies.size > 0) {
      sets.push(new Set(ELEMENTS.filter((e) => selectedFamilies.has(e.category.code)).map((e) => e.z)))
    }
    if (lens === 'tower' && towerBlockFocus !== null) {
      sets.push(new Set(ELEMENTS.filter((e) => e.block === towerBlockFocus).map((e) => e.z)))
    }
    const activeLegend = hoveredLegend ?? pinnedLegend
    if (activeLegend) {
      if (activeLegend.kind === 'category') {
        sets.push(new Set(ELEMENTS.filter((e) => e.category.code === activeLegend.code).map((e) => e.z)))
      } else {
        sets.push(new Set(ELEMENTS.filter((e) => e.block === activeLegend.block).map((e) => e.z)))
      }
    }
    if (sets.length === 0) return null
    if (sets.length === 1) return sets[0]!
    const inter = new Set<number>()
    for (const z of sets[0]!) {
      if (sets.every((s) => s.has(z))) inter.add(z)
    }
    return inter
  }, [searchResult, lens, linesOrder, selectedFamilies, towerBlockFocus, hoveredLegend, pinnedLegend])

  const handleColumnsChange = useCallback((next: ClassicColumns) => {
    dispatch({ type: 'SET_COLUMNS', columns: next })
    setAnnouncement(next === 18 ? tr.announce.classic18 : tr.announce.classic32)
  }, [])

  const handleGroup3Change = useCallback((next: Group3Option) => {
    dispatch({ type: 'SET_GROUP3', group3: next })
  }, [])

  const handleSelect = useCallback(
    (z: number, shiftKey = false) => {
      setMobileSheet(null)
      if (selectedZ !== null && z !== selectedZ && (comparePicking || shiftKey)) {
        const elA = ELEMENTS_BY_Z.get(selectedZ)
        const elB = ELEMENTS_BY_Z.get(z)
        if (elA && elB) setAnnouncement(`${tr.announce.comparePrefix} ${elA.name_tr} — ${elB.name_tr}`)
      } else if (selectedZ === z && inspectorOpen) {
        setAnnouncement(tr.announce.selectionCleared)
      } else {
        const el = ELEMENTS_BY_Z.get(z)
        if (el) setAnnouncement(`${tr.announce.selectedPrefix} ${el.name_tr}`)
      }
      dispatch({ type: 'SELECT_ELEMENT', z, shiftKey })
    },
    [selectedZ, comparePicking, inspectorOpen],
  )

  const handleOpenSearch = useCallback(() => {
    setMobileSheet(null)
    setSearchOpen(true)
  }, [])

  const handleMobileSheetChange = useCallback((next: MobileSheet) => {
    setMobileSheet(next)
    if (next !== null) setSearchOpen(false)
  }, [])

  const handleCloseMobileSheet = useCallback(() => setMobileSheet(null), [])
  const handleStartCompare = useCallback(() => dispatch({ type: 'TOGGLE_COMPARE_PICKING' }), [])
  const handleSwapCompare = useCallback(() => dispatch({ type: 'SWAP_COMPARE' }), [])
  const handleExitCompare = useCallback(() => dispatch({ type: 'EXIT_COMPARE' }), [])

  const handleResetPropertyCamera = useCallback(() => {
    dispatch({ type: 'SET_PROPERTY_VIEW', view: 'iso' })
    stageRef.current?.resetViewport()
  }, [])

  const handleResetLinesCamera = useCallback(() => {
    dispatch({ type: 'SET_LINES_VIEW', view: 'oblique' })
    stageRef.current?.resetViewport()
  }, [])

  const handleCloseInspector = useCallback(() => {
    dispatch({ type: 'CLOSE_INSPECTOR' })
    setAnnouncement(tr.announce.selectionCleared)
  }, [])

  const inspectorHeadingRef = useRef<HTMLHeadingElement | null>(null)
  const prevSelectedRef = useRef<number | null>(selectedZ)
  useEffect(() => {
    const prev = prevSelectedRef.current
    prevSelectedRef.current = selectedZ
    if (prev === null && selectedZ !== null && inspectorOpen) {
      inspectorHeadingRef.current?.focus({ preventScroll: true })
    } else if (prev !== null && selectedZ === null) {
      const tile = document.querySelector<HTMLButtonElement>(`button[data-z="${prev}"]`)
      if (tile && !tile.contains(document.activeElement)) tile.focus({ preventScroll: true })
    }
  }, [selectedZ, inspectorOpen])

  const handleSelectFromPanel = useCallback((z: number) => {
    dispatch({ type: 'SELECT_FROM_PANEL', z })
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
    handleSelect(firstZ)
    const button = document.querySelector<HTMLButtonElement>(`button[data-z="${firstZ}"]`)
    button?.focus()
  }, [searchResult, handleSelect])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (route.page !== 'stage') return
      // Rehber açıkken tuşları pencere yönetir (Esc onu kapatır); sahne kısayolları çalışmaz.
      if (helpOpen) return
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
        } else if (mobileSheet !== null) {
          event.preventDefault()
          setMobileSheet(null)
        } else if (comparePicking) {
          event.preventDefault()
          dispatch({ type: 'SET_COMPARE_PICKING', picking: false })
        } else if (compareZ !== null) {
          event.preventDefault()
          dispatch({ type: 'EXIT_COMPARE' })
        } else if (selectedZ !== null) {
          event.preventDefault()
          dispatch({ type: 'CLOSE_INSPECTOR' })
          setAnnouncement(tr.announce.selectionCleared)
        } else if (towerBlockFocus !== null) {
          event.preventDefault()
          handleTowerBlockFocus(null)
        } else if (pinnedLegend !== null) {
          event.preventDefault()
          setPinnedLegend(null)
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

      if (!searchOpen) {
        if (event.key === '+' || event.key === '=') {
          event.preventDefault()
          stageRef.current?.zoomBy(1.28)
          return
        }
        if (event.key === '-' || event.key === '_') {
          event.preventDefault()
          stageRef.current?.zoomBy(0.78)
          return
        }
        if (event.key === '0') {
          event.preventDefault()
          handleResetAll()
          return
        }
      }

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

      if (LETTER_RE.test(event.key)) {
        event.preventDefault()
        setSearchOpen(true)
        setSearchQuery(event.key)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    route.page,
    helpOpen,
    shortcutsOpen,
    searchOpen,
    mobileSheet,
    comparePicking,
    compareZ,
    selectedZ,
    towerBlockFocus,
    pinnedLegend,
    handleCloseSearch,
    handleLensChange,
    handleTowerBlockFocus,
    handleResetAll,
  ])

  const hudPresets: ViewPresetItem[] | undefined = useMemo(() => {
    if (lens === 'tower') {
      return [
        { id: 'oblique', label: tr.tower.oblique, active: towerView === 'oblique', onSelect: () => handleViewChange('oblique') },
        { id: 'front', label: tr.tower.front, active: towerView === 'front', onSelect: () => handleViewChange('front') },
        { id: 'side', label: tr.tower.side, active: towerView === 'side', onSelect: () => handleViewChange('side') },
        { id: 'top', label: tr.tower.top, active: towerView === 'top', onSelect: () => handleViewChange('top') },
      ]
    }
    if (lens === 'property' && property3d) {
      return [
        { id: 'iso', label: tr.propertySpace.views.iso, active: propertyView === 'iso', onSelect: () => handlePropertyViewChange('iso') },
        { id: 'xy', label: tr.propertySpace.views.xy, active: propertyView === 'xy', onSelect: () => handlePropertyViewChange('xy') },
        { id: 'xz', label: tr.propertySpace.views.xz, active: propertyView === 'xz', onSelect: () => handlePropertyViewChange('xz') },
        { id: 'yz', label: tr.propertySpace.views.yz, active: propertyView === 'yz', onSelect: () => handlePropertyViewChange('yz') },
      ]
    }
    if (lens === 'lines' && lines3d) {
      return [
        { id: 'oblique', label: tr.lines.views.oblique, active: linesView === 'oblique', onSelect: () => handleLinesViewChange('oblique') },
        { id: 'front', label: tr.lines.views.front, active: linesView === 'front', onSelect: () => handleLinesViewChange('front') },
        { id: 'side', label: tr.lines.views.side, active: linesView === 'side', onSelect: () => handleLinesViewChange('side') },
        { id: 'top', label: tr.lines.views.top, active: linesView === 'top', onSelect: () => handleLinesViewChange('top') },
      ]
    }
    return undefined
  }, [
    lens,
    towerView,
    property3d,
    propertyView,
    lines3d,
    linesView,
    handleViewChange,
    handlePropertyViewChange,
    handleLinesViewChange,
  ])

  const mobileSheetOpen = isMobile && showInspector && mobileSheetHeight > 0
  const dockSheetOpen = isMobile && mobileSheet !== null && dockSheetHeight > 0
  const coveringSheet = Math.max(mobileSheetOpen ? mobileSheetHeight : 0, dockSheetOpen ? dockSheetHeight : 0)
  // Sol üstteki başlık ve lejant kendi sütununda durur. Kulenin eğik bakışında bloklar sol alttan sağ üste
  // basamaklanır ve sol üst köşe boş kalır: sahne başlığın altına itilmez, ekranın bütün yüksekliğini kullanır.
  const captionOverlaysStage = lens === 'tower' && towerView === 'oblique' && towerBlockFocus === null
  const stageTopInset = isMobile || captionOverlaysStage ? 0 : captionBottom
  // Ara boyutlarda (ör. 1024×768, 1120×600) kule başlığın altına giriyordu; sığdırma o köşeyi boş bırakır.
  const stageAvoidCorner = !isMobile && captionOverlaysStage ? captionCorner : null
  // Lejant yalnızca başlığın sahneye binmediği bakışta sürekli görünür; öteki merceklerde sahnenin
  // yüksekliğini yemesin diye Renk panelinde kalır.
  const captionLegend = !captionOverlaysStage
    ? null
    : colorMode === 'category'
      ? LEGEND_CATEGORIES.map((code) => ({
          key: code,
          label: trSentence(tr.categories[code]),
          swatch: { kind: 'kategori' as const, code },
        }))
      : colorMode === 'block'
        ? LEGEND_BLOCKS.map((b) => ({
            key: b,
            label: `${b}${tr.tower.blockSuffix}`,
            swatch: { kind: 'blok' as const, code: b },
          }))
        : null
  const stageBottomInset = isMobile ? (coveringSheet > 0 ? bottomInset + coveringSheet : 58 + loupeTipHeight) : bottomInset

  useEffect(() => {
    if (!mobileSheetOpen || selectedZ === null) return
    stageRef.current?.ensureVisible(selectedZ)
  }, [mobileSheetOpen, selectedZ, stageBottomInset])

  const isCameraRotatedCustom =
    (lens === 'tower' && (towerView !== 'oblique' || towerBlockFocus !== null)) ||
    (lens === 'property' && property3d && propertyView !== 'iso') ||
    (lens === 'lines' && lines3d && linesView !== 'oblique')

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

  const dragHint =
    lens === 'tower'
      ? tr.tower.dragHint
      : lens === 'property' && property3d
        ? tr.propertySpace.dragHint
        : lens === 'lines' && lines3d
          ? tr.lines.dragHint
          : null

  const mobileCaptionText =
    lens === 'tower'
      ? `${tr.tower.caption} ${tr.tower.anomalyLegend}`
      : lens === 'property'
        ? property3d
          ? tr.propertySpace.caption3d
          : tr.propertySpace.caption
        : lens === 'similarity'
          ? similarityReady
            ? `${tr.similarity.caption} ${tr.similarity.captionTechnical}`
            : tr.similarity.loading
          : lens === 'lines'
            ? linesOrder === 'mendeleev'
              ? lines3d
                ? tr.lines.captionMendeleev3d
                : tr.lines.captionMendeleev2d
              : lines3d
                ? tr.lines.caption3d
                : tr.lines.caption2d
            : `${tr.layers.metricValuePrefix} ${metricCaptionName(metricProperty)}`

  const layersActive =
    colorMode !== 'category' ||
    timeOn ||
    relativityOn ||
    showEstimates ||
    (bridgesAvailable && bridgesOn) ||
    pinnedLegend !== null

  const lensOptionsNode =
    lens === 'property' ? (
      <PropertyOptions
        is3d={property3d}
        x={axisX}
        y={axisY}
        z={axisZ}
        xLog={axisXLog && logOk(axisX)}
        yLog={axisYLog && logOk(axisY)}
        zLog={axisZLog && logOk(axisZ)}
        exactPositions={exactPositions}
        trendMode={trendMode}
        onMode3d={(v) => dispatch({ type: 'SET_PROPERTY_3D', is3d: v })}
        onX={(p) => dispatch({ type: 'SET_AXIS', axis: 'x', prop: p })}
        onY={(p) => dispatch({ type: 'SET_AXIS', axis: 'y', prop: p })}
        onZ={(p) => dispatch({ type: 'SET_AXIS', axis: 'z', prop: p })}
        onXLog={(v) => dispatch({ type: 'SET_AXIS_LOG', axis: 'x', log: v })}
        onYLog={(v) => dispatch({ type: 'SET_AXIS_LOG', axis: 'y', log: v })}
        onZLog={(v) => dispatch({ type: 'SET_AXIS_LOG', axis: 'z', log: v })}
        onExactPositions={(exact) => dispatch({ type: 'SET_EXACT_POSITIONS', exact })}
        onTrendMode={(mode) => dispatch({ type: 'SET_TREND_MODE', mode })}
        onApplyPreset={handleApplyPropertyPreset}
        onResetCamera={handleResetPropertyCamera}
      />
    ) : lens === 'similarity' ? (
      <SimilarityOptions value={vectors} onChange={(v: VectorSet) => dispatch({ type: 'SET_VECTORS', vectors: v })} />
    ) : lens === 'tower' ? (
      <TowerOptions
        view={towerView}
        blockFocus={towerBlockFocus}
        onViewChange={handleViewChange}
        onBlockFocus={handleTowerBlockFocus}
      />
    ) : lens === 'classic' ? (
      <ClassicOptions
        columns={columns}
        group3={group3}
        onColumnsChange={handleColumnsChange}
        onGroup3Change={handleGroup3Change}
      />
    ) : (
      <LinesOptions
        is3d={lines3d}
        order={linesOrder}
        elevationProp={elevationProp}
        elevationLog={elevationLog && logOk(elevationProp)}
        selectedFamilies={selectedFamilies}
        onMode3d={(v) => dispatch({ type: 'SET_LINES_3D', is3d: v })}
        onOrder={(order) => dispatch({ type: 'SET_LINES_ORDER', order })}
        onElevationProp={(prop) => dispatch({ type: 'SET_ELEVATION_PROP', prop })}
        onElevationLog={(log) => dispatch({ type: 'SET_ELEVATION_LOG', log })}
        onToggleFamily={handleToggleFamily}
        onClearFamilies={handleClearFamilies}
        onResetCamera={handleResetLinesCamera}
      />
    )

  const optionsSummary = (() => {
    const label = tr.bar.optionsLabel[lens]
    if (lens === 'tower') {
      const view = towerView ? tr.tower[towerView] : tr.bar.freeView
      const block = towerBlockFocus ? `, ${towerBlockFocus}${tr.tower.blockSuffix}` : ''
      return `${label}: ${view}${block}`
    }
    if (lens === 'classic') {
      const g3 = group3 === 'iupac' ? tr.classic.group3Iupac : group3 === 'la_ac' ? tr.classic.group3LaAc : tr.classic.group3LuLr
      return `${label}: ${columns === 18 ? tr.classic.columns18 : tr.classic.columns32}, ${g3}`
    }
    if (lens === 'property') return `${label}: ${property3d ? tr.propertySpace.mode3d : tr.propertySpace.mode2d}`
    if (lens === 'similarity') return `${label}: ${tr.similarity[vectors]}`
    const orderLabel = linesOrder === 'mendeleev' ? `, ${tr.lines.orderMendeleev}` : ''
    return `${label}: ${lines3d ? tr.lines.mode3d : tr.lines.mode2d}${orderLabel}`
  })()

  const pinnedLegendText =
    pinnedLegend === null
      ? ''
      : pinnedLegend.kind === 'category'
        ? ` (${trSentence(tr.categories[pinnedLegend.code])})`
        : ` (${pinnedLegend.block}${tr.tower.blockSuffix})`
  const colorSummary = `${tr.layers.colorLabel}: ${tr.layers[colorMode]}${pinnedLegendText}`

  const propertyCollisionNote =
    lens === 'property' && !property3d
      ? exactPositions
        ? tr.propertySpace.exactNote
        : propertyScene.hadCollisions
          ? tr.propertySpace.collisionNote
          : null
      : null

  const layerNotes = [
    ...(lens === 'classic' && classicScene.iupacFallbackToLuLr ? [tr.classic.iupac32Note] : []),
    ...(propertyCollisionNote ? [propertyCollisionNote] : []),
    ...(timeOn ? [tr.layers.timeNote] : []),
    ...(relativityOn ? [tr.layers.relativityNote] : []),
    ...(showEstimates ? [tr.layers.estimatesNote] : []),
    ...(bridgesAvailable && bridgesOn ? [tr.bridges.note] : []),
  ]

  const barFitKey = [
    viewportWidth,
    lens,
    towerView,
    towerBlockFocus,
    columns,
    group3,
    property3d,
    exactPositions,
    trendMode,
    lines3d,
    linesOrder,
    selectedFamilies.size,
    vectors,
    colorSummary,
    timeOn,
    bridgesAvailable,
  ].join('|')

  const colorPanelNode = (
    <ColorPanel
      showToggles={isMobile}
      mode={colorMode}
      property={colorProperty}
      log={effectiveLog}
      domain={colorDomain}
      onModeChange={handleColorModeChange}
      onPropertyChange={(prop) => dispatch({ type: 'SET_COLOR_PROPERTY', prop })}
      onLogChange={(log) => dispatch({ type: 'SET_COLOR_LOG', log })}
      timeOn={timeOn}
      year={year}
      range={TIME_RANGE}
      onTimeOnChange={(on) => dispatch({ type: 'SET_TIME_ON', on })}
      onYearChange={(y) => dispatch({ type: 'SET_YEAR', year: y })}
      relativityOn={relativityOn}
      onRelativityOnChange={(on) => dispatch({ type: 'SET_RELATIVITY_ON', on })}
      showEstimates={showEstimates}
      onShowEstimatesChange={(on) => dispatch({ type: 'SET_SHOW_ESTIMATES', on })}
      bridgesAvailable={bridgesAvailable}
      bridgesOn={bridgesOn}
      onBridgesOnChange={(on) => dispatch({ type: 'SET_BRIDGES_ON', on })}
      focusOn={focusOn}
      onFocusOnChange={(on) => dispatch({ type: 'SET_FOCUS_ON', on })}
      phaseTempK={phaseTempK}
      onPhaseTempChange={(tempK) => dispatch({ type: 'SET_PHASE_TEMP', tempK })}
      pinnedLegend={pinnedLegend}
      onToggleLegend={handleToggleLegend}
      onHoverLegend={setHoveredLegend}
    />
  )

  const stageBackgroundClick =
    selectedZ !== null ? handleCloseInspector : mobileSheet !== null ? handleCloseMobileSheet : undefined

  return (
    <main
      aria-label={tr.app.title}
      style={{ '--cekmece-payi': `${rightInset}px`, '--alt-cubuk': `${bottomInset}px` } as CSSProperties}
    >
      <div className="srOnly" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {comparePicking && selectedElement ? (
        <div className={stageStyles.pickBanner} role="status">
          <span>{tr.compare.pickHintPrefix}</span>
          <span className={stageStyles.pickBannerText}>
            {selectedElement.name_tr} — {isMobile ? tr.compare.pickHintSuffixTouch : tr.compare.pickHintSuffix}
          </span>
          <button
            type="button"
            className={stageStyles.pickBannerCancel}
            onClick={() => dispatch({ type: 'SET_COMPARE_PICKING', picking: false })}
          >
            {tr.compare.cancelPick}
          </button>
        </div>
      ) : null}

      {isMobile ? (
        <MobileTopBar
          lensLabel={tr.lenses[lens]}
          searchOpen={searchOpen}
          query={searchQuery}
          orderedMatches={searchResult ? searchResult.orderedIds : null}
          theme={theme}
          onThemeChange={handleThemeChange}
          onOpenSearch={handleOpenSearch}
          onChangeQuery={setSearchQuery}
          onCloseSearch={handleCloseSearch}
          onSelectMatch={handleSelect}
          onSubmitFirst={handleSubmitFirstMatch}
          onOpenAbout={openAbout}
          onOpenMethod={() => openMethod()}
          onCopyLink={handleCopyLink}
          linkCopied={linkCopied}
          onOpenHelp={openHelp}
        />
      ) : (
        <SearchBar
          open={searchOpen}
          query={searchQuery}
          matchCount={searchResult ? searchResult.orderedIds.length : null}
          orderedMatches={searchResult ? searchResult.orderedIds : null}
          onOpen={handleOpenSearch}
          onChange={setSearchQuery}
          onSelectMatch={handleSelect}
          onSubmitFirst={handleSubmitFirstMatch}
          onClose={handleCloseSearch}
          leading={
            <MainMenu
              theme={theme}
              onThemeChange={handleThemeChange}
              linkCopied={linkCopied}
                onCopyLink={handleCopyLink}
              onExportSvg={handleExportSvg}
              onExportPng={handleExportPng}
              onOpenHelp={openHelp}
              onOpenShortcuts={() => setShortcutsOpen(true)}
              onOpenAbout={openAbout}
              onOpenMethod={() => openMethod()}
            />
          }
        />
      )}

      <Stage
        ref={stageRef}
        elements={ELEMENTS}
        scene={scene}
        markedIds={lens === 'tower' ? ANOMALIES : null}
        onUserRotate={handleUserRotate}
        onCameraFrame={handleCameraFrame}
        onViewportInfo={setViewportInfo}
        onDoubleReset={handleResetAll}
        onTouchLoupe={setTouchLoupeActive}
        onTileValuesVisible={setTileValuesVisible}
        metricProperty={metricProperty}
        colorMode={colorMode}
        fills={fills}
        phases={phases}
        bottomInset={stageBottomInset}
        topInset={stageTopInset}
        avoidCorner={stageAvoidCorner}
        rightInset={rightInset}
        onBackgroundClick={stageBackgroundClick}
        undiscoveredIds={undiscovered}
        tileNotes={tileNotes}
        dashedIds={dashedIds}
        showEstimates={showEstimates}
        relativityIds={relativityOn ? RELATIVITY_Z_SET : null}
        neighborLinks={stageNeighborLinks}
        bridgeLinks={stageBridgeLinks}
        comparePair={comparePair}
        comparePath={neighborPaths?.path ?? null}
        focusIds={focusIds}
        secondaryFocusIds={secondaryFocusIds}
        trendPaths={lens === 'property' && !property3d ? propertyScene.trendPaths : null}
        selectedZ={selectedZ}
        compareZ={compareZ}
        focusedZ={focusedZ}
        matchedIds={effectiveMatchedIds}
        onSelect={handleSelect}
        onFocusZ={(z) => dispatch({ type: 'SET_FOCUSED_Z', z })}
      />

      {!isMobile ? (
        <LensCaption
          lens={lens}
          metric={metricProperty}
          metricVisible={tileValuesVisible}
          property3d={property3d}
          lines3d={lines3d}
          linesOrder={linesOrder}
          similarityLoading={lens === 'similarity' && !similarityReady}
          hint={dragHint}
          notes={layerNotes}
          legend={captionLegend}
          onBottomChange={setCaptionBottom}
          onCornerChange={setCaptionCorner}
        >
          {lensTransition ? (
            <TransitionNote transition={lensTransition} total={ELEMENTS.length} onSelect={handleSelectFromPanel} />
          ) : null}
        </LensCaption>
      ) : null}

      <HoverProbe
        lens={lens}
        property3d={property3d}
        axisX={axisX}
        axisY={axisY}
        axisZ={axisZ}
        lines3d={lines3d}
        elevationProp={elevationProp}
        metricProperty={metricProperty}
        showEstimates={showEstimates}
        anomalies={ANOMALIES}
        forceVisible={touchLoupeActive}
        topInset={isMobile ? 0 : captionBottom}
      />

      <ViewportHud
        ref={hudRef}
        compact={isMobile}
        is3d={scene.rotatable}
        camera={scene.camera}
        compassLabels={scene.compassLabels}
        viewPresets={hudPresets}
        zoomPct={viewportInfo.zoomPct}
        canReset={viewportInfo.transformed || isCameraRotatedCustom}
        hasSelection={selectedZ !== null}
        onZoomIn={() => stageRef.current?.zoomBy(1.28)}
        onZoomOut={() => stageRef.current?.zoomBy(0.78)}
        onResetZoom={() => stageRef.current?.resetViewport()}
        onResetAll={handleResetAll}
        onFocusSelection={() => {
          if (selectedZ !== null) stageRef.current?.focusElement(selectedZ)
        }}
      />

      {showInspector && selectedElement ? (
        <Suspense fallback={null}>
          <LazyInspector
            ref={inspectorHeadingRef}
            element={selectedElement}
            lens={lens}
            lensName={tr.lenses[lens]}
            anomaly={ANOMALIES.has(selectedElement.z)}
            showEstimates={showEstimates}
            mobileSheet={isMobile}
            neighbors={neighbors}
            mapNear={mapNearOnly}
            bridges={isoBridges}
            comparison={comparison}
            neighborPaths={neighborPaths}
            comparePicking={comparePicking}
            onStartCompare={handleStartCompare}
            onSwapCompare={handleSwapCompare}
            onExitCompare={handleExitCompare}
            onClose={handleCloseInspector}
            onSelect={handleSelectFromPanel}
            onOpenSource={openMethod}
            onCopyLink={handleCopyLink}
            linkCopied={linkCopied}
            onSheetHeightChange={setMobileSheetHeight}
          />
        </Suspense>
      ) : null}

      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <HelpDialog open={helpOpen} onClose={closeHelp} />

      {isMobile ? (
        <MobileBottomDock
          ref={dockRef}
          lens={lens}
          sheet={mobileSheet}
          onSheetChange={handleMobileSheetChange}
          onLensChange={handleLensChange}
          captionText={mobileCaptionText}
          layersActive={layersActive}
          iupacFallbackToLuLr={lens === 'classic' && classicScene.iupacFallbackToLuLr}
          phaseBar={phaseBar}
          timeBar={
            timeOn ? { year, range: TIME_RANGE, onYearChange: (y) => dispatch({ type: 'SET_YEAR', year: y }) } : null
          }
          lensOptions={lensOptionsNode}
          layersContent={colorPanelNode}
          onSheetHeightChange={setDockSheetHeight}
          hideLoupeTip={showInspector}
          onLoupeTipHeightChange={setLoupeTipHeight}
        />
      ) : (
        <BottomBar
          ref={dockRef}
          lens={lens}
          onLensChange={handleLensChange}
          lensOptions={lensOptionsNode}
          optionsSummary={optionsSummary}
          colorSummary={colorSummary}
          colorContent={colorPanelNode}
          phaseBar={phaseBar}
          timeOn={timeOn}
          year={year}
          range={TIME_RANGE}
          onTimeOnChange={(on) => dispatch({ type: 'SET_TIME_ON', on })}
          onYearChange={(y) => dispatch({ type: 'SET_YEAR', year: y })}
          knownCount={undiscovered ? ELEMENTS.length - undiscovered.size : null}
          relativityOn={relativityOn}
          onRelativityOnChange={(on) => dispatch({ type: 'SET_RELATIVITY_ON', on })}
          showEstimates={showEstimates}
          onShowEstimatesChange={(on) => dispatch({ type: 'SET_SHOW_ESTIMATES', on })}
          bridgesAvailable={bridgesAvailable}
          bridgesOn={bridgesOn}
          onBridgesOnChange={(on) => dispatch({ type: 'SET_BRIDGES_ON', on })}
          focusOn={focusOn}
          onFocusOnChange={(on) => dispatch({ type: 'SET_FOCUS_ON', on })}
          fitKey={barFitKey}
        />
      )}
    </main>
  )
}
