/**
 * Bütün arayüz metinleri burada yaşar (AGENTS.md §2, kural 2).
 * Bileşenlerin içine metin gömülmez; terimler TERIMLER.md'den gelir.
 */
export const tr = {
  app: {
    title: 'Mercek',
  },
} as const

export type Tr = typeof tr
