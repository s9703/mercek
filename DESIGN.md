# DESIGN.md — Mercek

> **Durum: Kesin (2026-12-04).** Görsel yön C ("Spektrometre odası", koyu) ve Atkinson Hyperlegible Next fontu kullanıcı tarafından seçildi. Açık yön (A′) ve diğer font adayları bu belgeden ve koddan silindi.

Bu belge Google'ın açık DESIGN.md yaklaşımını izler: önce gerekçeler ve ilkeler, sonra kesin değerler (token'lar). Koddaki her görsel değer `src/styles/tokens.css` dosyasından gelir ve o dosya bu belgeyle birebir eşleşir.

---

## 1. Karakter

Mercek bir **bilimsel ölçüm aracı** gibi davranır: sakin, kesin, gösterişsiz. Bir pazarlama sayfası, bir SaaS paneli ya da bir dergi sayfası değildir.

- **Kullanıcının dikkatini çeken tek şey verinin kendisidir.** Arayüz geri çekilir.
- **Akılda kalacak tek an mercek geçişidir.** Bütün hareket bütçesi oraya harcanır; başka yerde efekt yoktur.
- **Renk yalnızca veriyi kodlar.** Menüler, butonlar, kaydırıcılar ve başlıklar renksizdir.

## 2. Görsel yön: C — "Spektrometre odası" (koyu)

Karanlık bir optik laboratuvarı: ışık yalnızca ölçülen şeyden gelir. Yön, konunun kendisinden (spektroskopi) türetilmiştir; bilinen yapay zekâ kalıplarından kaçınmak için bilerek seçilmiştir.

| Token | Değer | Not |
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

### Seçilen yön

- **Yön:** C, koyu. **Font:** Atkinson Hyperlegible Next. **Tarih:** 2026-12-04. **Seçen:** kullanıcı.
- **Nasıl seçildi:** İki aday yön (C ve açık A′ "Laboratuvar el kitabı") önce Klasik tablo üzerinde, sonra 3B Kuantum kulesi denemesi üzerinde çizildi (`docs/plan/DENEME-3B.md`). 3B derinlik koyu zeminde daha belirgin; Atkinson, küçük kutularda I, l, 1, İ, ı ayrımını en iyi yapan aday.
- İkinci tema v1'de yapılmaz; tek tema kusursuz yapılır.

## 3. Renk

### 3.1 Arayüz

Arayüzde yalnızca yukarıdaki nötr token'lar kullanılır. Vurgu rengi yoktur. Seçim, odak ve etkin durum parlaklık farkı ve çerçeveyle gösterilir.

### 3.2 Veri paletleri

- **Kategori paleti (10 sınıf):** alkali metaller, toprak alkali metaller, geçiş metalleri, geçiş sonrası metaller, yarı metaller, reaktif ametaller, halojenler, soy gazlar, lantanitler, aktinitler. Sınıflar PubChem'in 10 kategorisidir (kullanıcı kararı, 2026-12-03; `docs/plan/ASAMA-1.md` K3).
  - Mat, pigment karakterli tonlar kullanılır; neon veya doygun "SaaS" renkleri kullanılmaz.
  - Renk körlüğü simülasyonunda (protanopi, döteranopi, tritanopi) ayırt edilebilirlik test edilir. Okabe–Ito paleti başlangıç noktası olarak alınabilir; seçilen zemine göre ayarlanır.
  - Renk tek başına bilgi taşımaz. Kategori, inceleme panelinde ve erişilebilir adlarda yazıyla da belirtilir.
  - **Süper ağır elementler** (Z ≥ 104, `superheavy` bayrağı) kendi kategori renginde, üzerine taramayla (hatch) gösterilir: kategorileri deneysel değil, gruptan çıkarımdır. Tarama ayrı bir renk sınıfı değildir.
  - **Kategori renk token'ları (her kategoride ana metin ≥ 11:1, ikincil metin ≥ 4,7:1, çerçeve ≥ 3,1:1 kontrastlı):**

| Kategori kodu | Zemin | Çerçeve | Hover |
|---|---|---|---|
| `alkali_metal` | `#36211D` | `#9B6054` | `#432A25` |
| `alkaline_earth_metal` | `#332B19` | `#947B43` | `#403620` |
| `transition_metal` | `#22262C` | `#5E6875` | `#2B3038` |
| `post_transition_metal` | `#1D2B2F` | `#4E7884` | `#25363B` |
| `metalloid` | `#2C291C` | `#847849` | `#383424` |
| `reactive_nonmetal` | `#1C2736` | `#5477A3` | `#243245` |
| `halogen` | `#1B2D26` | `#4B826D` | `#233A31` |
| `noble_gas` | `#2F2329` | `#8E6478` | `#3B2C34` |
| `lanthanide` | `#2D261C` | `#8A714F` | `#393024` |
| `actinide` | `#272130` | `#766392` | `#322A3D` |

- **Blok paleti (renk katmanı "Blok"):** Dört sabit ton; kategori tonlarından ayrı tutulur. Ana metin ≥ 11:1, ikincil metin (hover dahil) ≥ 6,4:1, çerçeve/zemin ≥ 3,7:1.

| Blok | Zemin | Çerçeve | Hover |
|---|---|---|---|
| s | `#3D221B` | `#9A6558` | `#472A23` |
| p | `#0C2F3B` | `#417D94` | `#163844` |
| d | `#262A33` | `#6C7586` | `#2E333C` |
| f | `#2F2B0E` | `#7E7642` | `#383317` |

- **Sıralı palet (özellik değerleri):** Cividis'ten türetilmiş, koyu zemine uyarlanmış beş durak (`--palet-1` … `--palet-5`). Ton ve doygunluk cividis'ten alınır; OKLab açıklığı 0,29–0,50 aralığına sıkıştırılır ki açık metin her tonda okunsun (ana metin ≥ 4,7:1). Aradaki değerler `color-mix(in oklab, …)` ile iki durak arasında karıştırılır. Bu katmanda kutu içindeki ikincil metin ana metin rengine geçer. Gökkuşağı (jet) paleti yasaktır.

| Durak | Değer | Ana metin kontrastı |
|---|---|---|
| `--palet-1` | `#062A57` | 11,4:1 |
| `--palet-2` | `#2A3759` | 9,4:1 |
| `--palet-3` | `#454648` | 7,5:1 |
| `--palet-4` | `#5D552F` | 6,0:1 |
| `--palet-5` | `#6E651E` | 4,8:1 |

- **Veri yok (renk katmanında):** Zemin şeffaf, nötr çerçeve, süper ağır taramasıyla aynı diyagonal tarama; tahmini değerler varsayılan olarak "veri yok" sayılır.
- **Ayrışan palet:** Yalnızca işaretli büyüklükler için (ör. bir referansa göre fark).
- **Emisyon çizgisi renkleri:** Kategori paleti olarak **kullanılmaz.** Yalnızca v2'deki spektrum katmanında, gerçek dalga boylarından üretilir.

## 4. Tipografi

- **Tek yazı ailesi:** Hem arayüz hem veri aynı aileyle yazılır. Sembollerde kalın kesim kullanılır.
- **Zorunlu özellikler:**
  - Türkçe karakterlerin (ç, ğ, ı, İ, ö, ş, ü) eksiksiz ve düzgün çizimi
  - Eşit genişlikli rakamlar (`font-variant-numeric: tabular-nums`)
  - Üst ve alt simge rakamları (elektron dizilimi için)
  - Açık lisans (OFL), kendi sunucumuzdan servis
- **Seçilen font:** Atkinson Hyperlegible Next (OFL), `public/fonts/` altından `latin` + `latin-ext` alt kümeleriyle servis edilir (`ℓ` dahil). Adaylar (Fira Sans, Source Sans 3, Libre Franklin) 2026-12-04'te elendi.
- **Yasak:** Inter, Roboto, Arial, Open Sans, Space Grotesk, Geist, Instrument Serif/Sans; veri etiketlerinde monospace.
- **Ölçek:** Modüler bir ölçek (1,2 oranı) kullanılır; 12/14/16/18/24/30/36… gibi hazır Tailwind ölçeği kullanılmaz. Değerler `tokens.css` içinde tanımlanır: `--yazi-2xs: 0.694rem`, `--yazi-xs: 0.833rem`, `--yazi-md: 1rem`, `--yazi-lg: 1.2rem`, `--yazi-xl: 1.44rem` (bütün işlevsel metinler ≥ 11 px okunaklılık eşiğinin üstündedir). `--yazi-2xs` yalnızca kutu içi etiketlerde ve eksen etiketlerinde kullanılır; paragraf metni en az `--yazi-xs`'tir.
- **Köşe yarıçapı ve boşluk token'ları (`tokens.css`):** `--yaricap-kutu: 3px`, `--yaricap-ic: 3px`, `--yaricap-panel: 6px` (3 px iç boşlukla eş merkezli); `--bosluk-1: 3px`, `--bosluk-2: 6px`, `--bosluk-3: 10px`, `--bosluk-4: 16px`, `--bosluk-5: 24px`; `--opaklik-sonuk: 0.34`, `--opaklik-duzlem: 0.45` (3B blok düzlemi dolgusu).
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
- Mercekler numaralarıyla birlikte bir **bölmeli seçici** olarak gösterilir (1 Kuantum kulesi, 2 Özellik uzayı, 3 Benzerlik haritası, 4 Klasik). Hap şeklinde rozetler kullanılmaz.
- Kuantum kulesinde bakış seçicisi (Önden, Eğik, Yandan) aynı kontrolde ikincil düzeydedir.
- Katman ve derinlik ayarları aynı kontrolde, ikincil düzeydedir.
- Etiketler ayırıcı noktayla birleştirilmez.

### 6.3 İnceleme çekmecesi

- Sağdan açılır, yaklaşık 380 px genişliktedir. Sayfa değişmez.
- `Esc` ile ve dışına tıklayarak kapanır.
- Bölüm başlıkları sade metindir; büyük harfli küçük etiketler kullanılmaz.

### 6.4 3B sahne (Kuantum kulesi)

- **Kutular her zaman izleyiciye dönüktür** (billboard). Döndürme kutuyu eğmez; yalnızca konumu, perspektif ölçeği ve derinlik sırası değişir. Metin hiçbir açıda yamulmaz.
- **Derinlik ipucu yalnızca perspektif ölçeği ve blok düzlemleridir.** Uzaklık için opaklık, bulanıklık, sis veya gölge kullanılmaz (opaklık "sönük" durumuna ayrılmıştır).
- **Blok düzlemleri:** Her blok ince bir çerçeve ve hafif yüzey dolgusuyla (`--yuzey`, düşük opaklık) çizilir; etiketi düzlemin sol üst köşesinin üstündedir ("s-bloğu"; Teknik modda "s-bloğu (ℓ = 0)").
- **Satır etiketleri** her satırın en sağdaki elementinin yanında durur (Öğrenci: sayı; Teknik: "n + ℓ = 4").
- **Varsayılan bakış eğiktir;** önden bakış Janet tablosunu, yandan bakış blok basamaklarını gösterir. Sürükleyerek döndürme serbesttir, bırakınca sahne yeniden sığdırılır.
- **Hiçbir varsayılan bakışta bir kutu başka bir kutunun sembolünü kapatmaz.** Kapanma yalnızca kullanıcı serbestçe döndürünce olabilir.
- **İdeal dolum sırasından sapan 20 element** sembolün altında noktalı çizgiyle işaretlenir; açıklaması seçim panelindedir. Bu işaret renk kullanmaz.

### 6.5 Eksenler ve "Veri yok" şeridi

- Eksen etiketleri birimleriyle birlikte yazılır.
- "Veri yok" şeridi kesikli bir çizgiyle ayrılır. Teknik modda, üzerine gelince nedeni gösterir (ölçülmemiş / tanımsız / bilinmiyor).

## 7. Hareket

| Token | Değer | Kullanım |
|---|---|---|
| `--hareket-gecis` | Kritik sönümlü yay, ≈450–650 ms | Mercek geçişi ve bakış (kamera) değişimi |
| `--hareket-kademe` | En fazla 120 ms (mesafeye göre) | Geçişte kademeli başlangıç |
| `--hareket-durum` | 120 ms, yavaşlayan eğri | Hover ve odak |
| `--hareket-cekmece` | ≈220 ms, yavaşlayan eğri | Çekmece açılışı |

- Yalnızca `transform` ve `opacity` animasyonu yapılır.
- Sıçrama (bounce, overshoot) yoktur.
- `prefers-reduced-motion` açıkken geçişler solma veya anında konum değişimidir; kamera da anında yeni açıya geçer.
- Kamera ve elementler aynı yayla, aynı anda hareket eder; kamera kendi başına sürekli dönmez (otomatik dönüş yoktur).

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
