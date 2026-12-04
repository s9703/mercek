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
    classic: 'Klasik',
    classicKey: '1',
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
    technicalSampleLabel: 'Gösterilen değer: Pauling elektronegatifliği',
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
    classic18: 'Klasik mercek, 18 sütun',
    classic32: 'Klasik mercek, 32 sütun',
    depthStudent: 'Derinlik: Öğrenci',
    depthTechnical: 'Derinlik: Teknik',
    selectedPrefix: 'Seçili element:',
    selectionCleared: 'Seçim kaldırıldı.',
  },
  /** 3B deneme sayfası (docs/plan/DENEME-3B.md); terimler TERIMLER.md §7'de onay bekliyor. */
  deneme: {
    badge: 'Deneme sürümü',
    towerTitle: 'Kuantum kulesi',
    classicTitle: 'Klasik tablo',
    towerSummary:
      'Elementler elektron yapısına göre dizilir. Her blok ayrı bir düzlemdedir; bloğun genişliği o alt kabuğa sığan elektron sayısıdır: 2, 6, 10, 14.',
    towerSummaryTechnical:
      'Satır n + ℓ, derinlik ℓ (s önde, f arkada), sütun alt kabuktaki sıra. Konumlar ideal (Madelung) dolum sırasına göredir.',
    classicSummary: 'Tanıdık 18 sütunlu düzen; karşılaştırma için.',
    layoutGroup: 'Düzen',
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
  fontCompare: {
    title: 'Font karşılaştırması',
    subtitle: 'Aşama 2 yön ve tipografi seçimi (1440×900)',
    atkinsonName: 'Atkinson Hyperlegible Next',
    atkinsonNote: 'OFL 1.1, değişken kesim (200–800), yüksek karakter ayrımı (I, l, 1, İ, ı)',
    sourceName: 'Source Sans 3',
    sourceNote: 'OFL 1.1, değişken kesim (200–900), kompakt metin uyumu',
    turkishHeading: 'Türkçe karakter ve metin örneği',
    turkishSample: 'Iğdır, İş, Şişli, ağ, Ğ, Çanakkale, Özgül, Üçüncül',
    turkishBody:
      'Periyodik sistem, elementler arasındaki sıra ve benzerlik ilişkileridir; periyodik tablo bu sistemin bir izdüşümüdür.',
    elementsHeadingLight: 'Element kutuları — açık yüzey (Yön A′)',
    elementsHeadingDark: 'Element kutuları — koyu yüzey (Yön C)',
    numbersHeading: 'Eşit genişlikli sayı sütunları (tabular-nums)',
    colElement: 'Element',
    colMass: 'Atom kütlesi',
    colPauling: 'Pauling',
    colMelting: 'Erime noktası',
    colDensity: 'Yoğunluk',
  },
} as const

export type Tr = typeof tr
