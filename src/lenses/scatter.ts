import type { Camera, WorldPoint } from '../stage/projection.ts'
import type { Guide, SceneSpec } from '../stage/scene.ts'
import { CLASSIC_CAMERA } from './classic.ts'

/**
 * Dağılım motoru (2B ve 3B): Özellik uzayı ve Benzerlik haritası.
 * Girdi 0–1 aralığında (nx, ny[, nz]) ya da null (veri yok); çıktı 2B ya da döndürülebilir 3B SceneSpec.
 */

/** 2B çizim alanı (dünya birimi). 0,04'lük kutu payı × 32 = 1,28 ≥ kutu genişliği; × 17,5 = 0,7 ≥ kutu yüksekliği. */
export const PLOT_W = 32
export const PLOT_H = 17.5
/** 3B dağılım küpü boyutları (döndürürken dengeli oran) */
export const PLOT_3D_W = 22
export const PLOT_3D_H = 16
export const PLOT_3D_D = 16
/** 3B Özellik uzayı varsayılan eğik kamerası */
export const SCATTER_3D_CAMERA: Camera = { yaw: -0.5, pitch: 0.34, distance: 46 }
/** Kutu yüksekliği / genişliği (mini kutu: yalnızca sembol) */
export const SCATTER_ASPECT = 0.7
/** Normalleştirilmiş uzayda kutu payı (similarity.json → box ile aynı) */
export const SCATTER_BOX = 0.04
const SCATTER_BOX_3D = 0.032

const STRIP_LINE = 2.0
const STRIP_COL_GAP = 1.1
const STRIP_COL_STEP = 1.15
const STRIP_ROW_STEP = SCATTER_ASPECT * 1.15

export interface ScatterAxis {
  /** Eksen başlığı (birimiyle) */
  title: string
  /** 0–1 konumunda tik etiketleri */
  ticks: ReadonlyArray<{ at: number; label: string }>
}

export interface ScatterPoint {
  nx: number
  ny: number
  nz?: number
}

export interface ScatterInput {
  id: string
  points: ReadonlyMap<number, ScatterPoint | null>
  xAxis?: ScatterAxis
  yAxis?: ScatterAxis
  zAxis?: ScatterAxis
  camera?: Camera
  selectedZ?: number | null
  stripLabel: string
}

/** Normalleştirilmiş 2B (nx, ny) → dünya. y yukarı doğru artar. */
export function plotToWorld(nx: number, ny: number): WorldPoint {
  return { x: (nx - 0.5) * PLOT_W, y: (0.5 - ny) * PLOT_H, depth: 0 }
}

/** Normalleştirilmiş 3B (nx, ny, nz) → dünya. nz = 0 arkada (+depth), nz = 1 önde (−depth). */
export function plotToWorld3D(nx: number, ny: number, nz: number): WorldPoint {
  return {
    x: (nx - 0.5) * PLOT_3D_W,
    y: (0.5 - ny) * PLOT_3D_H,
    depth: (0.5 - nz) * PLOT_3D_D,
  }
}

export function buildScatterScene(input: ScatterInput): SceneSpec {
  const is3d = Boolean(input.zAxis)
  const plotW = is3d ? PLOT_3D_W : PLOT_W
  const plotH = is3d ? PLOT_3D_H : PLOT_H
  const positions = new Map<number, WorldPoint>()
  const missing: number[] = []
  for (const [z, p] of [...input.points].sort((a, b) => a[0] - b[0])) {
    if (p) {
      positions.set(z, is3d ? plotToWorld3D(p.nx, p.ny, p.nz ?? 0.5) : plotToWorld(p.nx, p.ny))
    } else {
      missing.push(z)
    }
  }

  // "Veri yok" şeridi: çizim alanının sağında, atom numarası sırasıyla yukarıdan aşağı, gerekirse çok sütunlu.
  const perCol = Math.floor(plotH / STRIP_ROW_STEP) + 1
  const stripLineX = plotW / 2 + (is3d ? STRIP_LINE + 1.4 : STRIP_LINE)
  const stripLeft = stripLineX + STRIP_COL_GAP
  missing.forEach((z, i) => {
    const col = Math.floor(i / perCol)
    const row = i % perCol
    positions.set(z, { x: stripLeft + col * STRIP_COL_STEP, y: -plotH / 2 + row * STRIP_ROW_STEP, depth: 0 })
  })

  const guides: Guide[] = []
  const left = -plotW / 2 - 0.9
  const right = plotW / 2 + 0.6
  const top = -plotH / 2 - 0.6
  const bottom = plotH / 2 + 0.6

  if (is3d) {
    const back = PLOT_3D_D / 2 + 0.6
    const front = -PLOT_3D_D / 2 - 0.6

    // Taban ve arka çerçeve çizgileri (3B yönelim için hafif tel kafes)
    guides.push({
      kind: 'shape',
      key: 'cube-floor',
      tone: 'plane',
      points: [
        { x: left, y: bottom, depth: back },
        { x: right, y: bottom, depth: back },
        { x: right, y: bottom, depth: front },
        { x: left, y: bottom, depth: front },
      ],
    })
    guides.push({
      kind: 'shape',
      key: 'cube-back-top',
      tone: 'line',
      points: [
        { x: left, y: top, depth: back },
        { x: right, y: top, depth: back },
      ],
    })
    guides.push({
      kind: 'shape',
      key: 'cube-back-right',
      tone: 'line',
      points: [
        { x: right, y: top, depth: back },
        { x: right, y: bottom, depth: back },
      ],
    })

    // X ekseni (ön alt kenarda okunaklı)
    if (input.xAxis) {
      guides.push({
        kind: 'shape',
        key: 'x-axis',
        tone: 'line',
        points: [
          { x: left, y: bottom, depth: front },
          { x: right, y: bottom, depth: front },
        ],
      })
      for (const t of input.xAxis.ticks) {
        const p = plotToWorld3D(t.at, 0, 1)
        guides.push({
          kind: 'text',
          key: `xt-${t.label}`,
          at: { x: p.x, y: bottom + 0.65, depth: front },
          text: t.label,
          anchor: 'middle',
          tone: 'axis',
        })
      }
      guides.push({
        kind: 'text',
        key: 'x-title',
        at: { x: right, y: bottom + 1.45, depth: front },
        text: input.xAxis.title,
        anchor: 'end',
        tone: 'series',
      })
    }

    // Y ekseni (arka sol dikme)
    if (input.yAxis) {
      guides.push({
        kind: 'shape',
        key: 'y-axis',
        tone: 'line',
        points: [
          { x: left, y: top, depth: back },
          { x: left, y: bottom, depth: back },
        ],
      })
      for (const t of input.yAxis.ticks) {
        const p = plotToWorld3D(0, t.at, 0)
        guides.push({
          kind: 'text',
          key: `yt-${t.label}`,
          at: { x: left - 0.45, y: p.y, depth: back },
          text: t.label,
          anchor: 'end',
          tone: 'axis',
        })
      }
      guides.push({
        kind: 'text',
        key: 'y-title',
        at: { x: left, y: top - 0.75, depth: back },
        text: input.yAxis.title,
        anchor: 'start',
        tone: 'series',
      })
    }

    // Z ekseni (sol alt kenar: arkadan öne doğru artar)
    if (input.zAxis) {
      guides.push({
        kind: 'shape',
        key: 'z-axis',
        tone: 'line',
        points: [
          { x: left, y: bottom, depth: back },
          { x: left, y: bottom, depth: front },
        ],
      })
      for (const t of input.zAxis.ticks) {
        const p = plotToWorld3D(0, 0, t.at)
        guides.push({
          kind: 'text',
          key: `zt-${t.label}`,
          at: { x: left - 0.55, y: bottom + 0.4, depth: p.depth },
          text: t.label,
          anchor: 'end',
          tone: 'axis',
        })
      }
      guides.push({
        kind: 'text',
        key: 'z-title',
        at: { x: left - 0.5, y: bottom + 1.35, depth: front },
        text: input.zAxis.title,
        anchor: 'end',
        tone: 'series',
      })
    }

    // Seçili element varsa tabana düşey izdüşüm çizgisi
    if (input.selectedZ != null && input.points.get(input.selectedZ)) {
      const selPos = positions.get(input.selectedZ)
      if (selPos) {
        guides.push({
          kind: 'shape',
          key: 'selected-drop',
          tone: 'placeholder',
          points: [selPos, { x: selPos.x, y: bottom, depth: selPos.depth }],
        })
      }
    }
  } else {
    if (input.xAxis) {
      guides.push({
        kind: 'shape',
        key: 'x-axis',
        tone: 'line',
        points: [
          { x: left, y: bottom, depth: 0 },
          { x: right, y: bottom, depth: 0 },
        ],
      })
      for (const t of input.xAxis.ticks) {
        const p = plotToWorld(t.at, 0)
        guides.push({
          kind: 'text',
          key: `xt-${t.label}`,
          at: { x: p.x, y: bottom + 0.55, depth: 0 },
          text: t.label,
          anchor: 'middle',
          tone: 'axis',
        })
      }
      guides.push({
        kind: 'text',
        key: 'x-title',
        at: { x: right, y: bottom + 1.3, depth: 0 },
        text: input.xAxis.title,
        anchor: 'end',
        tone: 'series',
      })
    }
    if (input.yAxis) {
      guides.push({
        kind: 'shape',
        key: 'y-axis',
        tone: 'line',
        points: [
          { x: left, y: top, depth: 0 },
          { x: left, y: bottom, depth: 0 },
        ],
      })
      for (const t of input.yAxis.ticks) {
        const p = plotToWorld(0, t.at)
        guides.push({
          kind: 'text',
          key: `yt-${t.label}`,
          at: { x: left - 0.3, y: p.y, depth: 0 },
          text: t.label,
          anchor: 'end',
          tone: 'axis',
        })
      }
      guides.push({
        kind: 'text',
        key: 'y-title',
        at: { x: left, y: top - 0.6, depth: 0 },
        text: input.yAxis.title,
        anchor: 'start',
        tone: 'series',
      })
    }
  }

  if (missing.length > 0) {
    const x = stripLineX
    guides.push({
      kind: 'shape',
      key: 'strip',
      tone: 'placeholder',
      points: [
        { x, y: top, depth: 0 },
        { x, y: bottom, depth: 0 },
      ],
    })
    guides.push({
      kind: 'text',
      key: 'strip-label',
      at: { x: stripLeft - 0.5, y: top - 0.6, depth: 0 },
      text: input.stripLabel,
      anchor: 'start',
      tone: 'series',
    })
  }

  return {
    id: input.id,
    positions,
    camera: is3d ? (input.camera ?? SCATTER_3D_CAMERA) : CLASSIC_CAMERA,
    cellAspect: SCATTER_ASPECT,
    rotatable: is3d,
    guides,
    tileContent: 'symbol',
  }
}

// ---------------------------------------------------------------- ölçek

export interface Scale {
  min: number
  max: number
  log: boolean
}

export function scaleNormalize(v: number, s: Scale): number {
  const f = s.log ? Math.log10 : (x: number) => x
  const span = f(s.max) - f(s.min)
  if (Math.abs(span) < 1e-12) return 0.5
  return (f(v) - f(s.min)) / span
}

/** Doğrusal ölçekte 1–2–5 × 10ⁿ adımlı tikler; logaritmikte on'un kuvvetleri. */
export function niceTicks(min: number, max: number, log: boolean, target = 6): number[] {
  if (log) {
    const out: number[] = []
    for (let e = Math.ceil(Math.log10(min)); e <= Math.floor(Math.log10(max)); e += 1) out.push(10 ** e)
    return out
  }
  const raw = (max - min) / target
  if (raw <= 0 || !Number.isFinite(raw)) return [min]
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag
  const out: number[] = []
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) {
    out.push(Number(v.toPrecision(12)))
  }
  return out
}

/** İtme çizim alanının dışına taşırmasın (şeride veya eksenlere binmesin). */
function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

/**
 * Hafif, deterministik 2B çakışma önleme: kutular normalleştirilmiş uzayda `box` payıyla
 * çakışıyorsa az giren eksende yarı yarıya itilir. Atom numarası sırası sabittir.
 */
export function resolveCollisions(
  points: ReadonlyMap<number, { nx: number; ny: number }>,
  box = SCATTER_BOX,
  maxRounds = 300,
): Map<number, { nx: number; ny: number }> {
  const ids = [...points.keys()].sort((a, b) => a - b)
  const cur = new Map(ids.map((z) => [z, { ...points.get(z)! }]))
  for (let round = 0; round < maxRounds; round += 1) {
    let moved = false
    for (let i = 0; i < ids.length; i += 1) {
      const a = cur.get(ids[i]!)!
      for (let j = i + 1; j < ids.length; j += 1) {
        const b = cur.get(ids[j]!)!
        const dx = b.nx - a.nx
        const dy = b.ny - a.ny
        const px = box - Math.abs(dx)
        const py = box - Math.abs(dy)
        if (px <= 1e-9 || py <= 1e-9) continue
        moved = true
        if (px < py) {
          const s = (dx >= 0 ? 1 : -1) * (px / 2 + 1e-6)
          a.nx = clamp01(a.nx - s)
          b.nx = clamp01(b.nx + s)
        } else {
          const s = (dy >= 0 ? 1 : -1) * (py / 2 + 1e-6)
          a.ny = clamp01(a.ny - s)
          b.ny = clamp01(b.ny + s)
        }
      }
    }
    if (!moved) break
  }
  return cur
}

/** 3B dağılımda yalnızca üç eksende birden üst üste binen noktaları hafifçe ayırır. */
export function resolveCollisions3D(
  points: ReadonlyMap<number, { nx: number; ny: number; nz: number }>,
  box = SCATTER_BOX_3D,
  maxRounds = 180,
): Map<number, { nx: number; ny: number; nz: number }> {
  const ids = [...points.keys()].sort((a, b) => a - b)
  const cur = new Map(ids.map((z) => [z, { ...points.get(z)! }]))
  for (let round = 0; round < maxRounds; round += 1) {
    let moved = false
    for (let i = 0; i < ids.length; i += 1) {
      const a = cur.get(ids[i]!)!
      for (let j = i + 1; j < ids.length; j += 1) {
        const b = cur.get(ids[j]!)!
        const dx = b.nx - a.nx
        const dy = b.ny - a.ny
        const dz = b.nz - a.nz
        const px = box - Math.abs(dx)
        const py = box - Math.abs(dy)
        const pz = box - Math.abs(dz)
        if (px <= 1e-9 || py <= 1e-9 || pz <= 1e-9) continue
        moved = true
        if (px <= py && px <= pz) {
          const s = (dx >= 0 ? 1 : -1) * (px / 2 + 1e-6)
          a.nx = clamp01(a.nx - s)
          b.nx = clamp01(b.nx + s)
        } else if (py <= px && py <= pz) {
          const s = (dy >= 0 ? 1 : -1) * (py / 2 + 1e-6)
          a.ny = clamp01(a.ny - s)
          b.ny = clamp01(b.ny + s)
        } else {
          const s = (dz >= 0 ? 1 : -1) * (pz / 2 + 1e-6)
          a.nz = clamp01(a.nz - s)
          b.nz = clamp01(b.nz + s)
        }
      }
    }
    if (!moved) break
  }
  return cur
}
