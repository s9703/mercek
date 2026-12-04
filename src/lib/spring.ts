/**
 * Kritik sönümlü yay (AGENTS.md §3.4): hedefi asla geçmez, sıçrama yoktur.
 * Durgun başlangıçtan hedefe ilerleme oranı: e(t) = 1 − (1 + ωt)·e^(−ωt).
 */

/** ω ≈ 12 rad/s → %99'a ~550 ms'de ulaşır (geçiş süresi 450–650 ms). */
export const SPRING_OMEGA = 12

/** Durgun başlangıçtan ilerleme (0 → 1, monoton). `t` saniye cinsindendir. */
export function criticalSpringProgress(t: number, omega = SPRING_OMEGA): number {
  if (t <= 0) return 0
  const wt = omega * t
  return 1 - (1 + wt) * Math.exp(-wt)
}

/** İlerleme bu eşiği geçince geçiş bitmiş sayılır. */
export const SPRING_DONE = 0.999

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}
