# Aşama 2 — Sahne, Klasik mercek ve görsel yön seçimi

## Amaç

Mercek'in mercekten bağımsız sahne altyapısını (118 kalıcı HTML kutusu + altta tek SVG katmanı), 18/32 sütunlu ve üç 3. grup seçenekli Klasik merceğini, sol alt köşe kontrolünü, Türkçe duyarlı aramayı ve tam klavye gezintisini kurmak. İki aday görsel yön (C ve A′) ile iki açık lisanslı font adayını aynı gerçek veri üzerinde çizip yön seçim matrisi ekran görüntülerini üreterek kullanıcının seçim yapmasını sağlamak.

## Okunan belgeler

`AGENTS.md` (§2, §3, §5, §6, §7, §8), `PRODUCT.md`, `DESIGN.md` (tamamı), `TERIMLER.md`, `docs/DURUM.md`, `docs/plan/ASAMA-1.md`, `prompts/02-iskelet-klasik-yon-secimi.md`, `src/styles/tokens.css`, `src/i18n/tr.ts`, `src/lib/tr.ts`.

---

## Tasarım ve mimari kararlar

### M1. Veri katmanı (`src/lib/data.ts`)

- `src/data/elements.json`, `src/data/layouts.json` ve `src/data/properties.json` sıkı TypeScript tipleriyle içe aktarılır; bileşenler ham JSON yapısına doğrudan bağımlı olmaz.
- 118 element `Z = 1..118` sırasıyla sabit bir dizi olarak tutulur; hiçbir filtre veya aramada diziden çıkarılmaz (`AGENTS.md` §2.3).

### M2. Sahne ve konum motoru (`src/stage/`)

- **Mercekten bağımsızlık (`AGENTS.md` §3.3):** Sahne (`Stage.tsx`), yalnızca hedef konum haritasını (`z → {col, row, x, y}`), ızgara boyutlarını (`cols`, `rows`) ve isteğe bağlı SVG kılavuz/yer tutucu bilgisini alır; Klasik veya başka bir merceğin kurallarını bilmez.
- **118 kalıcı HTML öğesi (`ElementTile.tsx`):** Her element `<button type="button">` olarak `position: absolute` yerleşir ve yalnızca `transform: translate3d(x, y, 0)` ile konumlanır. Genişlik/yükseklik/top/left animasyonu yapılmaz.
- **Duyarlı ölçülendirme (`ResizeObserver`):** Sahne, kapsayıcı boyutundan hücre genişliğini, yüksekliğini ve başlangıç ofsetini hesaplar; sol alt köşe kontrolü için alt boşluk ayrıldığından kontrol hiçbir zaman element kutularının üstüne binmez.
- **Tek SVG katmanı (`StageSvg.tsx`):** 118 kutunun hemen altında `aria-hidden="true"` tek `<svg>` yaşar: grup (1–18 / 1–32) ve periyot (1–7) eksen etiketleri, `classic18_iupac` için `57–71` ve `89–103` yer tutucu çerçeveleri ve lantanit/aktinit satır ayırıcı çizgisi burada çizilir.
- **Ekran okuyucu duyuruları:** Mercek seçeneği, sütun sayısı veya derinlik değişince `aria-live="polite"` bölgesinden kısa Türkçe duyuru yapılır (`DESIGN.md` §8).

### M3. Element kutusu (`src/stage/ElementTile.tsx`)

- **Öğrenci modu:** Atom numarası (`tabular-nums`), kalın sembol, Türkçe element adı.
- **Teknik modu:** Atom numarası, sağ üstte seçili özelliğin Türkçe biçimli değeri (Aşama 2'de örnek olarak Pauling elektronegatifliği; değer yoksa `—`), kalın sembol, Türkçe element adı.
- **32 sütun / dar kutu uyumu:** Kutu genişliği 54 px altına indiğinde uzun Türkçe adların taşmasını önlemek için ad görsel olarak gizlenir; `aria-label` her zaman tam erişilebilir adı taşır (`"Demir, atom numarası 26, geçiş metali"`).
- **Durumlar (`DESIGN.md` §6.1):** Normal (kategori pigment tonu), hover (120 ms yalnızca zemin/çerçeve tonu; büyüme/zıplama yok), klavye odağı (`:focus-visible`, `2px solid var(--odak)`), seçili (`2px solid var(--odak)`), sönük (arama dışı: şeffaf zemin, dış çizgi, düşük opaklık), tahmini (kesikli çerçeve), veri yok (Teknik modda nötr/sade değer göstergesi), süper ağır (Z ≥ 104, `superheavy` bayrağı: kategori tonu üzerine ince diyagonal tarama).

### M4. Klasik mercek (`src/lenses/classic.ts`)

- `layouts.json` içindeki `classic18_iupac`, `classic18_la_ac`, `classic18_lu_lr`, `classic32_la_ac`, `classic32_lu_lr` düzenlerini okur.
- **32 sütun + IUPAC kuralı (kullanıcı kararı, `ASAMA-1.md`):** 32 sütun açıkken 3. grup `IUPAC` seçiliyse `classic32_lu_lr` gösterilir ve köşe kontrolünde kısa, sakin bir not (`"32 sütunda Lu–Lr kullanılır."`) görünür.

### M5. Köşe kontrolü ve arama (`src/controls/`)

- **Köşe kontrolü (`CornerControl.tsx`):** Sol altta sabit, tamamen nötr token'larla. Yalnızca etkin mercek (`1 Klasik`) bölmeli seçici olarak görünür; yapılmamış mercekler için boş düğme veya "yakında" etiketi konmaz. İkincil satırda `18 sütun / 32 sütun`, `IUPAC / La–Ac / Lu–Lr` ve `Öğrenci / Teknik` seçicileri bulunur.
- **Arama (`SearchBar.tsx`):** Sağ üstte sade tetikleyici; harfle yazmaya başlamak (Türkçe harfler dahil) veya `/` aramayı açıp odaklar. Türkçe ad (`trLower`), sembol (`trLower`) ve arama açıkken atom numarasıyla eşler (`İ`/`i` ve `I`/`ı` doğru çalışır). Eşleşmeyen elementler DOM'dan silinmeden sönükleşir; `Esc` aramayı temizleyip kapatır, `Enter` ilk eşleşen elemente odaklanır/seçer.

### M6. Klavye gezintisi (`src/stage/navigation.ts`)

- Ok tuşları (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`), odaktaki elementten o yöndeki en yakın dolu hücreye taşır (boş grup aralıklarını ve ana tablo ↔ f-bloğu boşluğunu doğal biçimde atlar).
- `D` (arama odaklı değilken): Öğrenci ↔ Teknik değiştirir.
- `Enter` / `Space`: Odaktaki elementi seçer veya seçimi kaldırır.
- `Esc`: Açıksa aramayı, değilse seçimi kapatır.

### M7. Tasarım token'ları ve açık lisanslı fontlar

- `DESIGN.md` ve `src/styles/tokens.css` aynı anda güncellenir: modüler yazı ölçeği (1,2 oranı), köşe yarıçapları (kutularda 3 px, panellerde 6 px), süreler (`120ms`), 10 mat mineral pigment kategorisi (Yön C ve Yön A′ için ayrı ayrı WCAG 2.2 AA ≥ 4,5:1 metin ve ≥ 3:1 çerçeve kontrastıyla doğrulanmış) ve süper ağır tarama token'ı.
- İki OFL font adayı (`Atkinson Hyperlegible Next` ve `Source Sans 3`) `latin` + `latin-ext` (tam Türkçe `ç ğ ı İ ö ş ü` desteği ve `tabular-nums`) alt kümeleriyle `public/fonts/` altından yerel servis edilir; URL parametresiyle (`?yon=c|a&font=atkinson|source&derinlik=ogrenci|teknik&karsilastir=font`) yön ve font matrisi üretilir.

---

## Görevler (her biri tek commit)

- [x] **G1: Plan, yerel OFL fontlar ve tasarım token'ları.** `docs/plan/ASAMA-2.md`, `public/fonts/` (`Atkinson Hyperlegible Next` + `Source Sans 3` WOFF2 + OFL lisansları), `DESIGN.md` token tabloları, `src/styles/tokens.css`, `src/styles/fonts.css`, `src/styles/global.css`, `src/i18n/tr.ts`. | Test: `lint`, `test`, `build`
- [x] **G2: Veri katmanı, Klasik mercek ve sahne.** `src/lib/data.ts`, `src/lenses/classic.ts`, `src/stage/navigation.ts`, `src/stage/StageSvg.tsx`, `src/stage/ElementTile.tsx`, `src/stage/Stage.tsx` ve CSS Modülleri. | Test: Vitest birim testleri (Klasik 18/32 + IUPAC→Lu–Lr kuralı, ızgara ok tuşu gezintisi, Türkçe arama eşleme)
- [x] **G3: Köşe kontrolü, arama ve uygulama bütünleştirmesi.** `src/controls/CornerControl.tsx`, `src/controls/SearchBar.tsx`, `src/controls/FontCompare.tsx` (font karşılaştırma görünümü), `src/App.tsx`. | Test: `lint`, `test`, `build`, `check:slop`
- [x] **G4: Playwright akış testleri ve yön seçim matrisi.** `tests/e2e/classic.spec.ts`, `tests/shots/yon-secimi.spec.ts`, `tests/shots/shots.spec.ts`; `docs/shots/yon-secimi/` altına 5 matris görüntüsü ve `docs/shots/ana-*.png`. | Test: `test:e2e`, `shots`, görsel inceleme, canlı sunucuda `impeccable detect` (0 bulgu, 0 uyarı)
- [x] **G5: Kullanıcı yön ve font seçimi sonrası kesinleştirme.** (2026-12-04: C + Atkinson; seçim 3B deneme üzerinde yapıldı, `docs/plan/DENEME-3B.md`.) *(Kullanıcı C / A′ ve font kararını verdikten sonra uygulanır.)* `DESIGN.md` "Seçilen yön" bölümü doldurulur, kaybeden yön ve font silinir, `docs/DURUM.md` güncellenir.

---

## Kabul kriterleri

1. Klasik mercek, 3. grubun üç seçeneği (`IUPAC`, `La–Ac`, `Lu–Lr`) ve `18 / 32` sütun anahtarıyla (IUPAC + 32 sütunda Lu–Lr notuyla) hatasız çalışır.
2. 118 elementin tamamı DOM'da kalıcıdır, yalnızca `transform: translate3d` ile yerleşir; arama dışı kalanlar gizlenmez, sönükleşir.
3. Bütün etkileşimler (ok tuşları, `/` veya harfle arama, `D` ile derinlik, `Enter`, `Esc`, kontroller) klavyeyle çalışır ve görünür odak taşır.
4. WCAG 2.2 AA kontrastı (`≥ 4,5:1` metin, `≥ 3:1` çerçeve/arayüz) bütün kategori yüzeylerinde ve iki aday yönde sağlanır.
5. `DESIGN.md` §9 yasak listesinden hiçbir şey yoktur; `npm run check:slop` ve canlı sayfa taraması temizdir.
6. `docs/shots/yon-secimi/` altında 5 matris ekran görüntüsü (1440×900) üretilmiş ve gözle kontrol edilmiştir.
7. Kullanıcı seçiminden sonra kaybeden yön/font kaldırılır, `DESIGN.md` ve `docs/DURUM.md` güncellenir.

---

## Riskler ve açık sorular

1. **Dar ekran (1280×720) ve 32 sütun metin sığması:** 18 sütunda `Rutherfordiyum` gibi 14 harfli Türkçe adlar dar kutularda sığdırılmalı (`ellipsis` + tam erişilebilir ad); 32 sütunda adlar görsel olarak gizlenip yalnızca atom numarası, sembol ve (Teknik modda) değer gösterilmeli.
2. **Köşe kontrolü ile f-bloğu çakışması:** Sol alt köşe kontrolü alt boşluk ayrılarak konumlandırılır; 1440×900 ve 1280×720 ekran görüntülerinde hiçbir elementin kapanmadığı doğrulanır.
3. **Font karşılaştırması:** İki aday font (`Atkinson Hyperlegible Next` ve `Source Sans 3`) OFL lisanslıdır ve `latin` + `latin-ext` alt kümeleriyle Türkçe `Iğdır, İş, Şişli, ağ, Ğ` karakterlerini ve `tabular-nums` rakamlarını tam destekler.

---

## Kapsam dışı (bu aşamada yapılmayacaklar)

- Janet, Özellik uzayı ve Benzerlik haritası mercekleri ile yay geçiş motoru (Aşama 3–4).
- Renk katmanı seçicisi (blok/özellik ısı haritası), Zaman kaydırıcısı ve Görelilik katmanı (Aşama 3 ve 5).
- Sağdan açılan inceleme çekmecesi ve komşuluk çizgileri (Aşama 5).
- Yöntem ve kaynaklar sayfası (Aşama 6).
- Yapılmamış mercekler için devre dışı düğme veya "yakında" etiketi.
