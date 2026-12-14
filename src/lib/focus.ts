/**
 * Odak görünümü (docs/plan/ASAMA-10.md G2; DESIGN.md §6.8).
 *
 * Bir element seçilince, sahnede ona çizgiyle bağlı elementler (komşular, çapraz ilişki,
 * köprüler, karşılaştırılan element ve aradaki komşuluk yolu) tam görünür kalır; ötekiler
 * solar. Hiçbir kutu DOM'dan çıkmaz (AGENTS.md §2, kural 3): solgunluk yalnızca görünümdür.
 */

export interface FocusInput {
  /** Odak anahtarı (alt çubuk); kapalıyken odak kümesi yoktur */
  enabled: boolean
  selectedZ: number | null
  /** Sahnede çizilen komşuluk çizgilerinin uçları (kalıcı, yeni, kopan, çapraz) */
  linkedZ: readonly number[]
  /** Karşılaştırılan ikinci element */
  compareZ: number | null
  /** Eş-değer köprüleri */
  bridgeZ: readonly number[]
  /** Karşılaştırmada iki element arasındaki komşuluk yolu (uçlar dahil) */
  pathZ: readonly number[]
}

/**
 * Tam görünür kalacak elementler. Seçim yoksa ya da odak kapalıysa `null`: hiçbir kutu solmaz.
 */
export function computeFocusSet(input: FocusInput): ReadonlySet<number> | null {
  if (!input.enabled || input.selectedZ === null) return null
  const set = new Set<number>([input.selectedZ])
  for (const z of input.linkedZ) set.add(z)
  for (const z of input.bridgeZ) set.add(z)
  for (const z of input.pathZ) set.add(z)
  if (input.compareZ !== null) set.add(input.compareZ)
  return set
}
