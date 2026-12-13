import type { LensId } from '../App.tsx'
import { tr } from '../i18n/tr.ts'
import styles from './AboutPage.module.css'

const SYMBOLS = {
  na: 'Na',
  f: 'F',
  ne: 'Ne',
  he: 'He',
  be: 'Be',
  ar: 'Ar',
} as const

/**
 * Şekil 1: Tek bir 118 elementlik periyodik sistemin dört farklı merceğe izdüşümü.
 * Tamamen tokens.css değişkenleriyle çizilir; dekoratif değil, yapısal bir şemadır.
 */
export function ProjectionDiagram() {
  const d = tr.about.diagrams
  return (
    <figure className={styles.figure}>
      <svg
        className={styles.diagramSvg}
        viewBox="0 0 680 256"
        role="img"
        aria-label={tr.about.projectionDiagramAria}
      >
        {/* Sol kaynak düğüm: 118 kalıcı element */}
        <rect x="16" y="87" width="122" height="82" rx="4" className={styles.diagSurface} />
        <g aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => {
            const col = i % 6
            const row = Math.floor(i / 6)
            return (
              <rect
                key={i}
                x={28 + col * 17}
                y={99 + row * 12}
                width="12"
                height="8"
                rx="1.5"
                className={i === 7 ? styles.diagDotActive : styles.diagDot}
              />
            )
          })}
        </g>
        <text x="77" y="159" textAnchor="middle" className={styles.diagLabelStrong}>
          {d.systemNode}
        </text>

        {/* Beş merceğe ayrılan izdüşüm ışınları */}
        <path d="M 138 112 C 186 112, 192 36, 232 36" className={styles.diagRay} />
        <path d="M 138 120 C 184 120, 194 82, 232 82" className={styles.diagRay} />
        <path d="M 138 128 C 184 128, 194 128, 232 128" className={styles.diagRay} />
        <path d="M 138 136 C 184 136, 194 174, 232 174" className={styles.diagRay} />
        <path d="M 138 144 C 186 144, 192 220, 232 220" className={styles.diagRay} />

        {/* 1. Kuantum kulesi (dört derinlik düzlemi) */}
        <g transform="translate(232, 16)">
          <rect x="0" y="0" width="432" height="40" rx="3" className={styles.diagRowBox} />
          <g transform="translate(14, 7)">
            <rect x="0" y="12" width="28" height="12" rx="1.5" className={styles.blockF} />
            <rect x="26" y="8" width="22" height="14" rx="1.5" className={styles.blockD} />
            <rect x="46" y="4" width="16" height="16" rx="1.5" className={styles.blockP} />
            <rect x="60" y="0" width="10" height="18" rx="1.5" className={styles.blockS} />
          </g>
          <text x="104" y="24" className={styles.diagLabelStrong}>
            {d.lensTower}
          </text>
          <text x="418" y="24" textAnchor="end" className={styles.diagLabelMuted}>
            {d.depthAxis}
          </text>
        </g>

        {/* 2. Özellik uzayı (2B/3B eksenler + Veri yok şeridi) */}
        <g transform="translate(232, 62)">
          <rect x="0" y="0" width="432" height="40" rx="3" className={styles.diagRowBox} />
          <g transform="translate(14, 7)">
            <line x1="2" y1="24" x2="54" y2="24" className={styles.diagAxis} />
            <line x1="2" y1="2" x2="2" y2="24" className={styles.diagAxis} />
            <circle cx="12" cy="18" r="2.2" className={styles.diagDotMuted} />
            <circle cx="22" cy="14" r="2.2" className={styles.diagDotMuted} />
            <circle cx="31" cy="10" r="2.5" className={styles.diagDotActive} />
            <circle cx="44" cy="6" r="2.2" className={styles.diagDotMuted} />
            <line x1="60" y1="2" x2="60" y2="24" className={styles.diagDashed} />
            <rect x="64" y="8" width="6" height="6" rx="1" className={styles.diagAbsentBox} />
          </g>
          <text x="104" y="24" className={styles.diagLabelStrong}>
            {d.lensProperty}
          </text>
          <text x="418" y="24" textAnchor="end" className={styles.diagLabelMuted}>
            {tr.propertySpace.mode2d} / {tr.propertySpace.mode3d}
          </text>
        </g>

        {/* 3. Benzerlik haritası (küme + şerit) */}
        <g transform="translate(232, 108)">
          <rect x="0" y="0" width="432" height="40" rx="3" className={styles.diagRowBox} />
          <g transform="translate(14, 7)">
            <circle cx="14" cy="10" r="2.2" className={styles.diagDotMuted} />
            <circle cx="21" cy="14" r="2.2" className={styles.diagDotMuted} />
            <circle cx="16" cy="20" r="2.2" className={styles.diagDotMuted} />
            <circle cx="38" cy="11" r="2.5" className={styles.diagDotActive} />
            <circle cx="46" cy="8" r="2.2" className={styles.diagDotMuted} />
            <circle cx="44" cy="18" r="2.2" className={styles.diagDotMuted} />
            <line x1="60" y1="2" x2="60" y2="24" className={styles.diagDashed} />
            <rect x="64" y="10" width="6" height="6" rx="1" className={styles.diagAbsentBox} />
          </g>
          <text x="104" y="24" className={styles.diagLabelStrong}>
            {d.lensSimilarity}
          </text>
          <text x="418" y="24" textAnchor="end" className={styles.diagLabelMuted}>
            {tr.similarity.magpie} / {tr.similarity.mat2vec}
          </text>
        </g>

        {/* 4. Klasik tablo */}
        <g transform="translate(232, 154)">
          <rect x="0" y="0" width="432" height="40" rx="3" className={styles.diagRowBox} />
          <g transform="translate(14, 7)">
            <rect x="0" y="2" width="10" height="16" rx="1" className={styles.diagGridMini} />
            <rect x="12" y="8" width="32" height="10" rx="1" className={styles.diagGridMini} />
            <rect x="46" y="2" width="24" height="16" rx="1" className={styles.diagGridMini} />
            <rect x="14" y="21" width="44" height="4" rx="1" className={styles.diagGridMini} />
          </g>
          <text x="104" y="24" className={styles.diagLabelStrong}>
            {d.lensClassic}
          </text>
          <text x="418" y="24" textAnchor="end" className={styles.diagLabelMuted}>
            {tr.classic.columns18} / {tr.classic.columns32}
          </text>
        </g>

        {/* 5. Kimyasal hatlar (paralel aile hatları + 3B kabartma) */}
        <g transform="translate(232, 200)">
          <rect x="0" y="0" width="432" height="40" rx="3" className={styles.diagRowBox} />
          <g transform="translate(14, 7)">
            <line x1="2" y1="6" x2="66" y2="6" className={styles.diagAxis} />
            <line x1="2" y1="14" x2="54" y2="14" className={styles.diagAxis} />
            <line x1="2" y1="22" x2="62" y2="22" className={styles.diagAxis} />
            <circle cx="14" cy="6" r="2.2" className={styles.diagDotMuted} />
            <circle cx="34" cy="6" r="2.4" className={styles.diagDotActive} />
            <circle cx="24" cy="14" r="2.2" className={styles.diagDotMuted} />
            <circle cx="44" cy="22" r="2.4" className={styles.diagDotActive} />
            <path d="M 34 6 Q 48 12, 44 22" className={styles.diagDashed} fill="none" />
          </g>
          <text x="104" y="24" className={styles.diagLabelStrong}>
            {d.lensLines}
          </text>
          <text x="418" y="24" textAnchor="end" className={styles.diagLabelMuted}>
            {d.elevationAxis}
          </text>
        </g>
      </svg>
      <figcaption className={styles.figcaption}>{tr.about.projectionDiagramCaption}</figcaption>
    </figure>
  )
}

/**
 * Şekil 2: Kuantum kulesi kesiti — Janet sütunları yatayda yan yana, derinlik = ℓ.
 */
export function TowerSectionDiagram() {
  const d = tr.about.diagrams
  return (
    <figure className={styles.figure}>
      <svg
        className={styles.diagramSvg}
        viewBox="0 0 640 220"
        role="img"
        aria-label={tr.about.towerDiagramAria}
      >
        {/* Derinlik ekseni kılavuzu */}
        <line x1="34" y1="30" x2="34" y2="178" className={styles.diagAxis} />
        <polyline points="30,172 34,178 38,172" className={styles.diagAxisArrow} />
        <text x="20" y="106" textAnchor="middle" transform="rotate(-90 20 106)" className={styles.diagLabelMuted}>
          {d.depthAxis}
        </text>

        {/* F-bloğu (en arkada, en sol, 14 sütun genişliği) */}
        <g transform="translate(64, 24)">
          <polygon points="0,12 196,12 186,44 0,44" className={styles.blockF} />
          <text x="10" y="32" className={styles.diagBlockText}>
            {d.blockF}
          </text>
        </g>

        {/* D-bloğu (ℓ = 2, 10 sütun) */}
        <g transform="translate(268, 56)">
          <polygon points="0,10 144,10 136,42 0,42" className={styles.blockD} />
          <text x="10" y="30" className={styles.diagBlockText}>
            {d.blockD}
          </text>
        </g>

        {/* P-bloğu (ℓ = 1, 6 sütun) */}
        <g transform="translate(420, 88)">
          <polygon points="0,8 96,8 90,40 0,40" className={styles.blockP} />
          <text x="10" y="28" className={styles.diagBlockText}>
            {d.blockP}
          </text>
        </g>

        {/* S-bloğu (ℓ = 0, en önde, en sağ, 2 sütun; He Be üstünde) */}
        <g transform="translate(524, 120)">
          <polygon points="0,6 92,6 88,52 0,52" className={styles.blockS} />
          <text x="10" y="23" className={styles.diagBlockText}>
            {d.blockS}
          </text>
          <rect x="52" y="28" width="16" height="10" rx="1.5" className={styles.diagTileMini} />
          <text x="60" y="36" textAnchor="middle" className={styles.diagTinySymbol}>
            {SYMBOLS.he}
          </text>
          <rect x="52" y="40" width="16" height="10" rx="1.5" className={styles.diagTileMini} />
          <text x="60" y="48" textAnchor="middle" className={styles.diagTinySymbol}>
            {SYMBOLS.be}
          </text>
        </g>

        {/* Önden izdüşüm hattı: sütunlar örtüşmeden Janet tablosuna iner */}
        <line x1="64" y1="194" x2="612" y2="194" className={styles.diagDashed} />
        <line x1="162" y1="68" x2="162" y2="194" className={styles.diagDrop} />
        <line x1="340" y1="98" x2="340" y2="194" className={styles.diagDrop} />
        <line x1="468" y1="128" x2="468" y2="194" className={styles.diagDrop} />
        <line x1="570" y1="172" x2="570" y2="194" className={styles.diagDrop} />
        <text x="64" y="211" className={styles.diagLabelMuted}>
          {d.frontNote}
        </text>
        <text x="612" y="211" textAnchor="end" className={styles.diagLabelStrong}>
          {d.heNote}
        </text>
      </svg>
      <figcaption className={styles.figcaption}>{tr.about.towerDiagramCaption}</figcaption>
    </figure>
  )
}

/**
 * Şekil 3: Komşuluk kalıcılığı çizgi dili (DESIGN.md §6.6).
 * Neon (Z = 10) Klasik'ten Kuantum kulesine geçince F ve Ar kalıcı (düz), Na yeni (kesikli), He kopan (noktalı) olur.
 * Kaynak doğrulaması: src/data/neighbors.json -> classic18_iupac [2, 9, 18], janet [9, 11, 18].
 */
export function NeighborDiagram() {
  const d = tr.about.diagrams
  return (
    <figure className={styles.figure}>
      <svg
        className={styles.diagramSvg}
        viewBox="0 0 640 206"
        role="img"
        aria-label={tr.about.neighborDiagramAria}
      >
        {/* Sol panel: Klasik'te Neon komşuları (He üstte, F solda, Ar altta) */}
        <g transform="translate(16, 14)">
          <rect x="0" y="0" width="248" height="142" rx="4" className={styles.diagSurface} />
          <text x="14" y="22" className={styles.diagLabelMuted}>
            {d.classicLabel}
          </text>
          {/* Çizgiler: Ne -> He, F, Ar */}
          <line x1="148" y1="80" x2="148" y2="46" className={styles.lineKept} />
          <line x1="148" y1="80" x2="90" y2="80" className={styles.lineKept} />
          <line x1="148" y1="80" x2="148" y2="114" className={styles.lineKept} />

          {/* Kutular */}
          <g transform="translate(132, 30)">
            <rect width="32" height="24" rx="3" className={styles.diagNode} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagNodeText}>
              {SYMBOLS.he}
            </text>
          </g>
          <g transform="translate(74, 68)">
            <rect width="32" height="24" rx="3" className={styles.diagNode} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagNodeText}>
              {SYMBOLS.f}
            </text>
          </g>
          <g transform="translate(132, 68)">
            <rect width="32" height="24" rx="3" className={styles.diagNodeSelected} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagNodeTextStrong}>
              {SYMBOLS.ne}
            </text>
          </g>
          <g transform="translate(132, 106)">
            <rect width="32" height="24" rx="3" className={styles.diagNode} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagNodeText}>
              {SYMBOLS.ar}
            </text>
          </g>
          {/* Na Klasik'te sol uçta, komşu değil */}
          <g transform="translate(16, 106)">
            <rect width="32" height="24" rx="3" className={styles.diagNodeMuted} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagLabelMuted}>
              {SYMBOLS.na}
            </text>
          </g>
        </g>

        {/* Geçiş ayırıcısı */}
        <line x1="278" y1="85" x2="314" y2="85" className={styles.diagAxis} />
        <polyline points="308,80 314,85 308,90" className={styles.diagAxisArrow} />

        {/* Sağ panel: Kuantum kulesinde Neon komşuları (F, Ar kalıcı; Na yeni; He kopan) */}
        <g transform="translate(328, 14)">
          <rect x="0" y="0" width="296" height="142" rx="4" className={styles.diagSurface} />
          <text x="14" y="22" className={styles.diagLabelMuted}>
            {d.towerLabel}
          </text>
          <text x="282" y="22" textAnchor="end" className={styles.diagLabelStrong}>
            {d.overlapLabel}
          </text>

          {/* Kalıcı çizgiler: F (solda) ve Ar (altta) */}
          <line x1="126" y1="80" x2="68" y2="80" className={styles.lineKept} />
          <line x1="126" y1="80" x2="126" y2="114" className={styles.lineKept} />
          {/* Yeni çizgi: Na (Janet n + ℓ = 3 satırında Ne'nin sağında) */}
          <line x1="126" y1="80" x2="184" y2="80" className={styles.lineAdded} />
          {/* Kopan çizgi: He (s-bloğuna, Be üstüne taşınır) */}
          <line x1="140" y1="72" x2="244" y2="44" className={styles.lineLost} />

          <g transform="translate(52, 68)">
            <rect width="32" height="24" rx="3" className={styles.diagNode} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagNodeText}>
              {SYMBOLS.f}
            </text>
          </g>
          <g transform="translate(110, 68)">
            <rect width="32" height="24" rx="3" className={styles.diagNodeSelected} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagNodeTextStrong}>
              {SYMBOLS.ne}
            </text>
          </g>
          <g transform="translate(168, 68)">
            <rect width="32" height="24" rx="3" className={styles.diagNode} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagNodeText}>
              {SYMBOLS.na}
            </text>
          </g>
          <g transform="translate(110, 106)">
            <rect width="32" height="24" rx="3" className={styles.diagNode} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagNodeText}>
              {SYMBOLS.ar}
            </text>
          </g>
          <g transform="translate(242, 32)">
            <rect width="32" height="24" rx="3" className={styles.diagNodeMuted} />
            <text x="16" y="16" textAnchor="middle" className={styles.diagLabelMuted}>
              {SYMBOLS.he}
            </text>
          </g>
        </g>

        {/* Alt çizgi dili anahtarı */}
        <g transform="translate(16, 178)">
          <line x1="0" y1="6" x2="28" y2="6" className={styles.lineKept} />
          <text x="36" y="10" className={styles.diagLabelMuted}>
            {d.stateKept}
          </text>

          <line x1="120" y1="6" x2="148" y2="6" className={styles.lineAdded} />
          <text x="156" y="10" className={styles.diagLabelMuted}>
            {d.stateAdded}
          </text>

          <line x1="230" y1="6" x2="258" y2="6" className={styles.lineLost} />
          <text x="266" y="10" className={styles.diagLabelMuted}>
            {d.stateLost}
          </text>
        </g>
      </svg>
      <figcaption className={styles.figcaption}>{tr.about.neighborDiagramCaption}</figcaption>
    </figure>
  )
}

/** Dört mercek dizin satırlarında kullanılan sade geometrik şema (süs değil, düzen silüeti). */
export function LensMiniSchematic({ lens }: { lens: LensId }) {
  if (lens === 'tower') {
    return (
      <svg className={styles.miniSvg} viewBox="0 0 56 32" width={56} height={32} aria-hidden="true">
        <rect x="2" y="16" width="22" height="11" rx="1.5" className={styles.blockF} />
        <rect x="20" y="12" width="16" height="12" rx="1.5" className={styles.blockD} />
        <rect x="34" y="8" width="12" height="13" rx="1.5" className={styles.blockP} />
        <rect x="44" y="4" width="9" height="14" rx="1.5" className={styles.blockS} />
      </svg>
    )
  }
  if (lens === 'property') {
    return (
      <svg className={styles.miniSvg} viewBox="0 0 56 32" width={56} height={32} aria-hidden="true">
        <line x1="5" y1="27" x2="40" y2="27" className={styles.diagAxis} />
        <line x1="5" y1="4" x2="5" y2="27" className={styles.diagAxis} />
        <circle cx="13" cy="21" r="2.1" className={styles.diagDotMuted} />
        <circle cx="21" cy="16" r="2.1" className={styles.diagDotMuted} />
        <circle cx="29" cy="11" r="2.4" className={styles.diagDotActive} />
        <circle cx="36" cy="7" r="2.1" className={styles.diagDotMuted} />
        <line x1="45" y1="4" x2="45" y2="27" className={styles.diagDashed} />
        <rect x="48" y="11" width="5" height="5" rx="1" className={styles.diagAbsentBox} />
      </svg>
    )
  }
  if (lens === 'similarity') {
    return (
      <svg className={styles.miniSvg} viewBox="0 0 56 32" width={56} height={32} aria-hidden="true">
        <circle cx="12" cy="11" r="2.1" className={styles.diagDotMuted} />
        <circle cx="18" cy="16" r="2.1" className={styles.diagDotMuted} />
        <circle cx="13" cy="22" r="2.1" className={styles.diagDotMuted} />
        <circle cx="31" cy="12" r="2.4" className={styles.diagDotActive} />
        <circle cx="37" cy="9" r="2.1" className={styles.diagDotMuted} />
        <circle cx="36" cy="19" r="2.1" className={styles.diagDotMuted} />
        <line x1="45" y1="4" x2="45" y2="27" className={styles.diagDashed} />
        <rect x="48" y="13" width="5" height="5" rx="1" className={styles.diagAbsentBox} />
      </svg>
    )
  }
  if (lens === 'lines') {
    return (
      <svg className={styles.miniSvg} viewBox="0 0 56 32" width={56} height={32} aria-hidden="true">
        <line x1="4" y1="8" x2="52" y2="8" className={styles.diagAxis} />
        <line x1="4" y1="16" x2="44" y2="16" className={styles.diagAxis} />
        <line x1="4" y1="24" x2="48" y2="24" className={styles.diagAxis} />
        <circle cx="14" cy="8" r="2.1" className={styles.diagDotMuted} />
        <circle cx="30" cy="8" r="2.4" className={styles.diagDotActive} />
        <circle cx="22" cy="16" r="2.1" className={styles.diagDotMuted} />
        <circle cx="38" cy="24" r="2.4" className={styles.diagDotActive} />
        <path d="M 30 8 Q 42 14, 38 24" className={styles.diagDashed} fill="none" />
      </svg>
    )
  }
  return (
    <svg className={styles.miniSvg} viewBox="0 0 56 32" width={56} height={32} aria-hidden="true">
      <rect x="4" y="4" width="8" height="17" rx="1" className={styles.diagGridMini} />
      <rect x="14" y="10" width="22" height="11" rx="1" className={styles.diagGridMini} />
      <rect x="38" y="4" width="14" height="17" rx="1" className={styles.diagGridMini} />
      <rect x="14" y="24" width="32" height="4" rx="1" className={styles.diagGridMini} />
    </svg>
  )
}
