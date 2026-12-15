import { tr } from '../i18n/tr.ts'
import { ELEMENTS, PROPERTIES, type CategoryCode, type ElementRecord, type PropertyId } from '../lib/data.ts'
import { formatNumber, trSentence } from '../lib/tr.ts'
import type { LinesOrderMode } from '../lib/urlState.ts'
import type { Camera, WorldPoint } from '../stage/projection.ts'
import type { Guide, SceneSpec } from '../stage/scene.ts'
import { CLASSIC_CAMERA } from './classic.ts'
import { usable } from './property.ts'
import { niceTicks, scaleNormalize, type Scale } from './scatter.ts'

/**
 * Kimyasal hatlar (5. mercek):
 * İki sıralama desteklenir:
 * - Ailelere göre (varsayılan): 10 kimyasal aile atom numarası sırasıyla paralel yatay hatlar hâlinde dizilir.
 * - Mendeleev sırası (Villars–Pettifor): 118 element tek sürekli kimyasal dizide (1–118) sıralanır ve
 *   altı okunabilir şeritte (1–20, 21–40, …, 101–118) gösterilir.
 * 2B kipte düz şematik hatlar, 3B kipte seçili özellik boyunca dikey kabartma (irtifa) açılır;
 * verisi eksik elementler sahte 0 atanmadan taban düzlemde ayrıştırılır.
 */

export const FAMILY_ORDER: readonly CategoryCode[] = [
  'alkali_metal',
  'alkaline_earth_metal',
  'transition_metal',
  'lanthanide',
  'actinide',
  'post_transition_metal',
  'metalloid',
  'reactive_nonmetal',
  'halogen',
  'noble_gas',
]

export type Lines3DView = 'oblique' | 'front' | 'side' | 'top'

export const LINES_3D_CAMERAS: Readonly<Record<Lines3DView, Camera>> = {
  oblique: { yaw: -0.34, pitch: 0.42, distance: 54 },
  front: { yaw: 0, pitch: 0.08, distance: 66 },
  side: { yaw: -Math.PI / 2, pitch: 0.22, distance: 66 },
  top: { yaw: 0, pitch: 1.22, distance: 58 },
}

export const LINES_3D_CAMERA: Camera = LINES_3D_CAMERAS.oblique

const START_X = -15
const STEP_X = 1.06
const ROW_STEP_2D = 1.55
const DEPTH_STEP_3D = 2.0
const BASE_Y_3D = 4.2
/** Taban düzlemden en düşük geçerli değere minimum yükselme: veri yok (taban) ile gerçek düşük değer ayrılır. */
const LIFT_MIN = 0.85
const ELEV_SPAN = 9.4

export interface LinesLensOptions {
  is3d: boolean
  order?: LinesOrderMode
  elevationProp: PropertyId
  elevationLog: boolean
  showEstimates: boolean
  camera?: Camera
  /**
   * Dar ekran (telefon): 2B kipte uzun hatlar (geçiş metalleri 34 element) satırlara bölünür ve aile adı
   * hattın üstüne yazılır. Tek satırda 390 px'e sığdırılan hatlarda kutular 4–5 px'e iniyor, aile adları
   * üst üste biniyordu.
   */
  compact?: boolean
}

const COMPACT_PER_ROW = 15
const COMPACT_LABEL_H = 0.95
const COMPACT_ROW_STEP = 1.15
const COMPACT_TRACK_GAP = 0.5

export interface LinesScene {
  scene: SceneSpec
  estimatedIds: ReadonlySet<number>
  missingIds: ReadonlySet<number>
  notes: ReadonlyMap<number, string>
}

interface LineTrack {
  id: string
  label: string
  members: readonly ElementRecord[]
}

const FAMILY_TRACKS: readonly LineTrack[] = FAMILY_ORDER.map((code) => ({
  id: code,
  label: trSentence(tr.categories[code]),
  members: ELEMENTS.filter((e) => e.category.code === code).sort((a, b) => a.z - b.z),
}))

/** Villars–Pettifor Mendeleev numarasına göre tek sürekli dizi (1–118). */
export const MENDELEEV_SEQUENCE: readonly ElementRecord[] = [...ELEMENTS].sort((a, b) => {
  const ma = a.properties.mendeleev_number.value ?? 1000 + a.z
  const mb = b.properties.mendeleev_number.value ?? 1000 + b.z
  return ma - mb || a.z - b.z
})

const MENDELEEV_BAND_SIZE = 20
const MENDELEEV_TRACKS: readonly LineTrack[] = (() => {
  const tracks: LineTrack[] = []
  for (let start = 0; start < MENDELEEV_SEQUENCE.length; start += MENDELEEV_BAND_SIZE) {
    const slice = MENDELEEV_SEQUENCE.slice(start, start + MENDELEEV_BAND_SIZE)
    const first = start + 1
    const last = start + slice.length
    tracks.push({
      id: `mendeleev-${first}-${last}`,
      label: `${tr.lines.mendeleevBandPrefix} ${first}–${last}`,
      members: slice,
    })
  }
  return tracks
})()

let cache: { key: string; result: LinesScene } | null = null

/**
 * Döndürme yalnızca kamerayı değiştirir. Konum haritası aynı nesne kalmalı: sahne, konumlar değişince
 * yakınlaştırmayı ve kaydırmayı %100'e sıfırlar (yeni düzen sayar), aynı kalınca korur.
 */
export function getLinesScene(o: LinesLensOptions): LinesScene {
  const key = [o.is3d, o.order ?? 'category', o.elevationProp, o.elevationLog, o.showEstimates, o.compact].join('|')
  if (cache?.key !== key) cache = { key, result: buildLinesScene(o) }
  const base = cache.result
  const camera = o.is3d ? (o.camera ?? LINES_3D_CAMERA) : base.scene.camera
  if (base.scene.camera === camera) return base
  return { ...base, scene: { ...base.scene, camera } }
}

function buildLinesScene(o: LinesLensOptions): LinesScene {
  const order: LinesOrderMode = o.order ?? 'category'
  const tracks = order === 'mendeleev' ? MENDELEEV_TRACKS : FAMILY_TRACKS
  const maxTrackLen = Math.max(...tracks.map((t) => t.members.length))
  const startX = order === 'mendeleev' ? -((maxTrackLen - 1) * STEP_X) / 2 + 1.4 : START_X
  const rowStep2d = order === 'mendeleev' ? 2.1 : ROW_STEP_2D
  const depthStep3d = order === 'mendeleev' ? 2.8 : DEPTH_STEP_3D

  const positions = new Map<number, WorldPoint>()
  const guides: Guide[] = []
  const estimatedIds = new Set<number>()
  const missingIds = new Set<number>()
  const notes = new Map<number, string>()

  if (!o.is3d && o.compact) {
    const x0 = -((COMPACT_PER_ROW - 1) * STEP_X) / 2
    // Önce düzen (aile adı satırı + hattın alt satırları), sonra dikeyde ortala.
    const rows: { y: number; label?: string; trackId: string; members: readonly ElementRecord[] }[] = []
    let y = 0
    for (const track of tracks) {
      rows.push({ y, label: track.label, trackId: track.id, members: [] })
      y += COMPACT_LABEL_H
      for (let c = 0; c * COMPACT_PER_ROW < track.members.length; c += 1) {
        rows.push({ y, trackId: `${track.id}-${c}`, members: track.members.slice(c * COMPACT_PER_ROW, (c + 1) * COMPACT_PER_ROW) })
        y += COMPACT_ROW_STEP
      }
      y += COMPACT_TRACK_GAP
    }
    const shift = (y - COMPACT_TRACK_GAP - COMPACT_ROW_STEP) / 2
    for (const row of rows) {
      const ry = row.y - shift
      if (row.label !== undefined) {
        guides.push({
          kind: 'text',
          key: `line-label-${row.trackId}`,
          at: { x: x0 - 0.5, y: ry + 0.1, depth: 0 },
          text: row.label,
          anchor: 'start',
          tone: 'series',
        })
        continue
      }
      guides.push({
        kind: 'shape',
        key: `line-track-${row.trackId}`,
        points: [
          { x: x0 - 0.55, y: ry, depth: 0 },
          { x: x0 + Math.max(0, row.members.length - 1) * STEP_X + 0.55, y: ry, depth: 0 },
        ],
        tone: 'line',
      })
      row.members.forEach((el, i) => positions.set(el.z, { x: x0 + i * STEP_X, y: ry, depth: 0 }))
    }
    return {
      scene: {
        id: `lines-2d-${order}-compact`,
        positions,
        camera: CLASSIC_CAMERA,
        cellAspect: 1,
        rotatable: false,
        guides,
        tileContent: 'symbol',
      },
      estimatedIds,
      missingIds,
      notes,
    }
  }

  if (!o.is3d) {
    const midRow = (tracks.length - 1) / 2
    for (let r = 0; r < tracks.length; r += 1) {
      const track = tracks[r]!
      const y = (r - midRow) * rowStep2d
      const xStart = startX - 0.55
      const xEnd = startX + Math.max(0, track.members.length - 1) * STEP_X + 0.55

      guides.push({
        kind: 'shape',
        key: `line-track-${track.id}`,
        points: [
          { x: xStart, y, depth: 0 },
          { x: xEnd, y, depth: 0 },
        ],
        tone: 'line',
      })
      guides.push({
        kind: 'text',
        key: `line-label-${track.id}`,
        at: { x: startX - 1.15, y, depth: 0 },
        text: track.label,
        anchor: 'end',
        tone: 'series',
      })

      for (let i = 0; i < track.members.length; i += 1) {
        const el = track.members[i]!
        positions.set(el.z, { x: startX + i * STEP_X, y, depth: 0 })
      }
    }

    return {
      scene: {
        id: `lines-2d-${order}`,
        positions,
        camera: CLASSIC_CAMERA,
        cellAspect: 1,
        rotatable: false,
        guides,
        tileContent: 'symbol',
      },
      estimatedIds,
      missingIds,
      notes,
    }
  }

  // 3B kabartma kipi: X = hat sırası, depth = hat, Y = seçili özellik irtifası (yukarı eksi Y).
  const rawValues = new Map<number, number | null>()
  const validValues: number[] = []
  for (const el of ELEMENTS) {
    const sv = el.properties[o.elevationProp]
    const v = usable(sv, o.elevationLog, o.showEstimates)
    rawValues.set(el.z, v)
    if (v !== null) {
      validValues.push(v)
      if (sv.status === 'estimated') estimatedIds.add(el.z)
    } else {
      missingIds.add(el.z)
      notes.set(el.z, `${tr.properties[o.elevationProp]}: ${tr.lines.noDataBaseline}`)
    }
  }

  const scale: Scale =
    validValues.length > 0
      ? { min: Math.min(...validValues), max: Math.max(...validValues), log: o.elevationLog }
      : { min: 0, max: 1, log: false }

  const midRow = (tracks.length - 1) / 2
  const frontDepth = -midRow * depthStep3d - 0.9
  const backDepth = midRow * depthStep3d + 0.9
  const leftEdge = startX - 0.8
  const rightEdge = startX + (maxTrackLen - 1) * STEP_X + 0.8

  // Taban düzlem çerçevesi (veri yok katmanı)
  guides.push({
    kind: 'shape',
    key: 'lines-3d-floor',
    points: [
      { x: leftEdge, y: BASE_Y_3D, depth: frontDepth },
      { x: rightEdge, y: BASE_Y_3D, depth: frontDepth },
      { x: rightEdge, y: BASE_Y_3D, depth: backDepth },
      { x: leftEdge, y: BASE_Y_3D, depth: backDepth },
    ],
    tone: 'plane',
  })

  for (let r = 0; r < tracks.length; r += 1) {
    const track = tracks[r]!
    const depth = (r - midRow) * depthStep3d
    const xStart = startX - 0.5
    const xEnd = startX + Math.max(0, track.members.length - 1) * STEP_X + 0.5

    guides.push({
      kind: 'shape',
      key: `lines-3d-track-${track.id}`,
      points: [
        { x: xStart, y: BASE_Y_3D, depth },
        { x: xEnd, y: BASE_Y_3D, depth },
      ],
      tone: 'line',
    })
    guides.push({
      kind: 'text',
      key: `lines-3d-label-${track.id}`,
      at: { x: startX - 1.25, y: BASE_Y_3D, depth },
      text: track.label,
      anchor: 'end',
      tone: 'series',
    })

    for (let i = 0; i < track.members.length; i += 1) {
      const el = track.members[i]!
      const x = startX + i * STEP_X
      const v = rawValues.get(el.z) ?? null
      if (v === null) {
        positions.set(el.z, { x, y: BASE_Y_3D, depth })
      } else {
        const norm = scaleNormalize(v, scale)
        const y = BASE_Y_3D - (LIFT_MIN + norm * ELEV_SPAN)
        positions.set(el.z, { x, y, depth })
        guides.push({
          kind: 'shape',
          key: `lines-stem-${el.z}`,
          points: [
            { x, y: BASE_Y_3D, depth },
            { x, y, depth },
          ],
          tone: 'line',
        })
      }
    }
  }

  // Dikey irtifa ekseni (sol ön köşede)
  const axisX = leftEdge - 0.4
  const axisTopY = BASE_Y_3D - (LIFT_MIN + ELEV_SPAN)
  guides.push({
    kind: 'shape',
    key: 'lines-3d-axis',
    points: [
      { x: axisX, y: BASE_Y_3D, depth: frontDepth },
      { x: axisX, y: axisTopY, depth: frontDepth },
    ],
    tone: 'line',
  })

  const meta = PROPERTIES.find((p) => p.id === o.elevationProp)
  const tickValues = scale.log ? niceTicks(scale.min, scale.max, true) : niceTicks(scale.min, scale.max, false, 4)
  const step = tickValues.length > 1 ? Math.abs(tickValues[1]! - tickValues[0]!) : 1
  const digits = scale.log ? 3 : Math.max(0, -Math.floor(Math.log10(step)))
  tickValues.forEach((tv, i) => {
    const at = scaleNormalize(tv, scale)
    if (at < -1e-9 || at > 1 + 1e-9) return
    const ty = BASE_Y_3D - (LIFT_MIN + at * ELEV_SPAN)
    guides.push({
      kind: 'shape',
      key: `lines-3d-tick-${i}`,
      points: [
        { x: axisX - 0.3, y: ty, depth: frontDepth },
        { x: axisX, y: ty, depth: frontDepth },
      ],
      tone: 'line',
    })
    guides.push({
      kind: 'text',
      key: `lines-3d-tick-lbl-${i}`,
      at: { x: axisX - 0.55, y: ty, depth: frontDepth },
      text: formatNumber(tv, { maximumFractionDigits: digits }),
      anchor: 'end',
      tone: 'axis',
    })
  })

  const titleParts = [meta?.unit ?? null, scale.log ? tr.propertySpace.logSuffix : null].filter(Boolean)
  const propLabel = trSentence(tr.properties[o.elevationProp])
  guides.push({
    kind: 'text',
    key: 'lines-3d-axis-title',
    at: { x: axisX, y: axisTopY - 1.1, depth: frontDepth },
    text: titleParts.length > 0 ? `${propLabel} (${titleParts.join(', ')})` : propLabel,
    anchor: 'start',
    tone: 'blockLabel',
  })

  return {
    scene: {
      id: `lines-3d-${order}-${o.elevationProp}-${o.elevationLog}-${o.showEstimates}`,
      positions,
      camera: o.camera ?? LINES_3D_CAMERA,
      cellAspect: 1,
      rotatable: true,
      guides,
      tileContent: 'symbol',
      foreshortenMode: 'volume',
      floorY: BASE_Y_3D,
      compassLabels: tr.compass.lines,
    },
    estimatedIds,
    missingIds,
    notes,
  }
}
