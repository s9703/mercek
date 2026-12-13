/**
 * Sayfa yolları. Site bir alt yolda da yayınlanabilir (GitHub Pages proje sitesi: `/mercek/`);
 * bütün yollar Vite'ın `BASE_URL` değerinden türetilir, kodda mutlak `/yontem` yazılmaz.
 */

export type AppPage = 'stage' | 'method' | 'about'

const SEGMENT: Readonly<Record<AppPage, string>> = {
  stage: '',
  method: 'yontem',
  about: 'hakkinda',
}

export const SOURCE_HASH_PREFIX = '#kaynak-'

/** Taban yolu her zaman `/` ile başlayıp `/` ile biter: '' → '/', '/mercek' → '/mercek/'. */
export function normalizeBase(base: string | undefined): string {
  const trimmed = (base ?? '/').trim()
  if (trimmed === '' || trimmed === './' || trimmed === '.') return '/'
  const withLead = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return withLead.endsWith('/') ? withLead : `${withLead}/`
}

/** Derlemenin taban yolu (`vite build --base=/mercek/`). */
export const BASE = normalizeBase(import.meta.env.BASE_URL)

/** Sayfanın adresi: ('method', '/mercek/') → '/mercek/yontem'. */
export function pathFor(page: AppPage, base: string = BASE): string {
  return `${base}${SEGMENT[page]}`
}

/** Yöntem sayfasında bir kaynağın satırı: '/mercek/yontem#kaynak-pubchem'. */
export function sourceHref(sourceId: string, base: string = BASE): string {
  return `${pathFor('method', base)}${SOURCE_HASH_PREFIX}${encodeURIComponent(sourceId)}`
}

/** Adres yolundan sayfa: taban dışındaki ya da bilinmeyen yollar sahneye düşer. */
export function pageFromPath(pathname: string, base: string = BASE): AppPage {
  const trimmedBase = base.replace(/\/+$/, '')
  if (trimmedBase !== '' && pathname !== trimmedBase && !pathname.startsWith(`${trimmedBase}/`)) return 'stage'
  const rest = pathname.slice(trimmedBase.length).replace(/^\/+|\/+$/g, '')
  if (rest === SEGMENT.method) return 'method'
  if (rest === SEGMENT.about) return 'about'
  return 'stage'
}

/** Yöntem sayfası adresindeki `#kaynak-<kimlik>` parçasından kaynak kimliği. */
export function sourceIdFromHash(hash: string): string | null {
  return hash.startsWith(SOURCE_HASH_PREFIX) ? decodeURIComponent(hash.slice(SOURCE_HASH_PREFIX.length)) : null
}
