import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import type { StageGridSpec } from '../lenses/classic.ts'
import type { DepthMode, ElementRecord, PropertyId } from '../lib/data.ts'
import { tr } from '../i18n/tr.ts'
import { ElementTile } from './ElementTile.tsx'
import { computeStageGeometry } from './geometry.ts'
import { findGridNeighbor, type ArrowDirection } from './navigation.ts'
import { StageSvg } from './StageSvg.tsx'
import styles from './Stage.module.css'

interface StageProps {
  elements: readonly ElementRecord[]
  spec: StageGridSpec
  depth: DepthMode
  metricProperty: PropertyId
  selectedZ: number | null
  focusedZ: number
  matchedIds: ReadonlySet<number> | null
  onSelect: (z: number) => void
  onFocusZ: (z: number) => void
}

const ARROW_KEYS = new Set<string>(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])

/**
 * Mercekten bağımsız sahne (AGENTS.md §3.3).
 * 118 HTML element kutusu her zaman DOM'da kalır ve yalnız translate3d ile yerleşir;
 * altındaki tek SVG katmanı kılavuzları ve yer tutucuları çizer.
 */
export function Stage({
  elements,
  spec,
  depth,
  metricProperty,
  selectedZ,
  focusedZ,
  matchedIds,
  onSelect,
  onFocusZ,
}: StageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const tileRefs = useRef<Map<number, HTMLButtonElement | null>>(new Map())

  const [size, setSize] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }))

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setSize((prev) =>
          prev.width === Math.round(rect.width) && prev.height === Math.round(rect.height)
            ? prev
            : { width: Math.round(rect.width), height: Math.round(rect.height) },
        )
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const geometry = useMemo(
    () => computeStageGeometry(size.width, size.height, spec),
    [size.width, size.height, spec],
  )

  const handleTileKeyDown = useCallback(
    (z: number, event: KeyboardEvent<HTMLButtonElement>) => {
      if (!ARROW_KEYS.has(event.key)) return
      event.preventDefault()
      const nextZ = findGridNeighbor(z, event.key as ArrowDirection, spec.positions)
      if (nextZ !== null) {
        onFocusZ(nextZ)
        tileRefs.current.get(nextZ)?.focus()
      }
    },
    [spec.positions, onFocusZ],
  )

  const tilesStyle = {
    '--kutu-genislik': `${geometry.cellW}px`,
    '--kutu-yukseklik': `${geometry.cellH}px`,
  } as CSSProperties

  return (
    <div ref={containerRef} className={styles.stage} role="region" aria-label={tr.app.stageLabel}>
      {depth === 'technical' && (
        <div className={styles.technicalBadge}>{tr.depth.technicalSampleLabel}</div>
      )}

      <StageSvg spec={spec} geometry={geometry} />

      <div className={styles.tilesLayer} style={tilesStyle}>
        {elements.map((element) => {
          const pos = spec.positions.get(element.z)
          if (!pos) return null
          const px = geometry.colX(pos.col)
          const py = geometry.rowY(pos.row)
          const dimmed = matchedIds !== null && !matchedIds.has(element.z)

          return (
            <ElementTile
              key={element.z}
              ref={(node) => {
                tileRefs.current.set(element.z, node)
              }}
              element={element}
              x={px}
              y={py}
              depth={depth}
              metricProperty={metricProperty}
              compact={geometry.compact}
              selected={selectedZ === element.z}
              dimmed={dimmed}
              tabIndex={focusedZ === element.z ? 0 : -1}
              onSelect={onSelect}
              onFocusElement={onFocusZ}
              onKeyDown={handleTileKeyDown}
            />
          )
        })}
      </div>
    </div>
  )
}
