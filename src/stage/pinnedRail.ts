import { computePinnedRailMetrics, type StagePad } from './responsive.ts'

/**
 * 3B sahnelerde sabit 2B "Veri yok" kenar rayı yerleşimi.
 * Geniş ekranda sağ kenarda dikey ray, dar ekranda alt kenarda yatay şerit olarak yerleşir.
 */

export interface PinnedRailSlot {
  x: number
  y: number
  scale: number
}

export interface PinnedRailLayout {
  orientation: 'right' | 'bottom'
  railW: number
  railH: number
  divider: { x1: number; y1: number; x2: number; y2: number }
  title: { x: number; y: number; textAnchor: 'start' | 'middle' }
  slots: Map<number, PinnedRailSlot>
}

export function computePinnedRailLayout(
  pinnedIds: ReadonlySet<number> | undefined,
  stageW: number,
  stageH: number,
  pad: StagePad,
  tileW: number,
  tileH: number,
): PinnedRailLayout | null {
  if (!pinnedIds || pinnedIds.size === 0) return null

  const sorted = [...pinnedIds].sort((a, b) => a - b)
  const innerW = Math.max(200, stageW - pad.left - pad.right)
  const innerH = Math.max(200, stageH - pad.top - pad.bottom)
  const metrics = computePinnedRailMetrics(sorted.length, innerW, innerH, stageW)
  const slotScale = Math.min(metrics.tileW / Math.max(tileW, 1), metrics.tileH / Math.max(tileH, 1))
  const slots = new Map<number, PinnedRailSlot>()

  if (metrics.orientation === 'bottom') {
    const usableW = Math.max(120, innerW - 8)
    const perRow = Math.max(4, Math.floor((usableW + metrics.gap) / (metrics.tileW + metrics.gap)))
    const railTop = stageH - pad.bottom - metrics.railH
    const dividerY = railTop + 4
    const startY = dividerY + 18 + metrics.tileH / 2
    const startX = pad.left + 4 + metrics.tileW / 2

    sorted.forEach((z, i) => {
      const col = i % perRow
      const row = Math.floor(i / perRow)
      slots.set(z, {
        x: startX + col * (metrics.tileW + metrics.gap),
        y: startY + row * (metrics.tileH + metrics.gap),
        scale: slotScale,
      })
    })

    return {
      orientation: 'bottom',
      railW: 0,
      railH: metrics.railH,
      divider: { x1: pad.left, y1: dividerY, x2: stageW - pad.right, y2: dividerY },
      title: { x: pad.left + 4, y: dividerY + 13, textAnchor: 'start' },
      slots,
    }
  }

  const usableH = Math.max(120, innerH - 28)
  const perCol = Math.max(4, Math.floor(usableH / (metrics.tileH + metrics.gap)))
  const railLeft = stageW - pad.right - metrics.railW
  const dividerX = railLeft + 4
  const startX = dividerX + 10 + metrics.tileW / 2
  const startY = pad.top + 24 + metrics.tileH / 2

  sorted.forEach((z, i) => {
    const col = Math.floor(i / perCol)
    const row = i % perCol
    slots.set(z, {
      x: startX + col * (metrics.tileW + metrics.gap),
      y: startY + row * (metrics.tileH + metrics.gap),
      scale: slotScale,
    })
  })

  return {
    orientation: 'right',
    railW: metrics.railW,
    railH: 0,
    divider: { x1: dividerX, y1: pad.top + 8, x2: dividerX, y2: stageH - pad.bottom - 8 },
    title: { x: dividerX + 10, y: pad.top + 14, textAnchor: 'start' },
    slots,
  }
}
