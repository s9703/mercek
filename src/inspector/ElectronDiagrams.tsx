import { tr } from '../i18n/tr.ts'
import { shellCounts, valenceSubshells, type OrbitalBox } from '../lib/electrons.ts'
import type { ElementRecord } from '../lib/data.ts'
import { formatNumber } from '../lib/tr.ts'
import styles from './ElectronDiagrams.module.css'

const RING_START = 18
const RING_STEP = 15
const DOT_R = 2.1

/** Kabuk diyagramı (2B SVG): çekirdek ve n'ye göre halkalar, her halkada elektron noktaları. */
export function ShellDiagram({ element }: { element: ElementRecord }) {
  const counts = shellCounts(element)
  const outer = RING_START + RING_STEP * (counts.length - 1)
  const size = 2 * (outer + 8)
  const c = size / 2
  const label = `${tr.inspector.shellsCounts} ${counts.map((n) => formatNumber(n)).join(', ')}`
  return (
    <figure className={styles.figure}>
      <svg
        className={styles.shells}
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        role="img"
        aria-label={label}
      >
        <circle cx={c} cy={c} r={RING_START - 8} className={styles.nucleus} />
        <text x={c} y={c} className={styles.nucleusText} textAnchor="middle" dominantBaseline="central">
          {element.symbol}
        </text>
        {counts.map((count, i) => {
          const r = RING_START + RING_STEP * i
          return (
            <g key={i}>
              <circle cx={c} cy={c} r={r} className={styles.ring} />
              {Array.from({ length: count }, (_, k) => {
                // Noktalar halkada eşit aralıklı; ilk nokta tepede.
                const a = -Math.PI / 2 + (2 * Math.PI * k) / count
                return <circle key={k} cx={c + r * Math.cos(a)} cy={c + r * Math.sin(a)} r={DOT_R} className={styles.dot} />
              })}
            </g>
          )
        })}
      </svg>
      <figcaption className={styles.caption}>{label}</figcaption>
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
