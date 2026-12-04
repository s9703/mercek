import type { LensId } from '../App.tsx'
import type { ReactNode, Ref } from 'react'
import type { ClassicColumns, DepthMode, Group3Option } from '../lib/data.ts'
import { tr } from '../i18n/tr.ts'
import type { TowerView } from '../lenses/tower.ts'
import styles from './CornerControl.module.css'

const TOWER_VIEWS: readonly TowerView[] = ['front', 'oblique', 'side']
const LENSES: ReadonlyArray<{ id: LensId; key: string; label: string }> = [
  { id: 'tower', key: tr.lenses.towerKey, label: tr.lenses.tower },
  { id: 'property', key: tr.lenses.propertyKey, label: tr.lenses.property },
  { id: 'similarity', key: tr.lenses.similarityKey, label: tr.lenses.similarity },
  { id: 'classic', key: tr.lenses.classicKey, label: tr.lenses.classic },
]

interface CornerControlProps {
  lens: LensId
  /** Seçili hazır bakış; kullanıcı serbestçe döndürdüyse null */
  towerView: TowerView | null
  onLensChange: (lens: LensId) => void
  onViewChange: (view: TowerView) => void
  ref?: Ref<HTMLElement>
  /** Özellik uzayı ve Benzerlik haritası için merceğe özgü seçenekler */
  lensOptions?: ReactNode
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
 * Seçenekler etkin merceğe göre değişir: kulede bakış, Klasik'te sütun ve 3. grup.
 */
export function CornerControl({
  lens,
  towerView,
  onLensChange,
  onViewChange,
  ref,
  lensOptions,
  columns,
  group3,
  iupacFallbackToLuLr,
  depth,
  onColumnsChange,
  onGroup3Change,
  onDepthChange,
}: CornerControlProps) {
  return (
    <nav ref={ref} className={styles.dock} aria-label={tr.controls.regionLabel}>
      {iupacFallbackToLuLr && (
        <div className={styles.note} role="status">
          {tr.classic.iupac32Note}
        </div>
      )}

      {/* Üst satır: merceğe özgü seçenekler (bakış, sütun ve 3. grup, eksenler, vektör) */}
      <div className={styles.bar}>
          {lensOptions ? (
            <>
              {lensOptions}
            </>
          ) : lens === 'tower' ? (
            <>
              {/* Bakış: Önden / Eğik / Yandan (DESIGN.md §6.4) */}
              <div className={styles.group} role="group" aria-label={tr.tower.viewLabel}>
                {TOWER_VIEWS.map((view) => (
                  <button
                    key={view}
                    type="button"
                    className={styles.segment}
                    aria-pressed={towerView === view}
                    onClick={() => onViewChange(view)}
                  >
                    {tr.tower[view]}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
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
            </>
          )}
      </div>

      <div className={styles.bar}>
        <div className={styles.group} role="group" aria-label={tr.lenses.groupLabel}>
          {LENSES.map((l) => (
            <button
              key={l.id}
              type="button"
              className={styles.segment}
              aria-pressed={lens === l.id}
              onClick={() => onLensChange(l.id)}
            >
              <span className={styles.keyNum}>{l.key}</span>
              <span>{l.label}</span>
            </button>
          ))}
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
      {lens === 'tower' && <p className={styles.hint}>{tr.tower.dragHint}</p>}
    </nav>
  )
}
