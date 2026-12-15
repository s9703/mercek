# AGENTS.md — Mercek

Bu dosya, bu depoda çalışan **bütün yapay zekâ ajanları** (Claude Code ve Google Antigravity) için ortak ve bağlayıcı kurallardır. Başka bir belgeyle çelişirse öncelik sırası şudur:

1. Kullanıcının o anki açık talimatı
2. Bu dosya (`AGENTS.md`)
3. `PRODUCT.md` (ne yapılacak), `DESIGN.md` (nasıl görünecek), `TERIMLER.md` (hangi kelimeler)
4. Aşama planları (`docs/plan/`)

Kod, değişken ve dosya adları İngilizcedir. Kullanıcıya görünen her metin, belgeler ve commit mesajları Türkçedir.

---

## 1. Proje özeti

**Mercek**, periyodik tabloyu tek bir sabit çizim olarak değil, aynı 118 elementin farklı "merceklerden" görüldüğü canlı bir sistem olarak sunan, tamamen Türkçe bir web sitesidir. Elementler ekranda kalıcı nesnelerdir; mercek değişince yeni konumlarına akarlar. Kullanıcı hangi elementlerin birlikte hareket ettiğini ve hangi komşulukların koptuğunu kendi gözüyle görür.

Varsayılan mercek 3B **Kuantum kulesi**dir: Janet sol basamak düzeni, s, p, d ve f blokları ayrı derinlik düzlemlerinde (derinlik = ℓ). Klasik periyodik tablo yalnızca isteğe bağlı bir karşılaştırma merceğidir (kullanıcı kararı, 2026-12-04).

Temel fikir: *Periyodik sistem, elementler arasındaki sıra ve benzerlik ilişkileridir; periyodik tablo bu sistemin bir izdüşümüdür.* Ayrıntılar `PRODUCT.md` içindedir.

Hedef kitle aynı anda hem lise öğrencisi hem kimya bilen biridir. Site tek bir teknik standartla çalışır (birimli değerler, durumlar ve kaynaklar her zaman görünür); öğrenciye yön veren sade açıklamalar, Hakkında sayfası ve geçiş özetidir. Ayrı siteler yapılmaz. (Öğrenci ↔ Teknik **Derinlik** ayarı 2026-12-13'te kaldırıldı.)

---

## 2. Değişmez kurallar (öncelik sırasıyla)

1. **Veri uydurmak yasaktır.** Ekranda görünen her bilimsel sayı, `pipeline/` tarafından belgelenmiş bir kaynaktan üretilmiş olmalıdır. Kaynağı bulunamayan değer boş bırakılır ve `status: "absent"` olarak işaretlenir. Hiçbir ajan "makul bir değer" tahmin edip yazamaz; bilmiyorsan dur ve kullanıcıya sor.
2. **Türkçe kusursuz olmalıdır.** Kurallar §5'te ve `TERIMLER.md` içindedir. Arayüz metinleri yalnızca `src/i18n/tr.ts` dosyasında yaşar; bileşenlerin içine metin gömülmez.
3. **118 kalıcı nesne.** Hiçbir mercekte, filtrede ya da katmanda bir element DOM'dan kaldırılmaz. Verisi olmayan element gizlenmez; "Veri yok" şeridine gider. Henüz keşfedilmemiş element (zaman filtresi) silinmez; yalnızca dış çizgiyle gösterilir.
4. **Tasarım `DESIGN.md` dışına çıkmaz.** Yeni renk, font, gölge, köşe yarıçapı ya da süre değeri koda doğrudan yazılmaz; önce `DESIGN.md` ve `src/styles/tokens.css` güncellenir.
5. **Kapsam `PRODUCT.md` içindeki v1'dir.** "v2" olarak işaretlenen hiçbir şey yapılmaz. Kapsam dışı bir fikir doğarsa `docs/FIKIRLER.md` dosyasına not edilir, uygulanmaz.
6. **Küçük adım, test, commit.** Her görev tek bir amaca hizmet eder, testleri geçer ve kendi commit'iyle biter. Testi geçmeyen iş "bitti" sayılmaz.
7. **Aynı anda tek yazar.** Kod dosyalarını yalnızca inşa rolündeki ajan değiştirir (bkz. §7). Denetim rolündeki ajan yalnızca `docs/review/` altına yazar.

---

## 3. Mimari

### 3.1 Teknoloji

- **Vite + React + TypeScript** (strict mod açık).
- **Stil: CSS Modules + tek merkezi `src/styles/tokens.css`.** Tailwind, shadcn/ui, hazır bileşen kitleri ve hazır tema paketleri kullanılmaz.
- **d3:** Yalnızca gerekli alt paketler (`d3-scale`, `d3-interpolate` vb.). `d3-force` yalnızca gerekirse, hafif çakışma önleyici olarak kullanılır; düzen hesaplamaz.
- **Hareket:** Kritik sönümlü (sıçramasız) yay animasyonu. Küçük bir yardımcı kütüphane (ör. `motion` içindeki `animate`) ya da tek dosyalık kendi yay fonksiyonumuz kullanılabilir; ikisi birden kullanılmaz.
- **Sahne HTML'dir, WebGL değildir.** 3B mercekler (Kuantum kulesi) kendi küçük perspektif izdüşümümüzle (`src/stage/projection.ts`) çizilir; sahnede three.js, WebGL ve CSS `preserve-3d` kullanılmaz. Gerekçe: 118 kutunun gerçek sayfa öğesi olması ekran okuyucuyu, klavyeyle gezinmeyi, Türkçe aramayı, keskin yazıyı ve testleri mümkün kılar. Üçüncü boyut yalnızca gerçek bir bilgiyi kodladığında kullanılır (`PRODUCT.md`).
- **Ayrı, küçük görseller Canvas veya WebGL ile çizilebilir** (kullanıcı kararı, 2026-12-13), ör. inceleme panelindeki 3B orbital bulutu. Koşullar: görselin yazılı bir karşılığı vardır (aynı bilgiyi veren metin veya erişilebilir açıklama); görsel ve kütüphanesi yalnızca görsel açılınca yüklenir, ana sayfanın yükünü büyütmez; `DESIGN.md` renk ve hareket kuralları aynen geçerlidir.
- **Backend yok.** Statik site. Veri, derleme öncesinde Python veri hattıyla üretilen JSON dosyalarından okunur.
- **Testler:** Vitest (birim), Playwright (ekran görüntüsü ve akış), pytest (veri).

### 3.2 Klasör yapısı

```
mercek/
├─ AGENTS.md  CLAUDE.md  PRODUCT.md  DESIGN.md  TERIMLER.md
├─ .agents/rules/            # Antigravity kuralları
├─ docs/
│  ├─ DURUM.md               # projenin anlık durumu (her aşama sonunda güncellenir)
│  ├─ KAYNAKLAR.md           # bilimsel kaynak kaydı
│  ├─ FIKIRLER.md            # kapsam dışı fikirler
│  ├─ plan/                  # aşama planları (ASAMA-1.md ...)
│  └─ review/                # denetim raporları (yalnızca denetçi yazar)
├─ pipeline/                 # Python veri hattı
│  ├─ sources/               # indirilen ham veriler (değiştirilmez)
│  ├─ curated/               # elle derlenmiş, kaynaklı veriler (ör. görelilik kartları, Türkçe adlar)
│  ├─ build_*.py
│  └─ tests/
├─ src/
│  ├─ data/                  # veri hattının ÜRETTİĞİ JSON'lar (elle düzenlenmez)
│  ├─ i18n/tr.ts             # bütün arayüz metinleri
│  ├─ styles/tokens.css      # bütün tasarım değerleri
│  ├─ lenses/                # her mercek: konum hesaplayıcı + açıklama
│  ├─ stage/                 # sahne: element kutuları + SVG katmanı + geçiş motoru
│  ├─ inspector/             # sağ inceleme paneli
│  ├─ controls/              # alt çubuk, arama, renk ve katman ayarları, mercek açıklaması
│  └─ lib/                   # format, Türkçe yardımcıları, yay animasyonu
└─ tests/                    # Vitest ve Playwright
```

### 3.3 Sahne ve çizim

- 118 element kutusu **HTML öğesidir**; `position: absolute` ile yerleşir ve **yalnızca `transform` (`translate3d(x, y, 0)` + perspektif için `scale`) ve `opacity`** ile hareket eder. Genişlik, yükseklik, `top`, `left`, `margin` animasyonu yasaktır; kutu boyutu yalnızca sığdırma değişince, geçiş başında bir kez yazılır.
- Kutular her zaman izleyiciye dönüktür (billboard); 3B'de yalnızca konumları, ölçekleri ve derinlik sıraları (`z-index`) değişir.
- Komşuluk çizgileri, eksenler, kılavuzlar ve 3B blok düzlemleri kutuların **altındaki tek bir SVG katmanında**, aynı izdüşümle çizilir.
- Her mercek, `(element) → {x, y, depth}` döndüren saf bir konum fonksiyonudur (düz merceklerde `depth = 0`). Sahne mercekten habersizdir; yalnızca hedef koordinatlara ve kameraya (`yaw`, `pitch`, `distance`) gider. Mercek değişince kamera da aynı yayla hedef bakışa geçer.
- **Ad çakışması:** Veride `z` atom numarasıdır; 3B derinlik koordinatının adı her yerde `depth`tir.
- Seçili element, katman ve filtreler mercek değişince korunur.

### 3.4 Hareket kuralları

- Mercek geçişi: kritik sönümlü yay, toplam süre yaklaşık 450–650 ms. Mesafeye göre en fazla 120 ms'lik kademeli gecikme olabilir. Sıçrama (overshoot) yoktur.
- Üzerine gelince büyüme, zıplama, parlama yoktur. Yalnızca çerçeve veya zemin tonu değişir (≈120 ms).
- `prefers-reduced-motion` açıksa geçişler yaklaşık 150 ms'lik solma ya da anında konum değişimidir.
- Hedef: orta seviye bir dizüstü bilgisayarda geçiş ve döndürme sırasında 60 fps. Animasyon karesinde React yeniden çizimi yapılmaz; konumlar `requestAnimationFrame` içinde doğrudan DOM'a yazılır.

### 3.5 Klavye

| Tuş | İşlev |
|---|---|
| `1` `2` `3` `4` `5` | Mercek değiştir (Kuantum kulesi, Özellik uzayı, Benzerlik haritası, Klasik, Kimyasal hatlar) |
| Sürükleme (fare veya dokunma) | Kuantum kulesini döndür |
| Harfle yazmaya başlamak veya `/` | Aramayı aç |
| Arama açıkken rakam | Atom numarasıyla ara (rakamlar yalnızca arama kutusu açıkken arama yapar) |
| Ok tuşları | Odağı ekranda o yöndeki en yakın elemente taşı (3B'de izdüşüme göre) |
| `Enter` | İnceleme panelini aç |
| `Esc` | Paneli veya aramayı kapat |
| `Shift` + tık | Seçili elementi başka bir elementle karşılaştır |
| `?` | Kısayol listesini göster |

---

## 4. Veri kuralları

### 4.1 Akış

`pipeline/sources/` (ham, indirilen) → `pipeline/build_*.py` → `src/data/*.json` (üretilmiş) → arayüz.

`src/data/` altındaki dosyalar **asla elle düzenlenmez**. Değişiklik gerekiyorsa betik veya `pipeline/curated/` değiştirilir ve veri hattı yeniden çalıştırılır.

### 4.2 Değer şeması

Her bilimsel değer bu yapıda tutulur:

```json
{
  "value": 2.54,
  "unit": null,
  "status": "measured",
  "source": "mendeleev:en_pauling",
  "note": null
}
```

`status` alanı yalnızca şu değerleri alabilir:

- `measured`: deneysel ölçüm
- `calculated`: kuramsal hesap veya model sonucu (arayüzde "hesap" etiketiyle gösterilir)
- `estimated`: tahmini veya ekstrapolasyon değer (varsayılan olarak gizlidir, "tahminleri göster" anahtarıyla açılır)
- `absent`: veri yok. `note` alanına nedeni yazılır: `not_measured` (ölçülmemiş), `undefined` (tanımsız, ör. soy gazların Pauling elektronegatifliği) veya `unknown` (bilinmiyor).

`source` alanı `src/data/sources.json` içindeki bir kimliğe işaret eder. O kayıtta ad, sürüm veya erişim tarihi, URL ve lisans bulunur.

### 4.3 Kaynaklar (v1)

- **PubChem Periodic Table** (makine tarafından okunabilir JSON veya CSV): temel özellikler.
- **mendeleev** Python paketi ve `mendeleev-data` (MIT): elektronegatiflik ölçekleri, yarıçaplar, izotoplar, keşif yılı, Mendeleev ve Glawe numaraları.
- **ElementEmbeddings** (MIT): benzerlik haritası için element vektörleri (Magpie varsayılan, Mat2Vec seçenek).
- **Görelilik vaka kartları:** `pipeline/curated/relativity_cards.json`. Her iddia bir DOI'ye bağlanır. Kaynaklar `docs/KAYNAKLAR.md` içindedir; doğrulanmamış kaynak arayüze girmez.
- **Türkçe element adları:** `pipeline/curated/names_tr.csv`. Kurallar `TERIMLER.md` içindedir.

Lisans ve kullanım koşulları her kaynak için `sources.json` içine yazılır. Lisansı belirsiz kaynak kullanılmaz.

**Açık lisansı olmayan hakemli makaleler** (kullanıcı kararı, 2026-12-13): Herkesin ücretsiz okuyabildiği hakemli bir makaleden sayı veya iddia alınabilir. Kaydında DOI, sayfa (veya tablo/bölüm) ve sayının geçtiği birebir alıntı bulunur; makalenin tam metni depoya konmaz. Kullanıcının indirip verdiği kopyalar da depoya konmaz. Açık lisanslı makalelerde olduğu gibi alıntı otomatik denetlenemediği için bu değerler bilim denetiminde (R2) ayrıca kontrol edilir.

**Yalnızca özeti açık makaleler** (kullanıcı kararı, 2026-12-15): Tam metni ücretli olsa da yayıncı sayfasında veya bir dizinde herkese açık olan özet, ücretsiz okunabilir kaynak sayılır. Sayı yalnızca özette geçiyorsa alınabilir; kayıtta yer "Özet" olarak yazılır, `sources.json` lisans notunda tam metnin okunmadığı belirtilir ve değer R2'de ayrıca kontrol edilir.

### 4.4 Hesaplama kuralları

- **Klasik düzen:** Grup ve periyot verisinden hesaplanır. 3. grup için üç seçenek bulunur: varsayılan (IUPAC'ın yayımladığı güncel tablodaki gösterim, derleme sırasında doğrulanır), La–Ac ve Lu–Lr.
- **Janet (sol basamak) düzeni:** Elektron dizilim kuralından (n+l) algoritmayla hesaplanır, elle konum yazılmaz. Testler bilinen konumları doğrular: He, Be'nin üstünde, s-bloğunda; bloklar soldan sağa f, d, p, s.
- **Kuantum kulesi:** Janet düzeninden (`layouts.json` → `janet`) tarayıcıda saf fonksiyonla türetilir (`src/lenses/tower.ts`): satır n + ℓ, yatay Janet sütunu, derinlik ℓ. Yeni konum verisi yazılmaz. Konumlar ideal (Madelung) dolum sırasına göredir; gerçek dizilimi sapan elementler `elements.json`'daki dizilimden hesaplanır (şu an 20 element) ve arayüzde işaretlenir. Vitest bunu ve blok/satır kontrol noktalarını doğrular.
- **Benzerlik haritası:** Element vektörleri UMAP ile 2 boyuta indirgenir. Rastgelelik tohumu sabittir. Kutuların çakışması Python'da çözülür, böylece her çalıştırmada aynı sonuç çıkar.
- **Komşuluklar:** Benzerlik haritasında komşular 2B harita üzerinden değil, **orijinal çok boyutlu vektör uzayında** hesaplanır; 2B izdüşüm mesafeleri bozar. Klasik ve Kuantum kulesinde komşu, ızgara bitişiğidir (kulede Janet ızgarası). Özellik uzayında komşular, seçili eksenlerin standartlaştırılmış değerleriyle tarayıcıda hesaplanır.
- **Görelilik ısı haritası v2'dir.** v1'de yalnızca vaka kartları vardır (hedef Au, Hg, Og, Cn; arayüze yalnızca kaynağı doğrulananlar girer, bkz. `docs/DURUM.md`).

### 4.5 Veri testleri (pytest) en az şunları denetler

- Tam olarak 118 element var, Z değerleri 1–118, benzersiz.
- Her değerin `status` ve `source` alanı geçerli; `absent` dışındaki değerlerin birimi tanımlı (birimsiz büyüklükler açıkça `null`).
- Janet ve Klasik konumlarında çakışma yok; bilinen kontrol noktaları doğru.
- Görelilik kartlarındaki her sayı, karttaki kaynakla birlikte kayıtlı.
- Türkçe adlar listesinde 118 kayıt var ve her birinin kaynağı belirtilmiş.

---

## 5. Türkçe kuralları (kod düzeyi)

- `<html lang="tr">` zorunludur. CSS `text-transform` ve tireleme (`hyphens`) bu sayede Türkçe kurallarla çalışır.
- JavaScript'te `toUpperCase()` / `toLowerCase()` Türkçe metinde **kullanılmaz**. Bunun yerine `toLocaleUpperCase('tr-TR')` kullanan `lib/tr.ts` yardımcıları kullanılır (aksi hâlde "i" harfi "I" olur).
- Sıralama `Intl.Collator('tr')` ile yapılır.
- Sayılar `Intl.NumberFormat('tr-TR')` ile biçimlenir: ondalık ayırıcı virgül, binlik ayırıcı nokta (2,54; 1.234,5). Bilimsel gösterim: `6,02 × 10²³`.
- Yüzde işareti sayıdan önce gelir: `%45`.
- Sayı ile birim arasında bölünmez boşluk kullanılır: `146 pm`, `1.064 °C`.
- **Element sembolüne ek getirilmez.** Ek gerekiyorsa sembol yerine ad kullanılır ("Au'nun" değil, "altının").
- Başlıklarda İngilizce tarzı her kelimesi büyük harfli yazım kullanılmaz; Türkçenin olağan yazımı uygulanır.
- Bütün terimler `TERIMLER.md` sözlüğünden gelir. Sözlükte olmayan bir terim gerekiyorsa önce sözlüğe eklenir.
- Ünlem, emoji, "Hadi keşfedelim" tarzı pazarlama dili ve kullanıcıya "sen" diye seslenen samimi ton kullanılmaz. Ton bilimsel, sakin ve doğrudandır.

---

## 6. Anti-slop yasakları (özet)

Ayrıntılı liste `DESIGN.md` içindedir. Kısaca şunlar yasaktır:

- Mor, mavi-mor ya da camgöbeği gradyanlar; neon parıltılar; renkli gölgeler; cam efekti (glassmorphism).
- Inter, Roboto, Arial, Open Sans, Space Grotesk, Geist, Instrument Serif; "teknik dursun" diye monospace font.
- Karşılama başlığı (hero), rozet, "1-2-3" adımları, istatistik bantları, ikonlu özdeş kart ızgaraları.
- Her şeyi karta koymak, iç içe kartlar, kartların kenarında renkli şeritler.
- Orta noktayla ayrılmış etiket dizileri ("A · B · C"), her başlığın üstünde büyük harfli küçük etiket.
- Üzerine gelince büyüyen veya zıplayan kutular, sıçrayan animasyonlar, sayfanın her yerine dağılmış efektler.
- Emoji ikonlar; anlamsız dekoratif grafikler.
- Bilgi taşımayan renk. **Arayüz renksizdir; renk yalnızca veriyi kodlar.**

Her aşamanın sonunda `npx impeccable detect src/` çalıştırılır; bulgular sıfırlanmadan veya gerekçesiyle `DESIGN.md` içine istisna olarak yazılmadan aşama kapanmaz.

---

## 7. Çalışma düzeni ve roller

| Rol | Araç ve model | Yazma yetkisi |
|---|---|---|
| **Planlayıcı ve aşama kapanışı** | Claude Code (model ve düşünme seviyesini kullanıcı seçer) | `docs/plan/`, `docs/DURUM.md` |
| **İnşa** | Claude Code | Bütün kod, testler, `pipeline/`, belgeler |
| **Denetçi** | Antigravity, Gemini 4 Neon (High) | **Yalnızca** `docs/review/` |

- İki ajan aynı anda çalışmaz. Aralarındaki iletişim yalnızca dosyalar ve git commit'leri üzerinden olur.
- Her yeni oturum işe `docs/DURUM.md` dosyasını okuyarak başlar.
- Denetçinin raporu bir öneridir; inşa rolü her maddeye `docs/review/` içindeki rapora "uygulandı", "reddedildi (gerekçe)" veya "ertelendi" diye yanıt yazar.
- Antigravity kotası bittiğinde denetim, Claude Code'da **yeni bir oturumda** aynı denetim prompt'u kullanılarak yapılır.
- Büyük bir aşamaya başlamadan önce kısa bir yazılı plan (`docs/plan/ASAMA-N.md`, §7.1 şablonu) yeterlidir; plan modu zorunlu değildir.

**Denetim takvimi** (kullanıcı kararı, 2026-12-13; her aşamada her denetim yapılmaz):

- **Bilim denetimi (R2):** Arayüze yeni bilimsel veri veya yeni kaynak giren her aşamadan sonra.
- **Görsel ve Türkçe denetim (R3, R4):** Kilometre taşlarında: Aşama 5 bittikten sonra (inceleme paneli dahil, önceki aşamaların görünümü de kapsanır) ve yayından önce.
- **Plan eleştirisi (R1) ve ikinci görüş (R5):** İsteğe bağlı; kullanıcı isterse ya da aynı sorunda iki kez takılınırsa.

### 7.1 Aşama planı şablonu (`docs/plan/ASAMA-N.md`)

```
# Aşama N — <ad>
## Amaç (2–3 cümle)
## Okunan belgeler
## Görevler (her biri tek commit)
- [ ] G1: ... | Dosyalar: ... | Test: ...
## Kabul kriterleri (gözle ve testle doğrulanabilir)
## Riskler ve açık sorular
## Kapsam dışı (bu aşamada yapılmayacaklar)
```

### 7.2 Denetim raporu şablonu (`docs/review/ASAMA-N-<tür>.md`)

```
# Denetim — Aşama N — <plan | bilim | görsel | Türkçe | ikinci görüş>
Model ve ayar: ...   Tarih: ...
## Kritik (düzeltilmeden ilerlenmez)
## Önemli
## Küçük
Her madde: Sorun → Kanıt (dosya:satır, ekran görüntüsü veya kaynak) → Öneri
## İnşa rolünün yanıtları
```

---

## 8. "Bitti" tanımı

Bir görev ancak şu koşulların hepsi sağlanınca bitmiş sayılır:

- `npm run verify` (lint, Vitest, derleme, kalıp taraması, pytest, Playwright) hatasız geçer. Playwright'taki axe-core taraması (`tests/e2e/a11y.spec.ts`) WCAG A/AA ihlali bulmaz.
- Değişiklik görsel bir şeyse, Playwright ekran görüntüleri 1440×900 ve 1280×720 boyutlarında alınmış ve `DESIGN.md` ile karşılaştırılmıştır.
- Yeni arayüz metni `src/i18n/tr.ts` içindedir ve `TERIMLER.md` ile uyumludur.
- `npx impeccable detect src/` yeni bulgu üretmez.
- Türkçe bir commit mesajıyla commit edilmiştir.
- `docs/DURUM.md` güncellenmiştir.

---

## 9. Komutlar (kurulumda tanımlanır)

| Komut | İşlev |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Üretim derlemesi |
| `npm run test` | Vitest |
| `npm run test:e2e` | Playwright akış testleri, ardından tek başına akıcılık ölçümü (`tests/perf/`) |
| `npm run shots` | Standart ekran görüntülerini `docs/shots/` altına alır |
| `npm run lint` | ESLint ve TypeScript kontrolü |
| `npm run data` | Veri hattını çalıştırır ve `src/data/` dosyalarını üretir |
| `npm run test:data` | pytest veri testleri |
| `npm run check:slop` | `npx impeccable detect src/` |
| `npm run verify` | Lint, Vitest, derleme, kalıp taraması, pytest ve Playwright (erişilebilirlik taraması dahil) art arda; "doğrulandı" demeden önce çalıştırılır |
| `npm run build:pages` | `/mercek/` taban yoluyla derleme (`dist-pages/`, GitHub Pages) |
| `npm run test:pages` | Alt yolda yayın denemesi (Playwright, Pages benzeri yerel sunucu) |
