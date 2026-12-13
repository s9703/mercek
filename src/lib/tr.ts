/**
 * Türkçe metin ve sayı yardımcıları (AGENTS.md §5).
 * `toUpperCase()` / `toLowerCase()` Türkçede "i" ve "ı" harflerini bozar;
 * bunların yerine yalnızca bu dosyadaki yardımcılar kullanılır.
 */

const LOCALE = 'tr-TR'

/** Bölünmez boşluk: sayı ile birim arasında (ör. "146 pm"). */
export const NBSP = ' '

/** Türkçe kurallarla büyük harf: "istanbul" → "İSTANBUL". */
export function trUpper(text: string): string {
  return text.toLocaleUpperCase(LOCALE)
}

/** Türkçe kurallarla küçük harf: "IŞIK" → "ışık". */
export function trLower(text: string): string {
  return text.toLocaleLowerCase(LOCALE)
}

/** Türkçe kurallarla yalnızca ilk harfi büyütür: "ışık" → "Işık", "iyonlaşma" → "İyonlaşma". */
export function trSentence(text: string): string {
  return text ? trUpper(text.charAt(0)) + text.slice(1) : text
}

/**
 * Element sembolü anahtarı. Semboller Latin harflidir ve Türkçe kurala göre küçültülmez:
 * "I" (iyot) Türkçede "ı" olur. Bu yüzden yalnızca burada bilerek İngilizce yerel ayar kullanılır.
 */
export function symbolKey(symbol: string): string {
  return symbol.toLocaleLowerCase('en-US')
}

/**
 * Sembolle karşılaştırılacak sorgu anahtarı. Türk klavyesinde I tuşu "ı" verdiği için
 * "ı" ve "İ" de "i" sayılır: "i", "I", "ı" → iyot (I).
 */
export function symbolQueryKey(query: string): string {
  return symbolKey(query.replace(/[ıİ]/g, 'i'))
}

const collator = new Intl.Collator('tr')

/** Türkçe alfabe sırasıyla karşılaştırma; `Array.prototype.sort` ile kullanılır. */
export function trCompare(a: string, b: string): number {
  return collator.compare(a, b)
}

/** Sayıyı Türkçe biçimler: 2.54 → "2,54", 1064 → "1.064". */
export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  // Eksi işareti kısa çizgi değil U+2212'dir: farklarla ("Δ −0,04") aynı görünür, satır sonunda kopmaz.
  return new Intl.NumberFormat(LOCALE, options).format(value).replace(/^-/, '\u2212')
}

/** Sayı + bölünmez boşluk + birim: (1064, "°C") → "1.064 °C". */
export function formatQuantity(
  value: number,
  unit: string,
  options?: Intl.NumberFormatOptions,
): string {
  return `${formatNumber(value, options)}${NBSP}${unit}`
}

/** Yüzde biçimleme (AGENTS.md §5): yüzde işareti sayıdan önce gelir (ör. 45.2 → "%45,2"). */
export function formatPercent(value: number, options?: Intl.NumberFormatOptions): string {
  return `%${formatNumber(value, options)}`
}

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
}

function toSuperscript(exp: number): string {
  return String(exp)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch)
    .join('')
}

/**
 * Anlamlı basamakla bilimsel gösterim: (7.91e20) → "7,91 × 10²⁰", (2e15) → "2 × 10¹⁵".
 * Sondaki sıfırlar yazılmaz (kaynaktaki basamak sayısı korunur).
 */
export function formatScientificSignificant(value: number, significantDigits = 3): string {
  if (value === 0) return formatNumber(0)
  const exp = Math.floor(Math.log10(Math.abs(value)))
  const mantissa = value / 10 ** exp
  const mantissaStr = formatNumber(mantissa, { maximumSignificantDigits: significantDigits })
  return `${mantissaStr}${NBSP}×${NBSP}10${toSuperscript(exp)}`
}

/** Bilimsel gösterim (AGENTS.md §5): 6.02e23 → "6,02 × 10²³", 8.988e-5 → "8,99 × 10⁻⁵". */
export function formatScientific(value: number, fractionDigits = 2): string {
  if (value === 0) return formatNumber(0)
  const exp = Math.floor(Math.log10(Math.abs(value)))
  const mantissa = value / 10 ** exp
  const mantissaStr = formatNumber(mantissa, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
  return `${mantissaStr}${NBSP}×${NBSP}10${toSuperscript(exp)}`
}
