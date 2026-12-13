import { cameraEyeDirection, projectPoint, type Camera, type WorldPoint } from './projection.ts'

/**
 * Dinamik 3B eksen küpü geometrisi (3B Özellik uzayı).
 *
 * Kameranın anlık (yaw, pitch) açısına göre:
 * 1. Küpün arka üç yüzünü (izleyiciye dönük arka duvarlar) seçer.
 * 2. X, Y ve Z eksen çizgilerini, tiklerini ve başlıklarını her zaman verilerin
 *    önünü kapatmayan en temiz dış kenarlara yerleştirir.
 * 3. Üzerine gelinen veya seçili elementten üç arka duvara dik düşey/yatay
 *    koordinat izlerini hesaplar (Necker küpü derinlik belirsizliğini giderir).
 */

export interface CubeTick {
  /** 0–1 arası normalize konum */
  at: number
  label: string
}

export interface Cube3DSpec {
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  /** Küpün ön yüzü (küçük depth, izleyiciye yakın; nz = 1) */
  zFront: number
  /** Küpün arka yüzü (büyük depth, izleyiciden uzak; nz = 0) */
  zBack: number
  xTitle: string
  yTitle: string
  zTitle: string
  xTicks: readonly CubeTick[]
  yTicks: readonly CubeTick[]
  zTicks: readonly CubeTick[]
  /** 0–1 → dünya X dönüşümü için gerçek çizim alanı sınırları */
  plotXMin: number
  plotXMax: number
  /** 0–1 → dünya Y dönüşümü (ny = 0 alt, ny = 1 üst) */
  plotYBottom: number
  plotYTop: number
  /** 0–1 → dünya depth dönüşümü (nz = 0 arka, nz = 1 ön) */
  plotZBack: number
  plotZFront: number
}

export interface CubeWall {
  id: 'x' | 'y' | 'z'
  corners: readonly [WorldPoint, WorldPoint, WorldPoint, WorldPoint]
  gridLines: ReadonlyArray<readonly [WorldPoint, WorldPoint]>
}

export interface CubeAxisRender {
  id: 'x' | 'y' | 'z'
  line: readonly [WorldPoint, WorldPoint]
  ticks: ReadonlyArray<{
    mark: readonly [WorldPoint, WorldPoint]
    labelAt: WorldPoint
    label: string
    anchor: 'start' | 'middle' | 'end'
  }>
  titleAt: WorldPoint
  title: string
  titleAnchor: 'start' | 'middle' | 'end'
}

export interface CubeDropLines {
  /** Element konumu */
  point: WorldPoint
  /** Üç arka duvara inen dik izdüşüm çizgileri */
  toFloor: readonly [WorldPoint, WorldPoint]
  toWallX: readonly [WorldPoint, WorldPoint]
  toWallZ: readonly [WorldPoint, WorldPoint]
  /** Üç duvardaki kesişim noktaları */
  footFloor: WorldPoint
  footWallX: WorldPoint
  footWallZ: WorldPoint
}

export interface DynamicCubeFrame {
  /** Arka duvar koordinatları (kameradan en uzak yüzler) */
  backX: number
  backY: number
  backZ: number
  frontX: number
  frontY: number
  frontZ: number
  walls: readonly [CubeWall, CubeWall, CubeWall]
  /** Arka duvarların dış çevresi (tel kafes kenarları) */
  frameEdges: ReadonlyArray<readonly [WorldPoint, WorldPoint]>
  axes: readonly [CubeAxisRender, CubeAxisRender, CubeAxisRender]
}

function lerpCoord(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Verilen 3B küp ve kamera için arka duvarları, kılavuz ızgaralarını ve
 * verilerin önünü kapatmayan dış X/Y/Z eksen yerleşimini hesaplar.
 */
export function computeDynamicCube(spec: Cube3DSpec, cam: Camera): DynamicCubeFrame {
  const eye = cameraEyeDirection(cam)

  // Kameraya göre arkada kalan (daha uzak) yüzler: göz vektörünün ters tarafı.
  // Örn. eye.x > 0 ise kamera +X tarafında duruyor → arka duvar xMin, ön yüz xMax.
  const backX = eye.x >= 0 ? spec.xMin : spec.xMax
  const frontX = eye.x >= 0 ? spec.xMax : spec.xMin

  // Dünya Y aşağı artar: yukarıdan bakışta (pitch > 0) eye.y < 0 → taban (yMax) arka duvar olur.
  const backY = eye.y <= 0 ? spec.yMax : spec.yMin
  const frontY = eye.y <= 0 ? spec.yMin : spec.yMax

  // Dünya depth izleyiciden uzağa artar: önden bakışta eye.depth < 0 → arka duvar zBack (büyük depth).
  const backZ = eye.depth <= 0 ? spec.zBack : spec.zFront
  const frontZ = eye.depth <= 0 ? spec.zFront : spec.zBack

  // 1) Üç arka duvar ve her birinin üzerindeki hafif tik ızgarası
  // Y-duvarı (genellikle taban veya tavan): sabit y = backY
  const wallYGrid: Array<readonly [WorldPoint, WorldPoint]> = []
  for (const t of spec.xTicks) {
    const x = lerpCoord(spec.plotXMin, spec.plotXMax, t.at)
    wallYGrid.push([
      { x, y: backY, depth: spec.zBack },
      { x, y: backY, depth: spec.zFront },
    ])
  }
  for (const t of spec.zTicks) {
    const d = lerpCoord(spec.plotZBack, spec.plotZFront, t.at)
    wallYGrid.push([
      { x: spec.xMin, y: backY, depth: d },
      { x: spec.xMax, y: backY, depth: d },
    ])
  }
  const wallY: CubeWall = {
    id: 'y',
    corners: [
      { x: spec.xMin, y: backY, depth: spec.zBack },
      { x: spec.xMax, y: backY, depth: spec.zBack },
      { x: spec.xMax, y: backY, depth: spec.zFront },
      { x: spec.xMin, y: backY, depth: spec.zFront },
    ],
    gridLines: wallYGrid,
  }

  // Z-duvarı (sabit depth = backZ)
  const wallZGrid: Array<readonly [WorldPoint, WorldPoint]> = []
  for (const t of spec.xTicks) {
    const x = lerpCoord(spec.plotXMin, spec.plotXMax, t.at)
    wallZGrid.push([
      { x, y: spec.yMin, depth: backZ },
      { x, y: spec.yMax, depth: backZ },
    ])
  }
  for (const t of spec.yTicks) {
    const y = lerpCoord(spec.plotYBottom, spec.plotYTop, t.at)
    wallZGrid.push([
      { x: spec.xMin, y, depth: backZ },
      { x: spec.xMax, y, depth: backZ },
    ])
  }
  const wallZ: CubeWall = {
    id: 'z',
    corners: [
      { x: spec.xMin, y: spec.yMin, depth: backZ },
      { x: spec.xMax, y: spec.yMin, depth: backZ },
      { x: spec.xMax, y: spec.yMax, depth: backZ },
      { x: spec.xMin, y: spec.yMax, depth: backZ },
    ],
    gridLines: wallZGrid,
  }

  // X-duvarı (sabit x = backX)
  const wallXGrid: Array<readonly [WorldPoint, WorldPoint]> = []
  for (const t of spec.yTicks) {
    const y = lerpCoord(spec.plotYBottom, spec.plotYTop, t.at)
    wallXGrid.push([
      { x: backX, y, depth: spec.zBack },
      { x: backX, y, depth: spec.zFront },
    ])
  }
  for (const t of spec.zTicks) {
    const d = lerpCoord(spec.plotZBack, spec.plotZFront, t.at)
    wallXGrid.push([
      { x: backX, y: spec.yMin, depth: d },
      { x: backX, y: spec.yMax, depth: d },
    ])
  }
  const wallX: CubeWall = {
    id: 'x',
    corners: [
      { x: backX, y: spec.yMin, depth: spec.zBack },
      { x: backX, y: spec.yMin, depth: spec.zFront },
      { x: backX, y: spec.yMax, depth: spec.zFront },
      { x: backX, y: spec.yMax, depth: spec.zBack },
    ],
    gridLines: wallXGrid,
  }

  // 2) Arka duvarların dış çerçeve kenarları (9 kenar — iç köşede kesişen 3 iç eksen + 6 dış kenar)
  const frameEdges: Array<readonly [WorldPoint, WorldPoint]> = [
    // İç arka köşe (backX, backY, backZ) birleşen 3 kenar
    [
      { x: backX, y: backY, depth: backZ },
      { x: frontX, y: backY, depth: backZ },
    ],
    [
      { x: backX, y: backY, depth: backZ },
      { x: backX, y: frontY, depth: backZ },
    ],
    [
      { x: backX, y: backY, depth: backZ },
      { x: backX, y: backY, depth: frontZ },
    ],
    // Üç arka duvarın dış sınır kenarları
    [
      { x: spec.xMin, y: frontY, depth: backZ },
      { x: spec.xMax, y: frontY, depth: backZ },
    ],
    [
      { x: frontX, y: spec.yMin, depth: backZ },
      { x: frontX, y: spec.yMax, depth: backZ },
    ],
    [
      { x: backX, y: frontY, depth: spec.zBack },
      { x: backX, y: frontY, depth: spec.zFront },
    ],
    [
      { x: backX, y: spec.yMin, depth: frontZ },
      { x: backX, y: spec.yMax, depth: frontZ },
    ],
    [
      { x: spec.xMin, y: backY, depth: frontZ },
      { x: spec.xMax, y: backY, depth: frontZ },
    ],
    [
      { x: frontX, y: backY, depth: spec.zBack },
      { x: frontX, y: backY, depth: spec.zFront },
    ],
  ]

  // 3) Dinamik eksen kenarları: her eksen Y-duvarı (taban/tavan) veya en sol dikey kenarın DIŞINA yerleşir.
  const centerScreen = projectPoint(
    {
      x: (spec.xMin + spec.xMax) / 2,
      y: (spec.yMin + spec.yMax) / 2,
      depth: (spec.zBack + spec.zFront) / 2,
    },
    cam,
  )

  // X ekseni: Y-duvarının ön kenarında (y = backY, depth = frontZ)
  const zOutSign = frontZ >= backZ ? 1 : -1
  const yOutSign = backY >= frontY ? 1 : -1
  const xAxisLine: readonly [WorldPoint, WorldPoint] = [
    { x: spec.xMin, y: backY, depth: frontZ },
    { x: spec.xMax, y: backY, depth: frontZ },
  ]
  const xTicks = spec.xTicks.map((t) => {
    const x = lerpCoord(spec.plotXMin, spec.plotXMax, t.at)
    const p0: WorldPoint = { x, y: backY, depth: frontZ }
    const p1: WorldPoint = { x, y: backY + yOutSign * 0.25, depth: frontZ + zOutSign * 0.35 }
    const labelAt: WorldPoint = { x, y: backY + yOutSign * 0.65, depth: frontZ + zOutSign * 0.85 }
    return { mark: [p0, p1] as const, labelAt, label: t.label, anchor: 'middle' as const }
  })
  const xTitleAt: WorldPoint = {
    x: (spec.xMin + spec.xMax) / 2,
    y: backY + yOutSign * 1.45,
    depth: frontZ + zOutSign * 1.55,
  }
  const xAxis: CubeAxisRender = {
    id: 'x',
    line: xAxisLine,
    ticks: xTicks,
    titleAt: xTitleAt,
    title: spec.xTitle,
    titleAnchor: 'middle',
  }

  // Z ekseni: Y-duvarının ön-yan kenarında (x = frontX, y = backY)
  const xOutSign = frontX >= backX ? 1 : -1
  const zAxisLine: readonly [WorldPoint, WorldPoint] = [
    { x: frontX, y: backY, depth: spec.zBack },
    { x: frontX, y: backY, depth: spec.zFront },
  ]
  const zMidScreen = projectPoint({ x: frontX, y: backY, depth: (spec.zBack + spec.zFront) / 2 }, cam)
  const zAnchor: 'start' | 'end' = zMidScreen.x >= centerScreen.x ? 'start' : 'end'
  const zTicks = spec.zTicks.map((t) => {
    const d = lerpCoord(spec.plotZBack, spec.plotZFront, t.at)
    const p0: WorldPoint = { x: frontX, y: backY, depth: d }
    const p1: WorldPoint = { x: frontX + xOutSign * 0.35, y: backY + yOutSign * 0.2, depth: d }
    const labelAt: WorldPoint = { x: frontX + xOutSign * 0.85, y: backY + yOutSign * 0.5, depth: d }
    return { mark: [p0, p1] as const, labelAt, label: t.label, anchor: zAnchor }
  })
  const zTitleAt: WorldPoint = {
    x: frontX + xOutSign * 1.8,
    y: backY + yOutSign * 1.35,
    depth: (spec.zBack + spec.zFront) / 2,
  }
  const zAxis: CubeAxisRender = {
    id: 'z',
    line: zAxisLine,
    ticks: zTicks,
    titleAt: zTitleAt,
    title: spec.zTitle,
    titleAnchor: zAnchor,
  }

  // Y ekseni: iki dikey dış kenardan ekranda en solda duranı seç (etiketler daima dışarıda ve okunaklı)
  const candA: WorldPoint = { x: backX, y: (spec.yMin + spec.yMax) / 2, depth: frontZ }
  const candB: WorldPoint = { x: frontX, y: (spec.yMin + spec.yMax) / 2, depth: backZ }
  const projA = projectPoint(candA, cam)
  const projB = projectPoint(candB, cam)
  const useA = projA.x <= projB.x
  const yEdgeX = useA ? backX : frontX
  const yEdgeZ = useA ? frontZ : backZ
  const yOutX = useA ? -xOutSign : xOutSign
  const yOutZ = useA ? zOutSign : -zOutSign
  const yAnchor: 'start' | 'end' = (useA ? projA.x : projB.x) <= centerScreen.x ? 'end' : 'start'

  const yAxisLine: readonly [WorldPoint, WorldPoint] = [
    { x: yEdgeX, y: spec.yMin, depth: yEdgeZ },
    { x: yEdgeX, y: spec.yMax, depth: yEdgeZ },
  ]
  const yTicks = spec.yTicks.map((t) => {
    const y = lerpCoord(spec.plotYBottom, spec.plotYTop, t.at)
    const p0: WorldPoint = { x: yEdgeX, y, depth: yEdgeZ }
    const p1: WorldPoint = { x: yEdgeX + yOutX * 0.32, y, depth: yEdgeZ + yOutZ * 0.32 }
    const labelAt: WorldPoint = { x: yEdgeX + yOutX * 0.72, y, depth: yEdgeZ + yOutZ * 0.72 }
    return { mark: [p0, p1] as const, labelAt, label: t.label, anchor: yAnchor }
  })
  const yTitleAt: WorldPoint = {
    x: yEdgeX + yOutX * 0.5,
    y: spec.yMin - 0.95,
    depth: yEdgeZ + yOutZ * 0.5,
  }
  const yAxis: CubeAxisRender = {
    id: 'y',
    line: yAxisLine,
    ticks: yTicks,
    titleAt: yTitleAt,
    title: spec.yTitle,
    titleAnchor: yAnchor === 'end' ? 'start' : 'end',
  }

  return {
    backX,
    backY,
    backZ,
    frontX,
    frontY,
    frontZ,
    walls: [wallY, wallZ, wallX],
    frameEdges,
    axes: [xAxis, yAxis, zAxis],
  }
}

/** Verilen 3B noktadan aktif üç arka duvara dik izdüşüm çizgilerini hesaplar. */
export function computeDropLines(point: WorldPoint, frame: DynamicCubeFrame): CubeDropLines {
  const footFloor: WorldPoint = { x: point.x, y: frame.backY, depth: point.depth }
  const footWallX: WorldPoint = { x: frame.backX, y: point.y, depth: point.depth }
  const footWallZ: WorldPoint = { x: point.x, y: point.y, depth: frame.backZ }
  return {
    point,
    toFloor: [point, footFloor],
    toWallX: [point, footWallX],
    toWallZ: [point, footWallZ],
    footFloor,
    footWallX,
    footWallZ,
  }
}
