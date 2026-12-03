import type { ClassicColumns, DepthMode, Group3Option } from '../lib/data.ts'
import { tr } from '../i18n/tr.ts'
import styles from './CornerControl.module.css'

interface CornerControlProps {
  columns: ClassicColumns
  group3: Group3Option
  iupacFallbackToLuLr: boolean
  depth: DepthMode
  onColumnsChange: (columns: ClassicColumns) => void
  onGroup3Change: (group3: Group3Option) => void
  onDepthChange: (depth: DepthMode) => void
}

/**
 * Sol alt köşe kontrolü (DESIGN.md §6.2).
 * Yalnızca nötr token'lar kullanılır; yapılmamış mercekler gösterilmez.
 */
export function CornerControl({
  columns,
  group3,
  iupacFallbackToLuLr,
  depth,
  onColumnsChange,
  onGroup3Change,
  onDepthChange,
}: CornerControlProps) {
  return (
    <nav className={styles.dock} aria-label={tr.controls.regionLabel}>
      {iupacFallbackToLuLr && (
        <div className={styles.note} role="status">
          {tr.classic.iupac32Note}
        </div>
      )}

      <div className={styles.bar}>
        {/* Mercek bölmeli seçicisi (Aşama 2'de yalnızca Klasik etkin) */}
        <div className={styles.group} role="group" aria-label={tr.lenses.groupLabel}>
          <button type="button" className={styles.segment} aria-pressed="true">
            <span className={styles.keyNum}>{tr.lenses.classicKey}</span>
            <span>{tr.lenses.classic}</span>
          </button>
        </div>

        <span className={styles.divider} aria-hidden="true" />

        {/* Sütun sayısı: 18 / 32 */}
        <div className={styles.group} role="group" aria-label={tr.classic.columnsLabel}>
          <button
            type="button"
            className={styles.segment}
            aria-pressed={columns === 18}
            onClick={() => onColumnsChange(18)}
          >
            {tr.classic.columns18}
          </button>
          <button
            type="button"
            className={styles.segment}
            aria-pressed={columns === 32}
            onClick={() => onColumnsChange(32)}
          >
            {tr.classic.columns32}
          </button>
        </div>

        <span className={styles.divider} aria-hidden="true" />

        {/* 3. grup seçeneği: IUPAC / La–Ac / Lu–Lr */}
        <div className={styles.group} role="group" aria-label={tr.classic.group3Label}>
          <button
            type="button"
            className={styles.segment}
            aria-pressed={group3 === 'iupac'}
            onClick={() => onGroup3Change('iupac')}
          >
            {tr.classic.group3Iupac}
          </button>
          <button
            type="button"
            className={styles.segment}
            aria-pressed={group3 === 'la_ac'}
            onClick={() => onGroup3Change('la_ac')}
          >
            {tr.classic.group3LaAc}
          </button>
          <button
            type="button"
            className={styles.segment}
            aria-pressed={group3 === 'lu_lr'}
            onClick={() => onGroup3Change('lu_lr')}
          >
            {tr.classic.group3LuLr}
          </button>
        </div>

        <span className={styles.divider} aria-hidden="true" />

        {/* Derinlik: Öğrenci ↔ Teknik */}
        <div className={styles.group} role="group" aria-label={tr.depth.label}>
          <button
            type="button"
            className={styles.segment}
            aria-pressed={depth === 'student'}
            onClick={() => onDepthChange('student')}
          >
            {tr.depth.student}
          </button>
          <button
            type="button"
            className={styles.segment}
            aria-pressed={depth === 'technical'}
            onClick={() => onDepthChange('technical')}
          >
            {tr.depth.technical}
          </button>
        </div>
      </div>
    </nav>
  )
}
