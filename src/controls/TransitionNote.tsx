import { tr } from '../i18n/tr.ts'
import { ELEMENTS_BY_Z } from '../lib/data.ts'
import styles from './LensCaption.module.css'
import { transitionText, type LensTransition } from './useLensTransition.ts'

/** Listede adıyla gösterilen en çok element; fazlası sayıyla özetlenir. */
const MAX_LISTED = 8

/**
 * Sol üstteki açıklamanın altında, son mercek geçişinin bütün tablo için komşuluk özeti.
 * Bütün komşularını değiştiren elementler düğmedir; tıklanınca inceleme paneli açılır.
 */
export function TransitionNote({
  transition,
  total,
  onSelect,
}: {
  transition: LensTransition
  total: number
  onSelect: (z: number) => void
}) {
  const { rewired } = transition.summary
  const listed = rewired.slice(0, MAX_LISTED)
  const rest = rewired.length - listed.length
  return (
    <div className={styles.transition} role="group" aria-label={tr.transition.regionLabel} data-gecis-ozeti="">
      <p className={styles.line} aria-live="polite">
        {transitionText(transition, total)}
      </p>
      {rewired.length === 0 ? (
        <p className={styles.line}>{tr.transition.rewiredNone}</p>
      ) : (
        <p className={styles.line}>
          {tr.transition.rewiredLabel}{' '}
          {listed.map((z) => {
            const el = ELEMENTS_BY_Z.get(z)
            if (!el) return null
            return (
              <button
                key={z}
                type="button"
                className={styles.symbolButton}
                title={`${el.name_tr}: ${tr.transition.selectHint}`}
                aria-label={`${el.name_tr}: ${tr.transition.selectHint}`}
                data-gecis-z={z}
                onClick={() => onSelect(z)}
                translate="no"
              >
                {el.symbol}
              </button>
            )
          })}
          {rest > 0 ? ` ${tr.transition.morePrefix} ${rest} ${tr.transition.moreSuffix}` : null}
        </p>
      )}
    </div>
  )
}
