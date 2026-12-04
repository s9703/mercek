# Aşama 4 — Özellik uzayı ve Benzerlik haritası

## Amaç

Dört merceği tamamlamak: kullanıcının seçtiği iki özelliğe göre dağılım (Özellik uzayı, 2) ve element vektörlerinden hesaplanmış 2B harita (Benzerlik haritası, 3). İkisi aynı dağılım motorunu kullanır; v1'de düzdür (`depth = 0`).

## Okunan belgeler

`AGENTS.md` (§2, §3.3, §4.4), `PRODUCT.md`, `DESIGN.md` (§6.5), `TERIMLER.md`, `docs/DURUM.md`, `prompts/04-ozellik-uzayi-benzerlik.md`, `src/data/similarity.json` ve `properties.json` yapısı.

## Mimari kararlar

- **M1. Dağılım motoru** (`src/lenses/scatter.ts`). Girdi: her element için 0–1 aralığında `(nx, ny)` ya da `null` (veri yok). Çıktı: `SceneSpec`. Çizim alanı dünya biriminde 32 × 17,5; y yukarı doğru artar. Değeri olmayanlar alttaki **"Veri yok" şeridine** atom numarası sırasıyla dizilir; şerit kesikli çizgiyle ayrılır.
- **M2. Kutu boyutu.** Benzerlik koordinatları veri hattında normalleştirilmiş uzayda 0,04'lük kutu payıyla çakışmasız çözülmüş (`similarity.json → box`). 32 × 17,5 alan ve kutu oranı 0,7 (genişlik 1, yükseklik 0,7) bu payın içinde kalır; böylece benzerlik haritasında kutular üst üste binmez. Dağılım merceklerinde kutular yalnızca sembolü gösterir ("mini" kutu; adı ve atom numarası erişilebilir addadır).
- **M3. Özellik uzayında çakışma önleme.** Değerler çakışabilir; aynı 0,04 kutu payıyla, atom numarası sırasında deterministik ve hafif bir itme (en fazla 300 tur; az giren eksende itme). Her elementin yer değiştirmesi ölçülür ve birim testte sınırlanır.
- **M4. Eksenler.** Doğrusal ölçekte "güzel" tik değerleri (1, 2, 5 × 10ⁿ); logaritmikte on'un kuvvetleri. Etiketler birimli ve `tr-TR`; Öğrenci modunda sıcaklıklar °C (tikler °C'de seçilir, K'ye çevrilip yerleştirilir). Varsayılan eksenler: X atom yarıçapı, Y birinci iyonlaşma enerjisi.
- **M5. Tahminleri göster.** Varsayılan kapalı; açıkken `estimated` değerler dağılıma katılır ve kutu kesikli çerçeveyle çizilir.
- **M6. Teknik modda "veri yok" nedeni.** Şeritteki kutunun ipucunda eksen başına neden yazılır (ölçülmemiş / tanımsız / bilinmiyor / tahmini, gizli).
- **M7. Benzerlik haritası.** Eksen yok. Vektör seçimi Magpie (varsayılan) / Mat2Vec. Not: "Bu bir izdüşümdür; mesafeler yaklaşıktır." üstteki mercek açıklamasında; Yöntem sayfası metni `tr.ts`'te.

## Görevler (her biri tek commit)

- [x] **G1: Dağılım motoru.** `src/lenses/scatter.ts` (sahne, şerit, eksen kılavuzları, tikler, çakışma önleme), mini kutu. | Test: Vitest (tikler, şerit, çakışma, 118 öğe)
- [x] **G2: Özellik uzayı merceği.** `src/lenses/property.ts`, köşe kontrolünde X/Y seçimi, log, tahminleri göster; 2 kısayolu. | Test: Vitest + e2e
- [x] **G3: Benzerlik haritası merceği.** `src/lenses/similarity.ts`, Magpie/Mat2Vec, not; 3 kısayolu. | Test: Vitest + e2e
- [ ] **G4: Ekran görüntüleri, canlı tarama, DURUM.**

## Kabul kriterleri

`prompts/04-ozellik-uzayi-benzerlik.md` → Kabul kriterleri; ayrıca benzerlik haritasında hiçbir kutunun başka bir kutuya binmediği test edilir.

## Riskler ve açık sorular

- Dar ekranda (≤ 1024 px) dağılım kutuları küçülür; tablet konusu `docs/DURUM.md` → Açık teknik konular.
- Komşuluk çizgileri ve inceleme paneli Aşama 5'te.

## Kapsam dışı

3B Özellik uzayı ve 3B Benzerlik haritası (v2), komşuluklar (Aşama 5).
