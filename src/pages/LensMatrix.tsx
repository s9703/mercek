import { tr } from '../i18n/tr.ts'
import { summarizeTransition, type NeighborSpec } from '../lib/neighbors.ts'
import { DEFAULT_AXES } from '../lib/urlState.ts'
import { formatPercent } from '../lib/tr.ts'
import styles from './MethodPage.module.css'

type MatrixLens = keyof typeof tr.method.matrixLenses | 'mendeleev'

const SPECS: ReadonlyArray<{ id: MatrixLens; label: string; spec: NeighborSpec }> = [
  { id: 'tower', label: tr.method.matrixLenses.tower, spec: { kind: 'grid', layout: 'janet' } },
  { id: 'classic', label: tr.method.matrixLenses.classic, spec: { kind: 'grid', layout: 'classic18_iupac' } },
  { id: 'lines', label: tr.method.matrixLenses.lines, spec: { kind: 'lines', order: 'category' } },
  { id: 'mendeleev', label: tr.matrixExtra.mendeleev, spec: { kind: 'lines', order: 'mendeleev' } },
  { id: 'magpie', label: tr.method.matrixLenses.magpie, spec: { kind: 'similarity', vectors: 'magpie' } },
  { id: 'mat2vec', label: tr.method.matrixLenses.mat2vec, spec: { kind: 'similarity', vectors: 'mat2vec' } },
  {
    id: 'property',
    label: tr.method.matrixLenses.property,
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
 * Yöntem sayfasında merceklerin ve sıralama tanımlarının birbirine ne kadar benzediğini gösteren tablo.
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
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SPECS.map((r, i) => (
            <tr key={r.id}>
              <th scope="row">{r.label}</th>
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
