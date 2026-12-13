# Denetim — Aşama 7 — bilim

Model ve ayar: Aşama 7 yayın öncesi çapraz doğrulama   Tarih: 2026-12-13

Bu denetim, Aşama 5–7 aralığında arayüze giren tüm bilimsel verileri ve kaynakları kapsar: keşif yılları ("ilk gözlem" standardı), çapraz ilişkiler (`Li–Mg`, `Be–Al`, `B–Si`), görelilik vaka kartları (`Au`, `Hg`, `Cn`, `Og`), 1 atm faz sınıflandırması, NUBASE2020 + CIAAW 2026 izotop şeridi, `Lr 7p¹` notu ve `/yontem` sayfasındaki metodoloji iddiaları.

## Kritik (düzeltilmeden ilerlenmez)

*(Yok. Tüm 118 elementin birincil kaynak eşlemeleri, değer şeması `status` etiketleri ve kaynak kimlikleri veri hattı testleriyle doğrulandı.)*

## Önemli

1. **`/yontem` sayfasında Magpie ve Mat2Vec kapsam sayılarının gerçek veriyle uyuşmaması**
   - **Sorun:** Yöntem sayfasındaki benzerlik haritası sınırlama notunda Magpie için `103`, Mat2Vec için `102` element kapsandığı yazılıydı; oysa `src/data/similarity.json` ve `docs/veri-raporu.md` §7 verisinde gerçek kapsam **Magpie = 97** (21 veri yok) ve **Mat2Vec = 118** (0 veri yok) olarak üretilmişti.
   - **Kanıt:** `src/i18n/tr.ts` (`method.limitations` 4. madde) vs. `src/data/similarity.json` (`magpie.points` 97 nokta, `mat2vec.points` 118 nokta).
   - **Öneri:** Metin, üretilen `similarity.json` dosyasındaki kesin sayılarla (`97` ve `118`) eşitlenmeli ve sınırlama notu buna göre güncellenmelidir.

2. **`stored: false` kaynaklardaki alıntıların (Au, Cn/Og, IUPAC TWG/JWP, OpenStax) izlenebilirliği**
   - **Sorun:** Açık lisansı olmayan ama ücretsiz okunabilir hakemli makalelerden (Glantschnig ve Ambrosch-Draxl 2010 `10.1088/1367-2630/12/10/103048`; Pyykkö 1988 `10.1021/cr00085a006`; IUPAC TWG 1993 `10.1351/pac199365081757`; IUPAC JWP 2016 `10.1515/pac-2015-0502`, `10.1515/pac-2015-0501`) ve açık lisanslı ama depoda tam metni saklanmayan OpenStax *Chemistry 2e* kaynağından alınan iddialar, tam metin depoda bulunmadığı için `article_text` otomatik metin eşleştiricisiyle doğrulanamıyor.
   - **Kanıt:** `pipeline/curated/sources.json`, `pipeline/curated/relativity_cards.json`, `pipeline/curated/discovery_years.csv`, `pipeline/curated/diagonal_pairs.json`.
   - **Öneri:** Her `stored: false` kaynak için DOI/URL, sayfa/bölüm bilgisi ve `docs/KAYNAKLAR.md` kaydı eksiksiz tutulmalı; Cn ve Og kartlarında hiçbir büyüklük `"measured"` etiketi taşımamalı (`"calculated"` veya `"estimated"`), bu durum otomatik testle güvence altına alınmalıdır.

## Küçük

1. **Çapraz ilişkilerde iyonik yarıçap koordinasyon sayısının açıkça belirtilmesi**
   - **Sorun:** Shannon (1976) etkin iyonik yarıçapları koordinasyon sayısına (CN) bağlıdır; örneğin `Li⁺` CN=6 için `76 pm`, `Mg²⁺` CN=6 için `72 pm`, `Be²⁺` CN=4 için `27 pm`, `Al³⁺` CN=6 için `53,5 pm` (CN=4 için `39 pm`), `B³⁺` CN=4 için `11 pm`, `Si⁴⁺` CN=4 için `26 pm` değerlerini alır. Koordinasyon sayısı gösterilmeden yarıçap karşılaştırması kimyacı açısından eksik kalır.
   - **Kanıt:** `pipeline/build_80_diagonals.py` ve `src/inspector/DiagonalSection.tsx`.
   - **Öneri:** İyonik yarıçap satırında her iki iyon için yük ve koordinasyon sayısı (`+1 (CN 6)`, `+3 (CN 4)` vb.) açıkça gösterilmeli ve Teknik modda yük/yarıçap oranı (`z/r`) ile birlikte sunulmalıdır.

2. **Keşif yılı sınır vakalarının (23 kaynak farkı) şeffaflığı**
   - **Sorun:** `mendeleev` (yalıtım ağırlıklı) ile PubChem (ilk gözlem ağırlıklı) arasında 23 elementte yıl farkı vardır (ör. He 1868 vs 1895, V 1801 vs 1830, Zn/Bi antik vs yalıtım, Rf/Db/Nh/Og öncelik kararları).
   - **Kanıt:** `pipeline/curated/discovery_years.csv`, `src/data/elements.json`.
   - **Öneri:** Tüm 118 element tutarlı biçimde "ilk gözlem" (`first_observation` / `ancient`) ölçütüne geçirilmeli; fark gösteren 23 elementte Teknik modda iki tarih arasındaki farkı açıklayan kısa not (`note_tr`) görünmelidir.

3. **Faz katmanı (1 atm) sınır elementleri**
   - **Sorun:** Karbon (`4.098,15 K`) ve arsenik (`889,15 K`) 1 atm basınçta erimeden süblimleşir; helyum 1 atm basınçta mutlak sıfıra kadar sıvı kalır; kaynama noktası ölçülmemiş elementlerde erime noktası üstünde gaz/sıvı tahmini yapılmamalıdır.
   - **Kanıt:** `src/lib/phase.ts`, `tests/unit/phase.test.ts`.
   - **Öneri:** Bu üç sınır durumu hem birim testleriyle hem de `/yontem` sınırlama listesinde açıkça belgelenmiş olmalıdır.

## Doğrulanan sayısal kontroller

- **118 element kimliği ve değer şeması:** `pipeline/tests/` üzerinde çalıştırılan 12 test modülü (**156/156 doğrulama**) hatasız geçti.
- **Görelilik kartları (`src/data/relativity_cards.json`):** 4 element (`Au`, `Hg`, `Cn`, `Og`), 7 doğrulanmış kart. `Hg` (Mewes ve Schwerdtfeger 2021, CC BY 4.0, göreliliksiz erime `648 K` vs deneysel `234,32 K`), `Au` (Glantschnig ve Ambrosch-Draxl 2010 + Pyykkö 1988, `5d → 6s` geçişi `~2,4 eV`), `Cn` (Mewes ve ark. 2019, PBE-D3 `226±10 K`), `Og` (Jerabek ve ark. 2018 + Smits ve ark. 2020). `Cn` ve `Og` kartlarında tek bir `"measured"` alanı yoktur.
- **İzotoplar (`src/data/isotopes.json`):** 118 elementin tamamı kayıtlı; 253 gözlemsel kararlı + 35 doğal radyoaktif izotop (NUBASE2020 + CIAAW 2026).
- **Çapraz ilişkiler (`src/data/diagonals.json`):** 3 çift (`Li–Mg`, `Be–Al`, `B–Si`), tüm nicel değerler (Pauling EN, Cordero kovalent yarıçap, Shannon 1976 iyonik yarıçap, `z/r`, 1. iyonlaşma enerjisi) doğrudan `elements.db` ve `elements.json` kaynaklarından hesaplandı.

## İnşa rolünün yanıtları

- **Önemli #1 (Magpie 97 / Mat2Vec 118):** **Uygulandı.** `src/i18n/tr.ts` içindeki `method.limitations` metni gerçek veri sayılarıyla (`97` ve `118`) güncellendi.
- **Önemli #2 (`stored: false` kaynak izlenebilirliği):** **Uygulandı.** `iupac-twg-1993`, `iupac-jwp-2016` ve `openstax-chem2e` manifestleri (`stored: false`), DOI/URL/bölüm kayıtları `pipeline/curated/sources.json` ve `docs/KAYNAKLAR.md`'ye işlendi; `pipeline/tests/test_relativity_cards.py` ve `test_diagonals.py` doğrulamaları geçirildi.
- **Küçük #1 (Shannon koordinasyon sayısı):** **Uygulandı.** `DiagonalSection.tsx` iyon yükü ve koordinasyon sayısını her iki element için gösterir; Teknik modda `z/r` oranı eklenir.
- **Küçük #2 (23 keşif yılı farkı):** **Uygulandı.** `pipeline/curated/discovery_years.csv` oluşturuldu, `elements.json` yeniden üretildi, inceleme paneline keşif yılı satırı ve Teknik modda sınır notu (`note_tr`) eklendi.
- **Küçük #3 (1 atm faz sınırları):** **Uygulandı.** `src/lib/phase.ts`, `tests/unit/phase.test.ts` ve `tests/e2e/phase-method.spec.ts` ile C, As, He ve kaynama noktası eksik elementler doğrulandı; `/yontem` sayfasında açıklandı.
