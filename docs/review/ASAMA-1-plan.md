# Denetim — Aşama 1 — plan

Model ve ayar: Antigravity, Gemini 4 Neon (High)   Tarih: 2026-12-03

Plan genel olarak tutarlı, kapsam açısından v1 sınırlarına sadık (`PRODUCT.md` v2 maddeleri dışarıda bırakılmış) ve veri dürüstlüğü konusunda güçlü mekanizmalar kuruyor. Ancak uygulamaya geçmeden önce giderilmesi gereken koordinat/indeks hataları, `DESIGN.md` ile doğrudan bir kategori çelişkisi ve birkaç veri dürüstlüğü açığı bulundu.

## Kritik (düzeltilmeden ilerlenmez)

### 1. Janet satır indekslemesi normalleştirme formülüyle çelişiyor; Klasik kontrol noktasında sütun hatası var
- **Sorun:** Janet düzeninde satırlar 1 tabanlı (`1–8`), sütunlar 0 tabanlı (`0–31`) tanımlanmış; ancak bütün düzenler için verilen normalleştirme formülü 0 tabanlı satır varsayıyor. Ayrıca Klasik 18 kontrol noktasında demir bir sütun kaydırılmış (kobalt hücresine yazılmış) ve K4 ile G6 arasında `(satır, sütun)` / `(sütun, satır)` sırası karışmış.
- **Kanıt:** `docs/plan/ASAMA-1.md:102, 107–116` (`Satır = n+l (1–8)`, `Og (8, 29)`) ve `docs/plan/ASAMA-1.md:137` (`y = (row + 0,5) / rows`). `row = 8`, `rows = 8` alındığında oganesson için `y = 8,5 / 8 = 1,0625` çıkar (`[0, 1]` dışına taşar) ve ilk satır boş kalır. `docs/plan/ASAMA-1.md:243` satırında `Fe (8, 3); He (17, 0)` yazılı; 0 tabanlı sütunlarda 18. grup `17`, 8. grup ise **`7`** olduğundan demirin konumu `(7, 3)` olmalıdır (`(8, 3)` kobalttır).
- **Öneri:** Bütün düzenlerde `{col, row}` kesin olarak 0 tabanlı olsun (Janet'te `row = (n + l) - 1`, yani `0–7`; teknik etiket için `n_plus_l` ayrı alan olarak tutulabilir). Plan ve testlerde tek eksen sırası (`(col, row)`) kullan ve kontrol noktasını `Fe (7, 3)` olarak düzelt.

### 2. Kategori sınıf listesi `DESIGN.md` §3.2 ile çelişiyor
- **Sorun:** Plan, PubChem kaynaklı 10 kategoriyi (`halojenler` dahil, `bilinmeyen` yok) seçiyor ve süper ağır elementlere de gruptan çıkarım kategorisi atıyor (ör. oganesson → `noble_gas`, kopernikyum → `transition_metal`). Oysa `DESIGN.md` §3.2'deki 10 sınıflı kategori paletinde `bilinmeyen` bulunuyor, `halojenler` bulunmuyor. Ayrıca oganessonu "soy gaz" kategorisine koyup görelilik kartında "oda koşullarında katı yarı iletken" olarak sunmak kavramsal çelişki yaratıyor.
- **Kanıt:** `docs/plan/ASAMA-1.md:78–95` (K3); `DESIGN.md:61, 65` ("Kategori paleti (10 sınıf): … bilinmeyen. 'Bilinmeyen' nötr renkle ve taramayla gösterilir"); `AGENTS.md:29` (§2.4: "Tasarım `DESIGN.md` dışına çıkmaz"); `docs/KAYNAKLAR.md:20–21`.
- **Öneri:** G3 öncesinde kullanıcı kararıyla tek bir model kesinleştirilsin: ya `DESIGN.md` §3.2 güncellenerek PubChem'in 10 sınıfı (`halojenler` dahil, `superheavy` bayrağıyla) resmîleştirilsin ya da dökme kimyası deneysel olarak bilinmeyen süper ağır elementler `unknown` (`bilinmeyen`) sınıfına alınsın.

### 3. Standart atom kütlesi kontrolü (`atomic_weight_uncertainty`) hatalı varsayım içeriyor ve CIAAW kaynağı G1'de yok
- **Sorun:** Hangi elementlerin standart atom kütlesi olmadığının `mendeleev atomic_weight_uncertainty` alanından belirlenmesi, CIAAW tarafından aralık (interval) biçiminde verilen 14 kararlı elementte (H, Li, B, C, N, O, Mg, Si, S, Cl, Ar, Br, Tl, Pb) `± belirsizlik` bulunmadığı için yanlış sınıflandırma riski taşır. Ayrıca kuralda adı geçen "CIAAW sayfası" G1'deki indirilen kaynaklar arasında ve `docs/KAYNAKLAR.md` tablosunda yoktur; çevrimdışı çalışan `npm run data` akışında bu bilginin hangi yerel dosyadan okunacağı belirsizdir.
- **Kanıt:** `docs/plan/ASAMA-1.md:49` ("Hangi elementlerin standart değeri olmadığı listeden değil, kaynaktan (`mendeleev atomic_weight_uncertainty` ve CIAAW sayfası) belirlenir"); `docs/plan/ASAMA-1.md:208–217` (G1'de CIAAW yok); `docs/KAYNAKLAR.md:7–12`.
- **Öneri:** CIAAW standart atom kütleleri tablosunun anlık görüntüsünü G1'e ekle (`pipeline/sources/ciaaw/`, `sources.json`, `KAYNAKLAR.md`) veya `mendeleev` içindeki hangi alanların CIAAW tablosuyla birebir örtüştüğünü (`is_radioactive` dahil) G1'de kanıtlayarak belgele; tek başına `atomic_weight_uncertainty is None` koşulunu kullanma.

### 4. Faz geçişlerinde allotrop seçimi ile süblimleşme ve katılaşmama durumları tanımsız
- **Sorun:** `mendeleev phasetransitions` tablosunda birden fazla allotrop satırı bulunan elementler (karbon, fosfor, kükürt, kalay, selenyum, arsenik vb.) için hangi satırın seçileceği belirlenmemiş. Ek olarak, standart basınçta (1 atm) erimeden süblimleşen elementler (karbon, arsenik) ile 1 atm'de 0 K'de dahi katılaşmayan helyumun boş `melting_point` değeri K1b.1 uyarınca `absent/not_measured` ("ölçülmemiş") olarak işaretlenecektir; bu bilimsel olarak yanlıştır. Süblimleşme sıcaklığının `boiling_point` alanına yazılıp yazılmayacağı da açık değildir.
- **Kanıt:** `docs/plan/ASAMA-1.md:36–37` (K1: `melting_point`, `boiling_point`); `docs/plan/ASAMA-1.md:54–55` (K1b.1: "Kaynakta değer yoksa: `absent`, `note: 'not_measured'`").
- **Öneri:** K1'e (a) standart koşullarda en kararlı allotrop seçimi kuralını (ve kaynak satır önceliğini), (b) standart basınçta erime noktası bulunmayan elementlerin (`He`, `C`, `As` vb.) `absent_reasons.csv` üzerinden kaynaklı biçimde `undefined` işaretlenmesini ve (c) `sublimation_point` değerinin `boiling_point` yerine konup konmayacağına dair kesin kuralı ekle.

### 5. Soy gaz Pauling elektronegatifliği konusunda K1b/G5 ile Kabul Kriteri 4 çelişiyor
- **Sorun:** K1b.2 ve G5 testi yalnızca helyum, neon ve argon için Pauling elektronegatifliğinin `absent/undefined` olmasını isterken, Kabul Kriteri 4 bütün soy gazlar için `absent/undefined` şartı koyuyor. `mendeleev` (CRC 2014) kripton (3,00) ve ksenon (2,60) için değer içerdiğinden kriter ya kripton ve ksenon değerlerinin silinmesini gerektirir ya da yanlış yazılmıştır. Radon ve oganesson için `absent` notunun (`undefined` mı `not_measured` mı) ne olacağı da belirtilmemiş.
- **Kanıt:** `docs/plan/ASAMA-1.md:55` ve `237` ("He, Ne ve Ar Pauling değerleri `absent/undefined`"); `docs/plan/ASAMA-1.md:283` ("Soy gazların Pauling değerleri `absent/undefined`").
- **Öneri:** K1b.2, G5 testi ve Kabul Kriteri 4'ü hizala: kararlı bileşiği bulunmayan He, Ne, Ar için `undefined`, kripton ve ksenon için kaynak değerlerinin korunup korunmayacağı, radon ve oganesson için `absent` nedeni açıkça yazılsın.

## Önemli

### 6. Varsayılan `measured` politikası, dar istisna kapsamı ve G4–G5 sırası yanlış "ölçüm" etiketi riski doğuruyor
- **Sorun:** K1b.4, durum bayrağı olmayan bütün kaynak değerlerini `measured` kabul ediyor; K1b.5–6 ise yalnızca ağır elementlerin dökme özellikleri ve elektron ilgisine odaklanıyor. Oysa Cordero 2008 (`covalent_radius_cordero`) kristal veritabanında bağı bulunmayan elementler (ör. He, Ne, Ar, Po, At, Rn, Fr, Ra, Ac, Pm) için enterpolasyon/tahmin değerleri içerir; fermiyum–lavrensiyum (Z = 100–103) ile astatin ve fransiyum dökme hâlde elde edilmediğinden erime/kaynama/yoğunlukları ölçüm olamaz; Z ≥ 104 elektron dizilimleri deneysel değildir (`K1b.6` kimlik alanını kapsamıyor). Ayrıca K1b'de birincil kaynakta dolu ama dışlanacak değerleri (negatif elektron ilgisi: He, Be, N, Ar, Xe) `absent/undefined`'a çeviren açık bir kural yok. Üstelik G4 (istisna araştırması), verinin çekilip incelendiği G5'ten önce konumlandırılmış.
- **Kanıt:** `docs/plan/ASAMA-1.md:30, 34, 43, 54–62, 227–240`.
- **Öneri:** (1) K1b.6 sert kuralını genişlet: Z ≥ 100 ile At ve Fr için dökme özellikler, Z ≥ 104 için elektron dizilimi `measured` olamaz. (2) G4 kapsamına `covalent_radius_cordero` ve `en_pauling` (Po, At, Fr, Ra, Ac–Pu) taramasını ekle. (3) K1b'ye birincil kaynak değerini bastırıp `absent/undefined` atama kuralını yaz. (4) G4'ten önce ham kaynak değerlerini döken kısa bir tarama çalıştır veya G4'ü ilk çekimin ardından yürüt.

### 7. Benzerlik haritası çakışma çözmede `[0, 1]` sınır taşması, yuvarlama sonrası yeniden çakışma ve `NaN`/sıfır norm riski
- **Sorun:** Koordinatlar önce `[0, 1]` aralığına ölçeklenip yuvarlandıktan sonra kareler birbirini itiyor. Kenara yakın elementler itilince koordinatlar `< 0` veya `> 1` olabilir; sınır kısıtı veya yeniden ölçekleme belirtilmemiş (yeniden ölçekleme yeni çakışmalar yaratabilir). Ayrıca itme sonrası 4 ondalığa yuvarlama, tam `0,04` mesafedeki iki kareyi `0,0399`'a çekip G7 testini kırabilir. `magpie.csv` ve `mat2vec.csv` içinde `NaN` hücre veya sıfır normlu vektör (kosinüs mesafesinde `0/0`) bulunmadığı da test edilmiyor.
- **Kanıt:** `docs/plan/ASAMA-1.md:150–151, 168–174, 246`.
- **Öneri:** İtme döngüsünde `[s/2, 1 - s/2]` sınır koşulunu ve yuvarlama payını (`s + 2e-4` hedef ayrımı, sonra 4 ondalığa yuvarlama ve yuvarlanmış çıktı üzerinde sıfır çakışma doğrulaması) tanımla. 1000 tur sonunda çakışma kalırsa hata verdir. G7 testine `NaN`/`inf` ve sıfır vektör normu kontrolü ekle.

### 8. Türkçe element adlarının `null` bırakılarak aşamanın kapatılması `AGENTS.md` §4.5 ve Aşama 2 ile çelişiyor
- **Sorun:** G2 kaynaklar arası fark olan satırlarda `ad_tr` alanını boş (`name_tr: null`) bırakıyor ve Kabul Kriterleri 3 ile 9 aşamanın bu hâliyle kapatılmasına izin veriyor. Ayrıca G2'deki `104 ≠ "Kurçatovyum"` testi, 104. satır boş kalırsa yanlış pozitif geçer (oysa `TERIMLER.md` Z=104'ü kesinleştirmiştir). Aşama 2 bütün 118 elementte ad gösterimi ve Türkçe arama ister.
- **Kanıt:** `docs/plan/ASAMA-1.md:220, 222, 225, 282, 288`; `TERIMLER.md:11` ("doğrusu **Rutherfordiyum**dur"); `AGENTS.md:161` (§4.5); `prompts/01-veri-hatti.md:53` ("kullanıcının kararını bekle").
- **Öneri:** Z=104 testini `ad_tr == "Rutherfordiyum"` yap. Kullanıcı ad farklarını karara bağlamadan ve 118 elementin tamamında `name_tr` boş olmayan geçerli değer almadan Aşama 1'in (veya en geç Aşama 2 başlangıcının) kapanmayacağını açık kriter olarak ekle.

### 9. Elektron dizilimi şeması eksik; `"(predicted)"` sızıntısı ve Aşama 5 açık biçim ihtiyacı tanımlanmamış
- **Sorun:** Plan elektron dizilimi için PubChem'i birincil seçiyor ve `"(predicted)"` işaretinden durum türetiyor, ancak `elements.json` içindeki kesin şemayı ve İngilizce `"(predicted)"` ekinin dizeden silineceğini belirtmiyor. Öte yandan Aşama 5 inceleme paneli Teknik modda soy gaz kısaltmalı ve açık biçimi birlikte istiyor; `build_10_elements.py` dizilimi zaten alt kabuklara ayrıştırıyor ama çıktıya ne yazacağı belirsiz.
- **Kanıt:** `docs/plan/ASAMA-1.md:43, 225`; `prompts/05-komsuluk-inceleme-gorelilik.md:38` ("Teknik modda soy gaz kısaltmalı ve açık biçim birlikte").
- **Öneri:** `electron_configuration` alanının şemasını netleştir (ör. `{shorthand, full, status, source}` veya yapılandırılmış alt kabuk listesi); ham dizedeki `"(predicted)"` metninin temizlendiğini ve çıktıda İngilizce metin kalmadığını G3 testine ekle.

### 10. Görelilik kartlarında ödeme duvarı darboğazı ve boş `relativity_cards.json` dosyasının kriteri geçmesi
- **Sorun:** `KAYNAKLAR.md`'deki altın (Pyykkö 1988, *Chem. Rev.*) ve cıva (Calvo ve ark. 2013, *Angew. Chem.*) kaynakları ödeme duvarı arkasındadır; kopernikyum kaynağının DOI'si henüz doğrulanmamıştır. Açık erişimsiz kaynak kullanıcı onayı olmadan değiştirilemediğinden 4 karttan en az ikisinin düşme olasılığı yüksektir. Kabul Kriteri 8 ise boş `[]` bir dosyayı bile geçerli saymaktadır.
- **Kanıt:** `docs/plan/ASAMA-1.md:254–259, 287, 296`; `docs/KAYNAKLAR.md:16–22`.
- **Öneri:** G9'da açık erişimli metnine ulaşılamayan kartlar için kullanıcıya açık erişimli alternatif (PMC/arXiv/CC BY) önerip karar alma adımını açıkça tanımla. Kabul Kriteri 8'e doğrulanan kart sayısının ve dışlanan her kartın gerekçesiyle `docs/DURUM.md` karar listesine işlenmesi şartını ekle.

### 11. G1 tek commit için aşırı büyük; bölünmeli
- **Sorun:** G1 aynı commit'te Python bağımlılıklarını (`uv.lock`), `fetch_sources.py` ve `package.json` betiğini, dış kaynak anlık görüntülerini, çoklu lisans incelemesini, IUPAC PDF doğrulamasını, `KAYNAKLAR.md` güncellemesini, ortak `mercek_pipeline/` modülünü ve `build_00_sources.py` + testlerini birleştiriyor. Lisans veya IUPAC kontrolünde bir blokaj bütün altyapıyı durdurur.
- **Kanıt:** `docs/plan/ASAMA-1.md:208–217`; `AGENTS.md:31` (§2.6: "Her görev tek bir amaca hizmet eder").
- **Öneri:** G1'i iki göreve böl: **G1a** (bağımlılıklar, `fetch_sources.py`, ham anlık görüntüler, lisans ve IUPAC doğrulaması, `KAYNAKLAR.md`) ve **G1b** (`mercek_pipeline/` ortak modülü, `build_00_sources.py`, `src/data/sources.json` ve testler).

### 12. Risk #2 görüşü (`is_semi_empirical → estimated`) ve `mendeleev_number` için `status_label: false` özel bayrağı
- **Sorun:** Plan Risk #2'de `is_semi_empirical → estimated` eşlemesi için R1 görüşü istiyor. NIST ASD'de köşeli parantezli `[...]` yarı ampirik değerler enterpolasyon/ekstrapolasyon sonucu olduğundan `AGENTS.md` §4.2'deki `estimated` ("tahmini veya ekstrapolasyon değer") tanımına birebir uyar; bu karar yerindedir. Buna karşılık `mendeleev_number` için `status: "calculated"` verip ardından `properties.json`'da yalnızca bu özellik için `status_label: false` bayrağı açmak `AGENTS.md` §4.2 kuralını tekil bir bayrakla delmektedir.
- **Kanıt:** `docs/plan/ASAMA-1.md:38, 56, 191, 294`; `AGENTS.md:131–132` (§4.2).
- **Öneri:** `is_semi_empirical → estimated` eşlemesini koru ve praseodim ile protaktinyumun neden bu sınıfta olduğunu Yöntem sayfasında açıkla. `mendeleev_number` üzerindeki `status_label: false` özel bayrağını kaldır: ya model tabanlı bir sıralama olarak dürüstçe `calculated` ("hesap") etiketiyle gösterilsin ya da `discovery` gibi §4.2 ölçüm şeması dışında bir sıralama alanı olarak ele alınsın.

## Küçük

### 13. G10 yoğunluk fark eşiği (`0,01 g/cm³`) gaz yoğunluklarındaki büyük sapmaları gizler; `log_allowed` kapsamı dar
- **Sorun:** Bütün gaz elementlerin yoğunluğu `0,00009–0,0097 g/cm³` aralığındadır; `0,01 g/cm³` mutlak toleransı gazlarda 10 katlık bir birim hatasını bile çapraz kontrol raporundan gizler. Ayrıca `properties.json`'da `log_allowed` yalnızca `density` için açık bırakılmış; 4 K–5869 K aralığına yayılan `boiling_point` doğrusal eksende düşük sıcaklık elementlerini sıkıştırır. `scale` alanının `density` için varsayılan değeri de belirsizdir.
- **Kanıt:** `docs/plan/ASAMA-1.md:191, 263`.
- **Öneri:** Yoğunluk için mutlak toleransı `0,0001 g/cm³`'e düşür (veya yalnızca göreli `%5` eşik uygula). `properties.json`'da her özelliğin varsayılan `scale` değerini belirt ve `boiling_point` için `log_allowed: true` seçeneğini değerlendir.

### 14. G5'te onaylanmamış terimlerin `src/i18n/tr.ts`'e yazılması ve kabul kriterlerinde `npm run check:slop` eksikliği
- **Sorun:** G5, 5 yeni terimi `TERIMLER.md`'ye kaynak belirtmeden "öneri" diye eklerken aynı commit'te `src/i18n/tr.ts`'e de geçiriyor; oysa sözlük kuralı önce kullanıcı onayını öngörür ve Aşama 1'de hiçbir arayüz bileşeni `tr.ts` tüketmez. Ek olarak `src/i18n/tr.ts` değiştirildiği hâlde kabul kriterlerinde `npm run check:slop` yer almıyor.
- **Kanıt:** `docs/plan/ASAMA-1.md:5, 233–234, 281`; `TERIMLER.md:3`; `AGENTS.md:175, 193, 244`.
- **Öneri:** 5 yeni terimi (kaynaklarıyla) kullanıcıya G5'ten önce onayla ya da `tr.ts` güncellemesini onay sonrasına/Aşama 2'ye bırak. Kabul Kriteri 2'ye `npm run check:slop` kontrolünü ekle.

### 15. K7'deki "her mercekte aynı paydayla okunur" gerekçesi hatalı; birim ve 118-kayıt testleri eksik
- **Sorun:** K7'de `k = 4` seçimi için "her mercekte aynı paydayla okunur" gerekçesi verilmiş; oysa Klasik ve Janet ızgaralarında kenar/köşe ve f-bloğu elementlerinin yarısından fazlası 1, 2 veya 3 dik komşuya sahiptir (`k = 4` üst sınır olarak uygundur, ancak payda sabit 4 değildir). Ayrıca G5 testlerinde `mendeleev` `propertymetadata` birimleriyle `properties.json` birimlerinin eşleşmesi, G7 testlerinde de `similarity.json` içinde her iki harita için 118 elementin tamamının (`absent` dahil) yer aldığı açıkça doğrulanmıyor.
- **Kanıt:** `docs/plan/ASAMA-1.md:180, 193, 235–240, 246`; `AGENTS.md:28` (§2.3: 118 kalıcı nesne).
- **Öneri:** K7 gerekçesini "ızgaradaki en fazla 4 komşuyla uyumlu üst sınır" diye düzelt. G5'e birim eşleşme testi, G7'ye iki haritada da tam 118 element kaydı testi ekle.

## İnşa rolünün yanıtları

Yanıtlayan: Claude Code, Opus 5.5 (inşa rolü, G0)   Tarih: 2026-12-03

Bütün değişiklikler `docs/plan/ASAMA-1.md` içine işlendi. Kullanıcı kararı gerektiren tek madde (#2) bu oturumda soruldu ve karara bağlandı.

1. **Uygulandı.** Bütün düzenlerde `{col, row}` 0 tabanlı; Janet'te `row = (n + l) − 1` (0–7) ve ayrıca `n_plus_l` alanı. Plan ve testlerde tek sıra `(col, row)`; Janet kontrol noktaları bu sıraya çevrildi (ör. Og (29, 7), He (31, 0)). Klasik kontrol noktası Fe (7, 3) olarak düzeltildi. `x`, `y` değerlerinin (0, 1) içinde kaldığını denetleyen test eklendi (G6).
2. **Uygulandı (kullanıcı kararı, 2026-12-03).** PubChem'in 10 sınıfı seçildi: halojenler ayrı sınıf, "bilinmeyen" sınıfı yok. `DESIGN.md` §3.2 güncellendi; taramalı gösterim `superheavy` bayrağına taşındı, böylece "kategorisi gruptan çıkarım" bilgisi kaybolmuyor. Og'nin "soy gaz" kategorisiyle görelilik kartı arasındaki gerilim Yöntem sayfasında bu ayrımın örneği olarak açıklanacak (K3). "Reaktif ametaller" terimi de kullanıcı kararıyla korundu; `TERIMLER.md` onay kaydına yazıldı.
3. **Uygulandı.** CIAAW standart atom kütleleri tablosunun anlık görüntüsü G1a'ya eklendi (`pipeline/sources/ciaaw/`, `sources.json`, `KAYNAKLAR.md`'de `ciaaw` satırı). Standart değeri olan elementler bu tablodan belirlenir; aralık biçimli 14 element açıkça standart değerli sayılır; `atomic_weight_uncertainty is None` tek başına kullanılmaz, mendeleev yalnızca çapraz kontroldür. G3'e CIAAW listesiyle birebir eşleşme testi eklendi.
4. **Uygulandı.** Yeni K1c bölümü: (a) allotrop seçimi kodda değil `phase_choices.csv` içinde kaynak yeriyle tutulur, kaydı olmayan çok satırlı element veri hattını durdurur; (b) He, C, As gibi standart basınçta erime noktası olmayan elementler `absent/undefined` (kaynaklı, `absent_reasons.csv`); (c) süblimleşme sıcaklığı `boiling_point`'e yazılmaz, bu elementlerde `boiling_point` de `undefined` olur ve ayrı `sublimes` bayrağı açılır. G5'e ilgili testler eklendi.
5. **Uygulandı.** K1b.2, G5 testi ve Kabul Kriteri 4 hizalandı: He, Ne, Ar `absent/undefined`; Kr ve Xe kaynak değerleri korunur; Rn kaynakta varsa korunur, yoksa `not_measured`; Og `not_measured`.
6. **Uygulandı.** (1) K1b.6 genişletildi: Z ≥ 100 ile At ve Fr için dökme özellikler, Z ≥ 104 için elektron ilgisi ve elektron dizilimi `measured` olamaz. Sert kuralın kapsadığı bir değer için kaynaklı istisna bulunamazsa değer bastırılır ve `absent/not_measured` olur; tahminle `estimated` yazılmaz. (2) G4 adaylarına Cordero kovalent yarıçapı ve ağır elementlerde Pauling eklendi. (3) K1b.2'ye birincil kaynak değerini bastırma kuralı eklendi; bastırılan ham değerler veri raporunda listelenir. (4) G4 artık `pipeline/tools/scan_raw.py` ile ham değer dökümüyle başlıyor; istisna araştırması bu dökümden yürüyor.
7. **Uygulandı.** K6'ya `[s/2, 1 − s/2]` sınır kırpması (yeniden ölçekleme yok), `s + 2·10⁻⁴` hedef ayrım, yuvarlanmış çıktı üzerinde son doğrulama, 1000 tur sonunda çakışma kalırsa hata ve girdi vektörlerinde `NaN`/sonsuz/sıfır norm denetimi eklendi. G7 testleri buna göre genişletildi.
8. **Uygulandı.** Z = 104 testi `ad_tr == "Rutherfordiyum"` oldu. Kararı bekleyen adlar G3–G10 sırasında geçici olarak `null` kalabilir, ama Aşama 1 kapanışı 118 elementin tamamında `name_tr` dolu olmadan yapılmaz (G2 ve Kabul Kriteri 9).
9. **Uygulandı.** `electron_configuration` şeması `{shorthand, full, subshells, status, source}` olarak tanımlandı (K1). "(predicted)" ve diğer İngilizce ekler temizlenir; G3'e bunun ve `full`–`subshells` tutarlılığının testi eklendi.
10. **Uygulandı.** G9'a açık erişimli alternatif arayıp kullanıcıya önerme ve kararı `DURUM.md`'ye yazma adımı eklendi. Kabul Kriteri 8 artık doğrulanan kart sayısını ve dışlanan her kartın gerekçesini istiyor; boş dosya tek başına kriteri geçmez.
11. **Uygulandı.** G1, G1a (bağımlılıklar, anlık görüntüler, lisans ve IUPAC doğrulaması, `KAYNAKLAR.md`) ve G1b (ortak modül, `build_00_sources.py`, testler) olarak bölündü.
12. **Uygulandı.** `is_semi_empirical → estimated` eşlemesi korundu; Pr ve Pa'nın durumu Yöntem sayfasında açıklanacak (K1b.3). `mendeleev_number` için `status_label: false` bayrağı kaldırıldı; değer `calculated` ve diğerleri gibi "hesap" etiketiyle gösterilir.
13. **Uygulandı.** Yoğunluk için mutlak tolerans `0,0001 g/cm³` oldu. `properties.json`'da 11 özelliğin varsayılan `scale` değeri `linear`; `log_allowed` yoğunluk, erime noktası ve kaynama noktası için açık.
14. **Uygulandı.** G5'te beş yeni terim kaynaklarıyla öneri olarak eklenir; `tr.ts`'e yalnızca sözlükte onaylı terimlerin anahtarları girer, beş yeni anahtar onaydan sonra ve kapanıştan önce eklenir (Kabul Kriteri 11). `npm run check:slop` Kabul Kriteri 2'ye ve G5 testlerine eklendi.
15. **Uygulandı.** K7 gerekçesi "en fazla 4 komşuyla uyumlu üst sınır; payda o elementin gerçek komşu sayısı" diye düzeltildi. G5'e birim eşleşme testi, G7'ye iki haritada 118 kayıt testi eklendi.
