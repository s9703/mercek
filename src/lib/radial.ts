/**
 * Hidrojen benzeri radyal olasılık dağılımı P(r) = r² · R_nℓ(r)² (FIKIRLER: "Radyal olasılık grafiği").
 *
 * Tek elektronlu atom için kapalı biçim, Z = 1 ve uzunluk birimi Bohr yarıçapı (a₀):
 *   R_nℓ(r) = N · e^(−ρ/2) · ρ^ℓ · L^(2ℓ+1)_(n−ℓ−1)(ρ),  ρ = 2r / n
 *   N = √[(2/n)³ · (n−ℓ−1)! / (2n · (n+ℓ)!)]
 * L genelleştirilmiş Laguerre polinomudur (ders kitabı tanımı; Griffiths, Quantum Mechanics, §4.2).
 * Z ≠ 1 için eğri yalnızca r → r/Z ile ölçeklenir; çok elektronlu atomdaki perdeleme hesaba katılmaz.
 * Bu yüzden arayüz eksende sayı göstermez: anlamlı olan eğrilerin biçimi, düğüm sayısı ve sırasıdır.
 */

export interface RadialCurve {
  n: number
  l: number
  /** Örnekleme noktaları (a₀); r[0] = 0 */
  r: number[]
  /** P(r) değerleri (1/a₀) */
  p: number[]
}

function factorial(k: number): number {
  let out = 1
  for (let i = 2; i <= k; i += 1) out *= i
  return out
}

/** Genelleştirilmiş Laguerre polinomu L_k^(α)(x), üç terimli yineleme ile. */
export function laguerre(k: number, alpha: number, x: number): number {
  if (k === 0) return 1
  let prev = 1
  let cur = 1 + alpha - x
  for (let j = 1; j < k; j += 1) {
    const next = ((2 * j + 1 + alpha - x) * cur - (j + alpha) * prev) / (j + 1)
    prev = cur
    cur = next
  }
  return cur
}

function assertQuantumNumbers(n: number, l: number): void {
  if (!Number.isInteger(n) || !Number.isInteger(l) || n < 1 || l < 0 || l >= n) {
    throw new RangeError(`Geçersiz kuantum sayıları: n=${n}, ℓ=${l}`)
  }
}

/** Radyal dalga fonksiyonu R_nℓ(r), Z = 1, r a₀ biriminde. */
export function radialWave(n: number, l: number, r: number): number {
  assertQuantumNumbers(n, l)
  const rho = (2 * r) / n
  const norm = Math.sqrt((2 / n) ** 3 * (factorial(n - l - 1) / (2 * n * factorial(n + l))))
  return norm * Math.exp(-rho / 2) * rho ** l * laguerre(n - l - 1, 2 * l + 1, rho)
}

/** Radyal olasılık yoğunluğu P(r) = r² R_nℓ(r)²; ∫₀^∞ P dr = 1. */
export function radialProbability(n: number, l: number, r: number): number {
  const R = radialWave(n, l, r)
  return r * r * R * R
}

/** Radyal düğüm sayısı: n − ℓ − 1. */
export function radialNodeCount(n: number, l: number): number {
  assertQuantumNumbers(n, l)
  return n - l - 1
}

/** Beklenen uzaklık ⟨r⟩ = [3n² − ℓ(ℓ+1)] / 2 (a₀, Z = 1). */
export function meanRadius(n: number, l: number): number {
  assertQuantumNumbers(n, l)
  return (3 * n * n - l * (l + 1)) / 2
}

/**
 * Olasılığın en az `coverage` kadarının kaldığı uzaklık (a₀). Grafiğin sağ sınırı için:
 * P(r) en dıştaki tepeden sonra üstel azaldığından adım adım toplam yeterlidir.
 */
export function coverageRadius(n: number, l: number, coverage = 0.995, step = 0.05): number {
  assertQuantumNumbers(n, l)
  let sum = 0
  let prev = 0
  for (let r = step; r < 10_000; r += step) {
    const cur = radialProbability(n, l, r)
    sum += ((prev + cur) / 2) * step
    prev = cur
    if (sum >= coverage) return r
  }
  return 10_000
}

/** [0, rMax] aralığında eşit aralıklı örneklenmiş P(r) eğrisi. */
export function radialCurve(n: number, l: number, rMax: number, samples = 240): RadialCurve {
  assertQuantumNumbers(n, l)
  const r: number[] = []
  const p: number[] = []
  for (let i = 0; i <= samples; i += 1) {
    const x = (rMax * i) / samples
    r.push(x)
    p.push(radialProbability(n, l, x))
  }
  return { n, l, r, p }
}
