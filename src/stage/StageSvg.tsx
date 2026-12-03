import type { StageGridSpec } from '../lenses/classic.ts'
import type { StageGeometry } from './geometry.ts'
import styles from './Stage.module.css'

interface StageSvgProps {
  spec: StageGridSpec
  geometry: StageGeometry
}

/**
 * 118 element kutusunun altındaki tek SVG katmanı (AGENTS.md §3.3).
 * Grup ve periyot kılavuzları ile IUPAC 3. grup yer tutucularını çizer.
 */
export function StageSvg({ spec, geometry }: StageSvgProps) {
  const { width, height, cellW, cellH, colX, rowY, compact } = geometry
  const fStartCol = spec.effectiveGroup3 === 'iupac' ? 2 : 3

  return (
    <svg
      className={styles.svgLayer}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      {/* Grup numaraları (1–18) */}
      {spec.colLabels.map((lbl) => {
        if (lbl.col === undefined) return null
        const x = colX(lbl.col) + cellW / 2
        const y = rowY(lbl.topRow ?? 0) - 9
        return (
          <text
            key={`col-${lbl.col}`}
            x={x}
            y={y}
            textAnchor="middle"
            className={styles.axisLabel}
          >
            {lbl.text}
          </text>
        )
      })}

      {/* Periyot numaraları (1–7) ve 18 sütunda lantanit/aktinit satır etiketleri */}
      {spec.rowLabels.map((lbl) => {
        if (lbl.row === undefined) return null
        const y = rowY(lbl.row) + cellH / 2
        if (lbl.row >= 8) {
          const x = colX(fStartCol) - 10
          return (
            <text
              key={`row-${lbl.row}`}
              x={x}
              y={y}
              textAnchor="end"
              dominantBaseline="central"
              className={styles.seriesLabel}
            >
              {lbl.text}
            </text>
          )
        }
        const x = colX(0) - 10
        return (
          <text
            key={`row-${lbl.row}`}
            x={x}
            y={y}
            textAnchor="end"
            dominantBaseline="central"
            className={styles.axisLabel}
          >
            {lbl.text}
          </text>
        )
      })}

      {/* IUPAC 18 sütunda 3. grup yer tutucuları (57–71 ve 89–103) — element değildir */}
      {spec.placeholders.map((ph) => {
        const x = colX(ph.col)
        const y = rowY(ph.row)
        return (
          <g key={ph.label}>
            <rect
              x={x + 0.5}
              y={y + 0.5}
              width={cellW - 1}
              height={cellH - 1}
              rx={3}
              className={styles.placeholderBox}
            />
            <text
              x={x + cellW / 2}
              y={y + cellH / 2}
              textAnchor="middle"
              dominantBaseline="central"
              className={compact ? styles.placeholderTextCompact : styles.placeholderText}
            >
              {ph.label}
            </text>
          </g>
        )
      })}

      {/* 18 sütunda 3. grup sütunu ile f-bloğu arasındaki ince kılavuz çizgisi */}
      {spec.spacerRow !== null && (
        <line
          x1={colX(2) + cellW / 2}
          y1={rowY(6) + cellH + 3}
          x2={colX(2) + cellW / 2}
          y2={rowY(8) - 3}
          className={styles.guideLine}
        />
      )}
    </svg>
  )
}
