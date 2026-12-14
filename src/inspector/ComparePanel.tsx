import { tr } from '../i18n/tr.ts'
import type { ElementComparison } from '../lib/compare.ts'
import { ELEMENTS_BY_Z } from '../lib/data.ts'
import type { NeighborPathView } from '../lib/neighborPath.ts'
import { NBSP, formatNumber, formatQuantity, trSentence } from '../lib/tr.ts'
import { formatPanelValue, sentenceCase } from './format.ts'
import inspectorStyles from './Inspector.module.css'
import styles from './ComparePanel.module.css'

type PathLens = 'tower' | 'property' | 'similarity' | 'classic' | 'lines'

interface ComparePanelProps {
  comparison: ElementComparison
  neighborPaths?: NeighborPathView<PathLens> | null
  showEstimates: boolean
  headingRef: (node: HTMLHeadingElement | null) => void
  onSwap: () => void
  onExitCompare: () => void
  onClose: () => void
  onSelectSingle: (z: number) => void
}

function formatDelta(delta: number | null, unit: string | null): string {
  if (delta === null) return tr.element.noDataDash
  const sign = delta > 0 ? '+' : delta < 0 ? '−' : ''
  const abs = Math.abs(delta)
  const num = formatNumber(abs, { maximumFractionDigits: abs < 1 ? 3 : 2 })
  return unit ? `${sign}${num}${NBSP}${unit}` : `${sign}${num}`
}

/** Komşuluk yolu: sahnedeki mercekte en kısa zincir ve her mercekte adım sayısı (DESIGN.md §6.10). */
function NeighborPathSection({
  view,
  onSelectSingle,
}: {
  view: NeighborPathView<PathLens>
  onSelectSingle: (z: number) => void
}) {
  const current = view.rows.find((r) => r.current)
  const steps = current?.steps ?? null
  const lead =
    steps === null
      ? tr.compare.pathNone
      : steps === 1
        ? tr.compare.pathSame
        : `${tr.compare.pathStepsPrefix} ${formatNumber(steps)} ${tr.compare.pathStepsSuffix}.`
  return (
    <section className={inspectorStyles.section} aria-labelledby="karsilastir-yol" data-komsuluk-yolu-bolumu="">
      <h3 id="karsilastir-yol">{tr.compare.pathTitle}</h3>
      <p className={styles.pathLead}>{lead}</p>
      {view.path && view.path.length > 2 ? (
        <ol className={styles.pathList} aria-label={tr.compare.pathListLabel}>
          {view.path.map((z) => {
            const el = ELEMENTS_BY_Z.get(z)
            if (!el) return null
            return (
              <li key={z}>
                <button
                  type="button"
                  className={styles.pathSymbol}
                  aria-label={`${el.name_tr} (${el.z})`}
                  onClick={() => onSelectSingle(z)}
                >
                  <span translate="no">{el.symbol}</span>
                </button>
              </li>
            )
          })}
        </ol>
      ) : null}
      <table className={styles.pathTable}>
        <thead>
          <tr>
            <th scope="col">{tr.compare.pathLensCol}</th>
            <th scope="col">{tr.compare.pathStepsCol}</th>
          </tr>
        </thead>
        <tbody>
          {view.rows.map((row) => (
            <tr key={row.lens} data-sahnede={row.current ? 'true' : undefined}>
              <th scope="row">
                {tr.lenses[row.lens]}
                {row.lens === 'property' ? ` (${tr.compare.pathPropertyNote})` : ''}
                {row.current ? ` ${tr.compare.pathCurrent}` : ''}
              </th>
              <td>{row.steps === null ? tr.compare.pathNoLink : formatNumber(row.steps)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.pathNote}>{tr.compare.pathNote}</p>
    </section>
  )
}

/** Van Arkel–Ketelaar bağ üçgeni SVG (veriden türetilmiş koordinatlar). */
function BondTriangle({ comparison }: { comparison: ElementComparison }) {
  const { triangle, a, b } = comparison
  // Çekmecenin iç genişliği (320 − 2 × 16 px): şekil masaüstünde 1:1 çizilir, yazılar 11 px'in altına inmez.
  const W = 288
  const H = 196
  const padL = 36
  const padR = 16
  const padT = 22
  const padB = 34
  const plotW = W - padL - padR
  const plotH = H - padT - padB
  const span = Math.max(triangle.maxEn - triangle.minEn, 1e-6)

  const toX = (mean: number) => padL + ((mean - triangle.minEn) / span) * plotW
  const toY = (diff: number) => padT + plotH - (diff / span) * plotH

  const leftV = { x: toX(triangle.minEn), y: toY(0) }
  const rightV = { x: toX(triangle.maxEn), y: toY(0) }
  const topV = { x: toX((triangle.minEn + triangle.maxEn) / 2), y: toY(span) }

  // Yaklaşık iyonik sınır çizgisi (|Δχ| = 1,7)
  const ionicY = toY(1.7)
  const ionicT = 1.7 / span
  const ionicX1 = leftV.x + (topV.x - leftV.x) * ionicT
  const ionicX2 = rightV.x + (topV.x - rightV.x) * ionicT

  const pairX = triangle.available && triangle.mean !== null ? toX(triangle.mean) : null
  const pairY = triangle.available && triangle.diff !== null ? toY(triangle.diff) : null

  return (
    <div className={styles.triangleWrap}>
      <svg
        className={styles.triangleSvg}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={tr.compare.triangleAria}
      >
        <polygon
          className={styles.triangleBody}
          points={`${leftV.x.toFixed(1)},${leftV.y.toFixed(1)} ${rightV.x.toFixed(1)},${rightV.y.toFixed(1)} ${topV.x.toFixed(1)},${topV.y.toFixed(1)}`}
        />
        <line
          className={styles.triangleGuide}
          x1={ionicX1.toFixed(1)}
          y1={ionicY.toFixed(1)}
          x2={ionicX2.toFixed(1)}
          y2={ionicY.toFixed(1)}
        />
        <line
          className={styles.triangleAxis}
          x1={padL}
          y1={padT + plotH}
          x2={padL + plotW}
          y2={padT + plotH}
        />
        <line
          className={styles.triangleAxis}
          x1={padL}
          y1={padT}
          x2={padL}
          y2={padT + plotH}
        />

        <text className={styles.vertexLabel} x={topV.x} y={topV.y - 7} textAnchor="middle">
          {tr.compare.triangleIonic}
        </text>
        <text className={styles.vertexLabel} x={leftV.x} y={leftV.y + 14} textAnchor="start">
          {tr.compare.triangleMetallic}
        </text>
        <text className={styles.vertexLabel} x={rightV.x} y={rightV.y + 14} textAnchor="end">
          {tr.compare.triangleCovalent}
        </text>
        <text className={styles.axisTitle} x={padL + plotW / 2} y={H - 5} textAnchor="middle">
          {tr.compare.triangleAxisX}
        </text>
        <text
          className={styles.axisTitle}
          x={11}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 11 ${(padT + plotH / 2).toFixed(1)})`}
        >
          {tr.compare.triangleAxisY}
        </text>

        {triangle.references.map((ref) => {
          const rx = toX(ref.mean)
          const ry = toY(ref.diff)
          return (
            <g key={ref.id}>
              <circle className={styles.refDot} cx={rx.toFixed(1)} cy={ry.toFixed(1)} r="2.5" />
              <text
                className={styles.refLabel}
                x={(rx + (ref.id === 'f2' ? -5 : 5)).toFixed(1)}
                y={(ry + (ref.id === 'csf' ? 11 : -4)).toFixed(1)}
                textAnchor={ref.id === 'f2' ? 'end' : 'start'}
              >
                {ref.label}
              </text>
            </g>
          )
        })}

        {pairX !== null && pairY !== null ? (
          <g data-bag-nokta="">
            <circle className={styles.pairHalo} cx={pairX.toFixed(1)} cy={pairY.toFixed(1)} r="6" />
            <circle className={styles.pairDot} cx={pairX.toFixed(1)} cy={pairY.toFixed(1)} r="3.2" />
            <text
              className={styles.pairLabel}
              x={(pairX + (pairX > padL + plotW * 0.72 ? -8 : 8)).toFixed(1)}
              y={(pairY + (pairY < padT + 20 ? 12 : -7)).toFixed(1)}
              textAnchor={pairX > padL + plotW * 0.72 ? 'end' : 'start'}
            >
              {`${a.symbol}–${b.symbol}`}
            </text>
          </g>
        ) : null}
      </svg>

      {triangle.available && triangle.mean !== null && triangle.diff !== null ? (
        <dl className={inspectorStyles.list}>
          <div className={inspectorStyles.row}>
            <dt>{tr.compare.triangleMeanLabel}</dt>
            <dd data-bag-ortalama="">{formatNumber(triangle.mean, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd>
          </div>
          <div className={inspectorStyles.row}>
            <dt>{tr.compare.triangleDiffLabel}</dt>
            <dd data-bag-fark="">{formatNumber(triangle.diff, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd>
          </div>
        </dl>
      ) : (
        <p className={inspectorStyles.remark} data-bag-yok="">
          {tr.compare.triangleUnavailable}
        </p>
      )}
      <p className={inspectorStyles.remark}>{tr.compare.triangleScaleNote}</p>
    </div>
  )
}

export function ComparePanel({
  comparison,
  neighborPaths = null,
  showEstimates,
  headingRef,
  onSwap,
  onExitCompare,
  onClose,
  onSelectSingle,
}: ComparePanelProps) {
  const { a, b } = comparison
  return (
    <div className={styles.wrap} data-karsilastirma="">
      <header className={styles.header}>
        <div className={styles.headingBlock}>
          <h2 id="inceleme-baslik" ref={headingRef} tabIndex={-1} className={styles.heading}>
            <span translate="no">{a.symbol}</span>
            {' — '}
            <span translate="no">{b.symbol}</span>
          </h2>
          <p className={styles.subnames}>
            <button type="button" className={styles.nameLink} onClick={() => onSelectSingle(a.z)}>
              {`${a.name_tr} (${a.z})`}
            </button>
            {' / '}
            <button type="button" className={styles.nameLink} onClick={() => onSelectSingle(b.z)}>
              {`${b.name_tr} (${b.z})`}
            </button>
          </p>
        </div>
        <div className={styles.actions}>
          <button type="button" className={inspectorStyles.close} onClick={onSwap}>
            {tr.compare.swap}
          </button>
          <button type="button" className={inspectorStyles.close} onClick={onExitCompare}>
            {tr.compare.close}
          </button>
          <button type="button" className={inspectorStyles.close} onClick={onClose}>
            {tr.inspector.close}
          </button>
        </div>
      </header>

      <section className={inspectorStyles.section} aria-labelledby="karsilastir-ortaklik">
        <h3 id="karsilastir-ortaklik">{tr.compare.summaryTitle}</h3>
        <ul className={styles.summaryList}>
          <li>
            {comparison.sameFamily
              ? `${tr.compare.sameFamily}: ${trSentence(tr.categories[a.category.code])}`
              : `${tr.compare.diffFamily}: ${trSentence(tr.categorySingular[a.category.code])} / ${trSentence(tr.categorySingular[b.category.code])}`}
          </li>
          <li>
            {comparison.sameBlock
              ? `${tr.compare.sameBlock}: ${a.block}${tr.inspector.blockSuffix}`
              : `${tr.compare.diffBlock}: ${a.block}${tr.inspector.blockSuffix} / ${b.block}${tr.inspector.blockSuffix}`}
          </li>
          <li>
            {comparison.samePeriod
              ? `${tr.compare.samePeriod}: ${a.period}`
              : `${tr.compare.diffPeriod}: ${a.period} / ${b.period}`}
          </li>
          <li>{comparison.areNeighbors ? tr.compare.areNeighbors : tr.compare.notNeighbors}</li>
          {comparison.isDiagonalPair ? <li>{tr.compare.diagonalPair}</li> : null}
        </ul>
      </section>

      {neighborPaths ? <NeighborPathSection view={neighborPaths} onSelectSingle={onSelectSingle} /> : null}

      <section className={inspectorStyles.section} aria-labelledby="karsilastir-ucgen">
        <h3 id="karsilastir-ucgen">{tr.compare.triangleTitle}</h3>
        <BondTriangle comparison={comparison} />
      </section>

      <section className={inspectorStyles.section} aria-labelledby="karsilastir-ozellik">
        <h3 id="karsilastir-ozellik">{tr.inspector.properties}</h3>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col" translate="no">
                  {a.symbol}
                </th>
                <th scope="col" translate="no">
                  {b.symbol}
                </th>
                <th scope="col">{tr.compare.deltaCol}</th>
              </tr>
            </thead>
            {/* Özellik adı kendi satırında (tbody başlığı), altında iki değer ve fark: 288 px'e yatay kaydırmasız sığar. */}
            {comparison.rows.map((row) => (
              <tbody key={row.id}>
                <tr>
                  <th scope="rowgroup" colSpan={3} className={styles.propRow}>
                    {sentenceCase(tr.properties[row.id])}
                  </th>
                </tr>
                <tr>
                  <td>
                    {row.id === 'atomic_mass' && row.valA.value !== null
                      ? formatNumber(row.valA.value, { maximumFractionDigits: row.precisionA ?? 4 })
                      : formatPanelValue(row.valA, showEstimates, row.precisionA)}
                  </td>
                  <td>
                    {row.id === 'atomic_mass' && row.valB.value !== null
                      ? formatNumber(row.valB.value, { maximumFractionDigits: row.precisionB ?? 4 })
                      : formatPanelValue(row.valB, showEstimates, row.precisionB)}
                  </td>
                  <td className={styles.deltaCell}>
                    {row.unit === 'K' && row.delta !== null
                      ? `${row.delta > 0 ? '+' : row.delta < 0 ? '−' : ''}${formatQuantity(Math.abs(row.delta), 'K', { maximumFractionDigits: 1 })}`
                      : formatDelta(row.delta, row.unit)}
                  </td>
                </tr>
              </tbody>
            ))}
          </table>
        </div>
      </section>
    </div>
  )
}
