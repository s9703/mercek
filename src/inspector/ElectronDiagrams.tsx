import { lazy, Suspense, useState } from 'react'
import { tr } from '../i18n/tr.ts'
import { shellCounts, valenceSubshells, type OrbitalBox } from '../lib/electrons.ts'
import type { ElementRecord } from '../lib/data.ts'
import { orbitalLobes, orbitalMetaForElement } from '../lib/orbitals.ts'
import { coverageRadius, radialCurve, radialNodeCount } from '../lib/radial.ts'
import { trSentence } from '../lib/tr.ts'
import { shellCountsText } from './format.ts'
import styles from './ElectronDiagrams.module.css'

const OrbitalCloud3D = lazy(() => import('./OrbitalCloud3D.tsx'))

function OrbitalSymbol({ symbol }: { symbol: string }) {
  const idx = symbol.indexOf('_')
  if (idx === -1) return <>{symbol}</>
  return (
    <>
      {symbol.slice(0, idx)}
      <sub className={styles.orbitalSub}>{symbol.slice(idx + 1)}</sub>
    </>
  )
}

const RING_START = 18
const RING_STEP = 15
const DOT_R = 2.1

/** Küçük kabuk diyagramı (panelde elektron diziliminin yanında) */
const COMPACT = { start: 9, step: 6.5, dot: 1.5, margin: 4 }

/**
 * Kabuk diyagramı (2B SVG): çekirdek ve n'ye göre halkalar, her halkada elektron noktaları.
 * `compact`: elektron diziliminin yanında küçük çizim; yazılı karşılığı yanındaki metindedir.
 */
export function ShellDiagram({ element, compact = false }: { element: ElementRecord; compact?: boolean }) {
  const counts = shellCounts(element)
  const start = compact ? COMPACT.start : RING_START
  const step = compact ? COMPACT.step : RING_STEP
  const dotR = compact ? COMPACT.dot : DOT_R
  const outer = start + step * (counts.length - 1)
  const size = 2 * (outer + (compact ? COMPACT.margin : 8))
  const c = size / 2
  const label = shellCountsText(element)
  return (
    <figure className={compact ? styles.figureCompact : styles.figure}>
      <svg
        className={styles.shells}
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        role="img"
        aria-label={label}
      >
        <circle cx={c} cy={c} r={compact ? 3 : RING_START - 8} className={compact ? styles.nucleusDot : styles.nucleus} />
        {compact ? null : (
          <text x={c} y={c} className={styles.nucleusText} textAnchor="middle" dominantBaseline="central">
            {element.symbol}
          </text>
        )}
        {counts.map((count, i) => {
          const r = start + step * i
          return (
            <g key={i}>
              <circle cx={c} cy={c} r={r} className={styles.ring} />
              {Array.from({ length: count }, (_, k) => {
                // Noktalar halkada eşit aralıklı; ilk nokta tepede.
                const a = -Math.PI / 2 + (2 * Math.PI * k) / count
                return <circle key={k} cx={c + r * Math.cos(a)} cy={c + r * Math.sin(a)} r={dotR} className={styles.dot} />
              })}
            </g>
          )
        })}
      </svg>
      {compact ? null : <figcaption className={styles.caption}>{label}</figcaption>}
    </figure>
  )
}

function Arrow({ x, up }: { x: number; up: boolean }) {
  // Kutunun içinde dikey ok: yukarı (spin +½) ya da aşağı (spin −½).
  const top = 5
  const bottom = 21
  const tip = up ? top : bottom
  const dir = up ? 1 : -1
  return (
    <g className={styles.arrow}>
      <line x1={x} y1={top} x2={x} y2={bottom} />
      <polyline points={`${x - 3.5},${tip + 5 * dir} ${x},${tip} ${x + 3.5},${tip + 5 * dir}`} />
    </g>
  )
}

const BOX_W = 22
const BOX_H = 26

function BoxRow({ boxes }: { boxes: readonly OrbitalBox[] }) {
  const width = boxes.length * BOX_W + 1
  return (
    <svg viewBox={`0 0 ${width} ${BOX_H + 1}`} width={width} height={BOX_H + 1} aria-hidden="true" className={styles.boxes}>
      {boxes.map((b, i) => {
        const x = 0.5 + i * BOX_W
        return (
          <g key={i}>
            <rect x={x} y={0.5} width={BOX_W} height={BOX_H} className={styles.box} />
            {b === 'up' ? <Arrow x={x + BOX_W / 2} up /> : null}
            {b === 'pair' ? (
              <>
                <Arrow x={x + BOX_W / 2 - 4} up />
                <Arrow x={x + BOX_W / 2 + 4} up={false} />
              </>
            ) : null}
          </g>
        )
      })}
    </svg>
  )
}

/** Orbital kutuları: soy gaz çekirdeğinin dışındaki alt kabuklar, Hund kuralıyla. */
export function OrbitalBoxes({ element }: { element: ElementRecord }) {
  const subshells = valenceSubshells(element)
  const hasCore = /^\[/.test(element.electron_configuration.shorthand.trim())
  return (
    <div>
      <ul className={styles.boxList}>
        {subshells.map((s) => (
          <li
            key={`${s.n}${s.letter}`}
            aria-label={`${s.n}${s.letter}: ${s.electrons} ${tr.inspector.boxesElectrons}, ${s.boxes.length} ${tr.inspector.boxesOrbitals}`}
          >
            <span className={styles.subshell} translate="no">
              {s.n}
              {s.letter}
              <sup>{s.electrons}</sup>
            </span>
            <BoxRow boxes={s.boxes} />
          </li>
        ))}
      </ul>
      {hasCore ? <p className={styles.note}>{tr.inspector.boxesCore}</p> : null}
    </div>
  )
}

/** Eğrileri renk yerine çizgi biçimiyle ayırır (arayüz renksizdir, DESIGN.md §6.3). */
const RADIAL_DASHES = ['', '5 3', '1.5 3', '8 3 1.5 3'] as const
const RADIAL_W = 280
const RADIAL_H = 112
const RADIAL_PAD = { left: 4, right: 4, top: 6, bottom: 18 }

/**
 * Dış alt kabukların hidrojen benzeri radyal olasılık dağılımı P(r) = r²R² (`lib/radial.ts`).
 * Eksende sayı yoktur: Z = 1 ölçeği elemente özgü değildir; anlamlı olan biçim, düğüm ve sıradır.
 */
export function RadialPlot({ element }: { element: ElementRecord }) {
  const seen = new Set<string>()
  const shells = valenceSubshells(element).filter((s) => {
    const key = `${s.n}${s.letter}`
    if (s.l > 3 || seen.has(key)) return false
    seen.add(key)
    return true
  })
  const rMax = Math.max(...shells.map((s) => coverageRadius(s.n, s.l, 0.995)))
  const curves = shells.map((s) => ({ ...s, curve: radialCurve(s.n, s.l, rMax, 240) }))
  const pMax = Math.max(...curves.flatMap((c) => c.curve.p)) * 1.06
  const plotW = RADIAL_W - RADIAL_PAD.left - RADIAL_PAD.right
  const plotH = RADIAL_H - RADIAL_PAD.top - RADIAL_PAD.bottom
  const baseY = RADIAL_PAD.top + plotH
  const toX = (r: number) => RADIAL_PAD.left + (r / rMax) * plotW
  const toY = (p: number) => baseY - (p / pMax) * plotH
  const names = curves.map((c) => `${c.n}${c.letter}`)
  const ariaLabel = `${tr.inspector.radialAriaPrefix} ${names.join(', ')}`

  return (
    <div className={styles.radialWrap} data-radyal="">
      <svg
        className={styles.radialSvg}
        viewBox={`0 0 ${RADIAL_W} ${RADIAL_H}`}
        width={RADIAL_W}
        height={RADIAL_H}
        role="img"
        aria-label={ariaLabel}
      >
        <line x1={RADIAL_PAD.left} y1={baseY} x2={RADIAL_W - RADIAL_PAD.right} y2={baseY} className={styles.radialAxis} />
        <line x1={RADIAL_PAD.left} y1={RADIAL_PAD.top} x2={RADIAL_PAD.left} y2={baseY} className={styles.radialAxis} />
        <text x={RADIAL_PAD.left} y={RADIAL_H - 4} className={styles.radialAxisText}>
          {tr.inspector.radialAxisNucleus}
        </text>
        <text x={RADIAL_W - RADIAL_PAD.right} y={RADIAL_H - 4} className={styles.radialAxisText} textAnchor="end">
          {`${tr.inspector.radialAxisDistance} →`}
        </text>
        {curves.map((c, i) => (
          <path
            key={`${c.n}${c.letter}`}
            data-radyal-egri={`${c.n}${c.letter}`}
            className={styles.radialCurve}
            strokeDasharray={RADIAL_DASHES[i % RADIAL_DASHES.length] || undefined}
            d={c.curve.r
              .map((r, k) => `${k === 0 ? 'M' : 'L'}${toX(r).toFixed(2)},${toY(c.curve.p[k]!).toFixed(2)}`)
              .join('')}
          />
        ))}
      </svg>
      <ul className={styles.radialLegend}>
        {curves.map((c, i) => (
          <li key={`${c.n}${c.letter}`}>
            <svg width={22} height={8} aria-hidden="true" className={styles.radialSwatch}>
              <line
                x1={1}
                y1={4}
                x2={21}
                y2={4}
                className={styles.radialCurve}
                strokeDasharray={RADIAL_DASHES[i % RADIAL_DASHES.length] || undefined}
              />
            </svg>
            <span>
              <b translate="no">
                {c.n}
                {c.letter}
              </b>
              {`, ${radialNodeCount(c.n, c.l)} ${tr.inspector.radialNodes}`}
            </span>
          </li>
        ))}
      </ul>
      <p className={styles.note}>{tr.inspector.radialNote}</p>
    </div>
  )
}

/**
 * Orbital tipinin şekli (G5 + v2.0): 2B kesit veya tembel yüklenen etkileşimli 3B açısal bulut.
 * İşaret farkı renk yerine dolu (+) ve tarama/halka (−) ile gösterilir (DESIGN.md §6.3).
 */
export function OrbitalShape({ element }: { element: ElementRecord }) {
  const [mode, setMode] = useState<'2d' | '3d' | 'radial'>('2d')
  const meta = orbitalMetaForElement(element)
  const lobes = orbitalLobes(meta.letter, 40)
  const hasNegative = lobes.some((l) => l.sign === -1)
  const patternId = `orbital-eksi-${meta.letter}`
  const ariaLabel = `${meta.symbol.replace('_', '')} ${tr.inspector.orbitalShapeAriaPrefix}`

  return (
    <figure className={styles.figure}>
      <div className={styles.orbitalTabs} role="tablist" aria-label={tr.inspector.orbitalShape}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === '2d'}
          className={styles.orbitalTab}
          onClick={() => setMode('2d')}
        >
          {tr.inspector.orbitalTab2d}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === '3d'}
          className={styles.orbitalTab}
          onClick={() => setMode('3d')}
        >
          {tr.inspector.orbitalTab3d}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'radial'}
          className={styles.orbitalTab}
          onClick={() => setMode('radial')}
        >
          {tr.inspector.orbitalTabRadial}
        </button>
      </div>

      {mode === 'radial' ? (
        <RadialPlot element={element} />
      ) : mode === '3d' ? (
        <div className={styles.orbitalCloudWrap}>
          <Suspense fallback={<p className={styles.note}>{tr.inspector.spectrumLoading}</p>}>
            <OrbitalCloud3D letter={meta.letter} symbol={meta.symbol.replace('_', '')} />
          </Suspense>
          <div className={styles.orbitalMeta}>
            <p className={styles.orbitalSymbol} translate="no">
              <OrbitalSymbol symbol={meta.symbol} /> ({tr.inspector.orbitalQuantumPrefix} {meta.l},{' '}
              {tr.inspector.orbitalMagneticPrefix} {meta.m})
            </p>
            <p className={styles.note}>
              {tr.inspector.orbitalCloudHintPrefix}
              <sub>{tr.inspector.orbitalCloudHintSub}</sub>
              {tr.inspector.orbitalCloudHintSuffix}
            </p>
          </div>
        </div>
      ) : (
        <div className={styles.orbitalRow}>
          <svg
            className={styles.orbitalSvg}
            viewBox="-50 -50 100 100"
            width={100}
            height={100}
            role="img"
            aria-label={ariaLabel}
          >
            <defs>
              <pattern id={patternId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" className={styles.orbitalHatch} />
              </pattern>
            </defs>
            <line x1="-46" y1="0" x2="46" y2="0" className={styles.orbitalAxis} />
            <line x1="0" y1="-46" x2="0" y2="46" className={styles.orbitalAxis} />
            {lobes.map((lobe, idx) => (
              <path
                key={idx}
                d={lobe.path}
                className={lobe.sign === 1 ? styles.orbitalPos : styles.orbitalNeg}
                fill={lobe.sign === -1 ? `url(#${patternId})` : undefined}
              />
            ))}
          </svg>
          <div className={styles.orbitalMeta}>
            <p className={styles.orbitalSymbol} translate="no">
              <OrbitalSymbol symbol={meta.symbol} /> ({tr.inspector.orbitalQuantumPrefix} {meta.l},{' '}
              {tr.inspector.orbitalMagneticPrefix} {meta.m})
            </p>
            <p className={styles.note}>{tr.inspector.orbitalShapeNote}</p>
            {hasNegative ? (
              <ul className={styles.signLegend}>
                <li>
                  <span className={styles.swatchPos} aria-hidden="true" />
                  {trSentence(tr.inspector.orbitalShapePositive)}
                </li>
                <li>
                  <span className={styles.swatchNeg} aria-hidden="true" />
                  {trSentence(tr.inspector.orbitalShapeNegative)}
                </li>
              </ul>
            ) : null}
          </div>
        </div>
      )}
    </figure>
  )
}
