# Aşama 1 — Veri hattı

## Amaç

Sitenin göstereceği bütün bilimsel veriyi, kaynağı izlenebilir ve testlerle doğrulanmış biçimde `src/data/` altına JSON olarak üretmek. Veri hattı yalnızca depoya alınmış ham kaynak anlık görüntülerinden çalışır; aynı girdiden her seferinde bayt bayt aynı çıktıyı üretir. Bu aşamada arayüz yapılmaz.

## Okunan belgeler

`AGENTS.md` (§2, §4, §7), `PRODUCT.md`, `TERIMLER.md`, `docs/KAYNAKLAR.md`, `docs/DURUM.md`, `prompts/01-veri-hatti.md`, sonraki aşamaların veri ihtiyacı için `prompts/03`–`06`, denetim için `prompts/R1` ve `R2`.

Plan yazılırken kaynakların kendisi de incelendi (2026-12-03): PubChem Periodic Table JSON (17 sütun, 118 satır), mendeleev 1.4.0 içindeki `elements.db` (sütunlar, `propertymetadata` atıfları, kapsamlar), ElementEmbeddings deposundaki `magpie.csv` ve `mat2vec.csv`.

## Kullanıcı kararları (2026-12-03)

- **Yarı metal sınırı:** Altı element (B, Si, Ge, As, Sb, Te). Polonyum geçiş sonrası metal sayılır.
- **32 sütun:** Yalnızca La–Ac ve Lu–Lr seçenekleriyle üretilir. IUPAC seçiliyken 32 sütuna geçilirse arayüz Lu–Lr'yi kullanır ve kısa bir not gösterir (Aşama 2).
- **Kategori modeli (R1 #2):** PubChem'in 10 sınıfı (halojenler ayrı sınıf, "bilinmeyen" sınıfı yok). `DESIGN.md` §3.2 buna göre güncellendi; taramalı gösterim `superheavy` bayrağına geçti.
- **"Reaktif ametaller" terimi korunur** (H, C, N, O, P, S, Se). Yöntem sayfasında halojenlerin ayrı sınıf olarak gösterildiği belirtilir.

- **Lisans kararları (G1a, 2026-12-03):** Magpie ve Mat2Vec dosyaları ElementEmbeddings'in MIT lisansıyla ve atıfla kullanılır (ara depo CBFV lisanssız; Yöntem sayfasında belirtilir). IUPAC PDF'i depoya alınmaz; `iupac_group3.json` URL, sha256 ve gözlemi tutar, test PDF'i değil kaydı denetler. CIAAW ve PubChem açık lisans metni taşımaz; olgusal veri olarak atıfla kullanılır.

R1 plan denetimine (`docs/review/ASAMA-1-plan.md`) verilen yanıtlar bu plana işlendi (2026-12-03).

---

## Temel kararlar

### K1. Birincil kaynaklar

**İlke:** Her özellik için tek birincil kaynak vardır. İkincil kaynak yalnızca çapraz kontrol içindir; birincil kaynakta değer yoksa ikincilden **otomatik doldurma yapılmaz**. İkincilde değeri olan ama birincilde olmayan elementler veri raporunda ayrıca listelenir.

| Özellik (`id`) | Birim | Birincil | Çapraz kontrol | Gerekçe |
|---|---|---|---|---|
| Atom kütlesi (`atomic_mass`) | yok (boyutsuz) | CIAAW 2024 (`atomic-weights.htm` + `abridged-atomic-weights.htm`) | mendeleev | Standart atom kütleleri doğrudan CIAAW 2024 anlık görüntüsünden alınır (tekil değerler tam hassasiyette, aralık biçimli 14 element CIAAW 2024 kısaltılmış değeriyle). R2 #8 ile mendeleev 2016'dan güncellendi. |
| Atom yarıçapı (`atomic_radius`) | pm | mendeleev `atomic_radius_rahm` | yok | Bkz. K2. |
| Kovalent yarıçap (`covalent_radius`) | pm | mendeleev `covalent_radius_cordero` (Cordero 2008) | mendeleev `covalent_radius_pyykko` (Pyykkö ve Atsumi 2009) | Cordero, kristal yapı veritabanındaki deneysel bağ uzunluklarından türetilmiştir (Z 1–96). Pyykkö 118 elementi kapsar ama ağır elementlerde hesaba dayanır. |
| Pauling elektronegatifliği (`en_pauling`) | yok | mendeleev (CRC 2014) | PubChem | PubChem aktinitlerde (Am–No için 1,3) işaretsiz tahminler içeriyor; mendeleev Pu'da duruyor. |
| Allen elektronegatifliği (`en_allen`) | eV | mendeleev (Mann ve ark. 2000) | yok | Makine tarafından okunabilir tek kaynak. Kaynaktaki gibi eV olarak saklanır, Pauling birimine çevrilmez. |
| Birinci iyonlaşma enerjisi (`ionization_energy_1`) | eV | mendeleev `ionizationenergies` (`ion_charge = 0`) | PubChem | Her değerde "kuramsal" ve "yarı ampirik" bayrağı var. Durumu kaynağın kendi bayrağından türetilebilen tek özellik budur. |
| Elektron ilgisi (`electron_affinity`) | eV | mendeleev (CRC 2014 ve belgelenmiş güncellemeler) | PubChem | Nb, Co ve Pb için yeni ölçümlerle güncellenmiş. Metastabil iyonlardan alınan negatif değerler (He, Be, N, Ar, Xe) kullanılmaz; bkz. K1b. |
| Yoğunluk (`density`) | g/cm³ | PubChem | mendeleev | mendeleev, süper ağır elementlerde Vikipedi kaynaklı öngörüler içeriyor (ör. Hs 40,7). PubChem bu elementleri boş bırakıyor. |
| Erime noktası (`melting_point`) | K | mendeleev `phasetransitions` (CRC 2016) | PubChem | Süblimleşme ve faz dönüşümü bayrakları var. Karbonun standart basınç dışındaki erime noktası dışlanmış; PubChem ise 3823 K veriyor. Allotrop ve süblimleşme kuralları: K1c. |
| Kaynama noktası (`boiling_point`) | K | mendeleev `phasetransitions` (CRC 2016) | PubChem | Erime noktasıyla aynı. |
| Mendeleev numarası (`mendeleev_number`) | yok | mendeleev (Villars 2004 ve mendeleev'in genişletmesi) | yok | Tek kaynak. Model tabanlı bir sıralama olduğu için durumu `calculated`; arayüzde diğer değerler gibi "hesap" etiketiyle gösterilir, özel bayrak yoktur. |

**Kimlik alanları (§4.2 şemasına girmez, ama her birinin `source` alanı vardır):**

- **Z, sembol:** PubChem ile mendeleev birebir eşleşmeli; eşleşmezse veri hattı durur.
- **Elektron dizilimi:** PubChem birincil; `pipeline/curated/econf_overrides.csv` ile lavrensiyum (Z = 103) `mendeleev`/NIST ASD görelilikli temel durumuna (`[Rn] 5f14 7s2 7p1`) çekilir (R2 #1). "(predicted)" işaretli olanlar `calculated`, diğerleri `measured`; Z ≥ 104 işaretten bağımsız olarak hiçbir zaman `measured` olmaz (K1b.6). mendeleev ile alt kabuk dolulukları üzerinden karşılaştırılır; farklar raporda yer alır. Şema:
  ```json
  "electron_configuration": {
    "shorthand": "[Ar] 3d6 4s2",
    "full": "1s2 2s2 2p6 3s2 3p6 3d6 4s2",
    "subshells": [{"n": 1, "l": 0, "electrons": 2}, …],
    "status": "measured",
    "source": "pubchem"
  }
  ```
  `shorthand` ve `full` düz ASCII'dir (üst simge arayüzde yapılır). Ham dizedeki "(predicted)" ve diğer İngilizce ekler temizlenir; `full`, `subshells`'ten üretilir. Teknik mod iki biçimi birlikte gösterir (Aşama 5).
- **Periyot:** mendeleev.
- **Grup:** mendeleev `group_id`. Ancak 57–71 ve 89–103 için `null`, çünkü 3. grup üyeliği düzen seçeneğine bağlıdır (K5).
- **Blok:** Madelung (n+l) algoritmasıyla hesaplanır; Janet ile aynı fonksiyon kullanılır (K4). Kimlik alanındaki `sources.block: "derived:madelung"` değeri, dış kaynak yerine deterministik algoritmadan türetilen alanlar için `derived:` ön ek kuralını kullanır (R2 #16). mendeleev `block` ile karşılaştırılır; farklar (beklenenler La, Lu, Ac, Lr) raporda yer alır.
- **Kategori:** Bkz. K3.
- **Keşif:** `discovery: {year, ancient, source}`. mendeleev birincil (`AGENTS.md` §4.3, R2 #5): elementin yalıtım yılını esas alır (`discovery_year is None` → `ancient: true`, 13 klasik element). PubChem çapraz kontrol (alüminyum ile kalsiyumu antik çağ, floru 1670 verdiği için R2 #5 ile ikincile alındı). Keşif yılı tarihsel bir kayıttır, ölçüm değildir; bu yüzden §4.2 değer şemasına konmaz ve Özellik uzayında eksen olmaz.
- **Başvuru izotopu:** CIAAW'ın standart atom kütlesi vermediği 34 elementte (Tc, Pm ve 84 ile sonrası; Th, Pa ve U hariç) `atomic_mass` değeri `absent/undefined` olur. Bunun yerine CIAAW radyoaktif elementler tablosunun anlık görüntüsünden (`pipeline/sources/ciaaw/radioactive-elements.htm`, 2 Aralık 2026 / Nubase2026, R2 #3) en uzun yarılanma süreli izotop ve CIAAW'ın ayırt edilemez saydığı adaylar `reference_isotope: {mass_number, candidates, basis, source}` alanına yazılır; arayüz bunu köşeli parantezle gösterir. Böylece Og ve Cn için "ölçüm" etiketli bir atom kütlesi oluşmaz. Hangi elementlerin standart değeri olmadığı CIAAW 2024 tablosundan (`atomic-weights.htm`) belirlenir. Aralık biçiminde verilen 14 element (H, Li, B, C, N, O, Mg, Si, S, Cl, Ar, Br, Tl, Pb) standart değeri olan elementlerdir ve CIAAW 2024 kısaltılmış (`abridged-atomic-weights.htm`) değerini kullanır.
- **Süper ağır bayrağı:** `superheavy: true` (Z ≥ 104). Kategori değil, ayrı bir bayraktır; arayüzde kategori renginin üzerine tarama olarak çizilir (`DESIGN.md` §3.2). Tanımın kaynağı `KAYNAKLAR.md`'ye yazılır.
- **Süblimleşme bayrağı:** `sublimes: {value: true, source, locator}`. Standart basınçta erimeden süblimleşen elementler için (K1c). Yalnızca kaynağın bayrağından türetilir.

### K1b. Durum (`status`) politikası

1. **Kaynakta değer yoksa:** `absent`, `note: "not_measured"`.
2. **`undefined` ve `unknown`** yalnızca `pipeline/curated/absent_reasons.csv` içinde, kaynağı belirtilerek atanır. Örneğin He, Ne ve Ar için Pauling elektronegatifliği `undefined` olur, asla 0 olmaz. Kararlı anyonu olmayan elementlerin elektron ilgisi de bu dosyada `undefined` olarak işaretlenir.
   - **Soy gazların Pauling değerleri:** He, Ne, Ar → `absent/undefined` (kararlı bileşikleri yok). Kr ve Xe → kaynak değeri korunur (bileşikleri bilinir). **G4 düzeltmesi:** mendeleev'de yalnızca Xe (2,60) var; Kr'de değer yok, PubChem'in 3,00'ü otomatik doldurulmaz (K1), Kr `absent/not_measured` olur ve raporda listelenir. Rn → kaynakta değer varsa korunur, yoksa `absent/not_measured`. Og → `absent/not_measured`. Bu ayrım `absent_reasons.csv` satırlarının kaynağıyla belgelenir.
   - **Birincil kaynağı bastırma:** Birincil kaynakta değer olduğu hâlde kullanılmayacaksa (ör. metastabil anyonlardan gelen negatif elektron ilgisi: He, Be, N, Ar, Xe), `absent_reasons.csv` satırı değeri bastırır ve `absent/undefined` atar. Bastırılan ham değer veri raporunda listelenir; çıktıya yazılmaz.
3. **Kaynağın kendi bayrağı varsa o kullanılır.** İyonlaşma enerjisinde `is_theoretical` → `calculated`, `is_semi_empirical` → `estimated` (NIST ASD'de köşeli parantezli yarı ampirik değerler enterpolasyon veya ekstrapolasyondur; §4.2'deki tanıma birebir uyar, R1 #12 ile onaylandı). Pr ve Pa'nın neden bu sınıfta olduğu Yöntem sayfasında açıklanır. Elektron diziliminde "(predicted)" → `calculated`.
4. **Diğer bütün değerler varsayılan olarak `measured` kabul edilir.** Bu bir politika varsayımıdır; derlenmiş tablolar (CRC, PubChem) değer bazında durum bildirmez. Yöntem sayfasında "bilinen sınırlamalar" altında açıkça yazılır.
5. **İstisnalar** `pipeline/curated/status_overrides.csv` dosyasında tutulur: `z, property, status, source_id, locator, reason`. Her satırın, `sources.json`'da kayıtlı ve doğrulanmış bir kaynağı olmalıdır. Uygulayıcının kaynakla araştıracağı adaylar şunlardır (bu plan statülerini önceden belirlemez):
   - Dökme hâlde hiç elde edilmemiş elementlerin yoğunluk, erime ve kaynama değerleri: At, Fr ve Z ≥ 100 (kaynaklarda işaretsiz Fm 1800 K, Md ve No 1100 K, Lr 1900 K gibi değerler var).
   - Ağır elementlerin elektron ilgisi değerleri (Fr, Ra, Ac; Og için mendeleev 0,056 eV veriyor).
   - Kovalent yarıçap (Cordero 2008): kristal veritabanında bağı bulunmayan elementler (ör. He, Ne, Ar, Po, At, Rn, Fr, Ra, Ac, Pm). Makalenin kendi tablosundaki dipnotlara göre değerlendirilir.
   - Pauling elektronegatifliği: Po, At, Fr, Ra ve Ac–Pu.
   - **Kaynak bulunamazsa değer tahminle `estimated` yapılmaz.** Sert kuralın (madde 6) kapsadığı bir değer için kaynaklı istisna bulunamazsa değer bastırılır ve `absent/not_measured` olur; diğer durumlarda uygulayıcı durur ve kullanıcıya sorar (§2.1).
6. **Sert kurallar (testle):**
   - Og ve Cn'de hiçbir değer `measured` olamaz.
   - Z ≥ 100 ile At ve Fr için yoğunluk, erime noktası ve kaynama noktası `measured` olamaz (dökme hâlde elde edilmediler).
   - Z ≥ 104 için elektron ilgisi ve elektron dizilimi `measured` olamaz.
   - Tanımsız değer hiçbir zaman 0 olarak yazılamaz.

### K1c. Faz geçişleri: allotrop ve süblimleşme

- **Allotrop seçimi:** `phasetransitions` tablosunda bir element için birden fazla satır varsa, kaynağın standart koşullardaki referans hâli olarak gösterdiği allotropun satırı seçilir (ör. grafit, beyaz fosfor, rombik kükürt, gri arsenik, beyaz kalay için kaynakta nasıl gösteriliyorsa). Seçim kodda kural olarak değil, `pipeline/curated/phase_choices.csv` (`z, row_key, reason, source_id, locator`) dosyasında tutulur. Birden fazla satırı olup bu dosyada kaydı olmayan element varsa veri hattı durur.
- **Standart basınçta erime noktası olmayanlar:** 1 atm'de erimeden süblimleşen elementler (C, As vb.) ve 1 atm'de katılaşmayan helyum için `melting_point` → `absent/undefined`, `absent_reasons.csv` üzerinden kaynaklı. Bunlar "ölçülmemiş" değildir.
- **Süblimleşme sıcaklığı `boiling_point` alanına yazılmaz.** Süblimleşen elementlerde `boiling_point` de `absent/undefined` olur ve `sublimes` bayrağı açılır; inceleme paneli bunu yazıyla açıklar (Aşama 5). Süblimleşme sıcaklığı v1'de ayrı bir özellik değildir; ham değer veri raporunda listelenir.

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

**Kaynak:** PubChem `GroupBlock` (tam olarak 10 sınıf). Kullanıcı kararıyla (2026-12-03) `DESIGN.md` §3.2'deki palet bu 10 sınıfa göre güncellendi; "bilinmeyen" sınıfı yoktur.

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
- **Süper ağır elementler:** PubChem'in grup benzerliğine dayalı kategorileri korunur (ör. Og soy gaz, Cn geçiş metali). `superheavy` bayrağıyla işaretlenir ve arayüzde taramalı çizilir. Yöntem sayfasında bu kategorilerin deneysel değil, gruptan çıkarım olduğu yazılır; Og kartındaki "katı, yarı iletken" öngörüsü bu ayrımı örnekler. "Süper ağır elementler" terimi 11. renk sınıfı değil, bu bayrağın adıdır.
- **Türkçe adlar** `src/i18n/tr.ts` içinde yaşar; JSON'da yalnızca kod bulunur.

### K4. Janet düzeni algoritması

1. Alt kabuklar Madelung sırasıyla üretilir: önce n+l artan, eşitlikte n artan (1s, 2s, 2p, 3s, 3p, 4s, 3d, …). Her alt kabuğun kapasitesi 2(2l+1).
2. Elektronlar bu sırayla 1'den 118'e dağıtılır. Z numaralı elementin konumu, Z'nci elektronun düştüğü alt kabuktur. İdealleştirilmiş Madelung dolumu kullanılır; gerçek dizilimdeki istisnalar (Cr, Cu, Pd, La vb.) konumu değiştirmez. Bu, Yöntem sayfasında belirtilir.
3. **Satır** `row = (n + l) − 1` (0–7). Teknik etiket için `n_plus_l` (1–8) ayrı alan olarak yazılır. **Sütun** `col` = blok başlangıcı + alt kabuk içindeki sıra. Bloklar soldan sağa f (0–13), d (14–23), p (24–29), s (30–31); toplam 32 sütun.
4. Hiçbir konum elle yazılmaz. Aynı fonksiyon elementlerin `block` alanını da üretir.

**Koordinat sırası:** Bu planda ve bütün testlerde konumlar `(col, row)` sırasıyla ve 0 tabanlı yazılır.

**Kontrol noktaları (testle):**

| Element | Konum `(col, row)` | Ne doğrular |
|---|---|---|
| H | (30, 0) | |
| He | (31, 0) | Be'nin (31, 1) tam üstünde, s-bloğunda |
| La | (0, 6) | f-bloğunun başı |
| Lu | (14, 6) | d-bloğunun başı, Y'nin (14, 5) altında |
| Ac | (0, 7) | |
| Lr | (14, 7) | |
| Ra | (31, 6) | |
| Og | (29, 7) | |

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

**Koordinat biçimi (Janet dahil bütün düzenlerde):** Her element için 0 tabanlı tam sayı ızgara `{col, row}` (`0 ≤ col < cols`, `0 ≤ row < rows`) ve normalleştirilmiş hücre merkezi `x = (col + 0,5) / cols`, `y = (row + 0,5) / rows`. Böylece `x` ve `y` her zaman (0, 1) aralığındadır; bu bir testle denetlenir. Düzen başına `cols` ve `rows` da yazılır ki arayüz en-boy oranını koruyabilsin.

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

**Girdi denetimi:** Vektörlerde `NaN` veya sonsuz değer ya da sıfır normlu vektör (kosinüs mesafesinde 0/0) varsa veri hattı durur.

**Çakışma çözme** (Python'da, deterministik):
- Her element, kenarı `s = 0,04` (normalleştirilmiş birim) olan eksene hizalı bir kare olarak düşünülür. `s` çıktıya parametre olarak yazılır.
- İtme sırasında hedef ayrım `s + 2·10⁻⁴`'tür; böylece 4 ondalığa yuvarlama iki kareyi yeniden çakıştıramaz.
- En fazla 1000 tur yapılır. Her turda çiftler (Z₁, Z₂) sırasıyla taranır. Çakışan çift, daha az iç içe geçtiği eksen boyunca her biri çakışmanın yarısı kadar itilerek ayrılır. Tam üst üste binen çiftlerde küçük Z sola gider.
- **Sınır koşulu:** Her itmeden sonra merkezler `[s/2, 1 − s/2]` aralığına kırpılır; yeniden ölçekleme yapılmaz.
- Hiç çakışma kalmayınca durur. Rastgelelik kullanılmaz. 1000 tur sonunda çakışma kalırsa veri hattı hata verir.
- **Son doğrulama yuvarlanmış çıktı üzerinde yapılır:** her çiftte `max(|Δx|, |Δy|) ≥ s` ve bütün merkezler `[s/2, 1 − s/2]` içinde.
- En büyük ve ortalama yer değiştirme veri raporuna yazılır. **En büyük yer değiştirme 0,1'i aşarsa veri hattı hata verir.** Bu durumda `s` küçültülür ve gerekçesi rapora yazılır.

### K7. Komşuluk ölçütü

- **Klasik (her düzen ve 3. grup seçeneği ayrı) ve Janet:** Izgarada dik bitişiklik (yukarı, aşağı, sol, sağ) olan dolu hücreler. En fazla 4 komşu. Yer tutucular ve boş hücreler komşu sayılmaz. 18 sütunda ayraç satırı nedeniyle f-satırları ana tabloya bitişik değildir.
- **Benzerlik haritası:** Özgün çok boyutlu uzayda, K6'daki ön işlem ve mesafeyle **k = 4** en yakın komşu. Eşitlikte küçük Z önce gelir. Vektörü olmayan elementin komşusu yoktur (`absent`).
- **Gerekçe:** k = 4, ızgaradaki en fazla 4 dik komşuyla uyumlu bir üst sınırdır. Izgarada kenar, köşe ve f-bloğu elementlerinin 1, 2 veya 3 komşusu olabilir; bu yüzden örtüşme özetinin paydası sabit değildir, o elementin o mercekteki gerçek komşu sayısıdır (Aşama 5).
- **Özellik uzayı** komşuları bu aşamada üretilmez; Aşama 5'te tarayıcıda hesaplanır.

---

## Çıktı dosyaları (`src/data/`)

| Dosya | İçerik |
|---|---|
| `sources.json` | `id`, ad, URL, sürüm veya erişim tarihi, lisans, atıf gerekli mi, ham dosyanın sha256'sı, doğrulayan ve tarih |
| `elements.json` | 118 element: kimlik alanları (K1) ve 11 özellik (§4.2 şeması) |
| `properties.json` | Özellik kataloğu: `id`, `label_key` (`tr.ts` anahtarı), birim, `scale` (varsayılan; 11 özelliğin hepsinde `linear`), `log_allowed` (`density`, `melting_point`, `boiling_point` için `true`, diğerlerinde `false`), `axis` (11 özelliğin hepsi). Özelliğe özel durum bayrağı yoktur. |
| `layouts.json` | `classic18_{iupac, la_ac, lu_lr}`, `classic32_{la_ac, lu_lr}`, `janet`, yer tutucular |
| `similarity.json` | `magpie` ve `mat2vec` koordinatları, parametreler, durumlar; her iki haritada 118 elementin tamamı kayıtlıdır (vektörü olmayanlar `absent`) |
| `neighbors.json` | Her düzen için ızgara komşuları; Magpie ve Mat2Vec için k = 4 |
| `relativity_cards.json` | Yalnızca doğrulanmış kartlar |

**Ortak kurallar:**
- JSON: UTF-8, `ensure_ascii=False`, 2 boşluk girinti, sıralı anahtarlar, sonda satır sonu.
- Çıktılarda zaman damgası bulunmaz; tarihler yalnızca kaynak kayıtlarındadır.

**Özellik adları neden `tr.ts`'te?** Prompt, `properties.json` içinde Türkçe ad istiyor. Ancak `AGENTS.md` §2.2'ye göre arayüz metinleri yalnızca `tr.ts`'te yaşar; bu yüzden JSON'da anahtar tutulur. Element adları ise veridir ve `elements.json` içinde `name_tr` olarak kalır.

---

## Görevler (her biri tek commit)

- [x] **G0: R1 yanıtları.** `docs/review/ASAMA-1-plan.md` içindeki her maddeye "uygulandı / reddedildi (gerekçe) / ertelendi" yanıtı; bu plan, `DESIGN.md` §3.2, `TERIMLER.md` onay kaydı ve `KAYNAKLAR.md` güncellendi. | Test: yok
- [x] **G1a: Kaynak anlık görüntüleri ve lisanslar.** (2026-12-03; IUPAC PDF kullanıcı kararıyla depoya alınmadı, yalnızca sha256 ve gözlem kaydı tutuldu)
  - Python bağımlılıkları (`mendeleev==1.4.0`, `numpy`, `umap-learn==0.6.0`).
  - `pipeline/fetch_sources.py` (yalnızca elle çalıştırılır, ağ kullanır) ve `npm run data:fetch`.
  - `pipeline/sources/<id>/` altında ham dosyalar ve `manifest.json`: PubChem, mendeleev `elements.db`, ElementEmbeddings (`magpie.csv`, `mat2vec.csv`), IUPAC tablosu PDF'i, **CIAAW standart atom kütleleri tablosu**.
  - `pipeline/curated/sources.json` (lisans ve atıf bilgileri); `iupac_group3.json`.
  - `KAYNAKLAR.md`: CIAAW satırı eklenir; "Doğrulandı" sütunu doldurulur.
  - Lisansı belirsiz kaynak çıkarsa durulur ve kullanıcıya sorulur.
- [x] **G1b: Ortak modül ve kaynak kaydı.** (2026-12-03)
  - Ortak modül `pipeline/mercek_pipeline/` (JSON yazımı, değer şeması, doğrulayıcı).
  - `build_00_sources.py` → `src/data/sources.json`. mendeleev için paket sürümü ve `elements.db`'nin sha256'sı.
  - Test: sha256 eşleşiyor; her kaynakta lisans, URL ve sürüm veya tarih var; "kontrol edilecek" diye bırakılmış lisans yok.
- [x] **G2: Türkçe adlar.** (2026-12-03; kaynaklar: TÜBİTAK Bilim ve Teknik posteri 2019, MEB Kimya 10 s. 288, farklarda TDK; 14 fark kullanıcı kararıyla çözüldü, 118 ad dolu)
  - `pipeline/curated/names_tr.csv` (`Z, sembol, ad_tr, kaynak, not`), iki yayımlanmış kaynaktan derlenir: TÜBİTAK Bilim ve Teknik posteri ve MEB ders kitabı ya da eşdeğeri.
  - Bütün farklar `docs/plan/ASAMA-1-ad-farklari.md` dosyasına tablo olarak yazılır. Kararı bekleyen satırlarda `ad_tr` geçici olarak boş kalır; G3–G10 bu hâlde ilerleyebilir, ama **Aşama 1 kapanışı (C adımı) 118 elementin tamamında `name_tr` dolu olmadan yapılmaz.**
  - Ajan ad üretmez ve çevirmez. Kaynaklara erişemezse kullanıcıdan ister.
  - Test: 118 satır; Z benzersiz; her satırda kaynak var; 104 kararı verilmişse `ad_tr == "Rutherfordiyum"` (`TERIMLER.md` §1), boşsa test kapanış kontrolünde başarısız olur; 113, 115, 117 ve 118 `TERIMLER.md` ile aynı.
- [x] **G3: Element kimliği.** (2026-12-03; Po istisnasının dayanağı kullanıcı kararı, Vernon 2013 metni doğrulanamadı; süper ağır bayrağı Red Book IR-3.5 aktinit tanımından türetildi)
  - `build_10_elements.py` (kimlik kısmı) ve `madelung.py` (Madelung sırası, blok).
  - Alanlar: Z, sembol, `name_tr` (kararı bekleyenlerde `null`), periyot, grup, blok, elektron dizilimi (K1 şeması), kategori (`category_overrides.csv` ile Po), `superheavy`, `discovery`, `reference_isotope` (CIAAW anlık görüntüsünden).
  - Test: 118 element, Z 1–118 benzersiz; PubChem ile mendeleev sembolleri aynı; kategori sayıları; Po `post_transition_metal`; antik elementlerde `year: null` ve `ancient: true`; elektron diziliminde "predicted" veya başka İngilizce metin kalmamış; `full` ile `subshells` tutarlı; Z ≥ 104 dizilimi `measured` değil; standart atom kütlesi olan elementler CIAAW listesiyle birebir aynı.
- [x] **G4: Ham değer taraması ve durum istisnaları.** (2026-12-03) Sonuçlar:
  - `absent_reasons.csv` dayanağı kayıtlı kaynak, `rule:` (proje kuralı) veya kullanıcı kararı olabilir; değerin kendisindeki `source` her zaman birincil kaynaktır.
  - Kullanıcı kararı (2026-12-03): durumu kaynakta belirtilmeyen ve doğrulanamayan şüpheli değerler bastırılır (`unknown`): soy gazlar, Pm, Po, At, Fr, Ra, Ac–Cm kovalent yarıçapı; Po, At, Fr, Ra, Ac–Pu Pauling; Fr, Ra, Ac elektron ilgisi.
  - K1b.6 sert kuralına takılan ve kaynaklı istisnası olmayan değerler bastırıldı (`not_measured`): At, Fr, Fm–Lr erime noktası; Og elektron ilgisi. At yoğunluğu mendeleev açıklamasına göre `estimated`.
  - Yb'nin negatif elektron ilgisi (−0,02 eV) de K1b.2 uyarınca `undefined`.
  - Helyumun 1 atm'de katılaşmadığını belirten açık bir kaynak bulunamadı; erime noktası `not_measured` kalır (R2'ye not).
  - Önce `pipeline/tools/scan_raw.py` ham kaynak değerlerini döker (Z ≥ 100, At, Fr; Cordero kovalent yarıçapı; ağır elementlerde Pauling; negatif elektron ilgileri; birden fazla `phasetransitions` satırı olan elementler; süblimleşme bayrakları). Çıktı `docs/plan/ASAMA-1-tarama.md` dosyasına yazılır ve istisna araştırması bu dökümden yürür.
  - `status_overrides.csv`, `absent_reasons.csv`, `phase_choices.csv`; yeni kaynaklar `KAYNAKLAR.md` ve `curated/sources.json`'a eklenir.
  - Her satır için kaynakta bulunan yer (sayfa, tablo, bölüm) yazılır.
  - Test: her satırın `source_id`'si kayıtlı; `status` ve `note` değerleri geçerli.
- [x] **G5: Özellik değerleri ve katalog.** (2026-12-03; beş yeni terim kullanıcı tarafından onaylandı ve `tr.ts`'e girdi; `run_all.py`'nin ilk betikten sonra durması hatası düzeltildi)
  - `build_10_elements.py`'ye 11 özellik eklenir; K1, K1b ve K1c uygulanır.
  - `properties.json` üretilir.
  - `TERIMLER.md`'de olmayan terimler (kovalent yarıçap, Pauling elektronegatifliği, Allen elektronegatifliği, Mendeleev numarası, keşif yılı) kaynaklarıyla birlikte sözlüğe **öneri** olarak eklenir ve kullanıcı onayı beklenir. `tr.ts`'e yalnızca sözlükte onaylı terimlerin anahtarları (kategoriler ve onaylı özellik adları) eklenir; beş yeni terimin anahtarları onaydan sonra, Aşama 1 kapanışından önce eklenir.
  - Test:
    - Her değer şemaya uyuyor; `absent` dışındaki her değerin birimi tanımlı (birimsiz olanlar açıkça `null`); `source` kimlikleri `sources.json`'da var.
    - `properties.json` birimleri, mendeleev `propertymetadata` birimleriyle (PubChem birincilse PubChem başlıklarıyla) eşleşiyor.
    - He, Ne ve Ar Pauling değerleri `absent/undefined`, 0 değil; Xe kaynak değerinde; Kr `absent/not_measured` (mendeleev'de yok).
    - Og ve Cn'de hiç `measured` yok; K1b.6'daki bütün sert kurallar.
    - C ve As erime noktası `absent/undefined` (He: tanımsızlığını belirten açık kaynak bulunamadı, `not_measured`); süblimleşen elementlerde `boiling_point` süblimleşme sıcaklığı değil.
    - İyonlaşma enerjisi bayrak eşlemesi doğru.
    - `npm run lint`, `npm run test` ve `npm run check:slop` geçiyor (`tr.ts` değiştiği için).
- [x] **G6: Düzenler.** (2026-12-03)
  - `build_30_layouts.py` → `layouts.json` (K4, K5).
  - Test: her düzende 118 element, çakışma yok, `x` ve `y` (0, 1) içinde; Janet kontrol noktaları, satır uzunlukları ve blok sırası; Klasik 18 kontrol noktaları `(col, row)`: Fe (7, 3), He (17, 0); her seçenekte La, Lu, Ac ve Lr'nin yeri; IUPAC yer tutucuları.
- [x] **G7: Benzerlik haritası.** (2026-12-03; Magpie 77 turda, Mat2Vec 24 turda çözüldü, en büyük yer değiştirme 0,0375 ve 0,0181. Koordinatlar doğrudan [s/2, 1 − s/2] karesine ölçeklenir; kayan nokta artığının sonsuz döngü yaratmaması için 10⁻⁹ tolerans eklendi)
  - `build_40_similarity.py` → `similarity.json` (K6).
  - Test: iki ayrı çalıştırmada çıktı bayt bayt aynı; yuvarlanmış çıktıda hiçbir kare çakışmıyor ve hepsi sınır içinde; en büyük yer değiştirme ≤ 0,1; her iki haritada 118 kayıt; Magpie'de Cf–Og `absent`; girdi vektörlerinde `NaN`/sonsuz yok ve sıfır normlu vektör yok.
- [x] **G8: Komşuluklar.** (2026-12-03)
  - `build_50_neighbors.py` → `neighbors.json` (K7).
  - Test:
    - Izgara komşuluğu simetrik ve en fazla 4.
    - He'nin Klasik 18 komşuları yalnızca [Ne].
    - Benzerlik komşuları, ham vektörlerden yeniden hesaplanan k-NN ile birebir aynı.
    - En az bir elementte 2B koordinatlardan hesaplanan k-NN farklı çıkıyor; bu, komşuların 2B haritadan hesaplanmadığını kanıtlar.
- [x] **G9: Görelilik kartları.** (2026-12-03; 3 kart doğrulandı: Og erime, Og yarı iletken, Cn soy sıvı. Au ve Hg kaynakları açık erişimli değil ve açık alternatif bulunamadı; dışarıda, kullanıcı kararı bekliyor)
  - `KAYNAKLAR.md`'deki her kart için: açık erişimli metin açılır, karttaki her sayı metinde bulunur, yeri kaydedilir, DOI'nin çözüldüğü doğrulanır.
  - `pipeline/curated/relativity_cards.json`: yalnızca yapılandırılmış veri (iddia kimliği, sayılar, birim, durum, DOI, yer, doğrulama tarihi). Düzyazı yoktur; kart metni Aşama 5'te `tr.ts`'e girer.
  - `build_60_relativity.py` yalnızca doğrulanmış kartları çıkarır. Doğrulanamayanların nedeni veri raporuna yazılır.
  - Açık erişimli metni olmayan bir kaynak için ajan açık erişimli bir alternatif (PMC, arXiv veya CC BY yayın) arar ve kullanıcıya önerir; kullanıcı kararını vermeden kaynak değiştirilmez. Bekleyen karar `docs/DURUM.md` karar listesine yazılır.
  - Test: her sayının DOI'si ve yeri var; Og ve Cn'de `measured` yok.
- [x] **G10: Veri raporu.** (2026-12-03; `build_90_report.py` `npm run data` ile çalışır)
  - `build_90_report.py` → `docs/veri-raporu.md` (deterministik). İçerik:
    - Özellik başına durum sayıları.
    - Kaynaklar arası farklar. Eşik: |a − b| > max(mutlak tolerans, %1 × |a|). Mutlak toleranslar: pm 1; eV 0,01; K 1; g/cm³ 0,0001 (gaz yoğunlukları 10⁻⁴–10⁻² aralığında olduğu için); elektronegatiflik 0,02; atom kütlesi 0,001; yıl 0.
    - Bastırılan ham değerler (K1b.2) ve süblimleşme sıcaklıkları.
    - İkincilde değeri olup birincilde olmayanlar.
    - Verisi olmayan elementler.
    - Durum istisnaları.
    - Doğrulanamayan kaynaklar ve kartlar.
    - Benzerlik yer değiştirme istatistikleri.
    - Kararı bekleyen ad sayısı.
  - Test: rapor yeniden üretilince değişmiyor; bütün bölümler mevcut.
- [x] **G11: Bütünlük kontrolü.** (2026-12-03; `src/data/*.json` ve rapor silinip ağ ad alanı kapalıyken (`unshare -rn`) yeniden üretildi, `git diff` boş)
  - `rm src/data/*.json && npm run data && git diff --exit-code` temiz geçiyor (ağsız).
  - `test_iskelet.py` gerçek testlerle değiştirilir.
  - `docs/DURUM.md` güncellenir.

Görevlerden biri tek commit'e sığmayacak kadar büyürse uygulayıcı durur ve görevi böler (`CLAUDE.md`).

## Kabul kriterleri (gözle ve testle doğrulanabilir)

1. `npm run data` ağ bağlantısı olmadan sıfırdan çalışıyor; `src/data/` ve `docs/veri-raporu.md` yeniden üretiliyor ve `git diff` boş.
2. `npm run test:data`, `npm run test`, `npm run lint`, `npm run build` ve `npm run check:slop` geçiyor.
3. `elements.json`'da tam 118 element var. Her bilimsel değer §4.2 şemasına uyuyor ve `source` kimliği `sources.json`'da kayıtlı. `src/data/` altında elle yazılmış değer yok: her dosyayı bir `build_*.py` üretiyor.
4. Og ve Cn için `measured` etiketli hiçbir değer yok; K1b.6'daki bütün sert kurallar testle sağlanıyor. He, Ne ve Ar'ın Pauling değerleri `absent/undefined`; Xe kaynak değerinde, Kr `not_measured`; hiçbir tanımsız değer 0 değil.
5. Janet ve Klasik kontrol noktaları testle doğrulanmış. Her düzende 118 element tam bir hücrede.
6. Benzerlik koordinatları iki çalıştırmada aynı; çakışma yok; en büyük yer değiştirme ≤ 0,1.
7. Benzerlik komşularının çok boyutlu uzayda hesaplandığı testle kanıtlanmış.
8. `relativity_cards.json` yalnızca doğrulanmış kartları içeriyor; her sayının DOI'si ve metindeki yeri var. Doğrulanan kart sayısı ve dışlanan her kartın gerekçesi veri raporunda ve `docs/DURUM.md` karar listesinde yazılı.
9. `docs/veri-raporu.md` var ve okunabilir. `docs/plan/ASAMA-1-ad-farklari.md` var ve bütün satırlar kullanıcı tarafından karara bağlanmış; 118 elementin tamamında `name_tr` dolu.
10. Kullanılan her kaynağın `KAYNAKLAR.md`'de "Doğrulandı" tarihi ve `sources.json`'da lisansı var.
11. `TERIMLER.md`'ye eklenen yeni terimler onaylanmış ve onay kaydına yazılmış; anahtarları `tr.ts`'te.

## Riskler ve açık sorular

1. **Varsayılan `measured` politikası (K1b.4).** Derlenmiş tablolar değer bazında durum bildirmiyor; yanlış etiket riski istisna listesi ve R2 örneklemiyle azaltılıyor ama sıfırlanmıyor. Yöntem sayfasında açıkça yazılacak.
2. **Yarı ampirik → `estimated` eşlemesi.** Bu eşleme Pr, Pa, Fm, Md, Sg, Bh ve Hs'nin iyonlaşma enerjisini varsayılan görünümde gizler. R1 eşlemeyi onayladı (#12); R2 görüşü de istenir.
3. **Türkçe ad kaynakları.** Poster ve ders kitabının çevrim içi erişimi belirsiz; kullanıcının dosya sağlaması gerekebilir.
4. **Au kartı.** Pyykkö 1988 (*Chem. Rev.*) açık erişimli değil; kart doğrulanamayabilir. Yerine kaynak önermek kullanıcı onayına bağlı.
5. **Mat2Vec'in sınırları.** Süper ağır elementler literatürde çok az geçtiği için vektörleri zayıf. "In" ve "As" gibi semboller İngilizce kelimelerle karışıyor. Yöntem sayfasında belirtilecek.
6. **UMAP belirlenimciliği** yalnızca aynı paket sürümleri ve aynı ortam için garanti. Çıktı depoya alındığı için site etkilenmez; başka makinede yeniden üretim küçük farklar verebilir.
7. **"Reaktif ametaller" terimi** yaygın kullanımda halojenleri de kapsar; burada halojenler ayrı sınıftır (H, C, N, O, P, S, Se kalır). Kullanıcı terimin korunmasına karar verdi (2026-12-03); Yöntem sayfasında açıklanır.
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

## Kapanış kabul kontrolü (R2 düzeltmeleri sonrası, C adımı, 2026-12-03)

| # | Kriter | Durum |
|---|---|---|
| 1 | `npm run data` ağsız, sıfırdan, `git diff` boş | Sağlandı (R2 sonrası yeniden doğrulandı) |
| 2 | `test:data` (160), `test` (12), `lint`, `build`, `check:slop` | Sağlandı |
| 3 | 118 element, §4.2 şeması, kayıtlı kaynaklar, elle yazılmış değer yok | Sağlandı (`test_element_values.py`, `test_integrity.py`) |
| 4 | Og/Cn'de ölçüm yok, sert kurallar, soy gaz Pauling, He erime `undefined`, R2 bastırmaları | Sağlandı; Kr Pauling `not_measured`; Hf/Po/At EA, Po/At/Rn Allen, Ac kaynama, Lu Pauling bastırıldı |
| 5 | Janet ve Klasik kontrol noktaları | Sağlandı (`test_layouts.py`) |
| 6 | Benzerlik: belirlenimci, çakışmasız, yer değiştirme ≤ 0,1 | Sağlandı (en büyük 0,0375) |
| 7 | Komşular çok boyutlu uzayda | Sağlandı (`test_neighbors.py`) |
| 8 | Yalnızca doğrulanmış kartlar; dışlananların gerekçesi | 3 kart (`og_semiconductor` `±0,6 eV` dahil); Au ve Hg dışarıda, gerekçe raporda ve `DURUM.md`'de |
| 9 | Veri raporu; 118 ad dolu, farklar karara bağlı | Sağlandı (`phase_choices.csv` ve kayan nokta artığı düzeltildi) |
| 10 | Her kaynakta doğrulama tarihi ve lisans | Sağlandı (`ciaaw` 2024/2026 ve `mendeleev` alt kaynakları güncel) |
| 11 | Yeni terimler onaylı, `tr.ts`'te | Sağlandı |
