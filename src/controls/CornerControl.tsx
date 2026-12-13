import type { LensId } from '../App.tsx'
import type { ReactNode, Ref } from 'react'
import type { ClassicColumns, Group3Option } from '../lib/data.ts'
import { tr } from '../i18n/tr.ts'
import { trUpper } from '../lib/tr.ts'
import type { BlockLetter, TowerView } from '../lenses/tower.ts'
import styles from './CornerControl.module.css'

const TOWER_VIEWS: readonly TowerView[] = ['front', 'oblique', 'side', 'top']
const TOWER_BLOCKS: readonly BlockLetter[] = ['s', 'p', 'd', 'f']
const LENSES: ReadonlyArray<{ id: LensId; key: string; label: string }> = [
  { id: 'tower', key: tr.lenses.towerKey, label: tr.lenses.tower },
  { id: 'property', key: tr.lenses.propertyKey, label: tr.lenses.property },
  { id: 'similarity', key: tr.lenses.similarityKey, label: tr.lenses.similarity },
  { id: 'classic', key: tr.lenses.classicKey, label: tr.lenses.classic },
  { id: 'lines', key: tr.lenses.linesKey, label: tr.lenses.lines },
]

interface CornerControlProps {
  lens: LensId
  /** Seçili hazır bakış; kullanıcı serbestçe döndürdüyse null */
  towerView: TowerView | null
  /** Kuantum kulesinde odaklanılmış blok (null = tüm bloklar) */
  towerBlockFocus?: BlockLetter | null
  onLensChange: (lens: LensId) => void
  onViewChange: (view: TowerView) => void
  onTowerBlockFocus?: (block: BlockLetter | null) => void
  ref?: Ref<HTMLElement>
  /** Özellik uzayı, Benzerlik haritası ve Kimyasal hatlar için merceğe özgü seçenekler */
  lensOptions?: ReactNode
  /** Alt satırda gösterilecek kısa sürükleme/yakınlaştırma ipucu */
  dragHint?: string | null
  columns: ClassicColumns
  group3: Group3Option
  iupacFallbackToLuLr: boolean
  onColumnsChange: (columns: ClassicColumns) => void
  onGroup3Change: (group3: Group3Option) => void
}

/**
 * Sol alt köşe kontrolü (DESIGN.md §6.2).
 * Yalnızca nötr token'lar kullanılır; Öğrenci/Teknik ayrımı olmadan tek teknik mod.
 */
export function CornerControl({
  lens,
  towerView,
  towerBlockFocus = null,
  onLensChange,
  onViewChange,
  onTowerBlockFocus,
  ref,
  lensOptions,
  dragHint,
  columns,
  group3,
  iupacFallbackToLuLr,
  onColumnsChange,
  onGroup3Change,
}: CornerControlProps) {
  return (
    <nav ref={ref} className={styles.dock} aria-label={tr.controls.regionLabel}>
      {iupacFallbackToLuLr && (
        <div className={styles.note} role="status">
          {tr.classic.iupac32Note}
        </div>
      )}

      {/* Üst satır: merceğe özgü seçenekler (bakış, blok odağı, sütun ve 3. grup, eksenler, vektör, hatlar) */}
      <div className={styles.bar}>
        {lensOptions ? (
          <>{lensOptions}</>
        ) : lens === 'tower' ? (
          <>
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
            {onTowerBlockFocus && (
              <>
                <span className={styles.divider} aria-hidden="true" />
                <div className={styles.group} role="group" aria-label={tr.tower.blockFocusLabel}>
                  <button
                    type="button"
                    className={styles.segment}
                    aria-pressed={towerBlockFocus === null}
                    onClick={() => onTowerBlockFocus(null)}
                  >
                    {tr.tower.blockAll}
                  </button>
                  {TOWER_BLOCKS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      className={styles.segment}
                      aria-pressed={towerBlockFocus === b}
                      onClick={() => onTowerBlockFocus(towerBlockFocus === b ? null : b)}
                    >
                      {trUpper(b)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <>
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
      </div>
      {dragHint ? <p className={styles.hint}>{dragHint}</p> : null}
    </nav>
  )
}
