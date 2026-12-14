/**
 * Odak görünümü (docs/plan/ASAMA-10.md G2; DESIGN.md §6.8).
 *
 * Bir element seçilince, sahnede ona çizgiyle bağlı elementler (komşular, çapraz ilişki,
 * köprüler, karşılaştırılan element ve aradaki komşuluk yolu) tam görünür kalır; ötekiler
 * solar. Karşılaştırma yolu etkinse, yol üzerindeki düğümler ve uçlar tam opak kalırken
 * seçili elementin yol dışındaki sıradan komşuları orta opaklık katmanına (`secondary`)
 * alınarak karşılaştırma yolunun görsel hiyerarşisi güçlendirilir.
 * Hiçbir kutu DOM'dan çıkmaz (AGENTS.md §2, kural 3): solgunluk yalnızca görünümdür.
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
 * Tam veya ara görünürlükle odak içinde kalacak bütün elementler.
 * Seçim yoksa ya da odak kapalıysa `null`: hiçbir kutu solmaz.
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

/**
 * Karşılaştırma yolu etkinken yolun parçası olmayan sıradan komşular (orta opaklık: data-odak-ara).
 * Karşılaştırma yoksa ya da yol boşsa `null` döner.
 */
export function computeSecondaryFocusSet(input: FocusInput): ReadonlySet<number> | null {
  if (!input.enabled || input.selectedZ === null || input.compareZ === null || input.pathZ.length === 0) {
    return null
  }
  const primary = new Set<number>([input.selectedZ, input.compareZ, ...input.pathZ, ...input.bridgeZ])
  const secondary = new Set<number>()
  for (const z of input.linkedZ) {
    if (!primary.has(z)) secondary.add(z)
  }
  return secondary.size > 0 ? secondary : null
}
