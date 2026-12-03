import { ELEMENTS_BY_Z, formatPropertyShort } from '../lib/data.ts'
import { tr } from '../i18n/tr.ts'
import styles from './FontCompare.module.css'

const TILE_SAMPLE_ZS = [26, 13, 53, 79, 80, 104, 118] as const
const TABLE_SAMPLE_ZS = [1, 6, 26, 29, 53, 79, 80, 82, 92] as const

interface SampleTileStripProps {
  dark?: boolean
}

function SampleTileStrip({ dark = false }: SampleTileStripProps) {
  return (
    <div
      className={dark ? `${styles.sampleStrip} ${styles.sampleStripDark}` : styles.sampleStrip}
      data-yon={dark ? 'c' : 'a'}
    >
      {TILE_SAMPLE_ZS.map((z) => {
        const el = ELEMENTS_BY_Z.get(z)
        if (!el) return null
        return (
          <div key={z} className={styles.sampleTile} data-kategori={el.category.code}>
            <span className={styles.sampleTop}>
              <span>{el.z}</span>
              <span>{formatPropertyShort(el.properties.en_pauling)}</span>
            </span>
            <span className={styles.sampleSymbol} translate="no">
              {el.symbol}
            </span>
            <span className={styles.sampleName}>{el.name_tr}</span>
          </div>
        )
      })}
    </div>
  )
}

interface FontColumnProps {
  name: string
  note: string
  className: string | undefined
}

function FontColumn({ name, note, className }: FontColumnProps) {
  return (
    <section className={`${styles.column} ${className ?? ''}`}>
      <header className={styles.fontHeader}>
        <h2 className={styles.fontName}>{name}</h2>
        <p className={styles.fontMeta}>{note}</p>
      </header>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>{tr.fontCompare.turkishHeading}</h3>
        <p className={styles.turkishSample}>{tr.fontCompare.turkishSample}</p>
        <p className={styles.turkishBody}>{tr.fontCompare.turkishBody}</p>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>{tr.fontCompare.elementsHeadingLight}</h3>
        <SampleTileStrip />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>{tr.fontCompare.elementsHeadingDark}</h3>
        <SampleTileStrip dark />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>{tr.fontCompare.numbersHeading}</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{tr.fontCompare.colElement}</th>
              <th>{tr.fontCompare.colMass}</th>
              <th>{tr.fontCompare.colPauling}</th>
              <th>{tr.fontCompare.colMelting}</th>
              <th>{tr.fontCompare.colDensity}</th>
            </tr>
          </thead>
          <tbody>
            {TABLE_SAMPLE_ZS.map((z) => {
              const el = ELEMENTS_BY_Z.get(z)
              if (!el) return null
              return (
                <tr key={z}>
                  <td>{`${el.z} ${el.name_tr}`}</td>
                  <td>{formatPropertyShort(el.properties.atomic_mass)}</td>
                  <td>{formatPropertyShort(el.properties.en_pauling)}</td>
                  <td>{formatPropertyShort(el.properties.melting_point)}</td>
                  <td>{formatPropertyShort(el.properties.density)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/** İki OFL font adayını aynı ekranda karşılaştıran geçici Aşama 2 görünümü. */
export function FontCompare() {
  return (
    <main className={styles.page} aria-label={tr.fontCompare.title}>
      <header className={styles.header}>
        <h1 className={styles.title}>{tr.fontCompare.title}</h1>
        <p className={styles.subtitle}>{tr.fontCompare.subtitle}</p>
      </header>

      <div className={styles.columns}>
        <FontColumn
          name={tr.fontCompare.atkinsonName}
          note={tr.fontCompare.atkinsonNote}
          className={styles.fontAtkinson}
        />
        <FontColumn
          name={tr.fontCompare.sourceName}
          note={tr.fontCompare.sourceNote}
          className={styles.fontSource}
        />
      </div>
    </main>
  )
}
