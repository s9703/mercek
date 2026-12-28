# DESIGN.md — Mercek

 **2026-12-14 (akşam): varsayılan yön "Ayıraç etiketi" oldu (§2.0); koyu "Spektrometre odası" isteğe bağlı temaya geçti.**

Bu belge Google'ın açık DESIGN.md yaklaşımını izler: önce gerekçeler ve ilkeler, sonra kesin değerler (token'lar). Koddaki her görsel değer `src/styles/tokens.css` dosyasından gelir ve o dosya bu belgeyle birebir eşleşir.

---

## 1. Karakter

Mercek bir **bilimsel ölçüm aracı** gibi davranır: sakin, kesin, gösterişsiz. Bir pazarlama sayfası, bir SaaS paneli ya da bir dergi sayfası değildir.

- **Kullanıcının dikkatini çeken tek şey verinin kendisidir.** Arayüz geri çekilir.
- **Akılda kalacak tek an mercek geçişidir.** Bütün hareket bütçesi oraya harcanır; başka yerde efekt yoktur.
- **Renk yalnızca veriyi kodlar.** Menüler, butonlar, kaydırıcılar ve başlıklar renksizdir.

## 2.0 Varsayılan yön: "Ayıraç etiketi" (2026-12-14, kullanıcı kararı)

**Neden değişti:** `impeccable critique` koyu varsayılanı "tek vurgu renkli gri ekran", yani kategorinin varsayılanı olarak işaretledi; Anthropic `frontend-design` da "koyu zemin + tek vurgu" ve "ince çizgili gazete düzeni"ni bugünkü yapay zekâ kalıpları arasında sayıyor. Üç yön (Ayıraç etiketi, Milimetrik defter, Alışılmış poster) aynı ekranda çizildi; kullanıcı Ayıraç etiketini seçti. Önizlemeler ve gerekçe proje dosyalarında: `mercek/tasarim-arastirma/`.

**Dünya:** Laboratuvar dolabındaki ayıraç şişelerinin etiketleri. Her element beyaz bir kâğıt etikettir: mürekkep siyahı ince çerçeve, üstte kategoriyi kodlayan kalın renk şeridi, dar kesim kalın sembol. Şişelerin cam rengi zemindir (soluk yeşilimsi gri).

**İşleyiş kuralları**

- **Renk şeritte, etiket beyaz.** Kategori, blok ve faz renkleri kutunun üst şeridindedir (`--kutu-serit`, 4 px + çerçeve). Dolgu beyazdır; yalnızca sıralı palet (Özellik rengi) dolgu olarak çizilir, çünkü sürekli bir değeri şerit taşıyamaz.
- **Mürekkep kenar.** Yan ve alt kenarlar `--kutu-kenar` (#151515). Diğer temalarda bu token tanımsızdır (`initial`) ve kutu eskisi gibi tek renk çerçevelenir.
- **Dar kesim sembol.** Element sembolü, panel başlığı, marka ve sayfa başlıkları Archivo'nun dar kesimiyle (`font-stretch: 75%`, 700–800) yazılır (`--font-sembol`, `--sembol-genislik`). Gövde, düğmeler ve küçük etiketler Atkinson Hyperlegible Next'te kalır (§4).
- **Panel bir etikettir.** İnceleme panelinin başı, seçili elementin kategori renginde kalın bir şeritle (`--kutu-serit` × 3) açılır, altında mürekkep çizgi vardır.
- **Ölçek farkı.** Panelde sembol adın en az 1,6 katı; Hakkında ve Yöntem başlıkları `clamp(2–2,2rem … 3–3,6rem)`. `impeccable detect` "düz başlık hiyerarşisi" bulgusu böylece kapandı.
- **Gölge neredeyse yok.** Kâğıt etiket düz durur: `--golge-kutu` yalnızca 1 px alt çizgi.

| Token | Değer | Not |
|---|---|---|
| `--zemin` | `#E4E8E3` | Şişe camı; ikincil metin 6,8:1 |
| `--yuzey` | `#FBFBF8` | Etiket kâğıdı, panel ve alt çubuk |
| `--metin` | `#151515` | Mürekkep |
| `--metin-ikincil` | `#4A4E4A` | |
| `--cizgi-guclu` | `#5E645E` | Zemine 4,9:1 |
| `--kutu-kenar` | `#151515` | Yalnızca bu temada |
| `--kutu-serit` | `4px` | Diğer temalarda `0px` |
| Kategori şeritleri | alkali `#C0392B`, toprak alkali `#A85A0C`, geçiş `#5F6B76`, geçiş sonrası `#24726C`, yarı metal `#7D6A10`, ametal `#2A5FA8`, halojen `#1F7744`, soy gaz `#7442A0`, lantanit `#A83A68`, aktinit `#7E3324` | Hepsi zemine ≥ 4:1 |

Diğer beş tema (Koyu, Kâğıt, Kara tahta, Mavi baskı, Projeksiyon) tema seçicisinde kalır. Koyu artık `data-tema="koyu"` ile uygulanır; özniteliği olmayan kök Ayıraç etiketidir. Kaydı olmayan ziyaretçi Ayıraç etiketiyle açar.

## 2. Görsel yön: C — "Spektrometre odası" (koyu; 2026-12-14'e kadar varsayılan)

Karanlık bir optik laboratuvarı: ışık yalnızca ölçülen şeyden gelir. Yön, konunun kendisinden (spektroskopi) türetilmiştir; bilinen yapay zekâ kalıplarından kaçınmak için bilerek seçilmiştir.

| Token | Değer | Not |
|---|---|---|
| `--zemin` | `#17191C` | Mat kömür. Saf siyah, Tailwind zinc tonları (`#09090B`) ve lacivert değil. |
| `--yuzey` | `#1F2226` | Panel ve çekmece zemini |
| `--yuzey-etkin` | `#2A2E34` | Etkin sekme, hover yüzeyi |
| `--cizgi` | `#30343A` | Ayırıcı ve kılavuz çizgileri |
| `--cizgi-guclu` | `#68717D` | Kontrollerde belirgin kenarlık (kontrast ≥ 3:1; `--zemin` 3,56:1, `--yuzey` 3,23:1) |
| `--metin` | `#E7E6E3` | Ana metin |
| `--metin-ikincil` | `#B5BAC1` | Kontrast ≥ 4,5:1 (taramalı ve hover kategori yüzeyleri dahil) |
| `--odak` | `#E7E6E3` | Seçim ve odak çerçevesi. Renk değil, parlaklık farkı. |
| `--tarama` | `rgba(231, 230, 227, 0.11)` | Süper ağır elementlerde diyagonal tarama çizgisi |
| `--secim-zemin` | `#3A414A` | Metin seçimi arka planı |
| `--golge-kutu` | `0 1px 1px rgba(0,0,0,.45), 0 3px 8px rgba(0,0,0,.32)` | Element kutusunun kalkma gölgesi (§5, §6.1) |
| `--golge-cekmece` | `-8px 0 24px rgba(0,0,0,.35)` | İnceleme çekmecesinin tek yumuşak gölgesi (§5, §6.3) |
| `--duzlem-ust` | `#23272D` | 3B blok tepsisinin üst yüzü (§6.4) |
| `--duzlem-kenar` | `#0F1113` | Tepsinin kalınlığı (yan yüzler) |
| `--duzlem-cizgi` | `#4A5059` | Tepsinin kenar çizgisi |

### Seçilen yön

- **Yön:** C, koyu. **Font:** Atkinson Hyperlegible Next. **Tarih:** 2026-12-04. **Seçen:** kullanıcı.
- **Nasıl seçildi:** İki aday yön (C ve açık A′ "Laboratuvar el kitabı") önce Klasik tablo üzerinde, sonra 3B Kuantum kulesi denemesi üzerinde çizildi (`docs/plan/DENEME-3B.md`). 3B derinlik koyu zeminde daha belirgin; Atkinson, küçük kutularda I, l, 1, İ, ı ayrımını en iyi yapan aday.
- İkinci tema başta v1 dışındaydı; kullanıcı 2026-12-13'te iki tema istedi, varsayılan koyu (§2.1).

### 2.1 İkinci tema: "Kâğıt" (açık)

Sıcak, mat bir kâğıt zemini. Kategori ve blok tonları aynı ton açılarında, açık zemine uyarlanmış pastellerdir. Serif başlık ve vurgu rengi yoktur; §9'daki "krem zemin + serif başlık + kiremit vurgu" üçlüsüne girmez.

- **Seçim:** Tema seçicide (§6.9) "Kâğıt" adıyla. Varsayılan koyudur; işletim sisteminin açık/koyu tercihi izlenmez (kullanıcı kararı). Seçim tarayıcıda saklanır (`localStorage`, anahtar `mercek-tema`) ve sayfa çizilmeden önce uygulanır. (2026-12-13'teki iki düğmeli "Zemin rengi: Koyu / Açık" seçicisi 2026-12-14'te tema seçicisine dönüştü.)
- **Uygulama:** `document.documentElement` üzerinde `data-tema="acik"`; token'lar `tokens.css` içinde `:root[data-tema='acik']` bloğundadır. Bileşenler yalnızca token kullandığı için temaya özel bileşen kuralı yoktur.

| Token | Değer | Not |
|---|---|---|
| `--zemin` | `#F1EEE7` | Mat kâğıt; saf beyaz değil |
| `--yuzey` | `#FBFAF6` | Panel ve çekmece zemini |
| `--yuzey-etkin` | `#E6E2D8` | Etkin sekme, hover yüzeyi |
| `--cizgi` | `#D8D3C7` | Ayırıcı ve kılavuz çizgileri |
| `--cizgi-guclu` | `#8A857A` | Kontrollerde belirgin kenarlık (zemine karşı 3,2:1) |
| `--metin` | `#1C1B18` | Ana metin |
| `--metin-ikincil` | `#4A4740` | Zemine karşı 8,0:1 |
| `--odak` | `#1C1B18` | Seçim ve odak çerçevesi |
| `--tarama` | `rgba(28, 27, 24, 0.10)` | Diyagonal tarama |
| `--secim-zemin` | `#DDD7CA` | Metin seçimi arka planı |
| `--golge-kutu` | `0 1px 1px rgba(28,27,24,.14), 0 3px 8px rgba(28,27,24,.10)` | Kutu gölgesi |
| `--golge-cekmece` | `-8px 0 24px rgba(28,27,24,.12)` | Çekmece gölgesi |
| `--duzlem-ust` | `#E8E4DA` | Tepsi üst yüzü |
| `--duzlem-kenar` | `#CDC6B6` | Tepsi kalınlığı |
| `--duzlem-cizgi` | `#B3AC9D` | Tepsi kenar çizgisi |

### 2.2 Beş tema (2026-12-14, kullanıcı isteği)

Kullanıcı 2026-12-14'te "temalarına emek gösterilmiş" farklı temalar istedi. Yön, `heydamir/unslop` ve `erkamyaman/unslop-anything` kurallarına göre kuruldu (`docs/plan/ASAMA-10.md`): her tema ürünün dünyasından (optik laboratuvarı ve kimya sınıfı) bir malzemeden türer; yalnızca renk değil, o malzemeye uyan birkaç **biçim token'ı** da değişir. Varsayılan koyu kalır; işletim sisteminin tercihi izlenmez.

| Tema | Kod | Dünya | Biçim farkı |
|---|---|---|---|
| Koyu (varsayılan) | `koyu` | Karanlık ölçüm odası (§2) | — |
| Kâğıt | `acik` | Gün ışığında mat kâğıt (§2.1) | — |
| Kara tahta | `tahta` | Sınıf tahtası: yeşilimsi arduvaz, tebeşir beyazı yazı, renkli tebeşir çerçeveler | Gölge yok (tebeşir düz yüzeydedir); 1,5 px çerçeve; açık pastel çerçeveler kategoriyi taşır |
| Mavi baskı | `mavi` | Siyanotip: demir tuzlarıyla yapılan baskının Prusya mavisi zemini, beyaz çizgiler | Gölge yok; keskin köşe (1 px kutu, 4 px panel); dolgular zeminin mavisinde kalır, kategori tonu %45 karışır, kategoriyi açık çizgi taşır |
| Projeksiyon | `projeksiyon` | Sınıftaki projektör ve güçlü ışık | Neredeyse beyaz zemin, doygun dolgular, 2 px çerçeve, 3 px komşuluk çizgisi, gölge yok |

**Ortak kurallar**

- **Ton açıları bütün temalarda aynıdır.** Kategori, blok ve faz tonlarının OKLCH ton açısı ve göreli doygunluğu koyu temadan (§3.2) alınır; temaya göre yalnızca açıklık ve doygunluk çarpanı değişir. Alkali metaller her temada kiremit, halojenler her temada yeşildir: tema değişince renk dili yeniden öğrenilmez.
- **Değerler hesapla üretilir, elle seçilmez:** nötrler temanın ton açısında tek bir OKLCH rampasıdır; veri tonları `L` (zemin, hover, çerçeve) ve doygunluk çarpanıyla türetilir. Sıralı palet cividis'in ton ve doygunluk yolunu izler, açıklığı temanın aralığına sıkıştırılır.
- **Denetim:** `tests/unit/themes.test.ts` her temada şunları hesaplar: ana metin zemin, yüzey ve bütün veri dolgularında ≥ 7:1; ikincil metin ≥ 4,5:1; kontrol kenarı ve veri çerçeveleri zemine karşı ≥ 3:1; sıralı palette ana metin ≥ 4,5:1; iki kategori çerçevede ya da dolguda OKLab'de ≥ 0,02 ayrı; beş tema aynı token kümesini tanımlar.
- **Uygulama:** `<html data-tema="kod">` (koyu için öznitelik yoktur); aynı bloklar `[data-tema-onizleme="kod"]` seçicisiyle tema seçicisindeki önizlemelere de uygulanır. `<meta name="theme-color">` temanın `--zemin` rengine güncellenir. Eski `mercek-tema=acik` kaydı Kâğıt'a açılır.
- **Gerekçeli istisna (§10):** Mavi baskının zemini belirgin biçimde mavidir; unslop, uygulama zeminlerinin renkli okunmamasını önerir. Tema isteğe bağlıdır ve dünyası gereği mavidir.

#### Kara tahta: nötrler ve biçim

| Token | Değer |
|---|---|
| `--zemin` | `#1B2923` |
| `--yuzey` | `#24312B` |
| `--yuzey-etkin` | `#303E38` |
| `--cizgi` | `#3A4942` |
| `--cizgi-guclu` | `#75857D` |
| `--metin` | `#EFEDE4` |
| `--metin-ikincil` | `#C6C4BC` |
| `--tarama` | `rgba(239, 237, 228, 0.12)` |
| `--secim-zemin` | `#3D4C45` |
| `--duzlem-ust` | `#22302A` |
| `--duzlem-kenar` | `#0F1D17` |
| `--duzlem-cizgi` | `#4D5C55` |
| `--golge-kutu` | `none` |
| `--golge-cekmece` | `none` |
| `--kutu-cerceve` | `1.5px` |
| `--yaricap-kutu` | `3px` |
| `--yaricap-ic` | `3px` |
| `--yaricap-panel` | `6px` |
| `--komsu-kalin` | `2px` |
| `--komsu-ince` | `1.5px` |
| `--opaklik-odak` | `0.22` |

#### Kara tahta: veri paletleri

| Grup | Zemin | Çerçeve | Hover |
|---|---|---|---|
| `kat-alkali_metal` | `#4C2D27` | `#F7A695` | `#583732` |
| `kat-alkaline_earth_metal` | `#41351A` | `#DBB96F` | `#4C3F24` |
| `kat-transition_metal` | `#313740` | `#B1BFD2` | `#3B424A` |
| `kat-post_transition_metal` | `#263A41` | `#8FC8D8` | `#30454C` |
| `kat-metalloid` | `#3B3724` | `#CEBE7E` | `#46412E` |
| `kat-reactive_nonmetal` | `#27384E` | `#91C1FD` | `#314259` |
| `kat-halogen` | `#223D33` | `#87CFB3` | `#2C483D` |
| `kat-noble_gas` | `#433139` | `#E5AAC6` | `#4D3B44` |
| `kat-lanthanide` | `#3F3526` | `#D9B889` | `#4A3F30` |
| `kat-actinide` | `#3B3248` | `#CAAFF1` | `#453C53` |
| `blok-s` | `#522A20` | `#F1A997` | `#5D352A` |
| `blok-p` | `#023D4F` | `#7BCAEA` | `#12485A` |
| `blok-d` | `#313644` | `#B1BED5` | `#3B414F` |
| `blok-f` | `#3E3707` | `#CAC07A` | `#484214` |
| `faz-kati` | `#32373E` | `#B2BFD2` | `#3D4148` |
| `faz-sivi` | `#1B3B48` | `#7BCAE8` | `#264652` |
| `faz-gaz` | `#45331C` | `#E7B371` | `#503D26` |
| Sıralı palet (1–5) | `#0C2F5D`, `#2E3B5D`, `#48494B`, `#5E5630`, `#6E651E` | | |

#### Mavi baskı: nötrler ve biçim

| Token | Değer |
|---|---|
| `--zemin` | `#023553` |
| `--yuzey` | `#0F3E5D` |
| `--yuzey-etkin` | `#224C69` |
| `--cizgi` | `#375973` |
| `--cizgi-guclu` | `#839CAF` |
| `--metin` | `#ECF5FA` |
| `--metin-ikincil` | `#C5D7E3` |
| `--tarama` | `rgba(236, 245, 250, 0.13)` |
| `--secim-zemin` | `#365974` |
| `--duzlem-ust` | `#0E3D5B` |
| `--duzlem-kenar` | `#00253D` |
| `--duzlem-cizgi` | `#607E96` |
| `--golge-kutu` | `none` |
| `--golge-cekmece` | `none` |
| `--kutu-cerceve` | `1px` |
| `--yaricap-kutu` | `1px` |
| `--yaricap-ic` | `1px` |
| `--yaricap-panel` | `4px` |
| `--komsu-kalin` | `2px` |
| `--komsu-ince` | `1.5px` |
| `--opaklik-odak` | `0.24` |

#### Mavi baskı: veri paletleri

| Grup | Zemin | Çerçeve | Hover |
|---|---|---|---|
| `kat-alkali_metal` | `#46414D` | `#FEC4B8` | `#524D5A` |
| `kat-alkaline_earth_metal` | `#3A4745` | `#EFD090` | `#465351` |
| `kat-transition_metal` | `#2A475F` | `#C9D5E6` | `#36536C` |
| `kat-post_transition_metal` | `#1D4960` | `#ACDEEC` | `#2A556D` |
| `kat-metalloid` | `#34484B` | `#E3D59D` | `#405457` |
| `kat-reactive_nonmetal` | `#1F466A` | `#B8D7FE` | `#2B5377` |
| `kat-halogen` | `#174C55` | `#A5E4CB` | `#255862` |
| `kat-noble_gas` | `#3C425A` | `#F8C3DB` | `#484E67` |
| `kat-lanthanide` | `#38464C` | `#EDCFA6` | `#445259` |
| `kat-actinide` | `#354265` | `#DEC9FE` | `#414E72` |
| `blok-s` | `#4B4048` | `#FFC4B5` | `#574C55` |
| `blok-p` | `#004A67` | `#9BE0FC` | `#035778` |
| `blok-d` | `#2A4662` | `#C9D5E9` | `#36526F` |
| `blok-f` | `#36493D` | `#DFD699` | `#425549` |
| `faz-kati` | `#2B475D` | `#C9D5E6` | `#37536A` |
| `faz-sivi` | `#104965` | `#9BE0FA` | `#1F5672` |
| `faz-gaz` | `#3E4546` | `#F9CB92` | `#4A5153` |
| Sıralı palet (1–5) | `#1A3D6C`, `#39466A`, `#515255`, `#665E38`, `#736A24` | | |

#### Projeksiyon: nötrler ve biçim

| Token | Değer |
|---|---|
| `--zemin` | `#FBFAF8` |
| `--yuzey` | `#FEFDFB` |
| `--yuzey-etkin` | `#ECEBE9` |
| `--cizgi` | `#CBCAC8` |
| `--cizgi-guclu` | `#646361` |
| `--metin` | `#100F0D` |
| `--metin-ikincil` | `#3E3D38` |
| `--tarama` | `rgba(16, 15, 13, 0.12)` |
| `--secim-zemin` | `#D8D7D5` |
| `--duzlem-ust` | `#F1F0EE` |
| `--duzlem-kenar` | `#D1D1CF` |
| `--duzlem-cizgi` | `#939290` |
| `--golge-kutu` | `none` |
| `--golge-cekmece` | `none` |
| `--kutu-cerceve` | `2px` |
| `--yaricap-kutu` | `3px` |
| `--yaricap-ic` | `3px` |
| `--yaricap-panel` | `6px` |
| `--komsu-kalin` | `3px` |
| `--komsu-ince` | `2.5px` |
| `--opaklik-odak` | `0.28` |

#### Projeksiyon: veri paletleri

| Grup | Zemin | Çerçeve | Hover |
|---|---|---|---|
| `kat-alkali_metal` | `#FEC7BC` | `#953928` | `#FFB3A5` |
| `kat-alkaline_earth_metal` | `#F4D187` | `#735603` | `#E6C57B` |
| `kat-transition_metal` | `#C5D8F0` | `#4D5C71` | `#B8CBE2` |
| `kat-post_transition_metal` | `#A7E0F3` | `#0C6578` | `#9BD3E6` |
| `kat-metalloid` | `#E3D6A2` | `#6B5A01` | `#D6C996` |
| `kat-reactive_nonmetal` | `#BCD8FF` | `#1E5BA0` | `#A6CCFE` |
| `kat-halogen` | `#9EE8CB` | `#006B50` | `#91DBBE` |
| `kat-noble_gas` | `#F8C5DD` | `#834164` | `#EAB8D0` |
| `kat-lanthanide` | `#EED1A7` | `#78520F` | `#E1C49B` |
| `kat-actinide` | `#E0CBFF` | `#694793` | `#D5BBFA` |
| `blok-s` | `#FEC7B8` | `#903F2B` | `#FFB4A0` |
| `blok-p` | `#9AE2FF` | `#016481` | `#71D8FF` |
| `blok-d` | `#C6D6FB` | `#4D5B75` | `#B9C9ED` |
| `blok-f` | `#EAD85F` | `#675C02` | `#DDCB51` |
| `faz-kati` | `#CAD7EA` | `#4D5C71` | `#BDCADC` |
| `faz-sivi` | `#9AE2FF` | `#04657E` | `#80D6F8` |
| `faz-gaz` | `#FFCB8F` | `#7C5002` | `#F2BE81` |
| Sıralı palet (1–5) | `#93C0FF`, `#B3C9FE`, `#D4D6D9`, `#EFE3AB`, `#FEF292` | | |


## 3. Renk

### 3.1 Arayüz

Arayüzde yalnızca yukarıdaki nötr token'lar kullanılır. Vurgu rengi yoktur. Seçim, odak ve etkin durum parlaklık farkı ve çerçeveyle gösterilir.

### 3.2 Veri paletleri

- **Kategori paleti (10 sınıf):** alkali metaller, toprak alkali metaller, geçiş metalleri, geçiş sonrası metaller, yarı metaller, reaktif ametaller, halojenler, soy gazlar, lantanitler, aktinitler. Sınıflar PubChem'in 10 kategorisidir (kullanıcı kararı, 2026-12-03; `docs/plan/ASAMA-1.md` K3).
  - Mat, pigment karakterli tonlar kullanılır; neon veya doygun "SaaS" renkleri kullanılmaz.
  - Renk körlüğü simülasyonunda (protanopi, döteranopi, tritanopi) ayırt edilebilirlik test edilir. Okabe–Ito paleti başlangıç noktası olarak alınabilir; seçilen zemine göre ayarlanır.
  - Renk tek başına bilgi taşımaz. Kategori, inceleme panelinde ve erişilebilir adlarda yazıyla da belirtilir.
  - **Süper ağır elementler** (Z ≥ 104, `superheavy` bayrağı) kendi kategori renginde, üzerine taramayla (hatch) gösterilir: kategorileri deneysel değil, gruptan çıkarımdır. Tarama ayrı bir renk sınıfı değildir.
  - **Kategori renk token'ları.** Koyu temada zeminler 2026-12-13'te belirginleştirildi (OKLab açıklığı ≈ 0,345, doygunluk ×1,5): kutular sahneden ayrılsın diye. Kontrast (zemin ve hover dahil, en düşük değer): koyu temada ana metin ≥ 7,9:1, ikincil metin ≥ 5,0:1, çerçeve sahne zeminine karşı ≥ 4,0:1; açık temada ana metin ≥ 11,5:1, ikincil metin ≥ 6,2:1, çerçeve sahne zeminine karşı ≥ 3,7:1.

| Kategori kodu | Koyu: zemin | Koyu: çerçeve | Koyu: hover | Açık: zemin | Açık: çerçeve | Açık: hover |
|---|---|---|---|---|---|---|
| `alkali_metal` | `#502F29` | `#AE7265` | `#5A3832` | `#F5D8D2` | `#A85E50` | `#E9CDC7` |
| `alkaline_earth_metal` | `#44371A` | `#A78D55` | `#4D4023` | `#ECDFBE` | `#917636` | `#E0D4B3` |
| `transition_metal` | `#333A43` | `#6F7987` | `#3C434C` | `#DBE0E7` | `#6C7682` | `#D0D5DC` |
| `post_transition_metal` | `#273D44` | `#5F8A96` | `#30464D` | `#CFE4EA` | `#4B7A87` | `#C4D9DE` |
| `metalloid` | `#3E3925` | `#968A5A` | `#47422E` | `#E6E0C8` | `#7E7240` | `#DBD5BD` |
| `reactive_nonmetal` | `#283A52` | `#6589B6` | `#31435C` | `#D1E1F6` | `#4E73A3` | `#C6D6EA` |
| `halogen` | `#234035` | `#5D947F` | `#2C493E` | `#CDE7DC` | `#427D66` | `#C2DBD1` |
| `noble_gas` | `#46333C` | `#A1758A` | `#503C45` | `#EDD9E3` | `#945D77` | `#E1CED8` |
| `lanthanide` | `#423727` | `#9C8360` | `#4B4030` | `#ECDDC9` | `#8B6E47` | `#E0D2BE` |
| `actinide` | `#3E344C` | `#8874A5` | `#473D56` | `#E3DCEF` | `#6F5B8E` | `#D8D1E3` |

- **Blok paleti (renk katmanı "Blok"):** Dört sabit ton; kategori tonlarından ayrı tutulur. Koyu temada ana metin ≥ 7,9:1, ikincil metin (hover dahil) ≥ 5,0:1, çerçeve sahne zeminine karşı ≥ 4,7:1; açık temada ana metin ≥ 11,3:1, ikincil metin ≥ 6,1:1, çerçeve ≥ 4,6:1.

| Blok | Koyu: zemin | Koyu: çerçeve | Koyu: hover | Açık: zemin | Açık: çerçeve | Açık: hover |
|---|---|---|---|---|---|---|
| s | `#562C21` | `#AD7769` | `#60352A` | `#F7D5CD` | `#8D594D` | `#EBCAC2` |
| p | `#004053` | `#538FA7` | `#0F495D` | `#C3E4F2` | `#357288` | `#B8D9E6` |
| d | `#333947` | `#7D8798` | `#3C4251` | `#D9DEE9` | `#60697A` | `#CED3DD` |
| f | `#413A06` | `#908853` | `#4A4312` | `#E3DFC1` | `#726A36` | `#D8D4B6` |

- **Faz paleti (renk katmanı "Faz", 1 atm):** Üç fiziksel hâl (katı, sıvı, gaz); kategori ve blok paletleriyle aynı pigment dilinde, renk körlüğünde de ayrılabilir üç ton. Koyu temada ana metin ≥ 8,7:1, ikincil metin (hover dahil) ≥ 4,8:1, çerçeve sahne zeminine karşı ≥ 4,9:1; açık temada ana metin ≥ 11,4:1, ikincil metin ≥ 6,1:1, çerçeve ≥ 4,2:1. Verisi olmayan elementler nötr taramalı "veri yok" görünümündedir.

| Faz | Koyu: zemin | Koyu: çerçeve | Koyu: hover | Açık: zemin | Açık: çerçeve | Açık: hover |
|---|---|---|---|---|---|---|
| katı | `#363B42` | `#7E8896` | `#40464E` | `#DCDFE4` | `#66707E` | `#D1D5DB` |
| sıvı | `#1F414E` | `#5894AA` | `#284B59` | `#C7E2EC` | `#397489` | `#BBD7E2` |
| gaz | `#4C3820` | `#AE8755` | `#564128` | `#EFE1C6` | `#8C6B3A` | `#E3D5B9` |

- **Sıralı palet (özellik değerleri):** Cividis'ten türetilmiş beş durak (`--palet-1` … `--palet-5`). Ton ve doygunluk cividis'ten alınır. Koyu temada OKLab açıklığı 0,29–0,50 aralığına sıkıştırılır ki açık metin her tonda okunsun (ana metin ≥ 4,7:1); açık temada 0,80–0,94 aralığındadır (koyu metin ≥ 9,2:1). Aradaki değerler `color-mix(in oklab, …)` ile iki durak arasında karıştırılır. Bu katmanda kutu içindeki ikincil metin ana metin rengine geçer. Gökkuşağı (jet) paleti yasaktır.

| Durak | Değer | Ana metin kontrastı |
|---|---|---|
| `--palet-1` | `#062A57` | 11,4:1 |
| `--palet-2` | `#2A3759` | 9,4:1 |
| `--palet-3` | `#454648` | 7,5:1 |
| `--palet-4` | `#5D552F` | 6,0:1 |
| `--palet-5` | `#6E651E` | 4,7:1 |

| Durak (açık tema) | Değer | Ana metin kontrastı |
|---|---|---|
| `--palet-1` | `#A2C0EA` | 9,2:1 |
| `--palet-2` | `#BBC9E8` | 10,4:1 |
| `--palet-3` | `#D3D4D6` | 11,6:1 |
| `--palet-4` | `#E7E0C1` | 13,0:1 |
| `--palet-5` | `#F4EEB9` | 14,6:1 |

- **Veri yok (renk katmanında):** Zemin şeffaf, nötr çerçeve, süper ağır taramasıyla aynı diyagonal tarama; tahmini değerler varsayılan olarak "veri yok" sayılır.
- **Ayrışan palet:** Yalnızca işaretli büyüklükler için (ör. bir referansa göre fark).
- **Emisyon çizgisi renkleri:** Kategori paleti olarak **kullanılmaz.** Yalnızca v2'deki spektrum katmanında, gerçek dalga boylarından üretilir.

## 4. Tipografi

- **İki yazı ailesi (2026-12-14'ten beri):** Arayüz, gövde ve veri değerleri Atkinson Hyperlegible Next ile yazılır. Ayıraç etiketi temasında element sembolleri, panel başlığı, marka ve sayfa başlıkları Archivo dar kesimiyle (`--font-sembol`; OFL, `public/fonts/archivo-*`, latin + latin-ext). Diğer temalarda `--font-sembol` Atkinson'dur.
- **Zorunlu özellikler:**
  - Türkçe karakterlerin (ç, ğ, ı, İ, ö, ş, ü) eksiksiz ve düzgün çizimi
  - Eşit genişlikli rakamlar (`font-variant-numeric: tabular-nums`)
  - Üst ve alt simge rakamları (elektron dizilimi için)
  - Açık lisans (OFL), kendi sunucumuzdan servis
- **Seçilen font:** Atkinson Hyperlegible Next (OFL), `public/fonts/` altından `latin` + `latin-ext` alt kümeleriyle servis edilir (`ℓ` dahil). Adaylar (Fira Sans, Source Sans 3, Libre Franklin) 2026-12-04'te elendi.
- **Yasak:** Inter, Roboto, Arial, Open Sans, Space Grotesk, Geist, Instrument Serif/Sans; veri etiketlerinde monospace.
- **Ölçek:** Modüler bir ölçek (1,2 oranı) kullanılır; 12/14/16/18/24/30/36… gibi hazır Tailwind ölçeği kullanılmaz. Değerler `tokens.css` içinde tanımlanır: `--yazi-2xs: 0.694rem`, `--yazi-xs: 0.833rem`, `--yazi-md: 1rem`, `--yazi-lg: 1.2rem`, `--yazi-xl: 1.44rem` (bütün işlevsel metinler ≥ 11 px okunaklılık eşiğinin üstündedir). `--yazi-2xs` kutu içi etiketlerde, eksen ve şekil etiketlerinde ve yardımcı küçük etiketlerde (durum ve kaynak satırı, kısayol tuşu, düğme altı bakış adı, tablo başlığı) kullanılır; paragraf metni ve düğme yazısı en az `--yazi-xs`'tir. 11 px'in altında yazı yoktur: SVG şekilleri küçülerek yazıyı bu eşiğin altına indirmez (gerekirse doğal boyutta yatay kaydırılır).
- **Köşe yarıçapı ve boşluk token'ları (`tokens.css`):** `--yaricap-kutu: 3px`, `--yaricap-ic: 3px`, `--yaricap-panel: 6px` (3 px iç boşlukla eş merkezli); `--bosluk-1: 3px`, `--bosluk-2: 6px`, `--bosluk-3: 10px`, `--bosluk-4: 16px`, `--bosluk-5: 24px`; `--opaklik-sonuk: 0.34`, `--opaklik-duzlem: 0.92` (3B blok tepsisinin üst yüzü; neredeyse opak ki arkadaki blok tepsinin altından okunmasın).
- **Satır uzunluğu:** Paneldeki açıklamalarda en fazla ~70 karakter.

## 5. Yerleşim ve biçim

- **Köşe yarıçapı:** Element kutularında 3–4 px. Paneller 6 px'i geçmez. İç içe öğelerde dış yarıçap = iç yarıçap + iç boşluk.
- **Gölge:** İnceleme çekmecesinde tek ve yumuşak bir derinlik gölgesi. Element kutularında kısa, nötr bir kalkma gölgesi (`--golge-kutu`; 2026-12-13): kutu, tepsinin üstünde duran bir nesne gibi okunur. Gölge renkli değildir, uzaklığa göre değişmez ve sahne hareket ederken (mercek geçişi, döndürme, süzülme) çizilmez: 118 bulanık gölgenin her karede yeniden boyanması 60 fps bütçesini aşıyor (ölçüm 2026-12-13). Başka hiçbir öğede gölge yoktur.
- **Gruplama:** Önce boşlukla, gerekirse ince çizgiyle yapılır. Her şeyi kartlara koymak ve iç içe kartlar yasaktır.
- **Boşluk ritmi:** Her yerde aynı boşluk kullanılmaz; ilişkili öğeler yakın, gruplar arası daha geniş.
- **Hizalama:** Metin sola hizalıdır. Ortalama yalnızca element kutusunun içinde kullanılır.

## 6. Bileşenler

### 6.1 Element kutusu

> **2026-12-13:** Derinlik (Öğrenci ↔ Teknik) ayarı kaldırıldı. Bu belgedeki "Teknik" kuralları artık her zaman geçerlidir; "Öğrenci" satırları tarihî kayıt olarak durur.

| Derinlik | İçerik |
|---|---|
| Öğrenci | Atom numarası, sembol, ad |
| Teknik | Atom numarası, sembol, ad, seçili katmanın değeri (kutuda birimsiz; birim açıklama satırında, aşağıya bakın) |

| Durum | Görünüm |
|---|---|
| Normal | |
| Üzerinde (hover) | Yalnızca zemin tonu değişir; boyut değişmez |
| Odakta (klavye) | Görünür odak çerçevesi |
| Seçili | Kalın çerçeve; komşuluk çizgileri görünür |
| Sönük | Zaman filtresi veya arama dışı kalan: yalnızca dış çizgi, düşük opaklık, gölgesiz |
| Tahmini değer | Kesikli çerçeve |
| Veri yok | "Veri yok" şeridinde, nötr görünüm, gölgesiz |
| Görelilik kartı var | Görelilik katmanı açıkken sağ üst köşede küçük, renksiz geometrik köşe işareti (`--metin`) |

Dolu kutular `--golge-kutu` ile zeminden hafifçe kalkar (§5); şeffaf zeminli durumlarda (sönük, veri yok, henüz keşfedilmemiş) gölge yoktur, çünkü gölge içi boş bir çerçeveyi dolu gösterirdi.

**Taralı kutularda yazı (2026-12-13):** Süper ağır ve veri yok kutularında numara, değer ve ad birincil metin rengindedir (`--metin`); ikincil renk, tarama çizgisinin açık tonu üstünde 4,5:1'in altına iniyordu.

**Kutudaki değer (2026-12-13):** Kutunun üst satırında atom numarası solda, gösterilen değer sağdadır. Değer kutuda **birimsiz** ve kutuya göre yuvarlanmış yazılır: 100 ve üstü tam sayı, 10 ve üstü bir ondalık, daha küçükler en çok iki ondalık; 0,01'den küçük pozitif değerler (gazların yoğunluğu) "<0,01". Birim sahne açıklamasında her zaman görünür ("Gösterilen değer: Birinci iyonlaşma enerjisi (eV)") ve renk ölçeğinde yazılıdır; tam değer, birimi ve durumu ipucunda ve inceleme panelinde durur. Kutuda sayılar orantılı rakamla yazılır (kutular arasında hizalama yoktur); yatay iç pay 2 px'tir. Gerekçe: 1280×720'de birimli değer 11 özelliğin 9'unda kutuya sığmıyor, kesilip atom numarasıyla birleşiyordu (118 kutunun 106'sına kadar).

**Küçük kutu (3B bakış, 32 sütun, panel açıkken):** Kutu 52 px'ten darsa (tam düzenin sığdığı en küçük yükseklik: iç pay, numara, sembol ve ad satırı) ad düşer ve sembol kalan yüksekliğe sığacak kadar küçülür (en çok `--yazi-md`). Düzen kararı kutunun yakınlaştırmasız CSS boyutuna göre verilir; yakınlaştırma kutuyu yalnızca büyütür, içeriğini değiştirmez. Hiçbir yazı 11 px'in altına inmez; yer yetmezse satırlar düşer: 40 px'ten alçak kutuda önce atom numarası, 29 px'ten alçak kutuda yalnızca sembol kalır. Düşen bilgi erişilebilir adda, ipucunda ve inceleme panelinde durur.

### 6.0 Ana ekran: tam ekran sahne (2026-12-14, kullanıcı kararı)

Kullanıcı üç yerleşim önizlemesinden "Tam ekran sahne"yi seçti (gerekçe: kule küçük, ekran boş, denetimler kalabalıktı). Sahne bütün ekranı kullanır; denetimler köşelerde, kendi çerçeveleriyle sahnenin üstünde durur.

- **Sol üst:** büyük "Mercek" yazısı, altında etkin merceğin adı ikinci büyüklükte başlık olarak, sonra tek satırlık açıklama, mercek geçişinin özeti ve katman notları. Kulenin eğik bakışında altında kategori (veya blok) lejandı sabit sütun hâlinde durur (`data-lejant`); öteki merceklerde ve bakışlarda lejant Renk panelinde kalır, çünkü orada başlığın altı sahneye aittir.
- **Sağ üst:** yalnızca arama ve **Menü**. Bağlantı, SVG/PNG indirme, Nasıl kullanılır?, Klavye kısayolları, Hakkında, Yöntem ve Tema menünün panelindedir (`MainMenu`). Panelden açılan pencere kapanınca odak Menü düğmesine döner.
- **Sol alt:** mercek şeridi, sağdaki açılır düğmelerle aynı malzemeden (`--yuzey` zemin, `--kutu-kenar` çerçeve) tek parça; etkin mercek `--yuzey-etkin` zemin ve altında 3 px mürekkep (`--metin`) bantla ayrılır. Ters (mürekkep zeminli) şerit 15 Aralık 2026'da bırakıldı: koyu temalarda beyaz blok gibi parlıyordu.
- **Katmanlar rozeti** (açık katman sayısı) da aynı malzemededir: `--yuzey-etkin` zemin, `--metin` yazı.
- **Sağ alt:** üç açılır grup: Bakış (merceğe göre "Tablo", "Boyut" vb.), Renk, Katmanlar. Katmanlar düğmesi açık katman sayısını küçük bir sayıyla gösterir.
- **Kulenin eğik bakışı alttan bakar** (`pitch` −0,5, `distance` 46): arka bloklar (f) sol alta, ön blok (s) sağ üste basamaklanır; sol üst köşe başlığa kalır ve sahne başlığın altına itilmez. Derinlik anlamı değişmez (ℓ büyüdükçe uzak). Telefonda eğik bakış biraz daha döner (`TOWER_COMPACT_OBLIQUE`, yaw −0,45), sahnenin sağ payı kulede pusula genişliğinde bırakılmaz (yalnızca üst bant) ve f-bloğu on satır aşağıdadır (`COMPACT_F_ROW_OFFSET` 10; üstten bakışta d ve p'nin arkasında kalmasın diye). 390 px'te kutular 10 px'ten 13 px'e büyüdü.

- **Dik telefon: sahne ekranın boyuna çevrilir (2026-12-28, kullanıcı kararı).** Genişlik ≤ 640 px ve yükseklik > 1,2 × genişlik olduğunda (`isPortraitPhone`) dört mercek dik yerleşime geçer; yatay telefon, tablet ve masaüstü değişmez. Kullanıcı üç önizlemeden (döndürme, kaydırılabilir sahne, genel bakış + yakın plan) döndürmeyi seçti: kaydırma yok, mercek tek bakışta kalır. Önceki ölçüm (390 × 844): kule 13–17 px, Klasik 14 px, Benzerlik ve Özellik ≈ 8 × 6 px; ekranın yarısı boştu.
  - **Kule:** Janet tablosu çevrilir: sütunlar n + ℓ (soldan sağa 1–8), bloklar yukarıdan aşağı f, d, p, s; her sütunda atom numarası aşağı artar. Derinlik yine ℓ. Kutular yatık (oran 0,52; 390 px'te ≈ 33 × 17 px, arka düzlemde ≈ 28 × 15). Satır numaraları en altta, blok harfleri bloğun solunda. Ekran 700 px'ten kısaysa (ör. 360 × 640) kutular 11 px'in altına indiği için kule dar düzende kalır (`PORTRAIT_TOWER_MIN_HEIGHT`). Hazır bakışlar dik düzene özgüdür (`TOWER_PORTRAIT_CAMERAS`; eğik bakış yana döner, üstten bakış hafif eğiktir), sürüklenmiş kamera korunur.
  - **Klasik:** sütunlar periyot, satırlar grup; 18 sütunda lantanit ve aktinit dizileri sağda iki sütun (başlıkları La, Ac). 390 px'te ≈ 28 px.
  - **Benzerlik haritası:** 90° döndürülür (UMAP haritasında yön anlamsızdır) ve her eksen çizim alanına yayılır; çizim alanı 13 × 26 birim, "Veri yok" şeridi altta. Dik alanda kutu payı değiştiği için çakışma eksen başına ayrı payla yeniden ayrılır (`PORTRAIT_BOX_X/Y`). Komşuluk ve "haritada yakın" özgün koordinatlarla hesaplanır.
  - **2B Özellik uzayı:** eksenler dönmez, çizim alanı dikleşir (13 × 26), "Veri yok" şeridi altta. 3B Özellik uzayı ve Kimyasal hatlar değişmez (hatlar telefonda zaten ≈ 18 px).
  - Kısa kutuda (< 29 px) sembol, çerçeve ve üst şerit düşülmüş yüksekliğe sığar; sapma işaretinin alt çizgisi alttaki kutuya taşmaz (`ElementTile.module.css`).

### 6.2 Alt çubuk (2026-12-13; eski "Köşe kontrolü"nün yerine)

> **2026-12-14:** Tam ekran sahne düzeninde (§6.0) çubuk zemin şeridi değildir; mercek seçenekleri her zaman "Bakış: Eğik" biçimli açılır düğmededir, Zaman, Görelilik, Tahminler, Köprüler ve Odak "Katmanlar" panelindedir. Sığma kademeleri yalnızca mercek adlarını kısaltır. Aşağıdaki metin tarihî kayıttır.


Masaüstünde (> 860 px) bütün sahne kontrolleri ekranın altında, tam genişlikte **tek ince bir satırdadır** (kullanıcı kararı, 2026-12-13): `--yuzey` zemin, üstte `--cizgi` ince çizgi, köşe yarıçapı ve gölge yok. Gruplar boşlukla ve ince dikey ayraçla ayrılır; kart veya kutu içine alınmaz. Yüksekliği ölçülür ve sahne bunun üstüne sığdırılır; inceleme çekmecesi çubuğun üstünde biter.

- **Soldan sağa:** mercek seçici (numaralı bölmeli seçici: 1 Kuantum kulesi … 5 Kimyasal hatlar; hap rozet yok) │ merceğe özgü seçenekler (kulede bakış ve blok odağı; Klasik'te sütun sayısı ve 3. grup; Özellik uzayında 2B/3B ve eksenler; Benzerlik haritasında vektör; Kimyasal hatlarda kip ve hat filtresi) │ **Renk** düğmesi, Zaman (açıkken yanında yıl kaydırıcısı), Görelilik, Tahminler, Köprüler (Klasik ve Kimyasal hatlarda).
- **Lejant açılırdır:** "Renk: Kategori" düğmesi, renk kipini (Kategori, Blok, Özellik, Faz), kipin seçeneklerini (özellik seçimi ve logaritmik ölçek; faz sıcaklığı) ve lejantı düğmenin üstünde açılan bir panelde gösterir. Lejantta sabitlenen grup düğmenin yazısında da durur ("Renk: Kategori (Halojenler)").
- **Sığma kademeleri:** Satır sığmazsa sırasıyla (1) mercek adları kısalır (Kuantum, Özellik, Benzerlik, Klasik, Hatlar; tam ad erişilebilir adda ve ipucunda), (2) merceğe özgü seçenekler "Bakış: Eğik" biçimli tek bir açılır düğmeye toplanır, (3) çok dar masaüstünde satır ikinciye kayar. 1440 px'te tam adlar, 1280 px'te kısa adlar ve satır içi bakış düğmeleri kullanılır.
- **Açılır panel:** Düğmenin üstünde, `--yuzey` zemin, `--cizgi-guclu` çerçeve, `--yaricap-panel`; gölgesiz. Kipsizdir: Esc, dışarı tıklama ya da düğmeye yeniden basma kapatır; Esc o sırada seçim veya aramayı kapatmaz. Görünüm alanının sağına taşarsa sola kayar.
- **Notlar:** Sürükleme ipucu ve açık katmanların notları (Zaman, Görelilik, Tahminler, Köprüler, 32 sütunda Lu–Lr) sol üstteki mercek açıklamasının altında yazılır; çubukta paragraf metni olmaz.
- Etiketler ayırıcı noktayla birleştirilmez. Mobilde (≤ 860 px) ayrı alt çubuk ve yarım sayfalar kullanılır (`MobileBottomDock`).

### 6.3 İnceleme çekmecesi

- **Etiket kartı başlığı (2026-12-14):** Panelin başı şişe etiketi gibidir: Ayıraç etiketi temasında kategori renginde kalın üst bant ve dört yanda mürekkep çerçeve (`--kutu-serit`, `--kutu-kenar`; öteki temalarda görünmez). Sembol başlığın en büyük öğesidir (`--yazi-xl` × 2,8, telefonda × 1,9), yanında ad (`--yazi-xl`) ve sıra numarası; altında kategori, blok, periyot satırları ve Bağlantı / Karşılaştır düğmeleri.
- Sağdan açılan **sabit sütun**dur: `--cekmece-genislik` (320 px; 2026-12-13'te 380 px'ten indirildi, kullanıcı kararı) genişliktedir; masaüstünde alt çubuğun üstünde biter. Sayfa değişmez. Zemin `--yuzey`, solda ince çizgi ve tek yumuşak gölge (`--golge-cekmece`); açılışta `--hareket-cekmece` (220 ms) boyunca 24 px sağdan kayarak belirir.
- Element seçilince (tıklama ya da `Enter`) açılır; `Esc`, "Kapat" düğmesi ya da sahnenin boş yerine tıklama kapatır ve seçimi kaldırır. Odak açılınca panel başlığına, kapanınca elementin kutusuna döner. Seçim ve panel mercek değişince korunur.
- Masaüstünde (> 860 px) çekmece açıkken sahne her genişlikte kalan alana yumuşakça yeniden sığdırılır ve ortalanır; hiçbir kutu çekmecenin altında kalmaz (kullanıcı kararı, 2026-12-13; önceki "≤ 1320 px'te üstüne biner" kuralının yerine). Sağ üstteki tema ve arama grubu ile görünüm kontrolü çekmece genişliği kadar sola kayar (`translate`).
- **Mobilde (≤ 860 px) alt sayfa** (kullanıcı kararı, 2026-12-13): Seçim, mobil alt çubuğun **üstünde** duran bir alt sayfada açılır. **Yarı açık** hâlde yalnızca başlık (sembol, ad, sıra; Kategori, Blok, Periyot satırları; Kapat ve Karşılaştır) ve **üç temel özellik** (atom yarıçapı, birinci iyonlaşma enerjisi, Pauling elektronegatifliği; periyodik eğilimlerin klasik üçlüsü) görünür; üçü yan yana sütunlardadır, her birinde etiket, değer ve altında durum ile kaynak. Sayfa içeriği kadar yüksektir (en çok ekranın yarısı); sahne sayfanın üstünde kalan alana yumuşakça yeniden sığdırılır ve seçili kutu her zaman sayfanın üstünde görünür kalır (yakınlaştırılmışsa kaydırılır). "Tam aç" bütün bölümleri gösterir; tam açık sayfa üst çubuğun altına kadar uzanır.
- **Sıra (2026-12-13, kullanıcı kararı):** başlık (sembol, ad, sıra; altında **Kategori**, **Blok**, **Periyot** ayrı etiketli satırlarda; nokta ayraçlı tek satır kullanılmaz; sağda Kapat ve Karşılaştır) → **Elektron dizilimi** (kısa ve açık yazım, kabuklardaki elektron sayıları; yanında küçük kabuk diyagramı) → **Orbital kutuları** → **Komşular** (kalıcı / yeni / kopan) → (Köprüler açıksa eş-değer köprüleri) → **Temel özellikler** → Görelilik kartı → **Kimlik** (atom numarası, atom kütlesi, grup, keşif yılı) → orbital tipinin şekli → izotoplar → çapraz ilişki.
- **Katlanabilir bölümler:** Elektron dizilimi, Orbital kutuları, Komşular ve Temel özellikler. Başlık tam genişlikte bir düğmedir (`aria-expanded`), sağında küçük yön işareti; üzerine gelince yalnızca işaretin tonu değişir. Katlanan bölüm sayfa açık kaldıkça (element değişince, panel kapanıp açılınca) kapalı kalır. Bölümler ince `--cizgi` çizgileriyle ayrılır.
- Bölüm başlıkları sade metindir; büyük harfli küçük etiketler kullanılmaz. Satırlar iki sütunlu etiket / değer listesidir; değerin altında durum ve kaynağın kısa adı (`/yontem#kaynak-<id>` bağlantısı) yazılır.
- **Orbital tipinin şekli:** En dış alt kabuğun açısal olasılık yoğunluğunun (`|Y_ℓm(θ)|²`) 2B kesitidir; işaret farkı renk yerine dolu dolgu ve tarama deseniyle gösterilir. Başlık açıkça "Orbital şekli (elemente özgü değildir)" yazar. Üçüncü sekme **Radyal dağılım** (2026-12-14): dış alt kabukların hidrojen benzeri radyal olasılık dağılımı (r²R², Z = 1). Eğriler renk yerine çizgi biçimiyle ayrılır (düz, kesikli, noktalı, kesik-noktalı; `--metin`, 1,5 px); eksen `--cizgi-guclu`, yalnızca "çekirdek" ve "uzaklık →" yazar, sayı yoktur. Altında her eğrinin adı ve radyal düğüm sayısı, sonra yaklaşımın sınırını anlatan not.
- **İzotop şeridi:** Yatay, renksiz bir özet şerididir; kararlı izotoplar doğal bolluk yüzdesiyle, doğal radyoaktif ve en uzun ömürlü radyoaktif izotoplar yarılanma süresiyle yazılır.
- **Görelilik kartı:** Yalnızca kaynağı doğrulanmış elementlerde (Au, Hg, Cn, Og) görünür. Görelilikli ve göreliliksiz değerler yan yana tablo/satır biçiminde, durum etiketi, kaynak yeri ve DOI bağlantısıyla verilir.
- Komşu listesi düz bir listedir; mercek değişmişse her satırda durum yazılır ve yanında sahnedeki çizginin küçük bir örneği bulunur.

### 6.4 3B sahne (Kuantum kulesi)

- **Kutular her zaman izleyiciye dönüktür** (billboard). Döndürme kutuyu eğmez; yalnızca konumu, perspektif ölçeği ve derinlik sırası değişir. Metin hiçbir açıda yamulmaz ve kule arkadan görülse de aynalanmaz ("d" hiçbir zaman "b" olmaz). Kutu boyutu bakış açısının kosinüsünün mutlak değeriyle küçülür, en az %50'ye kadar.
- **Derinlik ipucu perspektif ölçeği ve blok tepsileridir.** Uzaklık için opaklık, bulanıklık, sis veya uzaklığa bağlı gölge kullanılmaz (opaklık "sönük" durumuna ayrılmıştır; kutu gölgesi her uzaklıkta aynıdır, §5).
- **Blok tepsileri:** Her blok kalınlığı olan bir tepsi olarak çizilir: üst yüz `--duzlem-ust` (`--opaklik-duzlem`) ve `--duzlem-cizgi` kenarı; altında 0,35 hücre kalınlığında, `--duzlem-kenar` dolgulu bir gövde (üst ve alt yüzün sekiz köşesinin izdüşümündeki dışbükey zarf). Bloklar arasında 1,2 hücrelik derinlik boşluğu vardır (`TOWER_BLOCK_SPACING`); böylece hiçbir hazır bakışta bir blok ötekinin son sütununu örtmez. Etiket tepsinin sol üst köşesinin üstündedir ("s-bloğu (ℓ = 0)").
- **Satır etiketleri** s-bloğunun sağ kenarında tek sütun hâlinde durur ("n + ℓ = 4"); s-bloğunda elementi olmayan 8. satır da aynı sütundadır ve ince bir kılavuz çizgiyle 8. satırın başına bağlanır. Dar düzende (≤ 1.100 px) ayrı satırlara inen f-bloğunun satır adları bloğun solunda, blok adı altında yazılır; böylece etiketler başka bir bloğun kutularının altında kalmaz.
- **Varsayılan bakış eğiktir:** sapma −0,32 rad, eğim 0,44 rad, uzaklık 34. Kule s-bloğu tarafından görülür; s- ve p-blokları öne gelir, f-bloğu arkada okunaklı kalır ve kule ekranı doldurur. Önden bakış Janet tablosunu, yandan bakış (sapma 0,72) blok basamaklarını gösterir.
- **Dar ekran yerleşimi (≤ 1100 px):** f-bloğu, d, p ve s bloklarının altına taşınır; toplam genişlik 32 sütundan 18 sütuna iner ve element kutuları okunaklı boyutta kalır. `n + ℓ` satır etiketleri iki bölümde de korunur.
- **Sürükleyerek döndürme "tutup çevirme"dir:** sağa sürüklenince ön yüz sağa, aşağı sürüklenince üst yüz öne döner (piksel başına 0,006 rad yatay, 0,004 rad dikey; eğim −1,25…1,25 rad arasında sınırlı). Bırakınca sahne kısa bir süre süzülür (§7). Döndürme bitince sahne yalnızca kule ekrandan belirgin taşıyorsa ya da gereksiz küçük kalıyorsa yumuşakça yeniden sığdırılır; aksi hâlde olduğu yerde kalır ve zıplamaz.
- **Hiçbir varsayılan bakışta bir kutu başka bir kutunun sembolünü kapatmaz.** Kapanma yalnızca kullanıcı serbestçe döndürünce olabilir.
- **İdeal dolum sırasından sapan 20 element** sembolün altında noktalı çizgiyle işaretlenir; açıklaması seçim panelindedir. Bu işaret renk kullanmaz.

### 6.5 Eksenler ve "Veri yok" şeridi

- Eksen etiketleri birimleriyle birlikte yazılır.
- "Veri yok" şeridi kesikli bir çizgiyle ayrılır; üzerine gelince verinin neden yok olduğu gösterilir (ölçülmemiş / tanımsız / bilinmiyor).

### 6.6 Komşuluk çizgileri

- Seçili elementten komşularına, kutuların altındaki SVG katmanında, kutu merkezleri arasında düz çizgiler. Uçlar her karede yazılır; geçiş boyunca çizgi elementlere bağlı kalır.
- Durum **renkle değil çizgi biçimiyle** ayrılır (renk yalnızca veriyi kodlar; çizgiler nötr metin tonundadır):

| Durum | Görünüm | Token |
|---|---|---|
| Komşu (karşılaştırma yok) ve kalıcı | Düz, 2 px, `--metin` | `--komsu-kalin` |
| Yeni | Kesikli (6 / 4), 1,5 px, `--metin` | `--komsu-ince`, `--komsu-kesik` |
| Kopan | Noktalı (yuvarlak uçlu), 1,5 px, `--metin-ikincil`, opaklık 0,75 | `--komsu-nokta`, `--opaklik-kopan` |
| Haritada yakın (yalnızca Benzerlik haritası, 2026-12-21) | Kısa kesikli (2 / 3), 1 px, `--metin-ikincil` | `--komsu-harita` |

- **Benzerlik haritasında iki yakınlık birlikte gösterilir** (Ömer'in kararı, 2026-12-21): komşular özgün çok boyutlu uzaydan gelir ve çizgiyle bağlanır; 2B haritada en yakın görünen 4 karodan komşu olmayanlar ayrıca ince kısa kesikli çizgiyle işaretlenir ve panelde "haritada yakın" diye ayrı listelenir. Komşuluk hesabı, geçiş özeti ve komşuluk yolu bundan etkilenmez.
- Kopan komşunun çizgisi onun yeni yerine kadar çizilir: ne kadar uzaklaştığı görünür. Komşu bitişikse çizgi kutuların altında kalır ve görünmeyebilir; durumu panelde yazıyla da verilir.

### 6.8 Odak görünümü (2026-12-14, kullanıcı isteği)

Bir element seçilince sahnede ona **çizgiyle bağlı** elementler tam görünür kalır, ötekiler solar: komşular (kalıcı, yeni, kopan), çapraz ilişki, eş-değer köprüleri, karşılaştırılan element ve aradaki komşuluk yolu. Amaç komşuluk çizgilerinin kalabalıkta kaybolmamasıdır; imza özellik (§6.6) böylece okunur.

| Öğe | Görünüm | Token |
|---|---|---|
| Solgun kutu | Rengi, yazısı ve yeri aynı; opaklık düşük, gölgesiz | `--opaklik-odak` (koyu 0,22) |
| Üzerine gelince veya klavye odağında | Okunacak kadar belirir | `--opaklik-odak-uzerinde` (0,72) |
| Geçiş | Yalnızca opaklık, yavaşlayan eğri; azaltılmış harekette anında | `--hareket-odak` (200 ms) |

- **Hiçbir kutu DOM'dan çıkmaz ve klavye sırasından düşmez** (AGENTS.md §2 kural 3). Solgunluk yalnızca görünümdür; erişilebilir ad değişmez.
- **Öncelik:** Arama ve zaman filtresinin sönük durumu (§6.1) önceliklidir; bir kutu hem sönük hem solgunsa sönük görünür.
- **3B derinlik ipucu** solgun kutuya opaklık yazmaz; solgunluk tek kaynaktan (CSS) gelir.
- **Anahtar:** Alt çubukta, Köprüler'in sağında "Odak" (`aria-pressed`, varsayılan açık); mobilde Katman sayfasında. Kapalıyken adres `odak=0` taşır.
- Klasik'teki "57–71" gibi yer tutucular, eksen ve blok etiketleri solmaz: bunlar element değil, sahnenin kılavuzlarıdır.

### 6.9 Tema seçici (2026-12-14)

- Sağ üstte, arama kutusunun solunda tek düğme: geçerli temanın adı ve küçük yön işareti ("Kara tahta ⌄"); erişilebilir adı "Tema: Kara tahta". Çerçevesizdir; üzerine gelince ve açıkken yalnızca yüzey tonu değişir.
- Düğmenin altında açılan panel (`--yuzey`, `--cizgi-guclu` çerçeve, gölgesiz) bir **radyo grubudur**: her satırda temanın kendi token'larıyla çizilmiş dört kutuluk önizleme (Na, Fe, Cl, Ne), adı ve tek satırlık dünyası. Seçili satır `--yuzey-etkin` zemin ve çerçeveyle gösterilir.
- Klavye: açılınca odak seçili temaya geçer; ok tuşları, Home ve End temayı **hemen uygular** (canlı önizleme); Enter ve Esc paneli kapatıp odağı düğmeye döndürür. Dışarı tıklama kapatır. Esc o sırada seçimi veya aramayı kapatmaz.
- Hakkında ve Yöntem sayfalarının başlığında ve mobil menüde aynı bileşen kullanılır.

### 6.10 Komşuluk yolu (2026-12-14)

- İki element karşılaştırılırken (Shift + tık) sahnedeki merceğin komşuluk ağında en kısa yol bulunur. Karşılaştırma çizgisi (`--odak`) yol varsa yolun düğümlerinden geçen kırık çizgidir: kalınlık `--komsu-kalin`, kesik deseni `6 4`, köşeler yuvarlak. Doğrudan komşu ya da yol yoksa eski düz çizgi kalır.
- Yolun elementleri odak kümesine girer (§6.8); yani yolun dışındaki kutular solarken zincir okunur kalır.
- Karşılaştırma panelinde "Yapısal karşılaştırma"nın altında **Komşuluk yolu** bölümü: tek cümle ("Bu mercekte 3 adım."), yolun sembol düğmeleri (uçlar `--odak` çerçeveli, aralarında 10 px kesikli bağ; düğme o elementi tek başına seçer) ve beş merceğin adım sayısı tablosu. Sahnedeki merceğin satırı `--metin` ve kalın; ötekiler `--metin-ikincil`. Yol yoksa hücrede "Yol yok".
- Renk yalnızca `--odak` (ilişkiyi kodlar); yeni renk, gölge ya da süre yoktur.

### 6.7 Yöntem ve kaynaklar sayfası ile kısayol penceresi

- **`/yontem`:** Tek sütunlu, satırları en fazla ~70 karakter olan (her metin bloğu kendi puntosuna göre `max-width: 34em`; `70ch` Türkçe metinde 100 karakteri aşıyordu), tamamen nötr okuma sayfası. Üstte "Sahneye dön" düğmesi; bölümler (periyodik sistem, mercek hesapları, kaynak ve lisans tablosu, bilinen sınırlamalar) ince çizgilerle ayrılır. Kaynak satırları `#kaynak-<kimlik>` çapa kimliği taşır; inceleme panelindeki bağlantılar doğrudan ilgili satıra gider.
- **"Nasıl kullanılır?" rehberi:** Üst çubukta Hakkında'nın solunda (telefonda menüde) aynı sessiz düğme biçiminde. Kısayol penceresinin kardeşidir: ortada açılan renksiz, ince çerçeveli iletişim penceresi, en fazla 42rem genişlikte; başlık ve Kapat sabit, içerik kendi içinde kaydırılır ve klavyeyle odaklanabilir. Bölümler (Temel kullanım, Mercekler, Mercek seçenekleri, Renk ve katmanlar, İnceleme ve karşılaştırma, Üst çubuktaki araçlar) ince çizgili başlıklarla, maddeler iki sütunlu düz terim–açıklama listesiyle verilir; kart yoktur. Terim adları arayüzdeki düğme adlarıyla aynıdır ve `tests/unit/help.test.ts` bütün denetim adlarının rehberde geçtiğini denetler. Açıkken sahne kısayolları çalışmaz; `Esc` kapatır ve odağı düğmeye döndürür.
- **Kısayol penceresi (`?`):** Sahnenin ortasında açılan renksiz, ince çerçeveli iletişim penceresi (`role="dialog"`, `aria-modal="true"`). Tuşlar ve işlevleri iki sütunlu düz bir listedir; `Esc` ya da kapat düğmesiyle kapanır ve odağı önceki öğeye döndürür.

## 7. Hareket

| Token | Değer | Kullanım |
|---|---|---|
| `--hareket-gecis` | Kritik sönümlü yay, ≈450–650 ms | Mercek geçişi ve bakış (kamera) değişimi |
| `--hareket-kademe` | En fazla 120 ms (mesafeye göre) | Geçişte kademeli başlangıç |
| `--hareket-durum` | 120 ms, yavaşlayan eğri | Hover ve odak |
| `--hareket-cekmece` | ≈220 ms, yavaşlayan eğri | Çekmece açılışı |
| `--hareket-odak` | 200 ms, yavaşlayan eğri | Odak görünümünde solma (§6.8) |
| `--hareket-tema` | 180 ms, yavaşlayan eğri | Tema değişiminde sayfanın çapraz solması (View Transitions; desteklenmiyorsa anında) |
| Süzülme (kod sabiti) | Üstel sönüm, zaman sabiti 220 ms; hız en çok 0,004 rad/ms | Sürükleme bırakıldıktan sonra kulenin dönmeyi sürdürmesi |

- Yalnızca `transform` ve `opacity` animasyonu yapılır.
- Sıçrama (bounce, overshoot) yoktur.
- `prefers-reduced-motion` açıkken geçişler solma veya anında konum değişimidir; kamera da anında yeni açıya geçer.
- Kamera ve elementler aynı yayla, aynı anda hareket eder; kamera kendi başına sürekli dönmez (otomatik dönüş yoktur). Süzülme yalnızca kullanıcının kendi hareketinin devamıdır; `prefers-reduced-motion` açıkken süzülme olmaz.
- Sahne hareket ederken kutu gölgeleri kapanır, durunca geri gelir (§5).

## 8. Erişilebilirlik

- WCAG 2.2 AA kontrastı: metinde ≥ 4,5:1, büyük metin ve arayüz öğelerinde ≥ 3:1.
- Her şey klavyeyle yapılabilir (kısayollar `AGENTS.md` §3.5).
- Element kutularının erişilebilir adları anlamlıdır, ör. "Fe, Demir, atom numarası 26, geçiş metali" (görünen sembol başta, WCAG 2.5.3).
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

- **`monotonous-spacing` (canlı `impeccable` taraması, 2026-12-13):** Dedektör her sayfada "~4 px, 21–22 ölçümün 16–17'si" bildiriyor. Sayfalardaki hesaplanmış iç pay, dış pay ve aralık değerleri tek tek sayıldığında boşluklar tanımlı ölçeğe dağılıyor: Hakkında'da 3, 6, 10, 16, 24, 36, 48 ve 72 px; Yöntem'de 3, 6, 10, 16, 24 ve 48 px; ana sahnede baskın değerler kutu içi 2 px ile kontrol grubu 6 ve 10 px (§4 boşluk token'ları). Dedektörün örneklediği 4 px'lik değerler, sahnede yoğun veri ızgarasının (kutular arası) ve kontrol gruplarının bilinçli sıkı gruplamasından geliyor; gruplar arası ayrım ince çizgi ve 10–24 px'lik boşluklarla yapılıyor (§5 "Boşluk ritmi"). Bulgu ritim eksikliğine değil örneklemeye işaret ettiği için istisna olarak kabul edildi; öteki bütün canlı tarama bulguları (satır uzunluğu, iç içe kart, kontrast) düzeltildi.
- **`flat-type-hierarchy` (canlı tarama tavsiye notu, 2026-12-13):** Dedektör ardışık başlık boyutları arasında en az 1,25 kat fark bekliyor. Mercek'in yazı ölçeği bilinçli olarak 1,2 oranlıdır (§4); başlıklar boyutun yanında ağırlıkla (600–700) ve üstlerindeki boşlukla ayrılır. Hakkında başlığı R3 Ö9 gereği Yöntem'le aynı `--yazi-xl` boyutuna indirildi: daha büyük bir adım, yasaklı karşılama başlığına (hero) geri döner.
- **Mavi baskının mavi zemini (2026-12-14):** unslop, uygulamalarda zeminin bir renk olarak okunmamasını, rengin içerikte kalmasını önerir. Mavi baskı isteğe bağlı bir temadır ve dünyası (siyanotip) gereği mavidir; varsayılan değildir. Veri dolguları zeminin mavisinde kalır, kategori bilgisini açık renkli çerçeveler taşır; bütün kontrastlar `tests/unit/themes.test.ts` ile denetlenir.
- **`repeating-stripes-gradient` (canlı tarama tavsiye notu, 2026-12-13):** Hakkında Şekil 4'teki "Veri yok" örneği ve sahnedeki taramalı kutular `--tarama` desenini kullanır. Bu desen süs değildir; veri durumunu (veri yok, süper ağır element) renkten bağımsız kodlar (§6.1).

## Ek: Aşama 8 bileşenleri (2026-12-13)

- **Geçiş özeti:** Sol üstteki mercek açıklamasının altında, `--cizgi` renkli ince bir ayraçtan sonra iki satır (`--yazi-xs`, `--metin-ikincil`). Bütün komşularını değiştiren elementler küçük sembol düğmeleridir (`--yuzey` zemin, `--cizgi-guclu` çerçeve, üzerine gelince yalnızca zemin tonu değişir). Animasyon, solma ya da vurgu yoktur; özet bir sonraki mercek değişimine kadar durur. Sahne, açıklamanın ölçülen alt kenarının altına sığdırılır.
- **Komşuluk uyumu tablosu (Yöntem sayfası):** Renksiz; sayılar sağa yaslı, `tabular-nums`; yalnızca yatay `--cizgi` ayraçları. Isı haritası rengi kullanılmaz (okuma düzeni renksizdir).
- **Görünüm kontrolü (sağ üst):** Yalnızca yönelim pusulası ve yakınlaştırma. Hazır bakış düğmeleri tek yerdedir (alt çubuk, §6.2); aynı düğmenin iki kopyası bulunmaz.
