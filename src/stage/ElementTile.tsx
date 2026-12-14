import { forwardRef, memo, type CSSProperties, type KeyboardEvent } from 'react'
import {
  absentReasonLabel,
  accessibleElementName,
  formatPropertyShort,
  formatTileValue,
  type ElementRecord,
  type PropertyId,
} from '../lib/data.ts'
import { tr } from '../i18n/tr.ts'
import type { ColorMode } from '../lib/palette.ts'
import type { Phase } from '../lib/phase.ts'
import styles from './ElementTile.module.css'

const PHASE_LABELS: Readonly<Record<Phase, string>> = {
  solid: tr.layers.phaseSolid,
  liquid: tr.layers.phaseLiquid,
  gas: tr.layers.phaseGas,
}

interface ElementTileProps {
  element: ElementRecord
  metricProperty: PropertyId
  compact: boolean
  /** Yalnızca sembol (dağılım mercekleri) */
  mini: boolean
  /** Yakınlaştırıldığında mini kutuda atom numarası ve ad açılır */
  expandedMini?: boolean
  selected: boolean
  /** Karşılaştırmadaki ikinci element */
  compareSelected?: boolean
  dimmed: boolean
  /** Odak görünümünde seçime bağlı değil: solar, DOM'da ve klavyede kalır (DESIGN.md §6.8) */
  outOfFocus?: boolean
  /** Karşılaştırma yolu etkinken yol dışındaki sıradan komşular (orta opaklık) */
  secondaryFocus?: boolean
  /** Sembolün altı noktalı (ör. ideal dolum sırasından sapan element) */
  marked: boolean
  /** Renk katmanı; 'property' kipinde `fill` sıralı palet rengidir, null = veri yok */
  colorMode: ColorMode
  fill: string | null
  /** 'phase' kipinde 1 atm fazı; null = veri yok */
  phase?: Phase | null
  /** Zaman katmanında seçilen yılda henüz keşfedilmemiş */
  undiscovered: boolean
  /** Merceğe özgü ek ipucu (ör. Özellik uzayında eksen başına "veri yok" nedeni) */
  note: string | null
  /** Konumu tahmini değere dayanıyor (kesikli çerçeve) */
  estimated: boolean
  /** "Tahminler" anahtarı: kapalıyken tahmini değer kutuda ve ipucunda gösterilmez (AGENTS.md §4.2) */
  showEstimates: boolean
  /** Görelilik katmanı açıkken doğrulanmış vaka kartı işareti */
  relativityMarked?: boolean
  tabIndex: number
  onSelect: (z: number, shiftKey?: boolean) => void
  onFocusElement: (z: number) => void
  onHoverElement?: (z: number | null) => void
  onDoubleClickElement?: (z: number) => void
  onKeyDown: (z: number, event: KeyboardEvent<HTMLButtonElement>) => void
}

/** Yalnızca kendi prop'ları değişince yeniden çizilir (mercek geçişinin ilk karesi kısa kalsın). */
export const ElementTile = memo(
  forwardRef<HTMLButtonElement, ElementTileProps>(function ElementTile(
    {
      element,
      metricProperty,
      compact,
      mini,
      expandedMini = false,
      selected,
      compareSelected = false,
      dimmed,
      outOfFocus = false,
      secondaryFocus = false,
      marked,
      colorMode,
      fill,
      phase = null,
      undiscovered,
      note,
      estimated,
      showEstimates,
      relativityMarked = false,
      tabIndex,
      onSelect,
      onFocusElement,
      onHoverElement,
      onDoubleClickElement,
      onKeyDown,
    },
    ref,
  ) {
    const propValue = element.properties[metricProperty]
    const isEstimated = propValue.status === 'estimated'
    const isAbsent = propValue.status === 'absent' || propValue.value === null
    // Tahminler kapalıyken tahmini değer ölçüm gibi okunmasın: kutuda "—", ipucunda "tahmini (gizli)".
    const hiddenEstimate = isEstimated && !showEstimates
    // Kutuda birimsiz kısa değer; birim sahne açıklamasında, tam değer ipucunda (DESIGN.md §6.1).
    const tileText = hiddenEstimate ? tr.element.noDataDash : formatTileValue(propValue)
    // İpucunda ölçüm dışındaki durumlar adıyla yazılır ("237 pm, hesap"; "5,47 eV, tahmini").
    const tooltipValue = isAbsent
      ? absentReasonLabel(propValue)
      : hiddenEstimate
        ? tr.propertySpace.hiddenEstimate
        : propValue.status === 'measured'
          ? formatPropertyShort(propValue)
          : `${formatPropertyShort(propValue)}, ${tr.status[propValue.status]}`

    const baseTooltip = `${element.name_tr} (${tr.properties[metricProperty]}: ${tooltipValue})`
    const phaseNote = colorMode === 'phase' ? (phase ? PHASE_LABELS[phase] : tr.layers.noData) : null
    const tooltip = [
      baseTooltip,
      phaseNote,
      marked ? tr.tower.anomalyNote : null,
      relativityMarked ? tr.layers.relativityMarkNote : null,
      note,
    ]
      .filter(Boolean)
      .join('; ')

    const colorAttr =
      colorMode === 'category'
        ? undefined
        : colorMode === 'block'
          ? 'blok'
          : colorMode === 'phase'
            ? phase
              ? 'faz'
              : 'yok'
            : fill
              ? 'deger'
              : 'yok'

    const tileClass = mini
      ? expandedMini
        ? `${styles.tile} ${styles.miniExpanded}`
        : `${styles.tile} ${styles.mini}`
      : compact
        ? `${styles.tile} ${styles.compact}`
        : styles.tile

    return (
      <button
        ref={ref}
        type="button"
        className={tileClass}
        data-z={element.z}
        data-symbol={element.symbol}
        data-kategori={element.category.code}
        data-blok={element.block}
        data-renk={colorAttr}
        data-faz={colorMode === 'phase' && phase ? phase : undefined}
        style={colorMode === 'property' && fill ? ({ '--deger-renk': fill } as CSSProperties) : undefined}
        data-superheavy={element.superheavy ? 'true' : undefined}
        data-gorelilik={relativityMarked ? 'true' : undefined}
        data-karsilastir={compareSelected ? 'true' : undefined}
        data-sonuk={dimmed ? 'true' : undefined}
        data-odak-disi={outOfFocus && !dimmed ? 'true' : undefined}
        data-odak-ara={secondaryFocus && !dimmed && !outOfFocus ? 'true' : undefined}
        data-kesfedilmemis={undiscovered ? 'true' : undefined}
        data-tahmini={(isEstimated && showEstimates) || estimated ? 'true' : undefined}
        data-veri-yok={isAbsent ? 'true' : undefined}
        aria-label={accessibleElementName(element)}
        aria-pressed={selected || compareSelected}
        title={tooltip}
        tabIndex={tabIndex}
        onClick={(event) => onSelect(element.z, event.shiftKey)}
        onDoubleClick={(event) => {
          event.stopPropagation()
          onDoubleClickElement?.(element.z)
        }}
        onPointerEnter={() => onHoverElement?.(element.z)}
        onPointerLeave={() => onHoverElement?.(null)}
        onFocus={() => onFocusElement(element.z)}
        onKeyDown={(event) => onKeyDown(element.z, event)}
      >
        <span className={styles.topRow}>
          <span className={styles.z}>{element.z}</span>
          {!compact && !mini && <span className={styles.metric}>{tileText}</span>}
        </span>
        <span className={marked ? `${styles.symbol} ${styles.marked}` : styles.symbol} translate="no">
          {element.symbol}
        </span>
        {mini ? (
          expandedMini ? (
            <span className={styles.miniName}>{element.name_tr}</span>
          ) : null
        ) : compact ? (
          <span className={styles.compactMetric}>{tileText}</span>
        ) : (
          <span className={styles.name}>{element.name_tr}</span>
        )}
      </button>
    )
  }),
)
