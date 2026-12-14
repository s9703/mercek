import type { LensId } from '../App.tsx'
import { LINES_3D_CAMERA, LINES_3D_CAMERAS, type Lines3DView } from '../lenses/lines.ts'
import type { Property3DPreset } from '../lenses/property.ts'
import { SCATTER_3D_CAMERA, SCATTER_3D_CAMERAS, type Scatter3DView } from '../lenses/scatter.ts'
import type { VectorSet } from '../lenses/similarity.ts'
import { TOWER_CAMERAS, type BlockLetter, type TowerView } from '../lenses/tower.ts'
import type { Camera } from '../stage/projection.ts'
import type { CategoryCode, ClassicColumns, Group3Option, PropertyId } from './data.ts'
import { findJourney, type JourneyStepPatch } from './journeys.ts'
import type { ColorMode } from './palette.ts'
import { PHASE_MAX_K, PHASE_MIN_K, ROOM_TEMP_K } from './phase.ts'
import {
  DEFAULT_AXES,
  DEFAULT_COLOR_PROP,
  DEFAULT_ELEVATION_PROP,
  parseAxis,
  parseBlockFocus,
  parseBool,
  parseCategory,
  parseColorMode,
  parseCompare,
  parseLens,
  parseLinesOrder,
  parsePropertyId,
  parseSelected,
  parseTowerView,
  parseTrendMode,
  parseVectors,
  type LinesOrderMode,
  type PropertyTrendMode,
  type ShareState,
} from './urlState.ts'

/** Zaman katmanı açılınca başlangıç yılı: Mendeleev'in tablosu (1869) */
export const TIME_START = 1869

export interface AppState {
  lens: LensId
  towerView: TowerView | null
  towerCamera: Camera
  towerBlockFocus: BlockLetter | null
  columns: ClassicColumns
  group3: Group3Option

  property3d: boolean
  axisX: PropertyId
  axisY: PropertyId
  axisZ: PropertyId
  axisXLog: boolean
  axisYLog: boolean
  axisZLog: boolean
  exactPositions: boolean
  trendMode: PropertyTrendMode
  propertyView: Scatter3DView | null
  propertyCamera: Camera

  vectors: VectorSet

  lines3d: boolean
  linesOrder: LinesOrderMode
  elevationProp: PropertyId
  elevationLog: boolean
  selectedFamilies: ReadonlySet<CategoryCode>
  linesView: Lines3DView | null
  linesCamera: Camera

  colorMode: ColorMode
  colorProperty: PropertyId
  colorLog: boolean
  phaseTempK: number
  timeOn: boolean
  year: number
  relativityOn: boolean
  focusOn: boolean
  showEstimates: boolean
  bridgesOn: boolean

  selectedZ: number | null
  compareZ: number | null
  comparePicking: boolean
  inspectorOpen: boolean
  focusedZ: number

  activeJourneyId: string | null
  journeyStepIndex: number
}

function applyJourneyPatch(state: AppState, patch: JourneyStepPatch): AppState {
  const nextView = patch.view ?? state.towerView ?? 'oblique'
  return {
    ...state,
    lens: patch.lens,
    towerView: patch.lens === 'tower' ? nextView : state.towerView,
    towerCamera: patch.lens === 'tower' ? TOWER_CAMERAS[nextView] : state.towerCamera,
    towerBlockFocus: null,
    selectedZ: patch.selectedZ,
    compareZ: patch.compareZ ?? null,
    comparePicking: false,
    inspectorOpen: patch.openInspector ?? true,
    focusedZ: patch.selectedZ,
    colorMode: patch.color ?? state.colorMode,
    colorProperty: patch.colorProp ?? state.colorProperty,
    phaseTempK: patch.phaseTempK ?? state.phaseTempK,
    relativityOn: patch.relativity ?? state.relativityOn,
    bridgesOn: patch.bridges ?? state.bridgesOn,
    focusOn: patch.focus ?? state.focusOn,
    property3d: patch.property3d ?? state.property3d,
    axisX: patch.axisX ?? state.axisX,
    axisY: patch.axisY ?? state.axisY,
    trendMode: patch.trendMode ?? state.trendMode,
    vectors: patch.vectors ?? state.vectors,
    lines3d: patch.lines3d ?? state.lines3d,
    linesOrder: patch.linesOrder ?? state.linesOrder,
  }
}

export function readInitialAppState(search?: string): AppState {
  const query = search ?? (typeof window === 'undefined' ? '' : window.location.search)
  const params = new URLSearchParams(query)

  const lens = parseLens(params)
  const towerView = parseTowerView(params)
  const selectedZ = parseSelected(params)
  const compareZ = parseCompare(params, selectedZ)
  const sutun = params.get('sutun')
  const grup3 = params.get('grup3')
  const zaman = Number(params.get('zaman'))
  const yearVal = Number.isInteger(zaman) && zaman > 0 ? zaman : null
  const sicaklikRaw = params.get('sicaklik')
  const sicaklik = sicaklikRaw !== null && sicaklikRaw !== '' ? Number(sicaklikRaw) : NaN
  const lineCat = parseCategory(params, 'aile')

  const base: AppState = {
    lens,
    towerView,
    towerCamera: TOWER_CAMERAS[towerView],
    towerBlockFocus: parseBlockFocus(params),
    columns: sutun === '32' ? 32 : 18,
    group3: grup3 === 'la_ac' || grup3 === 'lu_lr' ? grup3 : 'iupac',

    property3d: parseBool(params, '3b'),
    axisX: parseAxis(params, 'x'),
    axisY: parseAxis(params, 'y'),
    axisZ: parseAxis(params, 'z'),
    axisXLog: parseBool(params, 'logx'),
    axisYLog: parseBool(params, 'logy'),
    axisZLog: parseBool(params, 'logz'),
    exactPositions: parseBool(params, 'gercek'),
    trendMode: parseTrendMode(params),
    propertyView: 'iso',
    propertyCamera: SCATTER_3D_CAMERA,

    vectors: parseVectors(params),

    lines3d: parseBool(params, 'hat3b'),
    linesOrder: parseLinesOrder(params),
    elevationProp: parsePropertyId(params, 'yukseklik', DEFAULT_ELEVATION_PROP),
    elevationLog: parseBool(params, 'yukseklik_log'),
    selectedFamilies: lineCat ? new Set([lineCat]) : new Set(),
    linesView: 'oblique',
    linesCamera: LINES_3D_CAMERA,

    colorMode: parseColorMode(params),
    colorProperty: parsePropertyId(params, 'renk_ozellik', DEFAULT_COLOR_PROP),
    colorLog: parseBool(params, 'renk_log'),
    phaseTempK:
      Number.isFinite(sicaklik) && sicaklik >= PHASE_MIN_K && sicaklik <= PHASE_MAX_K ? sicaklik : ROOM_TEMP_K,
    timeOn: yearVal !== null,
    year: yearVal ?? TIME_START,
    relativityOn: parseBool(params, 'gorelilik'),
    focusOn: params.get('odak') !== '0',
    showEstimates: parseBool(params, 'tahmin'),
    bridgesOn: parseBool(params, 'kopru'),

    selectedZ,
    compareZ,
    comparePicking: false,
    inspectorOpen: selectedZ !== null,
    focusedZ: selectedZ ?? 1,

    activeJourneyId: null,
    journeyStepIndex: 0,
  }

  const journey = findJourney(params.get('kesif'))
  if (journey) {
    const rawStep = Number(params.get('adim'))
    const idx =
      Number.isInteger(rawStep) && rawStep >= 1 && rawStep <= journey.steps.length ? rawStep - 1 : 0
    const step = journey.steps[idx]
    if (step) {
      return {
        ...applyJourneyPatch(base, step.patch),
        activeJourneyId: journey.id,
        journeyStepIndex: idx,
      }
    }
  }
  return base
}

export function toShareState(s: AppState): ShareState {
  const firstFamily = s.selectedFamilies.size === 1 ? ([...s.selectedFamilies][0] ?? null) : null
  return {
    lens: s.lens,
    view: s.towerView,
    blockFocus: s.towerBlockFocus,
    color: s.colorMode,
    colorProp: s.colorProperty,
    colorLog: s.colorLog,
    phaseTempK: s.phaseTempK,
    year: s.timeOn ? s.year : null,
    relativity: s.relativityOn,
    showEstimates: s.showEstimates,
    bridges: s.bridgesOn,
    focus: s.focusOn,
    columns: s.columns,
    group3: s.group3,
    selectedZ: s.selectedZ,
    compareZ: s.compareZ,
    axisX: s.axisX,
    axisY: s.axisY,
    axisZ: s.axisZ,
    property3d: s.property3d,
    xLog: s.axisXLog,
    yLog: s.axisYLog,
    zLog: s.axisZLog,
    exactPositions: s.exactPositions,
    trendMode: s.trendMode,
    vectors: s.vectors,
    lines3d: s.lines3d,
    linesOrder: s.linesOrder,
    elevationProp: s.elevationProp,
    elevationLog: s.elevationLog,
    lineFilter: firstFamily,
    journeyId: s.activeJourneyId,
    journeyStep: s.journeyStepIndex,
  }
}

export type AppAction =
  | { type: 'SET_LENS'; lens: LensId }
  | { type: 'SET_TOWER_VIEW'; view: TowerView }
  | { type: 'SET_TOWER_CAMERA'; camera: Camera }
  | { type: 'SET_TOWER_BLOCK_FOCUS'; block: BlockLetter | null }
  | { type: 'SET_COLUMNS'; columns: ClassicColumns }
  | { type: 'SET_GROUP3'; group3: Group3Option }
  | { type: 'SET_PROPERTY_3D'; is3d: boolean }
  | { type: 'SET_AXIS'; axis: 'x' | 'y' | 'z'; prop: PropertyId }
  | { type: 'SET_AXIS_LOG'; axis: 'x' | 'y' | 'z'; log: boolean }
  | { type: 'SET_EXACT_POSITIONS'; exact: boolean }
  | { type: 'SET_TREND_MODE'; mode: PropertyTrendMode }
  | { type: 'APPLY_PROPERTY_PRESET'; preset: Property3DPreset }
  | { type: 'SET_PROPERTY_VIEW'; view: Scatter3DView }
  | { type: 'SET_PROPERTY_CAMERA'; camera: Camera }
  | { type: 'SET_VECTORS'; vectors: VectorSet }
  | { type: 'SET_LINES_3D'; is3d: boolean }
  | { type: 'SET_LINES_ORDER'; order: LinesOrderMode }
  | { type: 'SET_ELEVATION_PROP'; prop: PropertyId }
  | { type: 'SET_ELEVATION_LOG'; log: boolean }
  | { type: 'TOGGLE_FAMILY'; code: CategoryCode }
  | { type: 'CLEAR_FAMILIES' }
  | { type: 'SET_LINES_VIEW'; view: Lines3DView }
  | { type: 'SET_LINES_CAMERA'; camera: Camera }
  | { type: 'SET_COLOR_MODE'; mode: ColorMode }
  | { type: 'SET_COLOR_PROPERTY'; prop: PropertyId }
  | { type: 'SET_COLOR_LOG'; log: boolean }
  | { type: 'SET_PHASE_TEMP'; tempK: number }
  | { type: 'SET_TIME_ON'; on: boolean }
  | { type: 'SET_YEAR'; year: number }
  | { type: 'SET_RELATIVITY_ON'; on: boolean }
  | { type: 'SET_FOCUS_ON'; on: boolean }
  | { type: 'SET_SHOW_ESTIMATES'; on: boolean }
  | { type: 'SET_BRIDGES_ON'; on: boolean }
  | { type: 'SELECT_ELEMENT'; z: number; shiftKey?: boolean }
  | { type: 'SELECT_FROM_PANEL'; z: number }
  | { type: 'SET_FOCUSED_Z'; z: number }
  | { type: 'TOGGLE_COMPARE_PICKING' }
  | { type: 'SET_COMPARE_PICKING'; picking: boolean }
  | { type: 'SWAP_COMPARE' }
  | { type: 'EXIT_COMPARE' }
  | { type: 'CLOSE_INSPECTOR' }
  | { type: 'RESET_CAMERA' }
  | { type: 'START_JOURNEY'; id: string }
  | { type: 'STEP_JOURNEY'; delta: -1 | 1 }
  | { type: 'CLOSE_JOURNEY' }

export function appStateReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LENS':
      return { ...state, lens: action.lens, towerBlockFocus: null }
    case 'SET_TOWER_VIEW':
      return {
        ...state,
        lens: 'tower',
        towerView: action.view,
        towerCamera: TOWER_CAMERAS[action.view],
      }
    case 'SET_TOWER_CAMERA':
      return { ...state, towerView: null, towerCamera: action.camera }
    case 'SET_TOWER_BLOCK_FOCUS':
      return { ...state, towerBlockFocus: action.block }
    case 'SET_COLUMNS':
      return { ...state, columns: action.columns }
    case 'SET_GROUP3':
      return { ...state, group3: action.group3 }
    case 'SET_PROPERTY_3D':
      return { ...state, property3d: action.is3d }
    case 'SET_AXIS':
      if (action.axis === 'x') return { ...state, axisX: action.prop }
      if (action.axis === 'y') return { ...state, axisY: action.prop }
      return { ...state, axisZ: action.prop }
    case 'SET_AXIS_LOG':
      if (action.axis === 'x') return { ...state, axisXLog: action.log }
      if (action.axis === 'y') return { ...state, axisYLog: action.log }
      return { ...state, axisZLog: action.log }
    case 'SET_EXACT_POSITIONS':
      return { ...state, exactPositions: action.exact }
    case 'SET_TREND_MODE':
      return { ...state, trendMode: action.mode }
    case 'APPLY_PROPERTY_PRESET':
      return {
        ...state,
        axisX: action.preset.x,
        axisY: action.preset.y,
        axisZ: action.preset.z,
        axisXLog: Boolean(action.preset.xLog),
        axisYLog: Boolean(action.preset.yLog),
        axisZLog: Boolean(action.preset.zLog),
      }
    case 'SET_PROPERTY_VIEW':
      return { ...state, propertyView: action.view, propertyCamera: SCATTER_3D_CAMERAS[action.view] }
    case 'SET_PROPERTY_CAMERA':
      return { ...state, propertyView: null, propertyCamera: action.camera }
    case 'SET_VECTORS':
      return { ...state, vectors: action.vectors }
    case 'SET_LINES_3D':
      return { ...state, lines3d: action.is3d }
    case 'SET_LINES_ORDER':
      return { ...state, linesOrder: action.order }
    case 'SET_ELEVATION_PROP':
      return { ...state, elevationProp: action.prop }
    case 'SET_ELEVATION_LOG':
      return { ...state, elevationLog: action.log }
    case 'TOGGLE_FAMILY': {
      const next = new Set(state.selectedFamilies)
      if (next.has(action.code)) next.delete(action.code)
      else next.add(action.code)
      return { ...state, selectedFamilies: next }
    }
    case 'CLEAR_FAMILIES':
      return { ...state, selectedFamilies: new Set() }
    case 'SET_LINES_VIEW':
      return { ...state, linesView: action.view, linesCamera: LINES_3D_CAMERAS[action.view] }
    case 'SET_LINES_CAMERA':
      return { ...state, linesView: null, linesCamera: action.camera }
    case 'SET_COLOR_MODE':
      return { ...state, colorMode: action.mode }
    case 'SET_COLOR_PROPERTY':
      return { ...state, colorProperty: action.prop }
    case 'SET_COLOR_LOG':
      return { ...state, colorLog: action.log }
    case 'SET_PHASE_TEMP':
      return { ...state, phaseTempK: action.tempK }
    case 'SET_TIME_ON':
      return { ...state, timeOn: action.on }
    case 'SET_YEAR':
      return { ...state, year: action.year }
    case 'SET_RELATIVITY_ON':
      return { ...state, relativityOn: action.on }
    case 'SET_FOCUS_ON':
      return { ...state, focusOn: action.on }
    case 'SET_SHOW_ESTIMATES':
      return { ...state, showEstimates: action.on }
    case 'SET_BRIDGES_ON':
      return { ...state, bridgesOn: action.on }
    case 'SELECT_ELEMENT': {
      const { z, shiftKey = false } = action
      if (state.selectedZ !== null && z !== state.selectedZ && (state.comparePicking || shiftKey)) {
        return {
          ...state,
          focusedZ: z,
          compareZ: z,
          comparePicking: false,
          inspectorOpen: true,
        }
      }
      if (state.selectedZ === z && state.inspectorOpen) {
        return {
          ...state,
          focusedZ: z,
          selectedZ: null,
          compareZ: null,
          comparePicking: false,
          inspectorOpen: false,
        }
      }
      return {
        ...state,
        focusedZ: z,
        selectedZ: z,
        compareZ: null,
        comparePicking: false,
        inspectorOpen: true,
      }
    }
    case 'SELECT_FROM_PANEL':
      return {
        ...state,
        focusedZ: action.z,
        selectedZ: action.z,
        compareZ: null,
        comparePicking: false,
        inspectorOpen: true,
      }
    case 'SET_FOCUSED_Z':
      return { ...state, focusedZ: action.z }
    case 'TOGGLE_COMPARE_PICKING':
      return { ...state, comparePicking: !state.comparePicking }
    case 'SET_COMPARE_PICKING':
      return { ...state, comparePicking: action.picking }
    case 'SWAP_COMPARE':
      if (state.selectedZ === null || state.compareZ === null) return state
      return { ...state, selectedZ: state.compareZ, compareZ: state.selectedZ }
    case 'EXIT_COMPARE':
      return { ...state, compareZ: null, comparePicking: false }
    case 'CLOSE_INSPECTOR':
      return {
        ...state,
        selectedZ: null,
        compareZ: null,
        comparePicking: false,
        inspectorOpen: false,
      }
    case 'RESET_CAMERA':
      if (state.lens === 'tower') {
        return { ...state, towerView: 'oblique', towerCamera: TOWER_CAMERAS.oblique, towerBlockFocus: null }
      }
      if (state.lens === 'property' && state.property3d) {
        return { ...state, propertyView: 'iso', propertyCamera: SCATTER_3D_CAMERA }
      }
      if (state.lens === 'lines' && state.lines3d) {
        return { ...state, linesView: 'oblique', linesCamera: LINES_3D_CAMERA }
      }
      return state
    case 'START_JOURNEY': {
      const journey = findJourney(action.id)
      const step = journey?.steps[0]
      if (!journey || !step) return state
      return {
        ...applyJourneyPatch(state, step.patch),
        activeJourneyId: journey.id,
        journeyStepIndex: 0,
      }
    }
    case 'STEP_JOURNEY': {
      const journey = findJourney(state.activeJourneyId)
      if (!journey) return state
      const nextIdx = Math.max(0, Math.min(journey.steps.length - 1, state.journeyStepIndex + action.delta))
      const step = journey.steps[nextIdx]
      if (!step) return state
      return {
        ...applyJourneyPatch(state, step.patch),
        activeJourneyId: journey.id,
        journeyStepIndex: nextIdx,
      }
    }
    case 'CLOSE_JOURNEY':
      return { ...state, activeJourneyId: null, journeyStepIndex: 0 }
  }
}

export { DEFAULT_AXES }
