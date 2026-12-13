import type { ElementRecord } from './data.ts'

/** Elektron yapısı yardımcıları: kabuk sayıları ve orbital kutuları (docs/plan/ASAMA-5.md M5). */

export const SUBSHELL_LETTERS = ['s', 'p', 'd', 'f', 'g'] as const

/** Her kabuktaki (n) elektron sayısı, n = 1'den en dıştakine. */
export function shellCounts(element: ElementRecord): number[] {
  const out: number[] = []
  for (const s of element.electron_configuration.subshells) {
    while (out.length < s.n) out.push(0)
    out[s.n - 1]! += s.electrons
  }
  return out
}

export type OrbitalBox = 'empty' | 'up' | 'pair'

/**
 * Bir alt kabuğun 2ℓ + 1 orbital kutusu, Hund kuralıyla: önce her kutuya bir elektron
 * (yukarı spin), sonra baştan başlayarak eşleşen elektronlar.
 */
export function hundBoxes(l: number, electrons: number): OrbitalBox[] {
  const boxes = 2 * l + 1
  if (electrons < 0 || electrons > 2 * boxes) throw new RangeError(`ℓ = ${l} için ${electrons} elektron olamaz`)
  return Array.from({ length: boxes }, (_, i): OrbitalBox => {
    if (i < electrons - boxes) return 'pair'
    return i < electrons ? 'up' : 'empty'
  })
}

export interface ValenceSubshell {
  n: number
  l: number
  letter: string
  electrons: number
  boxes: OrbitalBox[]
}

/**
 * Soy gaz çekirdeğinin dışındaki alt kabuklar (kısaltılmış dizilimdeki sırayla).
 * Kısaltılmış dizilim "[Ar] 3d6 4s2" biçimindedir; çekirdeksiz olanlarda (H, He) bütün alt kabuklar.
 */
export function valenceSubshells(element: ElementRecord): ValenceSubshell[] {
  const out: ValenceSubshell[] = []
  for (const token of element.electron_configuration.shorthand.trim().split(/\s+/)) {
    const m = /^(\d+)([spdfg])(\d+)$/.exec(token)
    if (!m) continue
    const l = SUBSHELL_LETTERS.indexOf(m[2] as (typeof SUBSHELL_LETTERS)[number])
    const electrons = Number(m[3])
    out.push({ n: Number(m[1]), l, letter: m[2]!, electrons, boxes: hundBoxes(l, electrons) })
  }
  return out
}
