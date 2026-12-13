import type { ReactNode } from 'react'
import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import type { ClassicColumns, Group3Option } from '../lib/data.ts'
import { trUpper } from '../lib/tr.ts'
import type { BlockLetter, TowerView } from '../lenses/tower.ts'
import dock from './CornerControl.module.css'
import styles from './MobileBottomDock.module.css'

export type MobileSheet = 'options' | 'layers' | null

const TOWER_VIEWS: readonly TowerView[] = ['front', 'oblique', 'side', 'top']
const TOWER_BLOCKS: readonly BlockLetter[] = ['s', 'p', 'd', 'f']
const LENSES: readonly LensId[] = ['tower', 'property', 'similarity', 'classic', 'lines']

interface MobileBottomDockProps {
  lens: LensId
  sheet: MobileSheet
  onSheetChange: (next: MobileSheet) => void
  onLensChange: (lens: LensId) => void
  captionText: string
  layersActive: boolean
  /** Kuantum kulesi ve Klasik seçenekleri */
  towerView: TowerView | null
  towerBlockFocus: BlockLetter | null
  onViewChange: (view: TowerView) => void
  onTowerBlockFocus: (block: BlockLetter | null) => void
  columns: ClassicColumns
  group3: Group3Option
  iupacFallbackToLuLr: boolean
  onColumnsChange: (columns: ClassicColumns) => void
  onGroup3Change: (group3: Group3Option) => void
  /** Özellik uzayı, Benzerlik haritası ve Kimyasal hatlar seçenekleri */
  lensOptions?: ReactNode
  /** Katmanlar alt sayfası içeriği (ColorPanel embedded) */
  layersContent: ReactNode
}

/**
 * Küçük ekranlar (≤ 860 px) için başparmak bölgesinde sabit alt çubuk ve canlı yarım sayfalar.
 * Mercek geçişi tek dokunuşla yapılır; Seçenek ve Katman sayfaları sahnenin üst yarısını canlı bırakır.
 */
export function MobileBottomDock({
  lens,
  sheet,
  onSheetChange,
  onLensChange,
  captionText,
  layersActive,
  towerView,
  towerBlockFocus,
  onViewChange,
  onTowerBlockFocus,
  columns,
  group3,
  iupacFallbackToLuLr,
  onColumnsChange,
  onGroup3Change,
  lensOptions,
  layersContent,
}: MobileBottomDockProps) {
  const toggleSheet = (target: Exclude<MobileSheet, null>) => {
    onSheetChange(sheet === target ? null : target)
  }

  return (
    <div className={styles.dockWrap}>
      {sheet !== null && (
        <section
          className={styles.sheet}
          aria-label={sheet === 'options' ? tr.mobile.optionsTitle : tr.mobile.layersTitle}
        >
          <div className={styles.sheetHeader}>
            <h2 className={styles.sheetTitle}>
              {sheet === 'options' ? tr.mobile.optionsTitle : tr.mobile.layersTitle}
            </h2>
            <button type="button" className={styles.sheetClose} onClick={() => onSheetChange(null)}>
              {tr.mobile.closeSheet}
            </button>
          </div>

          <div className={styles.sheetBody}>
            {sheet === 'options' ? (
              <>
                <p className={styles.caption}>{captionText}</p>
                {iupacFallbackToLuLr && (
                  <div className={styles.note} role="status">
                    {tr.classic.iupac32Note}
                  </div>
                )}
                <div className={styles.optionsWrap}>
                  {lensOptions ? (
                    lensOptions
                  ) : lens === 'tower' ? (
                    <>
                      <div className={dock.group} role="group" aria-label={tr.tower.viewLabel}>
                        {TOWER_VIEWS.map((view) => (
                          <button
                            key={view}
                            type="button"
                            className={dock.segment}
                            aria-pressed={towerView === view}
                            onClick={() => onViewChange(view)}
                          >
                            {tr.tower[view]}
                          </button>
                        ))}
                      </div>
                      <div className={dock.group} role="group" aria-label={tr.tower.blockFocusLabel}>
                        <button
                          type="button"
                          className={dock.segment}
                          aria-pressed={towerBlockFocus === null}
                          onClick={() => onTowerBlockFocus(null)}
                        >
                          {tr.tower.blockAll}
                        </button>
                        {TOWER_BLOCKS.map((b) => (
                          <button
                            key={b}
                            type="button"
                            className={dock.segment}
                            aria-pressed={towerBlockFocus === b}
                            onClick={() => onTowerBlockFocus(towerBlockFocus === b ? null : b)}
                          >
                            {trUpper(b)}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className={dock.group} role="group" aria-label={tr.classic.columnsLabel}>
                        <button
                          type="button"
                          className={dock.segment}
                          aria-pressed={columns === 18}
                          onClick={() => onColumnsChange(18)}
                        >
                          {tr.classic.columns18}
                        </button>
                        <button
                          type="button"
                          className={dock.segment}
                          aria-pressed={columns === 32}
                          onClick={() => onColumnsChange(32)}
                        >
                          {tr.classic.columns32}
                        </button>
                      </div>
                      <div className={dock.group} role="group" aria-label={tr.classic.group3Label}>
                        <button
                          type="button"
                          className={dock.segment}
                          aria-pressed={group3 === 'iupac'}
                          onClick={() => onGroup3Change('iupac')}
                        >
                          {tr.classic.group3Iupac}
                        </button>
                        <button
                          type="button"
                          className={dock.segment}
                          aria-pressed={group3 === 'la_ac'}
                          onClick={() => onGroup3Change('la_ac')}
                        >
                          {tr.classic.group3LaAc}
                        </button>
                        <button
                          type="button"
                          className={dock.segment}
                          aria-pressed={group3 === 'lu_lr'}
                          onClick={() => onGroup3Change('lu_lr')}
                        >
                          {tr.classic.group3LuLr}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              layersContent
            )}
          </div>
        </section>
      )}

      <nav className={styles.bar} aria-label={tr.controls.regionLabel}>
        <div className={styles.lensRail} role="group" aria-label={tr.lenses.groupLabel}>
          {LENSES.map((id) => (
            <button
              key={id}
              type="button"
              className={styles.lensBtn}
              aria-pressed={lens === id}
              onClick={() => onLensChange(id)}
            >
              {tr.mobile.lensShort[id]}
            </button>
          ))}
        </div>

        <span className={styles.barDivider} aria-hidden="true" />

        <div className={styles.sheetTriggers}>
          <button
            type="button"
            className={styles.triggerBtn}
            aria-expanded={sheet === 'options'}
            onClick={() => toggleSheet('options')}
          >
            {tr.mobile.optionsBtn}
          </button>
          <button
            type="button"
            className={styles.triggerBtn}
            aria-expanded={sheet === 'layers'}
            onClick={() => toggleSheet('layers')}
          >
            <span>{tr.mobile.layersBtn}</span>
            {layersActive && <span className={styles.activeDot} aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </div>
  )
}
