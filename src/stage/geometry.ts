import type { StageGridSpec } from '../lenses/classic.ts'

export interface StageGeometry {
  width: number
  height: number
  cellW: number
  cellH: number
  gap: number
  originX: number
  originY: number
  compact: boolean
  rowY: (row: number) => number
  colX: (col: number) => number
}

const SPACER_RATIO = 0.42

/**
 * Sahne boyutuna göre ızgara piksel geometrisini hesaplar.
 * Alt kenarda sol alt köşe kontrolü için, sol/üst kenarda eksen etiketleri için
 * temiz boşluk bırakır; hiçbir kutu kontrolle çakışmaz.
 */
export function computeStageGeometry(
  containerWidth: number,
  containerHeight: number,
  spec: StageGridSpec,
): StageGeometry {
  const safeW = Math.max(containerWidth, 320)
  const safeH = Math.max(containerHeight, 320)

  const gap = spec.cols > 20 ? 2 : safeW < 1000 ? 3 : 4
  const padLeft = spec.cols > 20 ? 26 : 30
  const padRight = 24
  const padTop = 72
  const padBottom = 72

  const availW = Math.max(safeW - padLeft - padRight, 240)
  const availH = Math.max(safeH - padTop - padBottom, 200)

  const hasSpacer = spec.spacerRow !== null
  const effectiveRows = hasSpacer ? spec.rows - 1 + SPACER_RATIO : spec.rows

  const maxCellW = Math.floor((availW - (spec.cols - 1) * gap) / spec.cols)
  const maxCellH = Math.floor((availH - (spec.rows - 1) * gap) / effectiveRows)

  const cellW = Math.max(24, maxCellW)
  const targetRatio = spec.cols > 20 ? 1.55 : 1.04
  const cellH = Math.max(36, Math.min(Math.floor(cellW * targetRatio), maxCellH))

  const spacerH = Math.round(cellH * SPACER_RATIO)
  const totalGridW = spec.cols * cellW + (spec.cols - 1) * gap
  const totalGridH = hasSpacer
    ? (spec.rows - 1) * cellH + spacerH + (spec.rows - 1) * gap
    : spec.rows * cellH + (spec.rows - 1) * gap

  const originX = Math.round(padLeft + Math.max(0, (availW - totalGridW) / 2))
  const originY = Math.round(padTop + Math.max(0, (availH - totalGridH) / 2))

  const colX = (col: number) => originX + col * (cellW + gap)
  const rowY = (row: number) => {
    if (!hasSpacer || spec.spacerRow === null || row <= spec.spacerRow) {
      return originY + row * (cellH + gap)
    }
    return originY + spec.spacerRow * (cellH + gap) + (spacerH + gap) + (row - spec.spacerRow - 1) * (cellH + gap)
  }

  return {
    width: safeW,
    height: safeH,
    cellW,
    cellH,
    gap,
    originX,
    originY,
    compact: cellW < 56,
    rowY,
    colX,
  }
}
