import type { WorldPoint } from '../stage/projection.ts'
import type { Guide, SceneSpec } from '../stage/scene.ts'
import { CLASSIC_CAMERA } from './classic.ts'

/**
 * Dağılım motoru (docs/plan/ASAMA-4.md M1–M4): Özellik uzayı ve Benzerlik haritası.
 * Girdi 0–1 aralığında (nx, ny) ya da null (veri yok); çıktı düz bir SceneSpec.
 */

/** Çizim alanı (dünya birimi). 0,04'lük kutu payı × 32 = 1,28 ≥ kutu genişliği; × 17,5 = 0,7 ≥ kutu yüksekliği. */
export const PLOT_W = 32
export const PLOT_H = 17.5
/** Kutu yüksekliği / genişliği (mini kutu: yalnızca sembol) */
export const SCATTER_ASPECT = 0.7
/** Normalleştirilmiş uzayda kutu payı (similarity.json → box ile aynı) */
export const SCATTER_BOX = 0.04
/**
 * "Veri yok" şeridi çizim alanının sağında dikey sütunlardır: ekranlar yükseklikten çok
 * genişlikte boş yer bıraktığı için kutular böylece daha büyük çizilir.
 */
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

export interface ScatterInput {
  id: string
  points: ReadonlyMap<number, { nx: number; ny: number } | null>
  xAxis?: ScatterAxis
  yAxis?: ScatterAxis
  stripLabel: string
}

/** Normalleştirilmiş (nx, ny) → dünya. y yukarı doğru artar. */
export function plotToWorld(nx: number, ny: number): WorldPoint {
  return { x: (nx - 0.5) * PLOT_W, y: (0.5 - ny) * PLOT_H, depth: 0 }
}

export function buildScatterScene(input: ScatterInput): SceneSpec {
  const positions = new Map<number, WorldPoint>()
  const missing: number[] = []
  for (const [z, p] of [...input.points].sort((a, b) => a[0] - b[0])) {
    if (p) positions.set(z, plotToWorld(p.nx, p.ny))
    else missing.push(z)
  }

  // "Veri yok" şeridi: çizim alanının sağında, atom numarası sırasıyla yukarıdan aşağı, gerekirse çok sütunlu.
  const perCol = Math.floor(PLOT_H / STRIP_ROW_STEP) + 1
  const stripLineX = PLOT_W / 2 + STRIP_LINE
  const stripLeft = stripLineX + STRIP_COL_GAP
  missing.forEach((z, i) => {
    const col = Math.floor(i / perCol)
    const row = i % perCol
    positions.set(z, { x: stripLeft + col * STRIP_COL_STEP, y: -PLOT_H / 2 + row * STRIP_ROW_STEP, depth: 0 })
  })

  const guides: Guide[] = []
  const left = -PLOT_W / 2 - 0.9
  const right = PLOT_W / 2 + 0.6
  const top = -PLOT_H / 2 - 0.6
  const bottom = PLOT_H / 2 + 0.6
  if (input.xAxis) {
    guides.push({ kind: 'shape', key: 'x-axis', tone: 'line', points: [{ x: left, y: bottom, depth: 0 }, { x: right, y: bottom, depth: 0 }] })
    for (const t of input.xAxis.ticks) {
      const p = plotToWorld(t.at, 0)
      guides.push({ kind: 'text', key: `xt-${t.label}`, at: { x: p.x, y: bottom + 0.55, depth: 0 }, text: t.label, anchor: 'middle', tone: 'axis' })
    }
    guides.push({ kind: 'text', key: 'x-title', at: { x: right, y: bottom + 1.3, depth: 0 }, text: input.xAxis.title, anchor: 'end', tone: 'series' })
  }
  if (input.yAxis) {
    guides.push({ kind: 'shape', key: 'y-axis', tone: 'line', points: [{ x: left, y: top, depth: 0 }, { x: left, y: bottom, depth: 0 }] })
    for (const t of input.yAxis.ticks) {
      const p = plotToWorld(0, t.at)
      guides.push({ kind: 'text', key: `yt-${t.label}`, at: { x: left - 0.3, y: p.y, depth: 0 }, text: t.label, anchor: 'end', tone: 'axis' })
    }
    guides.push({ kind: 'text', key: 'y-title', at: { x: left, y: top - 0.6, depth: 0 }, text: input.yAxis.title, anchor: 'start', tone: 'series' })
  }
  if (missing.length > 0) {
    const x = stripLineX
    guides.push({ kind: 'shape', key: 'strip', tone: 'placeholder', points: [{ x, y: top, depth: 0 }, { x, y: bottom, depth: 0 }] })
    guides.push({ kind: 'text', key: 'strip-label', at: { x: stripLeft - 0.5, y: top - 0.6, depth: 0 }, text: input.stripLabel, anchor: 'start', tone: 'series' })
  }

  return { id: input.id, positions, camera: CLASSIC_CAMERA, cellAspect: SCATTER_ASPECT, rotatable: false, guides, tileContent: 'symbol' }
}

// ---------------------------------------------------------------- ölçek

export interface Scale {
  min: number
  max: number
  log: boolean
}

export function scaleNormalize(v: number, s: Scale): number {
  const f = s.log ? Math.log10 : (x: number) => x
  return (f(v) - f(s.min)) / (f(s.max) - f(s.min))
}

/** Doğrusal ölçekte 1–2–5 × 10ⁿ adımlı tikler; logaritmikte on'un kuvvetleri. */
export function niceTicks(min: number, max: number, log: boolean, target = 6): number[] {
  if (log) {
    const out: number[] = []
    for (let e = Math.ceil(Math.log10(min)); e <= Math.floor(Math.log10(max)); e += 1) out.push(10 ** e)
    return out
  }
  const raw = (max - min) / target
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag
  const out: number[] = []
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) {
    out.push(Number(v.toPrecision(12)))
  }
  return out
}

/**
 * Hafif, deterministik çakışma önleme (M3): kutular normalleştirilmiş uzayda `box` payıyla
 * çakışıyorsa az giren eksende yarı yarıya itilir. Atom numarası sırası sabittir.
 */
/** İtme çizim alanının dışına taşırmasın (şeride veya eksenlere binmesin). */
function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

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
