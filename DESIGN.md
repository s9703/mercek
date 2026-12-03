# DESIGN.md — Mercek

> **Durum: TASLAK.** Aşama 2'de iki aday görsel yön (C ve A′) aynı ekran üzerinde çizilecek. Kullanıcı ekranda bakıp birini seçecek ve bu belge kesinleşecek. Seçimden sonra kaybeden yönün değerleri bu belgeden ve koddan silinir. "Seçilen yön" bölümü doldurulana kadar hiçbir yön kesin değildir.

Bu belge Google'ın açık DESIGN.md yaklaşımını izler: önce gerekçeler ve ilkeler, sonra kesin değerler (token'lar). Koddaki her görsel değer `src/styles/tokens.css` dosyasından gelir ve o dosya bu belgeyle birebir eşleşir.

---

## 1. Karakter

Mercek bir **bilimsel ölçüm aracı** gibi davranır: sakin, kesin, gösterişsiz. Bir pazarlama sayfası, bir SaaS paneli ya da bir dergi sayfası değildir.

- **Kullanıcının dikkatini çeken tek şey verinin kendisidir.** Arayüz geri çekilir.
- **Akılda kalacak tek an mercek geçişidir.** Bütün hareket bütçesi oraya harcanır; başka yerde efekt yoktur.
- **Renk yalnızca veriyi kodlar.** Menüler, butonlar, kaydırıcılar ve başlıklar renksizdir.

## 2. Aday yönler

İki yön de konunun kendisinden (spektroskopi ve laboratuvar el kitapları) türetilmiştir. Bilinen yapay zekâ kalıplarından kaçınmak için bilerek seçilmiştir.

### Yön C — "Spektrometre odası" (koyu)

Karanlık bir optik laboratuvarı: ışık yalnızca ölçülen şeyden gelir.

| Token | Değer (aday) | Not |
|---|---|---|
| `--zemin` | `#17191C` | Mat kömür. Saf siyah, Tailwind zinc tonları (`#09090B`) ve lacivert değil. |
| `--yuzey` | `#1F2226` | Panel ve çekmece zemini |
| `--yuzey-etkin` | `#2A2E34` | Etkin sekme, hover yüzeyi |
| `--cizgi` | `#30343A` | Ayırıcı ve kılavuz çizgileri |
| `--cizgi-guclu` | `#555C66` | Kontrollerde belirgin kenarlık (kontrast ≥ 3:1) |
| `--metin` | `#E7E6E3` | Ana metin |
| `--metin-ikincil` | `#B5BAC1` | Kontrast ≥ 4,5:1 (taramalı ve hover kategori yüzeyleri dahil) |
| `--odak` | `#E7E6E3` | Seçim ve odak çerçevesi. Renk değil, parlaklık farkı. |
| `--tarama` | `rgba(231, 230, 227, 0.11)` | Süper ağır elementlerde diyagonal tarama çizgisi |
| `--secim-zemin` | `#3A414A` | Metin seçimi arka planı |

### Yön A′ — "Laboratuvar el kitabı" (açık)

Bir ölçüm cihazının kullanım kılavuzu: serin, temiz, kesin.

| Token | Değer (aday) | Not |
|---|---|---|
| `--zemin` | `#ECEEF0` | Serin taş grisi. Krem veya sıcak kâğıt tonu değil. |
| `--yuzey` | `#FAFBFB` | Saf beyaz değil |
| `--yuzey-etkin` | `#DFE3E8` | Etkin sekme, hover yüzeyi |
| `--cizgi` | `#C8CDD2` | |
| `--cizgi-guclu` | `#7E8690` | Kontrollerde belirgin kenarlık (kontrast ≥ 3:1) |
| `--metin` | `#1B1F24` | Saf siyah değil |
| `--metin-ikincil` | `#495058` | Kontrast ≥ 4,5:1 (taramalı ve hover kategori yüzeyleri dahil) |
| `--odak` | `#1B1F24` | |
| `--tarama` | `rgba(27, 31, 36, 0.09)` | Süper ağır elementlerde diyagonal tarama çizgisi |
| `--secim-zemin` | `#CBD2DA` | Metin seçimi arka planı |

**Seçim yöntemi:** Aşama 2'de Klasik mercek, iki yönde ve iki derinlikte çizilir (toplam dört ekran görüntüsü). Kullanıcı seçer. Seçilen yön varsayılan olur. İkinci tema v1'de **yapılmaz**; iki temayı birden yarım yapmaktansa birini kusursuz yapmak tercih edilir.

### Seçilen yön

*(Aşama 2 sonunda doldurulacak: yön, tarih, gerekçe.)*

## 3. Renk

### 3.1 Arayüz

Arayüzde yalnızca yukarıdaki nötr token'lar kullanılır. Vurgu rengi yoktur. Seçim, odak ve etkin durum parlaklık farkı ve çerçeveyle gösterilir.

### 3.2 Veri paletleri

- **Kategori paleti (10 sınıf):** alkali metaller, toprak alkali metaller, geçiş metalleri, geçiş sonrası metaller, yarı metaller, reaktif ametaller, halojenler, soy gazlar, lantanitler, aktinitler. Sınıflar PubChem'in 10 kategorisidir (kullanıcı kararı, 2026-12-03; `docs/plan/ASAMA-1.md` K3).
  - Mat, pigment karakterli tonlar kullanılır; neon veya doygun "SaaS" renkleri kullanılmaz.
  - Renk körlüğü simülasyonunda (protanopi, döteranopi, tritanopi) ayırt edilebilirlik test edilir. Okabe–Ito paleti başlangıç noktası olarak alınabilir; seçilen zemine göre ayarlanır.
  - Renk tek başına bilgi taşımaz. Kategori, inceleme panelinde ve erişilebilir adlarda yazıyla da belirtilir.
  - **Süper ağır elementler** (Z ≥ 104, `superheavy` bayrağı) kendi kategori renginde, üzerine taramayla (hatch) gösterilir: kategorileri deneysel değil, gruptan çıkarımdır. Tarama ayrı bir renk sınıfı değildir.
  - **Kategori renk token'ları (Aşama 2 adayları; her kategoride ana metin ≥ 11:1, ikincil metin ≥ 4,7:1, çerçeve ≥ 3,1:1 kontrastlı):**

| Kategori kodu | Yön C (zemin / çerçeve / hover) | Yön A′ (zemin / çerçeve / hover) |
|---|---|---|
| `alkali_metal` | `#36211D` / `#9B6054` / `#432A25` | `#F4DFDA` / `#A85E50` / `#ECD0C9` |
| `alkaline_earth_metal` | `#332B19` / `#947B43` / `#403620` | `#F2E8D0` / `#917636` / `#E8DBBB` |
| `transition_metal` | `#22262C` / `#5E6875` / `#2B3038` | `#E1E5EA` / `#6C7682` / `#D5DBE2` |
| `post_transition_metal` | `#1D2B2F` / `#4E7884` / `#25363B` | `#D8E8EC` / `#4B7A87` / `#C8DEE4` |
| `metalloid` | `#2C291C` / `#847849` / `#383424` | `#EBE7D5` / `#7E7240` / `#E0DAC3` |
| `reactive_nonmetal` | `#1C2736` / `#5477A3` / `#243245` | `#D9E5F4` / `#4E73A3` / `#C8D9EE` |
| `halogen` | `#1B2D26` / `#4B826D` / `#233A31` | `#D7EAE2` / `#427D66` / `#C6E0D5` |
| `noble_gas` | `#2F2329` / `#8E6478` / `#3B2C34` | `#EFE0E7` / `#945D77` / `#E5D0DA` |
| `lanthanide` | `#2D261C` / `#8A714F` / `#393024` | `#EFE4D5` / `#8B6E47` / `#E4D5C1` |
| `actinide` | `#272130` / `#766392` / `#322A3D` | `#E5E0EE` / `#6F5B8E` / `#D8D1E6` |
- **Sıralı palet (özellik değerleri):** Algısal olarak düzgün ve renk körlüğüne uygun bir ölçek (cividis veya viridis ailesinden ya da eşdeğeri). Gökkuşağı (jet) paleti yasaktır.
- **Ayrışan palet:** Yalnızca işaretli büyüklükler için (ör. bir referansa göre fark).
- **Emisyon çizgisi renkleri:** Kategori paleti olarak **kullanılmaz.** Yalnızca v2'deki spektrum katmanında, gerçek dalga boylarından üretilir.

## 4. Tipografi

- **Tek yazı ailesi:** Hem arayüz hem veri aynı aileyle yazılır. Sembollerde kalın kesim kullanılır.
- **Zorunlu özellikler:**
  - Türkçe karakterlerin (ç, ğ, ı, İ, ö, ş, ü) eksiksiz ve düzgün çizimi
  - Eşit genişlikli rakamlar (`font-variant-numeric: tabular-nums`)
  - Üst ve alt simge rakamları (elektron dizilimi için)
  - Açık lisans (OFL), kendi sunucumuzdan servis
- **Test edilecek adaylar:** Atkinson Hyperlegible Next, Fira Sans, Source Sans 3, Libre Franklin. Aşama 2'de en az iki aday çizilir; "Iğdır, İş, Şişli, ağ, Ğ" gibi örnek metinler ve sayı sütunlarıyla karşılaştırılır.
- **Yasak:** Inter, Roboto, Arial, Open Sans, Space Grotesk, Geist, Instrument Serif/Sans; veri etiketlerinde monospace.
- **Ölçek:** Modüler bir ölçek (1,2 oranı) kullanılır; 12/14/16/18/24/30/36… gibi hazır Tailwind ölçeği kullanılmaz. Değerler `tokens.css` içinde tanımlanır: `--yazi-2xs: 0.694rem`, `--yazi-xs: 0.833rem`, `--yazi-md: 1rem`, `--yazi-lg: 1.2rem`, `--yazi-xl: 1.44rem` (bütün işlevsel metinler ≥ 11 px okunaklılık eşiğinin üstündedir).
- **Köşe yarıçapı ve boşluk token'ları (`tokens.css`):** `--yaricap-kutu: 3px`, `--yaricap-ic: 3px`, `--yaricap-panel: 6px` (3 px iç boşlukla eş merkezli); `--bosluk-1: 3px`, `--bosluk-2: 6px`, `--bosluk-3: 10px`, `--bosluk-4: 16px`, `--bosluk-5: 24px`; `--opaklik-sonuk: 0.34`.
- **Satır uzunluğu:** Paneldeki açıklamalarda en fazla ~70 karakter.

## 5. Yerleşim ve biçim

- **Köşe yarıçapı:** Element kutularında 3–4 px. Paneller 6 px'i geçmez. İç içe öğelerde dış yarıçap = iç yarıçap + iç boşluk.
- **Gölge:** Yalnızca inceleme çekmecesinde, tek ve yumuşak bir derinlik gölgesi. Kutularda gölge yoktur.
- **Gruplama:** Önce boşlukla, gerekirse ince çizgiyle yapılır. Her şeyi kartlara koymak ve iç içe kartlar yasaktır.
- **Boşluk ritmi:** Her yerde aynı boşluk kullanılmaz; ilişkili öğeler yakın, gruplar arası daha geniş.
- **Hizalama:** Metin sola hizalıdır. Ortalama yalnızca element kutusunun içinde kullanılır.

## 6. Bileşenler

### 6.1 Element kutusu

| Derinlik | İçerik |
|---|---|
| Öğrenci | Atom numarası, sembol, ad |
| Teknik | Atom numarası, sembol, ad, seçili katmanın değeri (birimli) |

| Durum | Görünüm |
|---|---|
| Normal | |
| Üzerinde (hover) | Yalnızca zemin tonu değişir; boyut değişmez |
| Odakta (klavye) | Görünür odak çerçevesi |
| Seçili | Kalın çerçeve; komşuluk çizgileri görünür |
| Sönük | Zaman filtresi veya arama dışı kalan: yalnızca dış çizgi, düşük opaklık |
| Tahmini değer | Kesikli çerçeve |
| Veri yok | "Veri yok" şeridinde, nötr görünüm |

### 6.2 Köşe kontrolü

- Sol altta sabit durur.
- Mercekler numaralarıyla birlikte bir **bölmeli seçici** olarak gösterilir (1 Klasik, 2 Janet, 3 Özellik uzayı, 4 Benzerlik haritası). Hap şeklinde rozetler kullanılmaz.
- Katman ve derinlik ayarları aynı kontrolde, ikincil düzeydedir.
- Etiketler ayırıcı noktayla birleştirilmez.

### 6.3 İnceleme çekmecesi

- Sağdan açılır, yaklaşık 380 px genişliktedir. Sayfa değişmez.
- `Esc` ile ve dışına tıklayarak kapanır.
- Bölüm başlıkları sade metindir; büyük harfli küçük etiketler kullanılmaz.

### 6.4 Eksenler ve "Veri yok" şeridi

- Eksen etiketleri birimleriyle birlikte yazılır.
- "Veri yok" şeridi kesikli bir çizgiyle ayrılır. Teknik modda, üzerine gelince nedeni gösterir (ölçülmemiş / tanımsız / bilinmiyor).

## 7. Hareket

| Token | Değer | Kullanım |
|---|---|---|
| `--hareket-gecis` | Kritik sönümlü yay, ≈450–650 ms | Mercek geçişi |
| `--hareket-kademe` | En fazla 120 ms (mesafeye göre) | Geçişte kademeli başlangıç |
| `--hareket-durum` | 120 ms, yavaşlayan eğri | Hover ve odak |
| `--hareket-cekmece` | ≈220 ms, yavaşlayan eğri | Çekmece açılışı |

- Yalnızca `transform` ve `opacity` animasyonu yapılır.
- Sıçrama (bounce, overshoot) yoktur.
- `prefers-reduced-motion` açıkken geçişler solma veya anında konum değişimidir.

## 8. Erişilebilirlik

- WCAG 2.2 AA kontrastı: metinde ≥ 4,5:1, büyük metin ve arayüz öğelerinde ≥ 3:1.
- Her şey klavyeyle yapılabilir (kısayollar `AGENTS.md` §3.5).
- Element kutularının erişilebilir adları anlamlıdır, ör. "Demir, atom numarası 26, geçiş metali".
- Mercek değişimi ekran okuyucuya kısa bir duyuruyla bildirilir.

## 9. Yasak listesi (anti-slop)

Bunlardan biri görülürse hatadır.

**Renk ve efekt**
- Mor, mavi-mor, camgöbeği gradyanlar; gradyanlı metin
- Neon parıltılar, renkli gölgeler, cam efekti (backdrop-blur)
- Krem zemin + serif başlık + kiremit rengi vurgu üçlüsü
- Tailwind zinc tonları (`#09090B` vb.) ve hazır Tailwind paletleri
- Saf siyah veya saf beyaz yüzeyler
- Bilgi taşımayan renk

**Tipografi**
- §4'teki yasak fontlar
- Monospace'i "teknik" görüntü için kullanmak
- Her başlığın üstünde büyük harfli küçük etiket
- Başlıkta tek bir kelimeyi italik, renk veya kalınlıkla vurgulamak

**Yerleşim**
- Karşılama başlığı (hero), tanıtım paragrafı
- Rozetler, hap şeklinde etiketler
- "1-2-3" adım dizileri, istatistik bantları
- İkonlu özdeş kart ızgaraları, her şeyi kart içine koymak, iç içe kartlar
- Kartın kenarında renkli şerit
- "A · B · C" ayırıcı noktalı diziler; bağlantılara eklenen "→" okları
- Her şeyi ortalamak

**Hareket**
- Üzerine gelince büyüme veya yukarı kayma
- Sıçrayan veya elastik animasyonlar
- Sayfanın her yerine dağılmış efektler

**İçerik**
- Emoji ikonlar; anlamsız dekoratif grafikler ve süs amaçlı mini grafikler
- Pazarlama dili, ünlem, uydurma istatistik

## 10. İstisnalar

*(Bir yasak bilinçli olarak çiğnenirse buraya gerekçesiyle yazılır. Gerekçesiz istisna yoktur.)*
