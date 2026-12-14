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
import { flushSync } from 'react-dom'
import { BottomBar } from './controls/BottomBar.tsx'
import { ClassicOptions, LinesOptions, PropertyOptions, SimilarityOptions, TowerOptions } from './controls/LensOptions.tsx'
import { MobileBottomDock, type MobileSheet } from './controls/MobileBottomDock.tsx'
import { MobileTopBar } from './controls/MobileTopBar.tsx'
import { SearchBar } from './controls/SearchBar.tsx'
import searchStyles from './controls/SearchBar.module.css'
import { ShortcutsDialog } from './controls/ShortcutsDialog.tsx'
import { ThemePicker } from './controls/ThemePicker.tsx'
import { applyThemeWithTransition, readStoredTheme, storeTheme, type Theme } from './lib/theme.ts'
import { tr } from './i18n/tr.ts'
import { trSentence } from './lib/tr.ts'
import { getClassicScene } from './lenses/classic.ts'
import {
  TOWER_CAMERAS,
  getTowerScene,
  madelungAnomalies,
  type BlockLetter,
  type TowerView,
} from './lenses/tower.ts'
import { LensCaption } from './controls/LensCaption.tsx'
import { TransitionNote } from './controls/TransitionNote.tsx'
import { useLensTransition } from './controls/useLensTransition.ts'
import { DEFAULT_AXES, buildSearch, parseAxis, parseSelected } from './lib/urlState.ts'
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
import { ColorPanel, type LegendHighlight } from './controls/ColorPanel.tsx'
import { PHASE_MAX_K, PHASE_MIN_K, ROOM_TEMP_K, classifyPhase, type Phase } from './lib/phase.ts'
import { timeRange, undiscoveredAt } from './lib/time.ts'
import type { Camera } from './stage/projection.ts'
import { MOBILE_BREAKPOINT } from './stage/responsive.ts'
import { Stage, type StageHandle, type StageViewportInfo } from './stage/Stage.tsx'
import stageStyles from './stage/Stage.module.css'
import { ViewportHud, type ViewPresetItem, type ViewportHudHandle } from './stage/ViewportHud.tsx'
import { HoverProbe } from './stage/HoverProbe.tsx'
import { getPropertyScene, type Property3DPreset } from './lenses/property.ts'
import { SCATTER_3D_CAMERA, SCATTER_3D_CAMERAS, type Scatter3DView } from './lenses/scatter.ts'
import { LINES_3D_CAMERA, LINES_3D_CAMERAS, getLinesScene, type Lines3DView } from './lenses/lines.ts'
import {
  getSimilarityScene,
  isSimilarityLoaded,
  loadSimilarity,
  similarityNotes,
  type VectorSet,
} from './lenses/similarity.ts'
import { classicLayout, neighborSpecKey, type NeighborSpec } from './lib/neighbors.ts'
import { pathSteps, shortestNeighborPath, type NeighborPathView } from './lib/neighborPath.ts'
import { computeIsoBridges } from './lib/bridges.ts'
import { computeFocusSet } from './lib/focus.ts'
import { compareElements } from './lib/compare.ts'
import { useNeighbors } from './inspector/useNeighbors.ts'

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
const LENS_PARAM: Readonly<Record<string, LensId>> = {
  kule: 'tower',
  ozellik: 'property',
  benzerlik: 'similarity',
  klasik: 'classic',
  hatlar: 'lines',
}
const LENS_ANNOUNCE: Readonly<Record<LensId, string>> = {
  tower: tr.announce.lensTower,
  property: tr.announce.lensProperty,
  similarity: tr.announce.lensSimilarity,
  classic: tr.announce.lensClassic,
  lines: tr.announce.lensLines,
}

interface InitialParams {
  selected: number | null
  axisX: PropertyId
  axisY: PropertyId
  year: number | null
  relativity: boolean
  focus: boolean
  color: ColorMode
  phaseTempK: number
  lens: LensId
  view: TowerView
  columns: ClassicColumns
  group3: Group3Option
}

function readInitialParams(): InitialParams {
  if (typeof window === 'undefined') {
    return {
      selected: null,
      axisX: DEFAULT_AXES.x,
      axisY: DEFAULT_AXES.y,
      year: null,
      relativity: false,
      focus: true,
      color: 'category',
      phaseTempK: ROOM_TEMP_K,
      lens: 'tower',
      view: 'oblique',
      columns: 18,
      group3: 'iupac',
    }
  }
  const params = new URLSearchParams(window.location.search)
  const sutun = params.get('sutun')
  const grup3 = params.get('grup3')
  const bakis = params.get('bakis')
  const renk = params.get('renk')
  const zaman = Number(params.get('zaman'))
  const sicaklikRaw = params.get('sicaklik')
  const sicaklik = sicaklikRaw !== null && sicaklikRaw !== '' ? Number(sicaklikRaw) : NaN
  return {
    selected: parseSelected(params),
    axisX: parseAxis(params, 'x'),
    axisY: parseAxis(params, 'y'),
    year: Number.isInteger(zaman) && zaman > 0 ? zaman : null,
    relativity: params.get('gorelilik') === '1',
    focus: params.get('odak') !== '0',
    color: renk === 'blok' ? 'block' : renk === 'ozellik' ? 'property' : renk === 'faz' ? 'phase' : 'category',
    phaseTempK: Number.isFinite(sicaklik) && sicaklik >= PHASE_MIN_K && sicaklik <= PHASE_MAX_K ? sicaklik : ROOM_TEMP_K,
    lens: LENS_PARAM[params.get('mercek') ?? ''] ?? 'tower',
    view: bakis === 'onden' ? 'front' : bakis === 'yandan' ? 'side' : bakis === 'ustten' ? 'top' : 'oblique',
    columns: sutun === '32' ? 32 : 18,
    group3: grup3 === 'la_ac' || grup3 === 'lu_lr' ? grup3 : 'iupac',
  }
}

const DEFAULT_METRIC_PROPERTY: PropertyId = 'en_pauling'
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
const logOk = (p: PropertyId) => PROPERTIES.find((m) => m.id === p)?.log_allowed ?? false

export function App() {
  const initial = useMemo(() => readInitialParams(), [])

  const stageRef = useRef<StageHandle | null>(null)
  const hudRef = useRef<ViewportHudHandle | null>(null)

  const [lens, setLens] = useState<LensId>(initial.lens)
  const [towerView, setTowerView] = useState<TowerView | null>(initial.view)
  const [towerCamera, setTowerCamera] = useState<Camera>(TOWER_CAMERAS[initial.view])
  const [towerBlockFocus, setTowerBlockFocus] = useState<BlockLetter | null>(null)
  const [colorMode, setColorMode] = useState<ColorMode>(initial.color)
  const [colorProperty, setColorProperty] = useState<PropertyId>('ionization_energy_1')
  const [colorLog, setColorLog] = useState<boolean>(false)
  const [phaseTempK, setPhaseTempK] = useState<number>(initial.phaseTempK)
  const [timeOn, setTimeOn] = useState<boolean>(initial.year !== null)
  const [year, setYear] = useState<number>(initial.year ?? TIME_START)
  const [relativityOn, setRelativityOn] = useState<boolean>(initial.relativity)
  const [focusOn, setFocusOn] = useState<boolean>(initial.focus)
  const [showEstimates, setShowEstimates] = useState<boolean>(false)
  // Kutularda değer satırı görünüyor mu: "Gösterilen değer" satırı yalnızca o zaman yazılır (R3 Ö1).
  const [tileValuesVisible, setTileValuesVisible] = useState(true)
  const [bridgesOn, setBridgesOn] = useState<boolean>(false)
  const undiscovered = useMemo(() => (timeOn ? undiscoveredAt(ELEMENTS, year) : null), [timeOn, year])
  const [columns, setColumns] = useState<ClassicColumns>(initial.columns)
  const [group3, setGroup3] = useState<Group3Option>(initial.group3)

  // Etkileşimli lejant vurgusu (tıklanan sabitlenir, üzerine gelinen anlık öne çıkarır)
  const [pinnedLegend, setPinnedLegend] = useState<LegendHighlight>(null)
  const [hoveredLegend, setHoveredLegend] = useState<LegendHighlight>(null)

  // Seçim, üzerine gelinen (canlı prob) ve iki element karşılaştırma durumu
  const [selectedZ, setSelectedZ] = useState<number | null>(initial.selected)
  const [hoveredZ, setHoveredZ] = useState<number | null>(null)
  const [compareZ, setCompareZ] = useState<number | null>(null)
  const [comparePicking, setComparePicking] = useState<boolean>(false)
  const [focusedZ, setFocusedZ] = useState<number>(initial.selected ?? 1)
  const [viewportInfo, setViewportInfo] = useState<StageViewportInfo>({ zoomPct: 100, transformed: false })

  const [searchOpen, setSearchOpen] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false)
  const [mobileSheet, setMobileSheet] = useState<MobileSheet>(null)
  const [touchLoupeActive, setTouchLoupeActive] = useState<boolean>(false)
  const [route, setRoute] = useState(readRoute)
  const [announcement, setAnnouncement] = useState<string>('')
  const [theme, setTheme] = useState<Theme>(readStoredTheme)

  // Özellik uzayı (2): 2B ↔ 3B
  const [property3d, setProperty3d] = useState<boolean>(false)
  const [axisX, setAxisX] = useState<PropertyId>(initial.axisX)
  const [axisY, setAxisY] = useState<PropertyId>(initial.axisY)
  const [axisZ, setAxisZ] = useState<PropertyId>('en_pauling')
  const [axisXLog, setAxisXLog] = useState<boolean>(false)
  const [axisYLog, setAxisYLog] = useState<boolean>(false)
  const [axisZLog, setAxisZLog] = useState<boolean>(false)
  const [propertyView, setPropertyView] = useState<Scatter3DView | null>('iso')
  const [propertyCamera, setPropertyCamera] = useState<Camera>(SCATTER_3D_CAMERA)

  // Benzerlik haritası (3)
  const [vectors, setVectors] = useState<VectorSet>('magpie')
  const [similarityReady, setSimilarityReady] = useState(isSimilarityLoaded)

  // Kimyasal hatlar (5): 2B ↔ 3B kabartma + Odak/Bağlam aile filtresi
  const [lines3d, setLines3d] = useState<boolean>(false)
  const [elevationProp, setElevationProp] = useState<PropertyId>('melting_point')
  const [elevationLog, setElevationLog] = useState<boolean>(false)
  const [selectedFamilies, setSelectedFamilies] = useState<ReadonlySet<CategoryCode>>(() => new Set())
  const [linesView, setLinesView] = useState<Lines3DView | null>('oblique')
  const [linesCamera, setLinesCamera] = useState<Camera>(LINES_3D_CAMERA)

  const handleThemeChange = useCallback((next: Theme) => {
    // Kısa çapraz solma (DESIGN.md §7); React durumu aynı karede yazılır ki seçici de birlikte solsun.
    applyThemeWithTransition(next, () => flushSync(() => setTheme(next)))
    storeTheme(next)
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
    window.history.pushState(null, '', sourceId ? sourceHref(sourceId) : pathFor('method'))
    setRoute({ page: 'method', sourceId: sourceId ?? null })
    setAnnouncement(tr.announce.methodOpened)
  }, [])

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
    setLens(next)
    setTowerBlockFocus(null)
    window.history.pushState(null, '', pathFor('stage'))
    setRoute({ page: 'stage', sourceId: null })
    setAnnouncement(LENS_ANNOUNCE[next])
  }, [])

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
  const isMobile = viewportWidth <= MOBILE_BREAKPOINT
  const compactTower = viewportWidth <= 1100
  // Masaüstünde çekmece sahneyi her genişlikte daraltır: sahne kalan alana yeniden sığdırılır,
  // hiçbir kutu panelin altında kalmaz (kullanıcı kararı, 2026-12-13; DESIGN.md §6.3).
  const rightInset = !isMobile && selectedZ !== null ? drawerWidth : 0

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

  const classicScene = useMemo(() => getClassicScene(columns, group3), [columns, group3])
  const towerScene = useMemo(
    () => getTowerScene(towerCamera, TOWER_LABELS, compactTower),
    [towerCamera, compactTower],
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
        camera: propertyCamera,
      }),
    [property3d, axisX, axisY, axisZ, axisXLog, axisYLog, axisZLog, showEstimates, propertyCamera],
  )
  const similarityScene = useMemo(
    () => (similarityReady ? getSimilarityScene(vectors) : null),
    [vectors, similarityReady],
  )
  const linesScene = useMemo(
    () =>
      getLinesScene({
        is3d: lines3d,
        elevationProp,
        elevationLog: elevationLog && logOk(elevationProp),
        showEstimates,
        camera: linesCamera,
      }),
    [lines3d, elevationProp, elevationLog, showEstimates, linesCamera],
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

  // Her merceğin komşuluk tanımı (karşılaştırmadaki komşuluk yolu tablosu hepsini kullanır)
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
    lines: { kind: 'lines' },
  }
  const neighborSpec: NeighborSpec = lensNeighborSpecs[lens]
  const lensSpecsKey = LENS_ORDER.map((id) => neighborSpecKey(lensNeighborSpecs[id])).join('|')

  const neighbors = useNeighbors(neighborSpec, selectedZ)
  const lensTransition = useLensTransition(lens, neighborSpec)

  // Paylaşılabilir bağlantı: sahne durumu adres çubuğuna yazılır (geçmişe kayıt eklenmez).
  useEffect(() => {
    if (route.page !== 'stage') return
    const search = buildSearch({
      lens,
      view: towerView,
      color: colorMode,
      phaseTempK,
      year: timeOn ? year : null,
      relativity: relativityOn,
      focus: focusOn,
      columns,
      group3,
      selectedZ,
      axisX,
      axisY,
    })
    if (search !== window.location.search) {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${search}`)
    }
  }, [route.page, lens, towerView, colorMode, phaseTempK, timeOn, year, relativityOn, focusOn, columns, group3, selectedZ, axisX, axisY])
  const stageNeighborLinks = useMemo(() => {
    const base = neighbors?.links ?? null
    if (lens !== 'classic' || selectedZ === null) return base
    const diag = DIAGONAL_BY_Z.get(selectedZ)
    if (!diag) return base
    if (base?.some((l) => l.z === diag.partnerZ)) return base
    return [...(base ?? []), { z: diag.partnerZ, state: 'diagonal' as const }]
  }, [neighbors, lens, selectedZ])

  const selectedElement = selectedZ === null ? null : (ELEMENTS_BY_Z.get(selectedZ) ?? null)
  const hoveredElement = hoveredZ === null ? null : (ELEMENTS_BY_Z.get(hoveredZ) ?? null)

  // Eş-değer köprüleri (Klasik ve Kimyasal hatlar merceklerinde)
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

  // İki element karşılaştırması
  const comparison = useMemo(() => {
    if (selectedZ === null || compareZ === null || selectedZ === compareZ) return null
    const neighborSet = new Set<number>(neighbors ? [...neighbors.diff.kept, ...neighbors.diff.added] : [])
    return compareElements(selectedZ, compareZ, neighborSet, showEstimates)
  }, [selectedZ, compareZ, neighbors, showEstimates])

  // Komşuluk yolu: karşılaştırılan iki element arasındaki en kısa komşu zinciri (DESIGN.md §6.10)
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

  // Odak görünümü: seçime çizgiyle bağlı olmayan kutular solar (DESIGN.md §6.8)
  const focusIds = useMemo(
    () =>
      computeFocusSet({
        enabled: focusOn,
        selectedZ,
        linkedZ: stageNeighborLinks?.map((l) => l.z) ?? [],
        compareZ,
        bridgeZ: stageBridgeLinks ?? [],
        pathZ: neighborPaths?.path ?? [],
      }),
    [focusOn, selectedZ, stageNeighborLinks, compareZ, stageBridgeLinks, neighborPaths],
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

  // Alt çubuk sahneyi örtmesin: gerçek yüksekliği ölçülür (dar masaüstünde iki satıra kayabilir).
  const dockRef = useRef<HTMLElement | null>(null)
  const [bottomInset, setBottomInset] = useState(0)
  // Mobilde yarı açık inceleme sayfasının yüksekliği: sahne sayfanın üstündeki alana sığdırılır.
  const [mobileSheetHeight, setMobileSheetHeight] = useState(0)
  const [dockSheetHeight, setDockSheetHeight] = useState(0)
  const [captionBottom, setCaptionBottom] = useState(0)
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
  const phases = useMemo(() => {
    if (colorMode !== 'phase') return null
    const out = new Map<number, Phase | null>()
    for (const e of ELEMENTS) {
      out.set(e.z, classifyPhase(e, phaseTempK, showEstimates))
    }
    return out
  }, [colorMode, phaseTempK, showEstimates])

  // Kutuda gösterilen değer: 3B hatlarda irtifa metriği, özellik renginde o özellik, yoksa Pauling EN.
  const metricProperty: PropertyId =
    lens === 'lines' && lines3d ? elevationProp : colorMode === 'property' ? colorProperty : DEFAULT_METRIC_PROPERTY

  const handleColorModeChange = useCallback((next: ColorMode) => {
    setColorMode(next)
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
    setLens(next)
    setTowerBlockFocus(null)
    setAnnouncement(LENS_ANNOUNCE[next])
  }, [])

  const handleViewChange = useCallback((next: TowerView) => {
    setLens('tower')
    setTowerView(next)
    setTowerCamera(TOWER_CAMERAS[next])
    setAnnouncement(`${tr.announce.viewPrefix} ${tr.tower[next]}`)
  }, [])

  const handleTowerBlockFocus = useCallback((block: BlockLetter | null) => {
    setTowerBlockFocus(block)
    if (block === null) {
      stageRef.current?.resetViewport()
    } else {
      const zs = ELEMENTS.filter((e) => e.block === block).map((e) => e.z)
      stageRef.current?.focusElements(zs)
    }
  }, [])

  const handlePropertyViewChange = useCallback((next: Scatter3DView) => {
    setPropertyView(next)
    setPropertyCamera(SCATTER_3D_CAMERAS[next])
  }, [])

  const handleLinesViewChange = useCallback((next: Lines3DView) => {
    setLinesView(next)
    setLinesCamera(LINES_3D_CAMERAS[next])
  }, [])

  const handleApplyPropertyPreset = useCallback((preset: Property3DPreset) => {
    setAxisX(preset.x)
    setAxisY(preset.y)
    setAxisZ(preset.z)
    setAxisXLog(Boolean(preset.xLog))
    setAxisYLog(Boolean(preset.yLog))
    setAxisZLog(Boolean(preset.zLog))
  }, [])

  const handleUserRotate = useCallback(
    (camera: Camera) => {
      if (lens === 'tower') {
        setTowerView(null)
        setTowerCamera(camera)
      } else if (lens === 'property') {
        setPropertyView(null)
        setPropertyCamera(camera)
      } else if (lens === 'lines') {
        setLinesView(null)
        setLinesCamera(camera)
      }
    },
    [lens],
  )

  const handleCameraFrame = useCallback((camera: Camera) => {
    hudRef.current?.updateCamera(camera)
  }, [])

  const handleResetAll = useCallback(() => {
    stageRef.current?.resetViewport()
    if (lens === 'tower') {
      setTowerView('oblique')
      setTowerCamera(TOWER_CAMERAS.oblique)
      setTowerBlockFocus(null)
    } else if (lens === 'property' && property3d) {
      setPropertyView('iso')
      setPropertyCamera(SCATTER_3D_CAMERA)
    } else if (lens === 'lines' && lines3d) {
      setLinesView('oblique')
      setLinesCamera(LINES_3D_CAMERA)
    }
  }, [lens, property3d, lines3d])

  const handleToggleFamily = useCallback((code: CategoryCode) => {
    setSelectedFamilies((prev) => {
      const next = new Set(prev)
      if (next.has(code)) next.delete(code)
      else next.add(code)
      return next
    })
  }, [])

  const handleClearFamilies = useCallback(() => {
    setSelectedFamilies(new Set())
  }, [])

  const searchResult = useMemo(
    () => (searchOpen ? searchElements(ELEMENTS, searchQuery) : null),
    [searchOpen, searchQuery],
  )

  // Odak + Bağlam: arama, Kimyasal hatlar aile filtresi, Kuantum kulesi blok odağı ve etkileşimli lejant
  const effectiveMatchedIds = useMemo(() => {
    const sets: ReadonlySet<number>[] = []
    if (searchResult) sets.push(searchResult.matchedIds)
    if (lens === 'lines' && selectedFamilies.size > 0) {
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
  }, [searchResult, lens, selectedFamilies, towerBlockFocus, hoveredLegend, pinnedLegend])

  const handleColumnsChange = useCallback((next: ClassicColumns) => {
    setColumns(next)
    setAnnouncement(next === 18 ? tr.announce.classic18 : tr.announce.classic32)
  }, [])

  const handleGroup3Change = useCallback((next: Group3Option) => {
    setGroup3(next)
  }, [])

  const handleSelect = useCallback(
    (z: number, shiftKey = false) => {
      setFocusedZ(z)
      setMobileSheet(null)
      if (selectedZ !== null && z !== selectedZ && (comparePicking || shiftKey)) {
        setCompareZ(z)
        setComparePicking(false)
        const elA = ELEMENTS_BY_Z.get(selectedZ)
        const elB = ELEMENTS_BY_Z.get(z)
        if (elA && elB) {
          setAnnouncement(`${tr.announce.comparePrefix} ${elA.name_tr} — ${elB.name_tr}`)
        }
        return
      }
      setComparePicking(false)
      setSelectedZ((prev) => {
        if (prev === z) {
          setCompareZ(null)
          setAnnouncement(tr.announce.selectionCleared)
          return null
        }
        setCompareZ(null)
        const el = ELEMENTS_BY_Z.get(z)
        if (el) {
          setAnnouncement(`${tr.announce.selectedPrefix} ${el.name_tr}`)
        }
        return z
      })
    },
    [selectedZ, comparePicking],
  )

  const handleOpenSearch = useCallback(() => {
    setMobileSheet(null)
    setSearchOpen(true)
  }, [])

  const handleMobileSheetChange = useCallback((next: MobileSheet) => {
    setMobileSheet(next)
    if (next !== null) {
      setSearchOpen(false)
    }
  }, [])

  const handleCloseMobileSheet = useCallback(() => {
    setMobileSheet(null)
  }, [])

  const handleStartCompare = useCallback(() => {
    setComparePicking((prev) => !prev)
  }, [])

  const handleSwapCompare = useCallback(() => {
    if (selectedZ === null || compareZ === null) return
    setSelectedZ(compareZ)
    setCompareZ(selectedZ)
  }, [selectedZ, compareZ])

  const handleExitCompare = useCallback(() => {
    setCompareZ(null)
    setComparePicking(false)
  }, [])

  const handleResetPropertyCamera = useCallback(() => {
    setPropertyView('iso')
    setPropertyCamera(SCATTER_3D_CAMERA)
    stageRef.current?.resetViewport()
  }, [])

  const handleResetLinesCamera = useCallback(() => {
    setLinesView('oblique')
    setLinesCamera(LINES_3D_CAMERA)
    stageRef.current?.resetViewport()
  }, [])

  const handleCloseInspector = useCallback(() => {
    setSelectedZ(null)
    setCompareZ(null)
    setComparePicking(false)
    setAnnouncement(tr.announce.selectionCleared)
  }, [])

  // Odak: panel açılınca başlığına, kapanınca elementin kutusuna (DESIGN.md §6.3).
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

  const handleSelectFromPanel = useCallback((z: number) => {
    setFocusedZ(z)
    setSelectedZ(z)
    setCompareZ(null)
    setComparePicking(false)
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
    if (comparePicking && selectedZ !== null && firstZ !== selectedZ) {
      setCompareZ(firstZ)
      setComparePicking(false)
      const elA = ELEMENTS_BY_Z.get(selectedZ)
      const elB = ELEMENTS_BY_Z.get(firstZ)
      if (elA && elB) setAnnouncement(`${tr.announce.comparePrefix} ${elA.name_tr} — ${elB.name_tr}`)
    } else {
      setSelectedZ(firstZ)
      setCompareZ(null)
      setComparePicking(false)
      const el = ELEMENTS_BY_Z.get(firstZ)
      if (el) setAnnouncement(`${tr.announce.selectedPrefix} ${el.name_tr}`)
    }
    const button = document.querySelector<HTMLButtonElement>(`button[data-z="${firstZ}"]`)
    button?.focus()
  }, [searchResult, comparePicking, selectedZ])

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
        } else if (mobileSheet !== null) {
          event.preventDefault()
          setMobileSheet(null)
        } else if (comparePicking) {
          event.preventDefault()
          setComparePicking(false)
        } else if (compareZ !== null) {
          event.preventDefault()
          setCompareZ(null)
        } else if (selectedZ !== null) {
          event.preventDefault()
          setSelectedZ(null)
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

      // Görünüm kısayolları (arama kapalıyken; harf tuşlarıyla çakışmaz)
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

      // Rakamlar (1–5) arama kapalıyken mercek değiştirir.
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

  // Mobilde sahne alt çubuğun (ve açıksa inceleme, Seçenek ya da Katman sayfasının) üstünde kalır;
  // 58, sayfasız eski yerleşimi korur.
  const mobileSheetOpen = isMobile && selectedElement !== null && !comparePicking && mobileSheetHeight > 0
  const dockSheetOpen = isMobile && mobileSheet !== null && dockSheetHeight > 0
  const coveringSheet = Math.max(mobileSheetOpen ? mobileSheetHeight : 0, dockSheetOpen ? dockSheetHeight : 0)
  const stageBottomInset = isMobile ? (coveringSheet > 0 ? bottomInset + coveringSheet : 58) : bottomInset
  // Sayfa açılınca veya seçim değişince seçili kutu sayfanın üstünde görünür kalsın (yakınlaştırılmışsa kaydırılır).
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
            ? lines3d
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
        onMode3d={setProperty3d}
        onX={setAxisX}
        onY={setAxisY}
        onZ={setAxisZ}
        onXLog={setAxisXLog}
        onYLog={setAxisYLog}
        onZLog={setAxisZLog}
        onApplyPreset={handleApplyPropertyPreset}
        onResetCamera={handleResetPropertyCamera}
      />
    ) : lens === 'similarity' ? (
      <SimilarityOptions value={vectors} onChange={setVectors} />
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
        elevationProp={elevationProp}
        elevationLog={elevationLog && logOk(elevationProp)}
        selectedFamilies={selectedFamilies}
        onMode3d={setLines3d}
        onElevationProp={setElevationProp}
        onElevationLog={setElevationLog}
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
    return `${label}: ${lines3d ? tr.lines.mode3d : tr.lines.mode2d}`
  })()

  const pinnedLegendText =
    pinnedLegend === null
      ? ''
      : pinnedLegend.kind === 'category'
        ? ` (${trSentence(tr.categories[pinnedLegend.code])})`
        : ` (${pinnedLegend.block}${tr.tower.blockSuffix})`
  const colorSummary = `${tr.layers.colorLabel}: ${tr.layers[colorMode]}${pinnedLegendText}`

  // Masaüstünde açık katmanların notları sol üstteki açıklamada durur (alt çubuk tek satır kalsın diye).
  const layerNotes = [
    ...(lens === 'classic' && classicScene.iupacFallbackToLuLr ? [tr.classic.iupac32Note] : []),
    ...(timeOn ? [tr.layers.timeNote] : []),
    ...(relativityOn ? [tr.layers.relativityNote] : []),
    ...(showEstimates ? [tr.layers.estimatesNote] : []),
    ...(bridgesAvailable && bridgesOn ? [tr.bridges.note] : []),
  ]

  // Alt çubuğun genişliğini değiştiren her şey; değişince yoğunluk kademesi yeniden ölçülür.
  const barFitKey = [
    viewportWidth,
    lens,
    towerView,
    towerBlockFocus,
    columns,
    group3,
    property3d,
    lines3d,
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
      onPropertyChange={setColorProperty}
      onLogChange={setColorLog}
      timeOn={timeOn}
      year={year}
      range={TIME_RANGE}
      onTimeOnChange={setTimeOn}
      onYearChange={setYear}
      relativityOn={relativityOn}
      onRelativityOnChange={setRelativityOn}
      showEstimates={showEstimates}
      onShowEstimatesChange={setShowEstimates}
      bridgesAvailable={bridgesAvailable}
      bridgesOn={bridgesOn}
      onBridgesOnChange={setBridgesOn}
      focusOn={focusOn}
      onFocusOnChange={setFocusOn}
      phaseTempK={phaseTempK}
      onPhaseTempChange={setPhaseTempK}
      pinnedLegend={pinnedLegend}
      onToggleLegend={handleToggleLegend}
      onHoverLegend={setHoveredLegend}
    />
  )

  const showInspector = selectedElement !== null && !(isMobile && comparePicking)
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
            {selectedElement.name_tr} — {tr.compare.pickHintSuffix}
          </span>
          <button
            type="button"
            className={stageStyles.pickBannerCancel}
            onClick={() => setComparePicking(false)}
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
        />
      ) : (
        <SearchBar
          open={searchOpen}
          query={searchQuery}
          matchCount={searchResult ? searchResult.orderedIds.length : null}
          onOpen={handleOpenSearch}
          onChange={setSearchQuery}
          onSubmitFirst={handleSubmitFirstMatch}
          onClose={handleCloseSearch}
          leading={
            <>
              <a
                href={pathFor('about')}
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
                href={pathFor('method')}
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
                <span>{tr.controls.shortcutsLabel}</span>
              </button>
              <ThemePicker theme={theme} onChange={handleThemeChange} />
            </>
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
        topInset={isMobile ? 0 : captionBottom}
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
        selectedZ={selectedZ}
        compareZ={compareZ}
        focusedZ={focusedZ}
        matchedIds={effectiveMatchedIds}
        onSelect={handleSelect}
        onFocusZ={setFocusedZ}
        onHoverZ={setHoveredZ}
      />

      {!isMobile ? (
        <LensCaption
          lens={lens}
          metric={metricProperty}
          metricVisible={tileValuesVisible}
          property3d={property3d}
          lines3d={lines3d}
          similarityLoading={lens === 'similarity' && !similarityReady}
          hint={dragHint}
          notes={layerNotes}
          onBottomChange={setCaptionBottom}
        >
          {lensTransition ? (
            <TransitionNote transition={lensTransition} total={ELEMENTS.length} onSelect={handleSelectFromPanel} />
          ) : null}
        </LensCaption>
      ) : null}

      <HoverProbe
        element={hoveredElement}
        lens={lens}
        property3d={property3d}
        axisX={axisX}
        axisY={axisY}
        axisZ={axisZ}
        lines3d={lines3d}
        elevationProp={elevationProp}
        metricProperty={metricProperty}
        showEstimates={showEstimates}
        anomaly={hoveredElement !== null && ANOMALIES.has(hoveredElement.z)}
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

      {showInspector ? (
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
            onSheetHeightChange={setMobileSheetHeight}
          />
        </Suspense>
      ) : null}

      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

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
          lensOptions={lensOptionsNode}
          layersContent={colorPanelNode}
          onSheetHeightChange={setDockSheetHeight}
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
          timeOn={timeOn}
          year={year}
          range={TIME_RANGE}
          onTimeOnChange={setTimeOn}
          onYearChange={setYear}
          relativityOn={relativityOn}
          onRelativityOnChange={setRelativityOn}
          showEstimates={showEstimates}
          onShowEstimatesChange={setShowEstimates}
          bridgesAvailable={bridgesAvailable}
          bridgesOn={bridgesOn}
          onBridgesOnChange={setBridgesOn}
          focusOn={focusOn}
          onFocusOnChange={setFocusOn}
          fitKey={barFitKey}
        />
      )}
    </main>
  )
}
