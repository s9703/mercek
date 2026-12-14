import { describe, expect, it } from 'vitest'
import { ELEMENTS } from '../../src/lib/data.ts'
import { neighborGraph, pathSteps, shortestNeighborPath } from '../../src/lib/neighborPath.ts'
import { neighborsOf, type NeighborSpec } from '../../src/lib/neighbors.ts'

const janet: NeighborSpec = { kind: 'grid', layout: 'janet' }
const classic: NeighborSpec = { kind: 'grid', layout: 'classic18_iupac' }
const magpie: NeighborSpec = { kind: 'similarity', vectors: 'magpie' }
const lines: NeighborSpec = { kind: 'lines' }

const Z = (symbol: string) => {
  const el = ELEMENTS.find((e) => e.symbol === symbol)
  if (!el) throw new Error(symbol)
  return el.z
}

describe('komşuluk yolu', () => {
  it('ağ yönsüzdür ve her komşuluğu içerir', () => {
    for (const spec of [janet, classic, magpie, lines]) {
      const g = neighborGraph(spec)
      expect(g.size).toBe(118)
      for (const e of ELEMENTS) {
        for (const n of neighborsOf(spec, e.z)) {
          if (n === e.z) continue
          expect(g.get(e.z)).toContain(n)
          expect(g.get(n)).toContain(e.z)
        }
      }
    }
  })

  it('aynı element için yol tek düğümdür; komşular için tek adım', () => {
    expect(shortestNeighborPath(janet, Z('Fe'), Z('Fe'))).toEqual([Z('Fe')])
    expect(pathSteps(shortestNeighborPath(janet, Z('C'), Z('Si')))).toBe(1)
    expect(pathSteps(shortestNeighborPath(classic, Z('C'), Z('Si')))).toBe(1)
  })

  it('Janet düzeninde He, Be ile komşudur; klasik tabloda aralarında uzun yol vardır', () => {
    expect(shortestNeighborPath(janet, Z('He'), Z('Be'))).toEqual([Z('He'), Z('Be')])
    expect(pathSteps(shortestNeighborPath(classic, Z('He'), Z('Be')))!).toBeGreaterThan(10)
  })

  it('klasik tabloda He ile Ne komşudur; kulede değildir', () => {
    expect(pathSteps(shortestNeighborPath(classic, Z('He'), Z('Ne')))).toBe(1)
    expect(pathSteps(shortestNeighborPath(janet, Z('He'), Z('Ne')))!).toBeGreaterThan(1)
  })

  it('yol uçlarla başlar ve biter, her adım bir komşuluktur', () => {
    const g = neighborGraph(janet)
    const path = shortestNeighborPath(janet, Z('Na'), Z('Cl'))!
    expect(path[0]).toBe(Z('Na'))
    expect(path[path.length - 1]).toBe(Z('Cl'))
    for (let i = 1; i < path.length; i++) expect(g.get(path[i - 1]!)).toContain(path[i]!)
    expect(new Set(path).size).toBe(path.length)
  })

  it('sonuç belirlenimcidir ve yönler simetrik uzunluktadır', () => {
    const a = shortestNeighborPath(magpie, Z('Fe'), Z('Au'))
    const b = shortestNeighborPath(magpie, Z('Fe'), Z('Au'))
    expect(a).toEqual(b)
    expect(pathSteps(shortestNeighborPath(magpie, Z('Au'), Z('Fe')))).toBe(pathSteps(a))
  })

  it('Kimyasal hatlarda farklı ailelerin arasında yol yoktur', () => {
    // Hatlar merceğinde komşuluk yalnızca aynı aile içindedir (alkali metal → soy gaz yolu yok).
    expect(shortestNeighborPath(lines, Z('Na'), Z('Ne'))).toBeNull()
    expect(pathSteps(null)).toBeNull()
  })
})
