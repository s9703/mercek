/**
 * Bütün arayüz metinleri burada yaşar (AGENTS.md §2, kural 2).
 * Bileşenlerin içine metin gömülmez; terimler TERIMLER.md'den gelir.
 * Terimler cümle içi yazımla (küçük harfle) tutulur; başlık biçimi arayüzde verilir.
 */
export const tr = {
  app: {
    title: 'Mercek',
    stageLabel: 'Periyodik sistem sahnesi',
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
  /** Erişilebilir tekil kategori adları (DESIGN.md §8: "Demir, atom numarası 26, geçiş metali"). */
  categorySingular: {
    alkali_metal: 'alkali metal',
    alkaline_earth_metal: 'toprak alkali metal',
    transition_metal: 'geçiş metali',
    post_transition_metal: 'geçiş sonrası metal',
    metalloid: 'yarı metal',
    reactive_nonmetal: 'reaktif ametal',
    halogen: 'halojen',
    noble_gas: 'soy gaz',
    lanthanide: 'lantanit',
    actinide: 'aktinit',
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
  absentNote: {
    not_measured: 'ölçülmemiş',
    undefined: 'tanımsız',
    unknown: 'bilinmiyor',
  },
  element: {
    atomicNumberPrefix: 'atom numarası',
    discoveryYear: 'keşif yılı',
    superheavy: 'süper ağır elementler',
    superheavyNote: 'süper ağır element, kategori gruptan çıkarım',
    noDataDash: '—',
  },
  lenses: {
    groupLabel: 'Mercek seçimi',
    tower: 'Kuantum kulesi',
    towerKey: '1',
    classic: 'Klasik',
    classicKey: '4',
  },
  /** Kuantum kulesi (TERIMLER.md §2, §4; DESIGN.md §6.4) */
  tower: {
    viewLabel: 'Bakış',
    front: 'Önden',
    oblique: 'Eğik',
    side: 'Yandan',
    blockSuffix: '-bloğu',
    lPrefix: 'ℓ = ',
    rowPrefix: 'n + ℓ = ',
    caption: 'Elementler elektron yapısına göre dizilir; her blok ayrı bir düzlemdedir.',
    captionTechnical:
      'Satır n + ℓ, derinlik ℓ (s önde, f arkada), sütun alt kabuktaki sıra; konumlar ideal (Madelung) dolum sırasına göredir.',
    anomalyNote: 'gerçek dizilimi ideal dolum sırasından sapar',
    anomalyLegend: 'Altı noktalı sembol: dizilimi ideal dolum sırasından sapan element.',
    dragHint: 'Sürüklenerek döndürülebilir.',
  },
  classic: {
    columnsLabel: 'Sütun sayısı',
    columns18: '18 sütun',
    columns32: '32 sütun',
    group3Label: '3. grup seçeneği',
    group3Iupac: 'IUPAC',
    group3LaAc: 'La–Ac',
    group3LuLr: 'Lu–Lr',
    iupac32Note: '32 sütunda Lu–Lr kullanılır.',
    lanthanidesRow: 'Lantanitler',
    actinidesRow: 'Aktinitler',
    groupAxis: 'Grup',
    periodAxis: 'Periyot',
  },
  depth: {
    label: 'Derinlik',
    student: 'Öğrenci',
    technical: 'Teknik',
    technicalValuePrefix: 'Gösterilen değer:',
  },
  /** Renk ve zaman katmanları (TERIMLER.md §4: "Katman") */
  layers: {
    colorLabel: 'Renk',
    category: 'Kategori',
    block: 'Blok',
    property: 'Özellik',
    propertySelect: 'Renklendirilen özellik',
    log: 'Logaritmik',
    legendLabel: 'Katmanlar',
    timeLabel: 'Zaman',
    timeSlider: 'Keşif yılı',
    ancient: 'Antik çağ',
    timeNote: 'Bu yıldan sonra keşfedilenler yalnızca dış çizgiyle gösterilir.',
    noData: 'veri yok',
  },
  controls: {
    regionLabel: 'Sahne kontrolleri',
  },
  search: {
    openLabel: 'Element ara',
    inputLabel: 'Element adı, sembol veya atom numarası ara',
    placeholder: 'Ad, sembol veya atom numarası…',
    shortcutHint: '/',
    clearLabel: 'Aramayı temizle',
    closeLabel: 'Aramayı kapat',
    noMatch: 'Eşleşen element yok.',
    matchCountSuffix: 'element eşleşti',
  },
  announce: {
    lensTower: 'Mercek: Kuantum kulesi',
    lensClassic: 'Mercek: Klasik',
    viewPrefix: 'Bakış:',
    classic18: 'Klasik mercek, 18 sütun',
    classic32: 'Klasik mercek, 32 sütun',
    depthStudent: 'Derinlik: Öğrenci',
    depthTechnical: 'Derinlik: Teknik',
    selectedPrefix: 'Seçili element:',
    selectionCleared: 'Seçim kaldırıldı.',
  },
  /** 3B deneme sayfası (docs/plan/DENEME-3B.md); terimler TERIMLER.md §2 ve §4. */
  deneme: {
    badge: 'Deneme sürümü',
    towerTitle: 'Kuantum kulesi',
    classicTitle: 'Klasik tablo',
    towerSummary:
      'Elementler elektron yapısına göre dizilir. Her blok ayrı bir düzlemdedir; bloğun genişliği o alt kabuğa sığan elektron sayısıdır: 2, 6, 10, 14.',
    towerSummaryTechnical:
      'Satır n + ℓ, derinlik ℓ (s önde, f arkada), sütun alt kabuktaki sıra. Konumlar ideal (Madelung) dolum sırasına göredir.',
    classicSummary: 'Tanıdık 18 sütunlu düzen; karşılaştırma için.',
    layoutGroup: 'Mercek',
    cameraGroup: 'Bakış',
    cameraFront: 'Önden',
    cameraOblique: 'Eğik',
    cameraSide: 'Yandan',
    dragHint: 'Sürüklenerek döndürülebilir.',
    blockSuffix: '-bloğu',
    lPrefix: 'ℓ = ',
    rowPrefix: 'n + ℓ = ',
    noSelection: 'Element seçilmedi.',
    configLabel: 'Elektron dizilimi',
    anomalyNote: 'Gerçek dizilim ideal dolum sırasından sapar; kuledeki yeri ideal sıraya göredir.',
    anomalyLegend: 'Altı noktalı sembol: dizilimi ideal sıradan sapan element (20 element).',
  },
} as const

export type Tr = typeof tr
