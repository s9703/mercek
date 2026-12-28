/**
 * Küçük ekranlar ve dokunmatik etkileşim için saf geometri yardımcıları.
 * Sahne kenar boşlukları, 3B "Veri yok" şeridinin yatay/dikey yerleşimi ve
 * dokunmatik yakın element yakalama (büyüteç + dokunma toleransı).
 */

export const MOBILE_BREAKPOINT = 860
export const PHONE_BREAKPOINT = 640
export const COMPACT_RAIL_BREAKPOINT = 720

/**
 * Dik tutulan telefon: sahne ekranın boyuna çevrilir (kule, Klasik, Benzerlik, 2B Özellik uzayı).
 * Yatay telefon ve tablette bugünkü yerleşim kalır.
 */
export function isPortraitPhone(width: number, height: number): boolean {
  return width <= PHONE_BREAKPOINT && height > width * 1.2
}

/**
 * Dik kule 32 Janet sütununu üst üste dizer; kısa ekranda (ör. 360 × 640) kutular 11 px'in altına iner
 * ve sembol okunmaz. Bu yükseklikten kısa dik telefonda kule dar (yatay) düzende kalır.
 */
export const PORTRAIT_TOWER_MIN_HEIGHT = 700

export interface StagePad {
  top: number
  right: number
  bottom: number
  left: number
}

/** Ekran genişliğine ve 3B/2B durumuna göre sahne kenar boşluklarını döndürür. */
export function getStagePad(width: number, rotatable: boolean, sceneId = ''): StagePad {
  if (width <= PHONE_BREAKPOINT) {
    return {
      top: 54,
      // 3B'de sağ üstteki pusula ve yakınlaştırma düğmeleri sahnenin üst bandındadır; kule bu bandın
      // altında kalır. Kulede sağ kenarı bütün yükseklik boyunca boş bırakmak telefonda kutuları ≈%15
      // küçültüyordu (2026-12-14). Öteki 3B sahnelerin eksen yazıları sağa uzandığı için pay korunur.
      right: rotatable ? (sceneId.startsWith('tower') ? 16 : 56) : 50,
      bottom: 66,
      left: 10,
    }
  }
  if (width <= MOBILE_BREAKPOINT) {
    return {
      top: 56,
      right: rotatable ? 64 : 56,
      bottom: 70,
      left: 16,
    }
  }
  return {
    // 3B mercekte sol üstteki açıklama üç-dört satıra çıkabilir; blok etiketleri altında kalmasın.
    top: rotatable ? 92 : 68,
    right: rotatable ? 124 : 72,
    // Alt çubuk ölçülüp ayrıca düşülür (Stage bottomInset); bu yalnızca çubuğun üstündeki nefes payı.
    bottom: 28,
    left: 44,
  }
}

export interface PinnedRailMetrics {
  orientation: 'right' | 'bottom'
  /** Ana çizim alanından sağdan ayrılan genişlik (px) */
  railW: number
  /** Ana çizim alanından alttan ayrılan yükseklik (px) */
  railH: number
  tileW: number
  tileH: number
  gap: number
}

const DESKTOP_PINNED_W = 30
const DESKTOP_PINNED_H = 22
const DESKTOP_PINNED_GAP = 4
const DESKTOP_RAIL_PAD = 18

const COMPACT_PINNED_W = 26
const COMPACT_PINNED_H = 20
const COMPACT_PINNED_GAP = 3
const COMPACT_RAIL_PAD = 22

/**
 * 3B Özellik uzayı sabit 2B "Veri yok" şeridi:
 * - Geniş ekranda (> 720 px) sağ kenarda dikey ray (en çok 3 sütun).
 * - Dar ekranda (≤ 720 px) 3B küpün tam genişliği kullanabilmesi için alt kenarda yatay şerit.
 */
export function computePinnedRailMetrics(
  count: number,
  totalW: number,
  totalH: number,
  viewportW: number,
): PinnedRailMetrics {
  if (count <= 0) {
    return { orientation: 'right', railW: 0, railH: 0, tileW: DESKTOP_PINNED_W, tileH: DESKTOP_PINNED_H, gap: DESKTOP_PINNED_GAP }
  }

  if (viewportW <= COMPACT_RAIL_BREAKPOINT) {
    const usableW = Math.max(120, totalW - 8)
    const perRow = Math.max(4, Math.floor((usableW + COMPACT_PINNED_GAP) / (COMPACT_PINNED_W + COMPACT_PINNED_GAP)))
    const rows = Math.min(3, Math.ceil(count / perRow))
    const railH = rows * (COMPACT_PINNED_H + COMPACT_PINNED_GAP) + COMPACT_RAIL_PAD
    return {
      orientation: 'bottom',
      railW: 0,
      railH,
      tileW: COMPACT_PINNED_W,
      tileH: COMPACT_PINNED_H,
      gap: COMPACT_PINNED_GAP,
    }
  }

  const usableH = Math.max(120, totalH - 28)
  const perCol = Math.max(4, Math.floor(usableH / (DESKTOP_PINNED_H + DESKTOP_PINNED_GAP)))
  const cols = Math.min(3, Math.ceil(count / perCol))
  const railW = cols * (DESKTOP_PINNED_W + DESKTOP_PINNED_GAP) + DESKTOP_RAIL_PAD
  return {
    orientation: 'right',
    railW,
    railH: 0,
    tileW: DESKTOP_PINNED_W,
    tileH: DESKTOP_PINNED_H,
    gap: DESKTOP_PINNED_GAP,
  }
}

export interface NearestElementHit {
  z: number
  x: number
  y: number
  dist: number
}

/** Verilen sahne içi (x, y) koordinatına en yakın elementi `maxDist` piksel yarıçapında bulur. */
export function findNearestElement(
  screen: ReadonlyMap<number, { x: number; y: number }>,
  x: number,
  y: number,
  maxDist: number,
): NearestElementHit | null {
  let best: NearestElementHit | null = null
  let bestDistSq = maxDist * maxDist
  for (const [z, pos] of screen) {
    const dx = pos.x - x
    const dy = pos.y - y
    const d2 = dx * dx + dy * dy
    if (d2 <= bestDistSq) {
      bestDistSq = d2
      best = { z, x: pos.x, y: pos.y, dist: Math.sqrt(d2) }
    }
  }
  return best
}
