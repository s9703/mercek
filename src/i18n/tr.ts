/**
 * Bütün arayüz metinleri burada yaşar (AGENTS.md §2, kural 2).
 * Bileşenlerin içine metin gömülmez; terimler TERIMLER.md'den gelir.
 * Terimler cümle içi yazımla (küçük harfle) tutulur; başlık biçimi arayüzde verilir.
 */
export const tr = {
  app: {
    title: 'Mercek',
  },
  /** Kategori sınıfları (PubChem'in 10 sınıfı; TERIMLER.md §3, DESIGN.md §3.2). */
  categories: {
    alkali_metal: 'alkali metaller',
    alkaline_earth_metal: 'toprak alkali metaller',
    transition_metal: 'geçiş metalleri',
    post_transition_metal: 'geçiş sonrası metaller',
    metalloid: 'yarı metaller',
    reactive_nonmetal: 'reaktif ametaller',
    halogen: 'halojenler',
    noble_gas: 'soy gazlar',
    lanthanide: 'lantanitler',
    actinide: 'aktinitler',
  },
  /** Özellik adları; anahtarlar src/data/properties.json içindeki `label_key` ile eşleşir. */
  properties: {
    atomic_mass: 'atom kütlesi',
    atomic_radius: 'atom yarıçapı',
    covalent_radius: 'kovalent yarıçap',
    en_pauling: 'Pauling elektronegatifliği',
    en_allen: 'Allen elektronegatifliği',
    ionization_energy_1: 'birinci iyonlaşma enerjisi',
    electron_affinity: 'elektron ilgisi',
    density: 'yoğunluk',
    melting_point: 'erime noktası',
    boiling_point: 'kaynama noktası',
    mendeleev_number: 'Mendeleev numarası',
  },
  /** Değer durumları (TERIMLER.md §4). */
  status: {
    measured: 'ölçüm',
    calculated: 'hesap',
    estimated: 'tahmini',
    absent: 'veri yok',
  },
  element: {
    discoveryYear: 'keşif yılı',
    superheavy: 'süper ağır elementler',
  },
} as const

export type Tr = typeof tr
