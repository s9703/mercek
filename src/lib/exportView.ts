import { tr } from '../i18n/tr.ts'

/**
 * Geçerli sahne görünümünü bağımsız SVG veya yüksek çözünürlüklü PNG olarak dışa aktarır.
 * Bütün renkler etkin temanın CSS değişkenlerinden okunur; dış bağımlılık gerekmez.
 */

export interface ExportTileRect {
  z: number
  symbol: string
  name: string
  x: number
  y: number
  w: number
  h: number
  zIndex: number
  opacity: number
  fill: string
  stroke: string
  textColor: string
  mutedColor: string
  dashed: boolean
  mini: boolean
  compact: boolean
}

export interface StageExportSnapshot {
  width: number
  height: number
  svgElement: SVGSVGElement
  tiles: readonly ExportTileRect[]
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** SVG alt ağacındaki hesaplanmış stilleri öznitelik olarak gömerek bağımsız SVG üretir. */
function inlineSvgStyles(source: SVGElement, target: SVGElement): void {
  const cs = window.getComputedStyle(source)
  const tag = source.localName
  if (cs.display === 'none' || cs.visibility === 'hidden') {
    target.setAttribute('display', 'none')
    return
  }
  if (tag === 'line' || tag === 'polyline' || tag === 'path' || tag === 'polygon' || tag === 'circle' || tag === 'rect') {
    if (cs.fill) target.setAttribute('fill', cs.fill)
    if (cs.fillOpacity && cs.fillOpacity !== '1') target.setAttribute('fill-opacity', cs.fillOpacity)
    if (cs.stroke) target.setAttribute('stroke', cs.stroke)
    if (cs.strokeWidth) target.setAttribute('stroke-width', cs.strokeWidth)
    if (cs.strokeDasharray && cs.strokeDasharray !== 'none') target.setAttribute('stroke-dasharray', cs.strokeDasharray)
    if (cs.strokeLinecap) target.setAttribute('stroke-linecap', cs.strokeLinecap)
    if (cs.strokeLinejoin) target.setAttribute('stroke-linejoin', cs.strokeLinejoin)
    if (cs.opacity && cs.opacity !== '1') target.setAttribute('opacity', cs.opacity)
  } else if (tag === 'text') {
    if (cs.fill) target.setAttribute('fill', cs.fill)
    if (cs.fontSize) target.setAttribute('font-size', cs.fontSize)
    if (cs.fontWeight) target.setAttribute('font-weight', cs.fontWeight)
    if (cs.fontFamily) target.setAttribute('font-family', cs.fontFamily)
    if (cs.opacity && cs.opacity !== '1') target.setAttribute('opacity', cs.opacity)
  } else if (tag === 'g') {
    if (cs.opacity && cs.opacity !== '1') target.setAttribute('opacity', cs.opacity)
  }
  target.removeAttribute('class')
  const srcChildren = source.children
  const dstChildren = target.children
  for (let i = 0; i < srcChildren.length && i < dstChildren.length; i += 1) {
    const sc = srcChildren[i]
    const dc = dstChildren[i]
    if (sc instanceof SVGElement && dc instanceof SVGElement) {
      inlineSvgStyles(sc, dc)
    }
  }
}

export function buildExportSvg(snapshot: StageExportSnapshot, title: string, subtitle: string): string {
  const rootStyle = window.getComputedStyle(document.documentElement)
  const bg = rootStyle.getPropertyValue('--zemin').trim() || '#17191C'
  const textColor = rootStyle.getPropertyValue('--metin').trim() || '#EBE8E0'
  const mutedColor = rootStyle.getPropertyValue('--metin-ikincil').trim() || '#A3A7AE'
  const fontBody = rootStyle.getPropertyValue('--yazi-govde').trim() || 'system-ui, sans-serif'
  const fontHeading = rootStyle.getPropertyValue('--yazi-baslik').trim() || fontBody

  const w = Math.max(600, Math.round(snapshot.width))
  const h = Math.max(400, Math.round(snapshot.height))

  const cloned = snapshot.svgElement.cloneNode(true) as SVGSVGElement
  inlineSvgStyles(snapshot.svgElement, cloned)
  const svgLayerMarkup = cloned.innerHTML

  const sortedTiles = [...snapshot.tiles].sort((a, b) => a.zIndex - b.zIndex)
  const tilesMarkup = sortedTiles
    .map((t) => {
      const rx = Math.min(4, Math.max(2, t.w * 0.08))
      const dashAttr = t.dashed ? ' stroke-dasharray="3 2"' : ''
      const opAttr = t.opacity < 0.995 ? ` opacity="${t.opacity.toFixed(2)}"` : ''
      const symSize = t.mini ? Math.max(9, Math.min(14, t.h * 0.56)) : Math.max(10, Math.min(20, t.h * 0.36))
      const numSize = Math.max(7, Math.min(10, t.h * 0.19))
      const nameSize = Math.max(7, Math.min(10, t.h * 0.18))
      const cx = t.x + t.w / 2
      const cy = t.y + t.h / 2

      const parts: string[] = [
        `<rect x="${t.x.toFixed(1)}" y="${t.y.toFixed(1)}" width="${t.w.toFixed(1)}" height="${t.h.toFixed(1)}" rx="${rx.toFixed(1)}" fill="${escapeXml(t.fill)}" stroke="${escapeXml(t.stroke)}" stroke-width="1"${dashAttr} />`,
      ]
      if (t.mini) {
        parts.push(
          `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" fill="${escapeXml(t.textColor)}" font-size="${symSize.toFixed(1)}" font-weight="600" text-anchor="middle" dominant-baseline="central">${escapeXml(t.symbol)}</text>`,
        )
      } else {
        parts.push(
          `<text x="${(t.x + 4).toFixed(1)}" y="${(t.y + numSize + 2).toFixed(1)}" fill="${escapeXml(t.mutedColor)}" font-size="${numSize.toFixed(1)}" font-weight="500">${t.z}</text>`,
        )
        parts.push(
          `<text x="${cx.toFixed(1)}" y="${(cy + (t.compact ? 2 : 0)).toFixed(1)}" fill="${escapeXml(t.textColor)}" font-size="${symSize.toFixed(1)}" font-weight="600" text-anchor="middle" dominant-baseline="central">${escapeXml(t.symbol)}</text>`,
        )
        if (!t.compact && t.h >= 46) {
          parts.push(
            `<text x="${cx.toFixed(1)}" y="${(t.y + t.h - 5).toFixed(1)}" fill="${escapeXml(t.mutedColor)}" font-size="${nameSize.toFixed(1)}" text-anchor="middle">${escapeXml(t.name)}</text>`,
          )
        }
      }
      return `<g${opAttr}>${parts.join('')}</g>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${escapeXml(fontBody)}">
  <rect width="${w}" height="${h}" fill="${escapeXml(bg)}" />
  <g>${svgLayerMarkup}</g>
  <g>${tilesMarkup}</g>
  <g>
    <text x="24" y="30" fill="${escapeXml(textColor)}" font-family="${escapeXml(fontHeading)}" font-size="16" font-weight="600">${escapeXml(title)}</text>
    <text x="24" y="48" fill="${escapeXml(mutedColor)}" font-size="11">${escapeXml(subtitle)}</text>
    <text x="${w - 24}" y="${h - 16}" fill="${escapeXml(mutedColor)}" font-size="10" text-anchor="end">${escapeXml(tr.share.exportFooter)}</text>
  </g>
</svg>`
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadSvg(snapshot: StageExportSnapshot, title: string, subtitle: string, filename = 'mercek.svg'): void {
  const svg = buildExportSvg(snapshot, title, subtitle)
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  triggerDownload(blob, filename)
}

export async function downloadPng(
  snapshot: StageExportSnapshot,
  title: string,
  subtitle: string,
  filename = 'mercek.png',
): Promise<void> {
  const svg = buildExportSvg(snapshot, title, subtitle)
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)
  try {
    const img = new Image()
    img.decoding = 'async'
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('SVG görüntüsü çizilemedi'))
      img.src = url
    })
    const scale = 2
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(snapshot.width * scale)
    canvas.height = Math.round(snapshot.height * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(scale, scale)
    ctx.drawImage(img, 0, 0, snapshot.width, snapshot.height)
    const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (pngBlob) triggerDownload(pngBlob, filename)
  } finally {
    URL.revokeObjectURL(url)
  }
}
