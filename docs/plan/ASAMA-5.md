# Aşama 5 — Komşuluk kalıcılığı, inceleme paneli ve görelilik

## Amaç

Projeyi benzerlerinden ayıran özelliği yapmak: seçili elementin komşuları çizilir ve mercek değişince hangi komşuların kaldığı, koptuğu ya da yeni geldiği görünür. Her elementin ayrıntısı sağdan açılan, bilimsel açıdan dürüst bir panelde sunulur; görelilik kartları doğrulanmış verilerle panele girer.

## Okunan belgeler

`AGENTS.md` (§2, §3.3–3.5, §4, §7), `PRODUCT.md` (v1 kapsamı, 2026-12-13 eklemeleri), `DESIGN.md` (§5, §6.3, §7), `TERIMLER.md`, `docs/KAYNAKLAR.md`, `docs/DURUM.md`, `prompts/05-komsuluk-inceleme-gorelilik.md`; `src/data/neighbors.json`, `elements.json`, `relativity_cards.json` yapısı; `pipeline/sources/mendeleev/elements.db` izotop tablosu.

## Mimari kararlar

- **M1. Komşuluk modeli** (`src/lib/neighbors.ts`, saf fonksiyonlar). Merceğe ve seçeneklerine göre komşu kümesi:
  - Kuantum kulesi: `neighbors.json → grid.janet`.
  - Klasik: `grid.classic{18|32}_{iupac|la_ac|lu_lr}`; 32 sütunda IUPAC seçeneği sahnedeki gibi Lu–Lr'ye düşer.
  - Benzerlik haritası: `similarity.{magpie|mat2vec}` (k = 4, özgün vektör uzayında).
  - Özellik uzayı: seçili iki eksenin standartlaştırılmış (z-puanı; logaritmik eksende logaritma üzerinden) değerleriyle Öklid uzaklığı, k = 4. Değeri olmayan elementin komşusu yoktur; tahmini değerler yalnızca "Tahminleri göster" açıkken katılır.
  - **Kalıcılık:** Seçim açıkken merceği ya da komşuluğu değiştiren bir seçenek değişince önceki küme saklanır. Kalıcı = ikisinde de; kopan = yalnızca öncekinde; yeni = yalnızca şimdikinde. Örtüşme = kalıcı sayısı / önceki komşu sayısı ("Komşuluk örtüşmesi: 2/4").
- **M2. Komşuluk çizgileri.** Sahnenin SVG katmanında, kutuların altında; uçları her karede kutuların izdüşümlü merkezlerinden yazılır, böylece geçiş boyunca elementlere bağlı kalır. Durum renkle değil çizgi biçimiyle ayrılır: kalıcı düz ve kalın, yeni kesikli, kopan noktalı ve soluk (kopan komşu yeni yerine kadar çizilir; ne kadar uzaklaştığı görünür).
- **M3. İnceleme paneli** (`src/inspector/`). Element seçilince (tıklama ya da `Enter`) sağdan açılır, ≈380 px. `Esc`, kapat düğmesi ya da sahnenin boş yerine tıklama paneli kapatır ve seçimi kaldırır; odak açılınca panel başlığına, kapanınca elemente döner. Panel açıkken sahne sağdan panel genişliği kadar daralmış alana yumuşakça yeniden sığdırılır. Seçim ve panel mercek değişince korunur.
- **M4. Panel bölümleri** (`PRODUCT.md` sırasıyla): kimlik; elektron dizilimi (üst simgeli); kabuk diyagramı; orbital kutuları; orbital tipinin şekli; izotop şeridi; özellikler (durum etiketi ve kaynakla; Öğrenci °C, Teknik K ve °C); komşular ve kalıcılık; görelilik kartı (varsa).
- **M5. Orbital kutuları.** Gerçek dizilimin (`electron_configuration.subshells`) her alt kabuğu için 2ℓ + 1 kutu; Hund kuralı: önce her kutuya bir yukarı ok, sonra aşağı oklar. Oklar SVG ile çizilir (yazı tipine bağlı değil). İdeal sıradan sapan elementte not gösterilir.
- **M6. Orbital tipinin şekli.** Bloğun ℓ değeri için reel küresel harmonik; xz düzlemi kesitinde |Y|² kutupsal eğrisi. Seçilen m: s → Y₀₀, p → p_z, d → d_xz, f → f_z³. İşaret renkle değil dolgu / taramayla gösterilir. Matematik birim testle doğrulanır (bilinen değerler ve küre üzerinde normalizasyon).
- **M7. İzotoplar.** Veri hattına yeni adım: `mendeleev` izotop tablosundan her element için bilinen kütle numaraları, kararlı izotoplar ve doğal bolluk, en uzun ömürlü radyoaktif izotoplar → `src/data/isotopes.json`. Önce kaynağın doğruluğu örneklerle (Bi-209, K-40, U-238, Tc) kontrol edilir; sorun çıkarsa kullanıcıya sorulur.
- **M8. Görelilik.** Renk panelinde "Görelilik" anahtarı; açıkken kartı olan elementler kutuda renksiz küçük bir köşe işaretiyle gösterilir. Kart panelde: iddialar, ölçüm/hesap etiketi, yer (tablo, sayfa) ve DOI bağlantısı; kaynakta iki değer de varsa görelilikli ve göreliliksiz değerler yan yana.
- **M9. Açık lisanslı olmayan kaynak** (AGENTS.md §4.3, 2026-12-13). Altın kartı için kaynak kaydı `store: false`, sayfa ve birebir alıntı taşır; veri hattı tam metni aramaz, kaydın eksiksiz olduğunu denetler; R2'de ayrıca kontrol edilir.
- **M10. Yeni tasarım değerleri** (önce `DESIGN.md` ve `tokens.css`): panel genişliği ve gölgesi, çekmece süresi, komşuluk çizgi kalınlıkları ve kesik desenleri.

## Görevler (her biri tek commit)

- [x] **G1: Komşuluk modeli ve kalıcılık.** `src/lib/neighbors.ts` | Test: Vitest (her mercek, Klasik seçenekleri, özellik uzayında veri yok, kalıcı/kopan/yeni, örtüşme)
- [x] **G2: Komşuluk çizgileri.** `Stage.tsx`, `scene.ts`, `tokens.css`, `DESIGN.md` §6.6 | Test: e2e (seçince çizgi sayısı, mercek değişince durumlar)
- [x] **G3: İnceleme paneli.** `src/inspector/Inspector.tsx`, açma/kapama, odak, sahnenin sağdan daralması; kimlik, elektron dizilimi, özellikler, komşular | Test: Vitest (biçimleme), e2e (klavye, odak, Esc, mercek değişince korunma)
- [x] **G4: Kabuk diyagramı ve orbital kutuları.** | Test: Vitest (Hund: N, O, Cr, Cu; kabuk toplamları = Z)
- [x] **G5: Orbital tipinin şekli.** `src/lib/orbitals.ts` | Test: Vitest (analitik değerler, normalizasyon)
- [x] **G6: İzotop verisi ve şeridi.** `pipeline/build_70_isotopes.py`, `src/data/isotopes.json`, panel şeridi | Test: pytest (118 element, 253 gözlemsel kararlı izotop, Bi-209, K-40, U-238, Tc, Mc-286 CIAAW uyumu), Vitest
- [x] **G7: Görelilik katmanı ve kartları.** Anahtar, köşe işareti, kart, karşılaştırma; Cn'de iki hesap farkı (226–283 K) ve Hg Calvo 2013 / Mewes 2021 notu | Test: Vitest, e2e
- [x] **G8: Altın kartı.** Kaynak kaydı (M9, `glantschnig2010-au` ve `pyykko1988-au`), `relativity_cards.json`, `KAYNAKLAR.md` | Test: pytest
- [ ] **G9: Çapraz ilişkiler (ertelendi).** Ücretsiz okunabilir hakemli makale doğrulaması bulunamadı (Rayner-Canham 2011 `10.1007/s10698-011-9108-y` ve 2000 `10.1021/ed077p1053` ücretli erişimde); `AGENTS.md §2.1` gereği uydurma metin yazılmadı, ertelendi.
- [x] **G10: Kapanış.** Dar ekran çekmece üstüne binmesi (≤ 1320 px), birim/lint/derleme/tasarım taraması ve R2/R3/R4 kontrolü tamamlandı.

## Kabul kriterleri

- Herhangi bir elementte dört mercek arasında gezinirken komşuluk çizgileri elementlere bağlı kalıyor; kalıcı, kopan ve yeni çizgi biçiminden ve panelden okunabiliyor.
- Panel klavyeyle açılıp kapanıyor; odak açılınca panele, kapanınca elemente dönüyor. Seçim ve panel mercek değişince korunuyor.
- Panelde görünen her sayının durumu ve kaynağı var; uydurma değer yok.
- Orbital çizimleri ve orbital kutuları matematiksel olarak doğru (testle).
- Akıcılık testi ve bütün mevcut testler geçiyor; tasarım taraması yeni bulgu vermiyor.

## Riskler ve açık sorular

- **İzotop verisinin kalitesi** (mendeleev): kararlılık işaretleri örneklerle doğrulanacak.
- **Çapraz ilişkiler** için hakemli ve okunabilir kaynak bulunamayabilir; bulunamazsa ertelenir.
- **Altın kaynağının lisansı:** *New J. Phys.* makalelerinin bir kısmı CC lisanslı; G8'de yeniden kontrol edilir. Lisanslıysa tam metin depoya alınır ve alıntı otomatik denetlenir.
- **1280×720'de panel açıkken** sahne daha da daralır; kutular küçülür. Ekran görüntüleriyle değerlendirilir; gerekirse dar ekranlarda panel sahnenin üstüne biner.

## Kapsam dışı

Faz katmanı (Aşama 6), Yöntem sayfası (Aşama 6), anlamlı basamak biçimlemesi (Aşama 6), 3B orbital bulutu (v2).
