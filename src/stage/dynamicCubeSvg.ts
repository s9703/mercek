import type { CubeDropLines, DynamicCubeFrame } from './cube3d.ts'
import type { WorldPoint } from './projection.ts'

/**
 * 3B Özellik uzayı dinamik eksen küpü SVG güncelleyici (Stage.tsx'ten ayrıldı).
 * Havuzlama ile 60 fps sırasında DOM tahsisi yapmadan doğrudan SVG düğümlerini günceller.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'

export interface DynamicCubeClasses {
  cubeWall: string
  cubeWallFloor: string
  cubeGridLine: string
  cubeEdge: string
  cubeAxisLine: string
  cubeTickMark: string
  axisLabel: string
  seriesLabel: string
  dropLine: string
  dropFoot: string
}

/** SVG öğesini anahtarlı havuzdan alır veya bir kez oluşturur (60 fps sırasında DOM tahsisi sıfır). */
function acquireSvg<K extends keyof SVGElementTagNameMap>(
  pool: Map<string, SVGElement>,
  parent: SVGGElement,
  key: string,
  tag: K,
  className: string | undefined,
): SVGElementTagNameMap[K] {
  let node = pool.get(key)
  if (!node || node.localName !== tag) {
    if (node) node.remove()
    node = document.createElementNS(SVG_NS, tag)
    if (className) node.setAttribute('class', className)
    parent.appendChild(node)
    pool.set(key, node)
  }
  return node as SVGElementTagNameMap[K]
}

export function updateDynamicCubeSvg(
  group: SVGGElement,
  pool: Map<string, SVGElement>,
  frame: DynamicCubeFrame,
  toScreen: (p: WorldPoint) => { x: number; y: number },
  drop: CubeDropLines | null,
  cls: DynamicCubeClasses,
): void {
  const used = new Set<string>()

  // 1) Üç arka duvar
  for (const wall of frame.walls) {
    const key = `w-${wall.id}`
    used.add(key)
    const poly = acquireSvg(pool, group, key, 'polygon', wall.id === 'y' ? cls.cubeWallFloor : cls.cubeWall)
    const pts = wall.corners.map(toScreen)
    poly.setAttribute('points', pts.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' '))
  }

  // 2) Arka duvar kılavuz ızgaraları
  for (const wall of frame.walls) {
    wall.gridLines.forEach(([a, b], i) => {
      const key = `g-${wall.id}-${i}`
      used.add(key)
      const line = acquireSvg(pool, group, key, 'line', cls.cubeGridLine)
      const sa = toScreen(a)
      const sb = toScreen(b)
      line.setAttribute('x1', sa.x.toFixed(1))
      line.setAttribute('y1', sa.y.toFixed(1))
      line.setAttribute('x2', sb.x.toFixed(1))
      line.setAttribute('y2', sb.y.toFixed(1))
    })
  }

  // 3) Dış tel kafes kenarları
  frame.frameEdges.forEach(([a, b], i) => {
    const key = `e-${i}`
    used.add(key)
    const line = acquireSvg(pool, group, key, 'line', cls.cubeEdge)
    const sa = toScreen(a)
    const sb = toScreen(b)
    line.setAttribute('x1', sa.x.toFixed(1))
    line.setAttribute('y1', sa.y.toFixed(1))
    line.setAttribute('x2', sb.x.toFixed(1))
    line.setAttribute('y2', sb.y.toFixed(1))
  })

  // 4) Dinamik X, Y, Z eksenleri, tikleri ve başlıkları
  for (const axis of frame.axes) {
    const lKey = `al-${axis.id}`
    used.add(lKey)
    const axisLine = acquireSvg(pool, group, lKey, 'line', cls.cubeAxisLine)
    const s0 = toScreen(axis.line[0])
    const s1 = toScreen(axis.line[1])
    axisLine.setAttribute('x1', s0.x.toFixed(1))
    axisLine.setAttribute('y1', s0.y.toFixed(1))
    axisLine.setAttribute('x2', s1.x.toFixed(1))
    axisLine.setAttribute('y2', s1.y.toFixed(1))

    axis.ticks.forEach((tk, i) => {
      const mKey = `am-${axis.id}-${i}`
      used.add(mKey)
      const mark = acquireSvg(pool, group, mKey, 'line', cls.cubeTickMark)
      const m0 = toScreen(tk.mark[0])
      const m1 = toScreen(tk.mark[1])
      mark.setAttribute('x1', m0.x.toFixed(1))
      mark.setAttribute('y1', m0.y.toFixed(1))
      mark.setAttribute('x2', m1.x.toFixed(1))
      mark.setAttribute('y2', m1.y.toFixed(1))

      const tKey = `at-${axis.id}-${i}`
      used.add(tKey)
      const txt = acquireSvg(pool, group, tKey, 'text', cls.axisLabel)
      const sp = toScreen(tk.labelAt)
      txt.setAttribute('x', sp.x.toFixed(1))
      txt.setAttribute('y', sp.y.toFixed(1))
      txt.setAttribute('text-anchor', tk.anchor)
      txt.setAttribute('dominant-baseline', 'central')
      if (txt.textContent !== tk.label) txt.textContent = tk.label
    })

    const titleKey = `ah-${axis.id}`
    used.add(titleKey)
    const title = acquireSvg(pool, group, titleKey, 'text', cls.seriesLabel)
    const st = toScreen(axis.titleAt)
    title.setAttribute('x', st.x.toFixed(1))
    title.setAttribute('y', st.y.toFixed(1))
    title.setAttribute('text-anchor', axis.titleAnchor)
    title.setAttribute('dominant-baseline', 'central')
    if (title.textContent !== axis.title) title.textContent = axis.title
  }

  // 5) Canlı 3-duvar koordinat izi (üzerine gelinen veya seçili element)
  if (drop) {
    const segments: ReadonlyArray<[string, readonly [WorldPoint, WorldPoint]]> = [
      ['df', drop.toFloor],
      ['dx', drop.toWallX],
      ['dz', drop.toWallZ],
    ]
    for (const [key, [a, b]] of segments) {
      used.add(key)
      const line = acquireSvg(pool, group, key, 'line', cls.dropLine)
      const sa = toScreen(a)
      const sb = toScreen(b)
      line.setAttribute('x1', sa.x.toFixed(1))
      line.setAttribute('y1', sa.y.toFixed(1))
      line.setAttribute('x2', sb.x.toFixed(1))
      line.setAttribute('y2', sb.y.toFixed(1))
    }
    const feet: ReadonlyArray<[string, WorldPoint]> = [
      ['ff', drop.footFloor],
      ['fx', drop.footWallX],
      ['fz', drop.footWallZ],
    ]
    for (const [key, pt] of feet) {
      used.add(key)
      const dot = acquireSvg(pool, group, key, 'circle', cls.dropFoot)
      const sp = toScreen(pt)
      dot.setAttribute('cx', sp.x.toFixed(1))
      dot.setAttribute('cy', sp.y.toFixed(1))
      dot.setAttribute('r', '2.6')
    }
  }

  // Artık kullanılmayan havuz öğelerini temizle
  for (const [key, node] of pool) {
    if (!used.has(key)) {
      node.remove()
      pool.delete(key)
    }
  }
}
