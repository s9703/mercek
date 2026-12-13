import { tr } from '../i18n/tr.ts'
import { summarizeTransition, type NeighborSpec } from '../lib/neighbors.ts'
import { DEFAULT_AXES } from '../lib/urlState.ts'
import { formatPercent } from '../lib/tr.ts'
import styles from './MethodPage.module.css'

type MatrixLens = keyof typeof tr.method.matrixLenses

const SPECS: ReadonlyArray<{ id: MatrixLens; spec: NeighborSpec }> = [
  { id: 'tower', spec: { kind: 'grid', layout: 'janet' } },
  { id: 'classic', spec: { kind: 'grid', layout: 'classic18_iupac' } },
  { id: 'lines', spec: { kind: 'lines' } },
  { id: 'magpie', spec: { kind: 'similarity', vectors: 'magpie' } },
  { id: 'mat2vec', spec: { kind: 'similarity', vectors: 'mat2vec' } },
  {
    id: 'property',
    spec: { kind: 'property', x: DEFAULT_AXES.x, y: DEFAULT_AXES.y, xLog: false, yLog: false, showEstimates: false },
  },
]

/** Her mercek çifti için korunan komşuluk oranı (yüzde, tam sayı). Sayfa açılınca bir kez hesaplanır. */
function computeMatrix(): number[][] {
  return SPECS.map((row) =>
    SPECS.map((col) => {
      const s = summarizeTransition(row.spec, col.spec)
      return s.previous > 0 ? Math.round((100 * s.kept) / s.previous) : 0
    }),
  )
}

const MATRIX = computeMatrix()

/**
 * Yöntem sayfasında beş merceğin (altı komşuluk tanımı) birbirine ne kadar benzediğini gösteren tablo.
 * Renk kullanılmaz (okuma düzeni renksizdir); yalnızca sayılar ve tablo çizgileri vardır.
 */
export function LensMatrix() {
  return (
    <div className={styles.matrixWrap}>
      <table className={styles.matrix} data-mercek-uyumu="">
        <caption className={styles.matrixCaption}>{tr.method.matrixCaption}</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.matrixCorner}>
              {tr.method.matrixCorner}
            </th>
            {SPECS.map((c) => (
              <th key={c.id} scope="col">
                {tr.method.matrixLenses[c.id]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SPECS.map((r, i) => (
            <tr key={r.id}>
              <th scope="row">{tr.method.matrixLenses[r.id]}</th>
              {SPECS.map((c, j) => (
                <td key={c.id} data-satir={r.id} data-sutun={c.id}>
                  {i === j ? tr.method.matrixDiagonal : formatPercent(MATRIX[i]![j]!)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
