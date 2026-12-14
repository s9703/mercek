import { useEffect, useMemo, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import type { OrbitalLetter } from '../lib/orbitals.ts'
import { tr } from '../i18n/tr.ts'
import styles from './ElectronDiagrams.module.css'

interface CloudPoint {
  x: number
  y: number
  z: number
  sign: 1 | -1
}

/** Deterministik PRNG (Mulberry32): aynı orbital her açılışta kararlı nokta bulutu üretir. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Gerçek 3B küresel harmonik değeri Y_ℓm(θ, φ) — OrbitalShape ile birebir aynı harmonikler. */
function realSphericalHarmonic3D(letter: OrbitalLetter, cosTheta: number, sinTheta: number, phi: number): number {
  switch (letter) {
    case 's':
      return 1
    case 'p':
      // p_z ∝ cos(θ)
      return cosTheta
    case 'd':
      // d_xz ∝ sin(θ) cos(θ) cos(φ)
      return 2 * sinTheta * cosTheta * Math.cos(phi)
    case 'f':
      // f_z³ ∝ 0.5 · (5 cos³(θ) − 3 cos(θ))
      return 0.5 * (5 * cosTheta * cosTheta * cosTheta - 3 * cosTheta)
  }
}

const POINT_COUNT = 1600

function sampleOrbitalCloud(letter: OrbitalLetter): readonly CloudPoint[] {
  const seed = letter.charCodeAt(0) * 9973 + 42
  const rand = mulberry32(seed)
  const points: CloudPoint[] = []
  let guard = 0

  while (points.length < POINT_COUNT && guard < POINT_COUNT * 40) {
    guard += 1
    // Küre üzerinde düzgün yön örneklemesi: cos(θ) ∈ [-1, 1], φ ∈ [0, 2π)
    const cosTheta = 2 * rand() - 1
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta))
    const phi = 2 * Math.PI * rand()
    const yVal = realSphericalHarmonic3D(letter, cosTheta, sinTheta, phi)
    const density = yVal * yVal

    if (rand() <= density) {
      // Radyal yayılım: açısal yoğunluğun zarfı içinde hacimsel bulut derinliği
      const rMax = letter === 's' ? 0.72 : 0.96 * Math.pow(density, 0.35)
      const r = rMax * Math.cbrt(0.18 + 0.82 * rand())
      points.push({
        x: r * sinTheta * Math.cos(phi),
        // +z yukarı (−y), ekran koordinatlarına uygun
        y: -r * cosTheta,
        z: r * sinTheta * Math.sin(phi),
        sign: yVal >= 0 ? 1 : -1,
      })
    }
  }
  return points
}

const SIZE = 180

/**
 * Etkileşimli 3B orbital açısal olasılık bulutu (AGENTS.md §3.1).
 * Yalnızca kullanıcı "3B bulut" sekmesini açtığında tembel yüklenir; DESIGN.md token'larıyla renksiz çizilir.
 */
export default function OrbitalCloud3D({ letter, symbol }: { letter: OrbitalLetter; symbol: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const angleRef = useRef({ yaw: 0.55, pitch: 0.34 })
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null)
  const points = useMemo(() => sampleOrbitalCloud(letter), [letter])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (canvas.width !== SIZE * dpr || canvas.height !== SIZE * dpr) {
        canvas.width = SIZE * dpr
        canvas.height = SIZE * dpr
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, SIZE, SIZE)

      const cs = getComputedStyle(canvas)
      const fg = cs.getPropertyValue('--metin').trim() || '#e7e6e3'
      const muted = cs.getPropertyValue('--metin-ikincil').trim() || '#b5bac1'
      const axis = cs.getPropertyValue('--cizgi').trim() || '#30343a'

      const { yaw, pitch } = angleRef.current
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)

      const project = (x: number, y: number, z: number) => {
        const x1 = x * cy - z * sy
        const z1 = x * sy + z * cy
        const y2 = y * cp - z1 * sp
        const z2 = y * sp + z1 * cp
        const persp = 3.2 / (3.2 - z2)
        return {
          sx: SIZE / 2 + x1 * 72 * persp,
          sy: SIZE / 2 + y2 * 72 * persp,
          depth: z2,
          persp,
        }
      }

      // Eksen çizgileri (x, y, z)
      ctx.strokeStyle = axis
      ctx.lineWidth = 1
      ctx.setLineDash([2, 3])
      const axes: Array<[[number, number, number], [number, number, number]]> = [
        [[-0.95, 0, 0], [0.95, 0, 0]],
        [[0, -0.95, 0], [0, 0.95, 0]],
        [[0, 0, -0.95], [0, 0, 0.95]],
      ]
      for (const [a, b] of axes) {
        const pa = project(a[0], a[1], a[2])
        const pb = project(b[0], b[1], b[2])
        ctx.beginPath()
        ctx.moveTo(pa.sx, pa.sy)
        ctx.lineTo(pb.sx, pb.sy)
        ctx.stroke()
      }
      ctx.setLineDash([])

      // Derinliğe göre sıralayıp çiz: (+) dolu nokta, (−) içi boş halka (renksiz ayrım).
      const projected = points
        .map((p) => ({ ...project(p.x, p.y, p.z), sign: p.sign }))
        .sort((a, b) => a.depth - b.depth)

      for (const p of projected) {
        const alpha = Math.max(0.16, Math.min(0.88, 0.48 + p.depth * 0.34))
        const r = Math.max(0.9, 1.45 * p.persp)
        ctx.globalAlpha = alpha
        if (p.sign === 1) {
          ctx.fillStyle = fg
          ctx.beginPath()
          ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.strokeStyle = muted
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(p.sx, p.sy, r + 0.3, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
    }

    draw()
    // Tema değişince token renklerini yeniden çiz.
    const mo = new MutationObserver(draw)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] })

    const onRedraw = () => draw()
    canvas.addEventListener('mercek-orbital-redraw', onRedraw)
    return () => {
      mo.disconnect()
      canvas.removeEventListener('mercek-orbital-redraw', onRedraw)
    }
  }, [points])

  const triggerRedraw = () => {
    canvasRef.current?.dispatchEvent(new Event('mercek-orbital-redraw'))
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    d.x = e.clientX
    d.y = e.clientY
    angleRef.current.yaw += dx * 0.012
    angleRef.current.pitch = Math.max(-1.25, Math.min(1.25, angleRef.current.pitch + dy * 0.012))
    triggerRedraw()
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.id === e.pointerId) {
      dragRef.current = null
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    }
  }

  return (
    <canvas
      ref={canvasRef}
      width={SIZE}
      height={SIZE}
      className={styles.orbitalCanvas}
      role="img"
      aria-label={`${symbol} — ${tr.inspector.orbitalCloudAria}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    />
  )
}
