# Aşama 1 — Veri hattı

## Amaç

Sitenin göstereceği bütün bilimsel veriyi, kaynağı izlenebilir ve testlerle doğrulanmış biçimde `src/data/` altına JSON olarak üretmek. Veri hattı yalnızca depoya alınmış ham kaynak anlık görüntülerinden çalışır; aynı girdiden her seferinde bayt bayt aynı çıktıyı üretir. Bu aşamada arayüz yapılmaz.

## Okunan belgeler

`AGENTS.md` (§2, §4, §7), `PRODUCT.md`, `TERIMLER.md`, `docs/KAYNAKLAR.md`, `docs/DURUM.md`, `prompts/01-veri-hatti.md`, sonraki aşamaların veri ihtiyacı için `prompts/03`–`06`, denetim için `prompts/R1` ve `R2`.

Plan yazılırken kaynakların kendisi de incelendi (2026-12-03): PubChem Periodic Table JSON (17 sütun, 118 satır), mendeleev 1.4.0 içindeki `elements.db` (sütunlar, `propertymetadata` atıfları, kapsamlar), ElementEmbeddings deposundaki `magpie.csv` ve `mat2vec.csv`.

## Kullanıcı kararları (2026-12-03)

- **Yarı metal sınırı:** Altı element (B, Si, Ge, As, Sb, Te). Polonyum geçiş sonrası metal sayılır.
- **32 sütun:** Yalnızca La–Ac ve Lu–Lr seçenekleriyle üretilir. IUPAC seçiliyken 32 sütuna geçilirse arayüz Lu–Lr'yi kullanır ve kısa bir not gösterir (Aşama 2).

---

## Temel kararlar

### K1. Birincil kaynaklar

**İlke:** Her özellik için tek birincil kaynak vardır. İkincil kaynak yalnızca çapraz kontrol içindir; birincil kaynakta değer yoksa ikincilden **otomatik doldurma yapılmaz**. İkincilde değeri olan ama birincilde olmayan elementler veri raporunda ayrıca listelenir.

| Özellik (`id`) | Birim | Birincil | Çapraz kontrol | Gerekçe |
|---|---|---|---|---|
| Atom kütlesi (`atomic_mass`) | yok (boyutsuz) | mendeleev `atomic_weight` | PubChem | Yöntemi ve belirsizliği belgelenmiş; CIAAW standart değerlerine dayanır. |
| Atom yarıçapı (`atomic_radius`) | pm | mendeleev `atomic_radius_rahm` | yok | Bkz. K2. |
| Kovalent yarıçap (`covalent_radius`) | pm | mendeleev `covalent_radius_cordero` (Cordero 2008) | mendeleev `covalent_radius_pyykko` (Pyykkö ve Atsumi 2009) | Cordero, kristal yapı veritabanındaki deneysel bağ uzunluklarından türetilmiştir (Z 1–96). Pyykkö 118 elementi kapsar ama ağır elementlerde hesaba dayanır. |
| Pauling elektronegatifliği (`en_pauling`) | yok | mendeleev (CRC 2014) | PubChem | PubChem aktinitlerde (Am–No için 1,3) işaretsiz tahminler içeriyor; mendeleev Pu'da duruyor. |
| Allen elektronegatifliği (`en_allen`) | eV | mendeleev (Mann ve ark. 2000) | yok | Makine tarafından okunabilir tek kaynak. Kaynaktaki gibi eV olarak saklanır, Pauling birimine çevrilmez. |
| Birinci iyonlaşma enerjisi (`ionization_energy_1`) | eV | mendeleev `ionizationenergies` (`ion_charge = 0`) | PubChem | Her değerde "kuramsal" ve "yarı ampirik" bayrağı var. Durumu kaynağın kendi bayrağından türetilebilen tek özellik budur. |
| Elektron ilgisi (`electron_affinity`) | eV | mendeleev (CRC 2014 ve belgelenmiş güncellemeler) | PubChem | Nb, Co ve Pb için yeni ölçümlerle güncellenmiş. Metastabil iyonlardan alınan negatif değerler (He, Be, N, Ar, Xe) kullanılmaz; bkz. K1b. |
| Yoğunluk (`density`) | g/cm³ | PubChem | mendeleev | mendeleev, süper ağır elementlerde Vikipedi kaynaklı öngörüler içeriyor (ör. Hs 40,7). PubChem bu elementleri boş bırakıyor. |
| Erime noktası (`melting_point`) | K | mendeleev `phasetransitions` (CRC 2016) | PubChem | Süblimleşme ve faz dönüşümü bayrakları var. Karbonun standart basınç dışındaki erime noktası dışlanmış; PubChem ise 3823 K veriyor. |
| Kaynama noktası (`boiling_point`) | K | mendeleev `phasetransitions` (CRC 2016) | PubChem | Erime noktasıyla aynı. |
| Mendeleev numarası (`mendeleev_number`) | yok | mendeleev (Villars 2004 ve mendeleev'in genişletmesi) | yok | Tek kaynak. Bir sıralama olduğu için durumu `calculated`. |

**Kimlik alanları (§4.2 şemasına girmez, ama her birinin `source` alanı vardır):**

- **Z, sembol:** PubChem ile mendeleev birebir eşleşmeli; eşleşmezse veri hattı durur.
- **Elektron dizilimi:** PubChem birincil. "(predicted)" işaretli olanlar `calculated`, diğerleri `measured`. mendeleev ile alt kabuk dolulukları üzerinden karşılaştırılır; farklar raporda yer alır.
- **Periyot:** mendeleev.
- **Grup:** mendeleev `group_id`. Ancak 57–71 ve 89–103 için `null`, çünkü 3. grup üyeliği düzen seçeneğine bağlıdır (K5).
- **Blok:** Madelung (n+l) algoritmasıyla hesaplanır; Janet ile aynı fonksiyon kullanılır (K4). mendeleev `block` ile karşılaştırılır; farklar (beklenenler La, Lu, Ac, Lr) raporda yer alır.
- **Kategori:** Bkz. K3.
- **Keşif:** `discovery: {year, ancient, source}`. PubChem birincil: 118 elementin hepsi dolu ve antik çağ açıkça "Ancient" diye işaretli. mendeleev çapraz kontrol (13 antik elementi boş bırakıyor). Keşif yılı tarihsel bir kayıttır, ölçüm değildir; bu yüzden §4.2 değer şemasına konmaz ve Özellik uzayında eksen olmaz. Tanım farkları (ör. helyum: 1868'de tayfta gözlem, 1895'te yalıtım) raporda listelenir.
- **Başvuru izotopu:** CIAAW'ın standart atom kütlesi vermediği elementlerde (Tc, Pm ve 84 ile sonrası; Th, Pa ve U hariç) `atomic_mass` değeri `absent/undefined` olur. Bunun yerine en kararlı izotopun kütle numarası `reference_isotope: {mass_number, source}` alanına yazılır; arayüz bunu köşeli parantezle gösterir (ör. [294]). Böylece Og ve Cn için "ölçüm" etiketli bir atom kütlesi oluşmaz. Hangi elementlerin standart değeri olmadığı listeden değil, kaynaktan (mendeleev `atomic_weight_uncertainty` ve CIAAW sayfası) belirlenir.
- **Süper ağır bayrağı:** `superheavy: true` (Z ≥ 104). Kategori değil, ayrı bir bayraktır. Tanımın kaynağı `KAYNAKLAR.md`'ye yazılır.

### K1b. Durum (`status`) politikası

1. **Kaynakta değer yoksa:** `absent`, `note: "not_measured"`.
2. **`undefined` ve `unknown`** yalnızca `pipeline/curated/absent_reasons.csv` içinde, kaynağı belirtilerek atanır. Örneğin He, Ne ve Ar için Pauling elektronegatifliği `undefined` olur, asla 0 olmaz. Kararlı anyonu olmayan elementlerin elektron ilgisi de bu dosyada `undefined` olarak işaretlenir.
3. **Kaynağın kendi bayrağı varsa o kullanılır.** İyonlaşma enerjisinde `is_theoretical` → `calculated`, `is_semi_empirical` → `estimated` (yarı ampirik değer bir ekstrapolasyondur; §4.2'deki tanıma uyar). Elektron diziliminde "(predicted)" → `calculated`.
4. **Diğer bütün değerler varsayılan olarak `measured` kabul edilir.** Bu bir politika varsayımıdır; derlenmiş tablolar (CRC, PubChem) değer bazında durum bildirmez. Yöntem sayfasında "bilinen sınırlamalar" altında açıkça yazılır.
5. **İstisnalar** `pipeline/curated/status_overrides.csv` dosyasında tutulur: `z, property, status, source_id, locator, reason`. Her satırın, `sources.json`'da kayıtlı ve doğrulanmış bir kaynağı olmalıdır. Uygulayıcının kaynakla araştıracağı adaylar şunlardır (bu plan statülerini önceden belirlemez):
   - Dökme hâlde hiç elde edilmemiş elementlerin yoğunluk, erime ve kaynama değerleri: At, Fr ve Es sonrası aktinitler (kaynaklarda işaretsiz Fm 1800 K, Md ve No 1100 K, Lr 1900 K gibi değerler var).
   - Ağır elementlerin elektron ilgisi değerleri (Fr, Ra, Ac; Og için mendeleev 0,056 eV veriyor).
   - **Kaynak bulunamazsa değer tahminle `estimated` yapılmaz.** Uygulayıcı durur ve kullanıcıya sorar (§2.1).
6. **Sert kurallar (testle):** Og ve Cn'de hiçbir değer `measured` olamaz. Z ≥ 104 için yoğunluk, erime noktası, kaynama noktası ve elektron ilgisi `measured` olamaz. Tanımsız değer hiçbir zaman 0 olarak yazılamaz.

### K2. Atom yarıçapı tanımı

**Seçim: Rahm, Hoffmann ve Ashcroft (2016; 2017 düzeltmesiyle) hesaplanmış serbest atom yarıçapı.** Bu, serbest atomda elektron yoğunluğunun 0,001 e/bohr³ değerine düştüğü uzaklıktır.

- **Gerekçe:** Tek ve tutarlı bir tanımdır. Z 1–96'yı soy gazlar dahil kapsar; ders kitabındaki eğilimler (periyotta azalma, grupta artma) karışık tanımlardan doğan sıçramalar olmadan görünür.
- **Reddedilen seçenekler:**
  - PubChem'in "AtomicRadius" sütunu: aslında van der Waals yarıçapıdır (H 120 pm, C 170 pm) ve kaynakları karışıktır.
  - mendeleev `atomic_radius` (Slater 1964): kendi içinde tutarsızdır. He 120 pm ve Ne 160 pm gibi van der Waals türü değerler içerir; Kr, Xe ve Rn eksiktir.
- **Durum:** Bütün değerler `calculated` ("hesap"). Z 97–118 `absent/not_measured`.
- **Deneysel temelli ikinci ölçü:** Kovalent yarıçap (Cordero) ayrı bir özellik olarak sunulur.
- **Yöntem sayfası:** Tanımı ve neden bu tanımın seçildiğini açıklar.

### K3. Kategori ataması (10 sınıf)

**Kaynak:** PubChem `GroupBlock` (tam olarak 10 sınıf).

| PubChem | Türkçe terim (`TERIMLER.md`) | Kod |
|---|---|---|
| Alkali metal | alkali metaller | `alkali_metal` |
| Alkaline earth metal | toprak alkali metaller | `alkaline_earth_metal` |
| Transition metal | geçiş metalleri | `transition_metal` |
| Post-transition metal | geçiş sonrası metaller | `post_transition_metal` |
| Metalloid | yarı metaller | `metalloid` |
| Nonmetal | reaktif ametaller | `reactive_nonmetal` |
| Halogen | halojenler | `halogen` |
| Noble gas | soy gazlar | `noble_gas` |
| Lanthanide | lantanitler | `lanthanide` |
| Actinide | aktinitler | `actinide` |

- **Yarı metal sınırı (kullanıcı kararı):** PubChem B, Si, Ge, As, Sb, Te ve Po'yu yarı metal sayıyor. Tek istisna Po → `post_transition_metal`; `pipeline/curated/category_overrides.csv` dosyasına yazılır. Kaynak: Vernon, R. E. (2013), *J. Chem. Educ.* 90, 1703, "Which Elements Are Metalloids?". Uygulayıcı bu kaynağın altı elementi "yaygın olarak tanınan yarı metaller" diye verdiğini metinde doğrular; doğrulayamazsa durur ve sorar. Se (reaktif ametal) ve At (halojen) PubChem'deki gibi kalır.
- **Lantanit ve aktinitler:** PubChem La–Lu ve Ac–Lr'yi (15'er element) lantanit ve aktinit sayar. Kategori konumdan bağımsızdır; 3. grup seçeneği kategoriyi değiştirmez.
- **Süper ağır elementler:** PubChem'in grup benzerliğine dayalı kategorileri korunur (ör. Og soy gaz, Cn geçiş metali). `superheavy` bayrağıyla işaretlenir. Yöntem sayfasında bu kategorilerin deneysel değil, gruptan çıkarım olduğu yazılır. "Süper ağır elementler" terimi 11. renk sınıfı değil, bu bayrağın adıdır.
- **Türkçe adlar** `src/i18n/tr.ts` içinde yaşar; JSON'da yalnızca kod bulunur.

### K4. Janet düzeni algoritması

1. Alt kabuklar Madelung sırasıyla üretilir: önce n+l artan, eşitlikte n artan (1s, 2s, 2p, 3s, 3p, 4s, 3d, …). Her alt kabuğun kapasitesi 2(2l+1).
2. Elektronlar bu sırayla 1'den 118'e dağıtılır. Z numaralı elementin konumu, Z'nci elektronun düştüğü alt kabuktur. İdealleştirilmiş Madelung dolumu kullanılır; gerçek dizilimdeki istisnalar (Cr, Cu, Pd, La vb.) konumu değiştirmez. Bu, Yöntem sayfasında belirtilir.
3. **Satır** = n+l (1–8). **Sütun** = blok başlangıcı + alt kabuk içindeki sıra. Bloklar soldan sağa f (0–13), d (14–23), p (24–29), s (30–31); toplam 32 sütun.
4. Hiçbir konum elle yazılmaz. Aynı fonksiyon elementlerin `block` alanını da üretir.

**Kontrol noktaları (testle):**

| Element | Konum (satır, sütun) | Ne doğrular |
|---|---|---|
| H | (1, 30) | |
| He | (1, 31) | Be'nin (2, 31) tam üstünde, s-bloğunda |
| La | (7, 0) | f-bloğunun başı |
| Lu | (7, 14) | d-bloğunun başı, Y'nin (6, 14) altında |
| Ac | (8, 0) | |
| Lr | (8, 14) | |
| Ra | (7, 31) | |
| Og | (8, 29) | |

- **Satır uzunlukları:** 2, 2, 8, 8, 18, 18, 32, 30 (8s boş).
- Her satırda bloklar soldan sağa f < d < p < s.

### K5. Klasik düzenler

Konumlar grup, periyot ve Z'den hesaplanır; elle yazılmaz. Her element her düzende tam bir hücrededir.

**18 sütun:** Satır 0–6 periyotlar, satır 7 boş ayraç, satır 8–9 f-satırları.

- `lu_lr`: 3. grup Sc, Y, Lu, Lr. f-satırları La–Yb ve Ac–No, sütun 3–16.
- `la_ac`: 3. grup Sc, Y, La, Ac. f-satırları Ce–Lu ve Th–Lr, sütun 3–16.
- `iupac` (varsayılan): 3. grupta Sc ve Y. Periyot 6 ve 7'deki 3. grup hücreleri **yer tutucudur, element değildir**; `placeholders` listesinde "57–71" ve "89–103" aralıklarıyla tutulur. f-satırları 15'er element (La–Lu, Ac–Lr), sütun 2–16.
- **IUPAC doğrulaması:** IUPAC'ın güncel tablosunun PDF anlık görüntüsü `pipeline/sources/`'a alınır. Tablonun 3. grubu nasıl gösterdiği `pipeline/curated/iupac_group3.json` dosyasına sürüm tarihi, sha256, doğrulayan ve tarih bilgileriyle kaydedilir. Uygulayıcı önce 2022 sürümünün hâlâ güncel olup olmadığını iupac.org'da kontrol eder. Test, PDF'nin sağlama toplamını ve kaydın varlığını denetler.

**32 sütun** (yalnızca `la_ac` ve `lu_lr`; satır 0–6):

- `lu_lr`: f-bloğu sütun 2–15 (La–Yb, Ac–No). 3. grup sütun 16 (Sc, Y, Lu, Lr). 4–18. gruplar sütun 17–31.
- `la_ac`: 3. grup sütun 2 (Sc, Y, La, Ac). f-bloğu sütun 3–16 (Ce–Lu, Th–Lr). 4–18. gruplar sütun 17–31.

**Koordinat biçimi (Janet dahil bütün düzenlerde):** Her element için tam sayı ızgara `{col, row}` ve normalleştirilmiş hücre merkezi `x = (col + 0,5) / cols`, `y = (row + 0,5) / rows`. Düzen başına `cols` ve `rows` da yazılır ki arayüz en-boy oranını koruyabilsin.

### K6. Benzerlik haritası (UMAP ve çakışma çözme)

**Girdiler:** `magpie.csv` ve `mat2vec.csv`, ElementEmbeddings deposundan sabit bir commit'e bağlı URL ile indirilir. Anlık görüntüler `pipeline/sources/`'a alınır ve sha256 kaydedilir. Ağır ElementEmbeddings paketi kurulmaz; yalnızca ham dosyalar kullanılır.

**Lisans:** ElementEmbeddings MIT'dir. Vektörlerin asıl kaynakları (Magpie: Ward ve ark. 2016; Mat2Vec: Tshitoyan ve ark. 2019; ara depo CBFV) ayrı ayrı kontrol edilir. Lisansı belirsizse kullanılmaz ve kullanıcıya sorulur.

**Kapsam:**
- Magpie 97 element (H–Bk). Cf–Og (21 element) Magpie haritasında `absent` olur ve "Veri yok" şeridine gider.
- Mat2Vec 118 elementin hepsini kapsar.

**Ön işlem ve mesafe:**
- Magpie: 22 özelliğin her biri 97 element üzerinden z-puanına çevrilir; öklid mesafesi kullanılır. Özelliklerin ölçekleri çok farklıdır.
- Mat2Vec: ham 200 boyutlu vektörler, kosinüs mesafesi. Kelime gömmeleri için standart ölçü budur ve özgün makalede de bu kullanılır.
- **Aynı ön işlem ve mesafe hem UMAP'te hem komşulukta (K7) kullanılır.**

**UMAP ayarları** (`umap-learn` 0.6.0, `uv.lock` ile sabit):

| Ayar | Değer |
|---|---|
| `n_components` | 2 |
| `n_neighbors` | 15 |
| `min_dist` | 0,3 |
| `metric` | yukarıdaki gibi |
| `init` | `"spectral"` |
| `n_epochs` | 500 |
| `random_state` | 42 |
| `transform_seed` | 42 |

- `random_state` verilince umap-learn paralel çalışmayı kapatır; aynı ortamda sonuç deterministiktir.
- Koordinatlar en-boy oranı korunarak [0, 1] aralığına ölçeklenir ve 4 ondalığa yuvarlanır. Yalnızca koordinatlar yuvarlanır; bilimsel değerlere dokunulmaz.

**Çakışma çözme** (Python'da, deterministik):
- Her element, kenarı `s = 0,04` (normalleştirilmiş birim) olan eksene hizalı bir kare olarak düşünülür. `s` çıktıya parametre olarak yazılır.
- En fazla 1000 tur yapılır. Her turda çiftler (Z₁, Z₂) sırasıyla taranır. Çakışan çift, daha az iç içe geçtiği eksen boyunca her biri çakışmanın yarısı kadar itilerek ayrılır. Tam üst üste binen çiftlerde küçük Z sola gider.
- Hiç çakışma kalmayınca durur. Rastgelelik kullanılmaz.
- En büyük ve ortalama yer değiştirme veri raporuna yazılır. **En büyük yer değiştirme 0,1'i aşarsa veri hattı hata verir.** Bu durumda `s` küçültülür ve gerekçesi rapora yazılır.

### K7. Komşuluk ölçütü

- **Klasik (her düzen ve 3. grup seçeneği ayrı) ve Janet:** Izgarada dik bitişiklik (yukarı, aşağı, sol, sağ) olan dolu hücreler. En fazla 4 komşu. Yer tutucular ve boş hücreler komşu sayılmaz. 18 sütunda ayraç satırı nedeniyle f-satırları ana tabloya bitişik değildir.
- **Benzerlik haritası:** Özgün çok boyutlu uzayda, K6'daki ön işlem ve mesafeyle **k = 4** en yakın komşu. Eşitlikte küçük Z önce gelir. Vektörü olmayan elementin komşusu yoktur (`absent`).
- **Gerekçe:** k = 4, ızgaradaki en fazla 4 dik komşuyla aynı ölçektir. Böylece "Komşuluk örtüşmesi: 2/4" özeti her mercekte aynı paydayla okunur.
- **Özellik uzayı** komşuları bu aşamada üretilmez; Aşama 5'te tarayıcıda hesaplanır.

---

## Çıktı dosyaları (`src/data/`)

| Dosya | İçerik |
|---|---|
| `sources.json` | `id`, ad, URL, sürüm veya erişim tarihi, lisans, atıf gerekli mi, ham dosyanın sha256'sı, doğrulayan ve tarih |
| `elements.json` | 118 element: kimlik alanları (K1) ve 11 özellik (§4.2 şeması) |
| `properties.json` | Özellik kataloğu: `id`, `label_key` (`tr.ts` anahtarı), birim, `scale` (`linear` / `log`), `log_allowed` (yalnızca `density`), `axis` (11 özelliğin hepsi), `status_label` (`mendeleev_number` için `false`) |
| `layouts.json` | `classic18_{iupac, la_ac, lu_lr}`, `classic32_{la_ac, lu_lr}`, `janet`, yer tutucular |
| `similarity.json` | `magpie` ve `mat2vec` koordinatları, parametreler, durumlar |
| `neighbors.json` | Her düzen için ızgara komşuları; Magpie ve Mat2Vec için k = 4 |
| `relativity_cards.json` | Yalnızca doğrulanmış kartlar |

**Ortak kurallar:**
- JSON: UTF-8, `ensure_ascii=False`, 2 boşluk girinti, sıralı anahtarlar, sonda satır sonu.
- Çıktılarda zaman damgası bulunmaz; tarihler yalnızca kaynak kayıtlarındadır.

**Özellik adları neden `tr.ts`'te?** Prompt, `properties.json` içinde Türkçe ad istiyor. Ancak `AGENTS.md` §2.2'ye göre arayüz metinleri yalnızca `tr.ts`'te yaşar; bu yüzden JSON'da anahtar tutulur. Element adları ise veridir ve `elements.json` içinde `name_tr` olarak kalır.

---

## Görevler (her biri tek commit)

- [ ] **G0: R1 yanıtları.** `docs/review/ASAMA-1-plan.md` içindeki her maddeye "uygulandı / reddedildi (gerekçe) / ertelendi" yanıtı; gerekiyorsa bu planı güncelle. | Dosyalar: `docs/review/ASAMA-1-plan.md`, `docs/plan/ASAMA-1.md` | Test: yok
- [ ] **G1: Kaynak anlık görüntüleri ve kayıt.**
  - Python bağımlılıkları (`mendeleev==1.4.0`, `numpy`, `umap-learn==0.6.0`).
  - `pipeline/fetch_sources.py` (yalnızca elle çalıştırılır, ağ kullanır) ve `npm run data:fetch`.
  - `pipeline/sources/<id>/` altında ham dosyalar ve `manifest.json`.
  - `pipeline/curated/sources.json` (lisans ve atıf bilgileri).
  - `build_00_sources.py` → `src/data/sources.json`. mendeleev için paket sürümü ve `elements.db`'nin sha256'sı.
  - `iupac_group3.json`.
  - `KAYNAKLAR.md` "Doğrulandı" sütunu.
  - Ortak modül `pipeline/mercek_pipeline/` (JSON yazımı, değer şeması, doğrulayıcı).
  - Test: sha256 eşleşiyor; her kaynakta lisans, URL ve sürüm veya tarih var; "kontrol edilecek" diye bırakılmış lisans yok.
- [ ] **G2: Türkçe adlar.**
  - `pipeline/curated/names_tr.csv` (`Z, sembol, ad_tr, kaynak, not`), iki yayımlanmış kaynaktan derlenir: TÜBİTAK Bilim ve Teknik posteri ve MEB ders kitabı ya da eşdeğeri.
  - Bütün farklar `docs/plan/ASAMA-1-ad-farklari.md` dosyasına tablo olarak yazılır. Kararı bekleyen satırlarda `ad_tr` boş kalır.
  - Ajan ad üretmez ve çevirmez. Kaynaklara erişemezse kullanıcıdan ister.
  - Test: 118 satır; Z benzersiz; her satırda kaynak var; 104 ≠ "Kurçatovyum"; 113, 115, 117 ve 118 `TERIMLER.md` ile aynı.
- [ ] **G3: Element kimliği.**
  - `build_10_elements.py` (kimlik kısmı) ve `madelung.py` (Madelung sırası, blok).
  - Alanlar: Z, sembol, `name_tr` (kararı bekleyenlerde `null`), periyot, grup, blok, elektron dizilimi ve durumu, kategori (`category_overrides.csv` ile Po), `superheavy`, `discovery`, `reference_isotope`.
  - Test: 118 element, Z 1–118 benzersiz; PubChem ile mendeleev sembolleri aynı; kategori sayıları; Po `post_transition_metal`; antik elementlerde `year: null` ve `ancient: true`.
- [ ] **G4: Durum istisnaları araştırması** (yalnızca küratörlü dosyalar, kod yok).
  - `status_overrides.csv`, `absent_reasons.csv`; yeni kaynaklar `KAYNAKLAR.md` ve `curated/sources.json`'a eklenir.
  - Her satır için kaynakta bulunan yer (sayfa, tablo, bölüm) yazılır.
  - Test: her satırın `source_id`'si kayıtlı; `status` ve `note` değerleri geçerli.
- [ ] **G5: Özellik değerleri ve katalog.**
  - `build_10_elements.py`'ye 11 özellik eklenir; K1 ve K1b uygulanır.
  - `properties.json` üretilir; `tr.ts`'e özellik ve kategori anahtarları eklenir.
  - `TERIMLER.md`'de olmayan terimler (kovalent yarıçap, Pauling elektronegatifliği, Allen elektronegatifliği, Mendeleev numarası, keşif yılı) sözlüğe **öneri** olarak eklenir ve kullanıcı onayı beklenir.
  - Test:
    - Her değer şemaya uyuyor; `absent` dışındaki her değerin birimi tanımlı (birimsiz olanlar açıkça `null`); `source` kimlikleri `sources.json`'da var.
    - He, Ne ve Ar Pauling değerleri `absent/undefined`, 0 değil.
    - Og ve Cn'de hiç `measured` yok; Z ≥ 104'te dökme özellikler `measured` değil.
    - İyonlaşma enerjisi bayrak eşlemesi doğru.
    - `npm run lint` ve `npm run test` geçiyor (`tr.ts` değiştiği için).
- [ ] **G6: Düzenler.**
  - `build_30_layouts.py` → `layouts.json` (K4, K5).
  - Test: her düzende 118 element, çakışma yok; Janet kontrol noktaları, satır uzunlukları ve blok sırası; Klasik kontrol noktaları (Fe (8, 3); He (17, 0); her seçenekte La, Lu, Ac ve Lr'nin yeri; IUPAC yer tutucuları).
- [ ] **G7: Benzerlik haritası.**
  - `build_40_similarity.py` → `similarity.json` (K6).
  - Test: iki ayrı çalıştırmada çıktı bayt bayt aynı; hiçbir kare çakışmıyor; en büyük yer değiştirme ≤ 0,1; Magpie'de Cf–Og `absent`.
- [ ] **G8: Komşuluklar.**
  - `build_50_neighbors.py` → `neighbors.json` (K7).
  - Test:
    - Izgara komşuluğu simetrik ve en fazla 4.
    - He'nin Klasik 18 komşuları yalnızca [Ne].
    - Benzerlik komşuları, ham vektörlerden yeniden hesaplanan k-NN ile birebir aynı.
    - En az bir elementte 2B koordinatlardan hesaplanan k-NN farklı çıkıyor; bu, komşuların 2B haritadan hesaplanmadığını kanıtlar.
- [ ] **G9: Görelilik kartları.**
  - `KAYNAKLAR.md`'deki her kart için: açık erişimli metin açılır, karttaki her sayı metinde bulunur, yeri kaydedilir, DOI'nin çözüldüğü doğrulanır.
  - `pipeline/curated/relativity_cards.json`: yalnızca yapılandırılmış veri (iddia kimliği, sayılar, birim, durum, DOI, yer, doğrulama tarihi). Düzyazı yoktur; kart metni Aşama 5'te `tr.ts`'e girer.
  - `build_60_relativity.py` yalnızca doğrulanmış kartları çıkarır. Doğrulanamayanların nedeni veri raporuna yazılır.
  - Açık erişimli metni olmayan bir kaynak için ajan başka bir kaynak önerebilir, ama kullanıcı onayı olmadan değiştiremez.
  - Test: her sayının DOI'si ve yeri var; Og ve Cn'de `measured` yok.
- [ ] **G10: Veri raporu.**
  - `build_90_report.py` → `docs/veri-raporu.md` (deterministik). İçerik:
    - Özellik başına durum sayıları.
    - Kaynaklar arası farklar. Eşik: |a − b| > max(mutlak tolerans, %1 × |a|). Mutlak toleranslar: pm 1; eV 0,01; K 1; g/cm³ 0,01; elektronegatiflik 0,02; atom kütlesi 0,001; yıl 0.
    - İkincilde değeri olup birincilde olmayanlar.
    - Verisi olmayan elementler.
    - Durum istisnaları.
    - Doğrulanamayan kaynaklar ve kartlar.
    - Benzerlik yer değiştirme istatistikleri.
    - Kararı bekleyen ad sayısı.
  - Test: rapor yeniden üretilince değişmiyor; bütün bölümler mevcut.
- [ ] **G11: Bütünlük kontrolü.**
  - `rm src/data/*.json && npm run data && git diff --exit-code` temiz geçiyor (ağsız).
  - `test_iskelet.py` gerçek testlerle değiştirilir.
  - `docs/DURUM.md` güncellenir.

Görevlerden biri tek commit'e sığmayacak kadar büyürse uygulayıcı durur ve görevi böler (`CLAUDE.md`).

## Kabul kriterleri (gözle ve testle doğrulanabilir)

1. `npm run data` ağ bağlantısı olmadan sıfırdan çalışıyor; `src/data/` ve `docs/veri-raporu.md` yeniden üretiliyor ve `git diff` boş.
2. `npm run test:data`, `npm run test`, `npm run lint` ve `npm run build` geçiyor.
3. `elements.json`'da tam 118 element var. Her bilimsel değer §4.2 şemasına uyuyor ve `source` kimliği `sources.json`'da kayıtlı. `src/data/` altında elle yazılmış değer yok: her dosyayı bir `build_*.py` üretiyor.
4. Og ve Cn için `measured` etiketli hiçbir değer yok. Soy gazların Pauling değerleri `absent/undefined`; hiçbir tanımsız değer 0 değil.
5. Janet ve Klasik kontrol noktaları testle doğrulanmış. Her düzende 118 element tam bir hücrede.
6. Benzerlik koordinatları iki çalıştırmada aynı; çakışma yok; en büyük yer değiştirme ≤ 0,1.
7. Benzerlik komşularının çok boyutlu uzayda hesaplandığı testle kanıtlanmış.
8. `relativity_cards.json` yalnızca doğrulanmış kartları içeriyor; her sayının DOI'si ve metindeki yeri var.
9. `docs/veri-raporu.md` var ve okunabilir; `docs/plan/ASAMA-1-ad-farklari.md` var ve kullanıcı kararı bekleyen satırları listeliyor.
10. Kullanılan her kaynağın `KAYNAKLAR.md`'de "Doğrulandı" tarihi ve `sources.json`'da lisansı var.

## Riskler ve açık sorular

1. **Varsayılan `measured` politikası (K1b.4).** Derlenmiş tablolar değer bazında durum bildirmiyor; yanlış etiket riski istisna listesi ve R2 örneklemiyle azaltılıyor ama sıfırlanmıyor. Yöntem sayfasında açıkça yazılacak.
2. **Yarı ampirik → `estimated` eşlemesi.** Bu eşleme Pr, Pa, Fm, Md, Sg, Bh ve Hs'nin iyonlaşma enerjisini varsayılan görünümde gizler. Daha yumuşak seçenek `calculated` olurdu. R1 ve R2 görüşü istenir.
3. **Türkçe ad kaynakları.** Poster ve ders kitabının çevrim içi erişimi belirsiz; kullanıcının dosya sağlaması gerekebilir.
4. **Au kartı.** Pyykkö 1988 (*Chem. Rev.*) açık erişimli değil; kart doğrulanamayabilir. Yerine kaynak önermek kullanıcı onayına bağlı.
5. **Mat2Vec'in sınırları.** Süper ağır elementler literatürde çok az geçtiği için vektörleri zayıf. "In" ve "As" gibi semboller İngilizce kelimelerle karışıyor. Yöntem sayfasında belirtilecek.
6. **UMAP belirlenimciliği** yalnızca aynı paket sürümleri ve aynı ortam için garanti. Çıktı depoya alındığı için site etkilenmez; başka makinede yeniden üretim küçük farklar verebilir.
7. **"Reaktif ametaller" terimi** yaygın kullanımda halojenleri de kapsar; burada halojenler ayrı sınıftır (H, C, N, O, P, S, Se kalır). Terimin korunması veya "ametaller" yapılması kullanıcı kararıdır (`TERIMLER.md`).
8. **Birimler.** Türk ders kitapları iyonlaşma enerjisi için kJ/mol, atom kütlesi için "akb/u" kullanır. Veri kaynak biriminde (eV, boyutsuz) saklanır; gösterim birimi Aşama 5 ve 6'da kararlaştırılır.
9. **Yeni terimler.** `TERIMLER.md`'ye eklenecek terimler (G5) kullanıcı onayı bekler.
10. **IUPAC tablosu.** 2022 sürümünün güncelliği G1'de doğrulanacak.
11. **Magpie'nin kapsamı.** Varsayılan benzerlik haritasında 21 element (Cf–Og) "Veri yok" şeridinde olacak.

## Kapsam dışı (bu aşamada yapılmayacaklar)

- Her türlü arayüz ve bileşen. `tr.ts`'e yalnızca anahtar eklenir.
- İzotop listesi (`isotopes.json`) ve kabuk elektron sayıları: Aşama 5'te, inceleme paneliyle birlikte.
- Özellik uzayı komşuları: tarayıcıda, Aşama 5.
- Görelilik ısı haritası, basınç, kozmik köken, spektrum: v2.
- Glawe ve Pettifor numaraları; Magpie ve Mat2Vec dışındaki gömmeler.
- 32 sütunlu IUPAC düzeni (kullanıcı kararı).
