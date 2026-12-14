/**
 * Görünür dalga boyu (380–750 nm) → yaklaşık sRGB dönüşümü (Dan Bruton parçalı doğrusal spektrum modeli).
 * Yalnızca NIST Handbook gerçek atomik emisyon çizgilerini optik şeritte renklendirmek için kullanılır;
 * arayüz kromu renksiz kalır (DESIGN.md).
 */

export const VISIBLE_MIN_NM = 380
export const VISIBLE_MAX_NM = 750

export function wavelengthToRgb(nm: number): string {
  const w = Math.max(VISIBLE_MIN_NM, Math.min(VISIBLE_MAX_NM, nm))
  let r = 0
  let g = 0
  let b = 0

  if (w >= 380 && w < 440) {
    r = -(w - 440) / (440 - 380)
    b = 1
  } else if (w >= 440 && w < 490) {
    g = (w - 440) / (490 - 440)
    b = 1
  } else if (w >= 490 && w < 510) {
    g = 1
    b = -(w - 510) / (510 - 490)
  } else if (w >= 510 && w < 580) {
    r = (w - 510) / (580 - 510)
    g = 1
  } else if (w >= 580 && w < 645) {
    r = 1
    g = -(w - 645) / (645 - 580)
  } else {
    r = 1
  }

  // İnsan gözünün spektrum uçlarındaki duyarlılık düşüşü.
  let factor = 1
  if (w >= 380 && w < 420) {
    factor = 0.35 + (0.65 * (w - 380)) / (420 - 380)
  } else if (w > 700 && w <= 750) {
    factor = 0.35 + (0.65 * (750 - w)) / (750 - 700)
  }

  const gamma = 0.8
  const toByte = (v: number) => (v <= 0 ? 0 : Math.round(255 * Math.pow(v * factor, gamma)))
  return `rgb(${toByte(r)}, ${toByte(g)}, ${toByte(b)})`
}
