import { useEffect, useState } from 'react'
import type { GeneratedSpectraDataset } from '../data/types.generated.ts'
import { tr } from '../i18n/tr.ts'
import { VISIBLE_MAX_NM, VISIBLE_MIN_NM, wavelengthToRgb } from '../lib/spectrum.ts'
import { sourceHref } from '../lib/route.ts'
import { NBSP, formatNumber } from '../lib/tr.ts'
import { sourceInfo } from './format.ts'
import styles from './SpectrumStrip.module.css'

let cachedDataset: GeneratedSpectraDataset | null = null
let datasetPromise: Promise<GeneratedSpectraDataset> | null = null

function loadSpectra(): Promise<GeneratedSpectraDataset> {
  if (cachedDataset) return Promise.resolve(cachedDataset)
  if (!datasetPromise) {
    datasetPromise = import('../data/spectra.json').then((mod) => {
      cachedDataset = mod.default
      return cachedDataset
    })
  }
  return datasetPromise
}

const SCALE_TICKS = [400, 500, 600, 700]

/**
 * Görünür atomik yayma tayfı (380–750 nm): NIST Handbook of Basic Atomic Spectroscopic Data
 * verisini yalnızca bu bölüm açıldığında tembel yükler.
 */
export default function SpectrumStrip({
  z,
  onOpenSource,
}: {
  z: number
  onOpenSource?: (sourceId: string) => void
}) {
  const [data, setData] = useState<GeneratedSpectraDataset | null>(cachedDataset)

  useEffect(() => {
    if (cachedDataset) return
    let active = true
    void loadSpectra().then((loaded) => {
      if (active) setData(loaded)
    })
    return () => {
      active = false
    }
  }, [])

  if (!data) {
    return <p className={styles.note}>{tr.inspector.spectrumLoading}</p>
  }

  const record = data.elements[String(z)]
  const src = sourceInfo(record?.source ?? data.source)
  const sourceEl = onOpenSource ? (
    <a
      href={sourceHref(record?.source ?? data.source)}
      title={src.title}
      onClick={(e) => {
        e.preventDefault()
        onOpenSource(record?.source ?? data.source)
      }}
    >
      {src.name}
    </a>
  ) : src.url ? (
    <a href={src.url} title={src.title} target="_blank" rel="noreferrer">
      {src.name}
    </a>
  ) : (
    src.name
  )

  if (!record || record.status !== 'measured' || record.lines.length === 0) {
    return (
      <div className={styles.wrap} data-tayf-durum="absent">
        <p className={styles.note}>
          {tr.inspector.spectrumAbsent} ({sourceEl})
        </p>
      </div>
    )
  }

  const span = VISIBLE_MAX_NM - VISIBLE_MIN_NM
  // Fransiyum: NIST çizgileri listeler ama şiddet vermez; hepsi eşit çizilir ve not bunu söyler.
  const unrated = record.note === 'intensity_unknown'
  const strongest = [...record.lines]
    .sort((a, b) => b.rel - a.rel || a.nm - b.nm)
    .slice(0, 6)
    .sort((a, b) => a.nm - b.nm)

  return (
    <div className={styles.wrap} data-tayf-durum={unrated ? 'unrated' : 'measured'}>
      <svg
        className={styles.band}
        viewBox="0 0 300 44"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${tr.inspector.spectrumTitle}: ${record.lines.length} ${tr.inspector.spectrumLinesCount}`}
      >
        {SCALE_TICKS.map((nm) => {
          const x = ((nm - VISIBLE_MIN_NM) / span) * 300
          return <line key={nm} x1={x} y1={0} x2={x} y2={6} stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
        })}
        {record.lines.map((line, i) => {
          const x = ((line.nm - VISIBLE_MIN_NM) / span) * 300
          const color = wavelengthToRgb(line.nm)
          const opacity = Math.max(0.28, Math.min(1, 0.25 + 0.75 * Math.sqrt(line.rel)))
          const strokeWidth = 0.9 + line.rel * 1.4
          return (
            <line
              key={`${line.nm}-${line.stage}-${i}`}
              x1={x}
              y1={0}
              x2={x}
              y2={44}
              stroke={color}
              strokeWidth={strokeWidth}
              strokeOpacity={opacity}
            >
              <title>
                {`${formatNumber(line.nm, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}${NBSP}${tr.inspector.spectrumWavelengthUnit} (${line.stage})`}
              </title>
            </line>
          )
        })}
      </svg>

      <div className={styles.scale} aria-hidden="true">
        <span>{`380${NBSP}${tr.inspector.spectrumWavelengthUnit}`}</span>
        <span>{`500${NBSP}${tr.inspector.spectrumWavelengthUnit}`}</span>
        <span>{`620${NBSP}${tr.inspector.spectrumWavelengthUnit}`}</span>
        <span>{`750${NBSP}${tr.inspector.spectrumWavelengthUnit}`}</span>
      </div>

      <p className={styles.note}>{unrated ? tr.inspector.spectrumLinesHeading : tr.inspector.spectrumStrongest}</p>
      <ul className={styles.lines}>
        {strongest.map((line, i) => (
          <li key={`${line.nm}-${i}`} className={styles.lineItem}>
            <span className={styles.swatch} style={{ backgroundColor: wavelengthToRgb(line.nm) }} aria-hidden="true" />
            <span>
              {`${formatNumber(line.nm, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${NBSP}${tr.inspector.spectrumWavelengthUnit}`}
            </span>
          </li>
        ))}
      </ul>

      <p className={styles.note}>
        {unrated ? tr.inspector.spectrumUnratedNote : tr.inspector.spectrumNote} {tr.inspector.sourcePrefix} {sourceEl}
      </p>
    </div>
  )
}
