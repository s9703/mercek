import type { ElementRecord } from './data.ts'

/**
 * Gerçek küresel harmoniklerin xz düzlemindeki (φ = 0) 2B açısal kesiti: |Y_ℓm(θ)|².
 * Yalnızca açısal kısımdır; radyal kısım ve elemente özgü ölçek içermez (PRODUCT.md; ASAMA-5 G5).
 */

export type OrbitalLetter = 's' | 'p' | 'd' | 'f'

export interface OrbitalMeta {
  l: 0 | 1 | 2 | 3
  letter: OrbitalLetter
  /** Temsilî gerçek harmonik adı (ör. s, p_z, d_xz, f_z³) */
  symbol: string
  m: string
}

export interface OrbitalLobe {
  sign: 1 | -1
  /** SVG path d özniteliği; (0, 0) merkezli, en büyük yarıçap = scale */
  path: string
}

export const ORBITAL_META: Readonly<Record<OrbitalLetter, OrbitalMeta>> = {
  s: { l: 0, letter: 's', symbol: 's', m: '0' },
  p: { l: 1, letter: 'p', symbol: 'p_z', m: '0' },
  d: { l: 2, letter: 'd', symbol: 'd_xz', m: '±1' },
  f: { l: 3, letter: 'f', symbol: 'f_z³', m: '0' },
}

/**
 * Gerçek küresel harmonik değeri Y_ℓm(θ, φ = 0), burada θ ∈ [0, 2π] +z ekseninden ölçülen kutup açısıdır.
 * Normalizasyon: ∫₀^π |Y(θ)|² · 2π sin(θ) dθ = 1 (m = 0); d_xz için φ integrali de dahildir.
 */
export function realHarmonicXZ(letter: OrbitalLetter, theta: number): number {
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  switch (letter) {
    case 's':
      return 1 / Math.sqrt(4 * Math.PI)
    case 'p':
      return Math.sqrt(3 / (4 * Math.PI)) * c
    case 'd':
      // d_xz = √(15 / 4π) · sin(θ) cos(θ) cos(φ), φ = 0'da cos(φ) = 1
      return Math.sqrt(15 / (4 * Math.PI)) * s * c
    case 'f':
      // f_z³ = √(7 / 16π) · (5 cos³(θ) − 3 cos(θ))
      return Math.sqrt(7 / (16 * Math.PI)) * (5 * c * c * c - 3 * c)
  }
}

/** Bir elementin temsilî orbital tipi (Madelung bloğu: s, p, d, f). */
export function orbitalMetaForElement(element: ElementRecord): OrbitalMeta {
  return ORBITAL_META[element.block]
}

const SAMPLES = 360
const EPS = 1e-6

/**
 * |Y(θ)|² eğrisini işaret bölgelerine (+ / −) ayırıp SVG yol dizgelerine dönüştürür.
 * +z yukarı (−y), +x sağa (+x) haritalanır.
 */
export function orbitalLobes(letter: OrbitalLetter, maxRadius = 42): OrbitalLobe[] {
  const vals: number[] = []
  let maxDensity = 0
  for (let i = 0; i < SAMPLES; i += 1) {
    const theta = (2 * Math.PI * i) / SAMPLES
    const y = realHarmonicXZ(letter, theta)
    vals.push(y)
    const d = y * y
    if (d > maxDensity) maxDensity = d
  }

  if (letter === 's') {
    // Daire: tek pozitif lop (M ... A ...)
    const r = maxRadius * 0.72
    const path = `M ${r.toFixed(2)} 0 A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-r).toFixed(2)} 0 A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${r.toFixed(2)} 0 Z`
    return [{ sign: 1, path }]
  }

  // Sıfır geçişlerini bulup her ardışık sabit-işaretli aralığı ayrı kapalı lop olarak çıkar.
  const lobes: OrbitalLobe[] = []
  const signAt = (i: number): 1 | -1 | 0 => {
    const v = vals[i % SAMPLES]!
    if (Math.abs(v) < EPS) return 0
    return v > 0 ? 1 : -1
  }

  // Bir sıfır geçişi ya da işaret değişiminden başla ki ilk lop ikiye bölünmesin.
  let startIdx = 0
  for (let i = 0; i < SAMPLES; i += 1) {
    if (signAt(i) !== signAt((i + SAMPLES - 1) % SAMPLES)) {
      startIdx = i
      break
    }
  }

  let curSign: 1 | -1 | 0 = 0
  let curPts: Array<[number, number]> = []

  const flush = () => {
    if (curSign !== 0 && curPts.length >= 3) {
      const segs = curPts.map(([px, py]) => `${px.toFixed(2)} ${py.toFixed(2)}`)
      lobes.push({ sign: curSign, path: `M 0 0 L ${segs.join(' L ')} Z` })
    }
    curPts = []
  }

  for (let step = 0; step <= SAMPLES; step += 1) {
    const i = (startIdx + step) % SAMPLES
    const sgn = signAt(i)
    const theta = (2 * Math.PI * i) / SAMPLES
    const y = vals[i]!
    const r = maxDensity > 0 ? ((y * y) / maxDensity) * maxRadius : 0
    // +z → yukarı (−y), +x → sağ (+x)
    const px = r * Math.sin(theta)
    const py = -r * Math.cos(theta)

    if (sgn === 0) {
      flush()
      curSign = 0
      continue
    }
    if (curSign !== 0 && sgn !== curSign) {
      flush()
    }
    curSign = sgn
    curPts.push([px, py])
  }
  flush()

  return lobes
}
