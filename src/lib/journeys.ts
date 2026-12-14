import type { LensId } from '../App.tsx'
import type { TowerView } from '../lenses/tower.ts'
import type { VectorSet } from '../lenses/similarity.ts'
import type { PropertyId } from './data.ts'
import type { ColorMode } from './palette.ts'
import { ROOM_TEMP_K } from './phase.ts'
import type { LinesOrderMode, PropertyTrendMode } from './urlState.ts'
import { tr } from '../i18n/tr.ts'

/**
 * Rehberli bilimsel keşifler ("Keşifler"):
 * Her adım, kullanıcıyı farklı mercekler, katmanlar ve elementler arasında gezdirerek
 * periyodik sistemin neden tek bir tablo olmadığını kanıtlar.
 */

export interface JourneyStepPatch {
  lens: LensId
  view?: TowerView
  selectedZ: number
  compareZ?: number | null
  openInspector?: boolean
  color?: ColorMode
  colorProp?: PropertyId
  phaseTempK?: number
  relativity?: boolean
  bridges?: boolean
  focus?: boolean
  axisX?: PropertyId
  axisY?: PropertyId
  property3d?: boolean
  trendMode?: PropertyTrendMode
  vectors?: VectorSet
  lines3d?: boolean
  linesOrder?: LinesOrderMode
}

export interface JourneyStep {
  title: string
  body: string
  patch: JourneyStepPatch
}

export interface Journey {
  id: string
  title: string
  summary: string
  steps: readonly JourneyStep[]
}

const STEP_PATCHES: Readonly<Record<string, readonly JourneyStepPatch[]>> = {
  'helium-two-places': [
    {
      lens: 'classic',
      selectedZ: 2,
      compareZ: null,
      openInspector: false,
      color: 'category',
      relativity: false,
      bridges: false,
      focus: true,
    },
    {
      lens: 'tower',
      view: 'front',
      selectedZ: 2,
      compareZ: null,
      openInspector: false,
      color: 'block',
      relativity: false,
      bridges: false,
      focus: true,
    },
    {
      lens: 'similarity',
      vectors: 'magpie',
      selectedZ: 2,
      compareZ: null,
      openInspector: true,
      color: 'category',
      relativity: false,
      bridges: false,
      focus: true,
    },
  ],
  'mercury-gold-relativity': [
    {
      lens: 'classic',
      selectedZ: 80,
      compareZ: null,
      openInspector: true,
      color: 'phase',
      phaseTempK: ROOM_TEMP_K,
      relativity: true,
      bridges: false,
      focus: true,
    },
    {
      lens: 'classic',
      selectedZ: 79,
      compareZ: null,
      openInspector: true,
      color: 'category',
      relativity: true,
      bridges: false,
      focus: true,
    },
    {
      lens: 'tower',
      view: 'oblique',
      selectedZ: 112,
      compareZ: null,
      openInspector: true,
      color: 'block',
      relativity: true,
      bridges: false,
      focus: true,
    },
  ],
  'diagonal-li-mg': [
    {
      lens: 'classic',
      selectedZ: 3,
      compareZ: null,
      openInspector: true,
      color: 'category',
      relativity: false,
      bridges: false,
      focus: true,
    },
    {
      lens: 'property',
      property3d: false,
      axisX: 'covalent_radius',
      axisY: 'en_pauling',
      trendMode: 'period',
      selectedZ: 3,
      compareZ: null,
      openInspector: false,
      color: 'category',
      relativity: false,
      bridges: false,
      focus: true,
    },
    {
      lens: 'classic',
      selectedZ: 3,
      compareZ: 12,
      openInspector: true,
      color: 'category',
      relativity: false,
      bridges: false,
      focus: true,
    },
  ],
  'iso-bridges-families': [
    {
      lens: 'lines',
      lines3d: false,
      linesOrder: 'category',
      selectedZ: 26,
      compareZ: null,
      openInspector: false,
      color: 'property',
      colorProp: 'en_pauling',
      relativity: false,
      bridges: true,
      focus: true,
    },
    {
      lens: 'lines',
      lines3d: false,
      linesOrder: 'mendeleev',
      selectedZ: 26,
      compareZ: null,
      openInspector: false,
      color: 'category',
      relativity: false,
      bridges: false,
      focus: true,
    },
  ],
}

export const JOURNEYS: readonly Journey[] = tr.journeys.items.map((item) => {
  const patches = STEP_PATCHES[item.id] ?? []
  return {
    id: item.id,
    title: item.title,
    summary: item.summary,
    steps: item.steps.map((s, idx) => ({
      title: s.title,
      body: s.body,
      patch: patches[idx]!,
    })),
  }
})

export function findJourney(id: string | null | undefined): Journey | null {
  if (!id) return null
  return JOURNEYS.find((j) => j.id === id) ?? null
}
