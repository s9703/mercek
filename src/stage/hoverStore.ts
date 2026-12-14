import { useSyncExternalStore } from 'react'

/**
 * Üzerine gelinen elementin (hover) hafif dış deposu.
 * App bileşenini yeniden çizmeden HoverProbe ve Stage 3B iz çizgilerinin
 * doğrudan abone olmasını sağlar.
 */

type Listener = () => void

let hoveredZ: number | null = null
const listeners = new Set<Listener>()

export function getHoveredZ(): number | null {
  return hoveredZ
}

export function setHoveredZ(next: number | null): void {
  if (hoveredZ === next) return
  hoveredZ = next
  for (const listener of listeners) listener()
}

export function subscribeHoveredZ(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useHoveredZ(): number | null {
  return useSyncExternalStore(subscribeHoveredZ, getHoveredZ, () => null)
}
