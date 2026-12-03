# Denetim — Aşama 1 — bilim

Model ve ayar: Antigravity, Gemini 4 Neon (Extra / xhigh)   Tarih: 2026-12-03

Aşama 1 veri hattının mühendislik altyapısı (determinizm, SHA-256 doğrulaması, 118 kalıcı nesne, düzen hesapları, çok boyutlu benzerlik komşulukları, oganesson ve kopernikyum için `measured` yasağı, 156 veri testi) sağlam kurulmuştur. Ancak bağımsız bilimsel denetimde, doğrudan kaynak hatalarından veya varsayılan `measured` politikasından sızan **5 kritik bilimsel hata**, **7 önemli tutarsızlık/eksiklik** ve **4 küçük bulgu** tespit edilmiştir. Bu kritik bulgular giderilmeden Aşama 1 kapatılmamalıdır.

---

## Kritik (düzeltilmeden ilerlenmez)

### 1. Lavrensiyumun (Z = 103) elektron dizilimi hatalı ve `measured` etiketli

- **Sorun:** Lavrensiyumun temel durum elektron dizilimi `[Rn] 5f14 6d1 7s2` olarak ve `status: "measured"` etiketiyle sunuluyor. Oysa güçlü görelilik etkileri (spin-yörünge yarılması) nedeniyle 7p₁/₂ alt kabuğu 6d₃/₂'nin altına iner; lavrensiyumun temel durum dizilimi **`[Rn] 5f14 7s2 7p1`** biçimindedir. Mercek'in görelilik etkilerini ve 3. grup tartışmasını merkeze alan bir proje olduğu düşünüldüğünde, görelilik dışı eski `6d1` diziliminin üstelik "ölçüm" etiketiyle gösterilmesi doğrudan bilimsel hatadır.
- **Kanıt:**
  - Çıktı: `src/data/elements.json:18580` (`shorthand: "[Rn] 5f14 6d1 7s2"`, `status: "measured"`, `source: "pubchem"`).
  - Rapor: `docs/veri-raporu.md:214` (PubChem `[Rn] 5f14 6d1 7s2` ile `mendeleev` `5f14 7s2 7p1` farkı kaydedilmiş ama PubChem'de kalınmış).
  - Orijinal kaynaklar: NIST Atomic Spectra Database (`https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html` — depodaki `pipeline/sources/mendeleev/elements.db` içindeki `ionizationenergies.ground_shells` sütununda dahi `[Rn].5f14.7s2.7p` kayıtlıdır) ve birinci iyonlaşma enerjisini `4,96 eV` ölçerek `7p1` temel durumunu deneysel olarak destekleyen Sato ve ark. (*Nature* 2015, 520, 209–212, DOI `10.1038/nature14342`).
- **Öneri:** Lavrensiyumun elektron dizilimini `[Rn] 5f14 7s2 7p1` olarak düzelt (elektron dizilimi için NIST ASD kaynaklı `mendeleev` `ionizationenergies.ground_shells` / `elements.electronic_configuration` ile çapraz doğrulama veya kaynaklı istisna kuralı ekle; Z = 110–111'de PubChem'in görelilikli `6d8 7s2` / `6d9 7s2` öngörüsü korunabilir). Ayrıca lavrensiyumun diziliminin doğrudan optik tayf ölçümünden ziyade iyonlaşma enerjisi ve görelilikli kuramsal hesapla desteklendiğini durum notunda değerlendir.

### 2. Deneysel olarak ölçülmemiş veya geçersiz kılınmış eski kuramsal tahminler `measured` ("ölçüm") etiketi taşıyor

- **Sorun:** K1b.4'teki "durum bayrağı olmayan değerleri varsayılan olarak `measured` kabul et" politikası nedeniyle, birincil kaynaklarda işaretsiz yer alan birden fazla kuramsal tahmin/ekstrapolasyon çıktıya **`measured`** olarak sızmıştır. Bunların bir kısmı güncel deneysel ölçümlerle büyük oranda çelişmektedir.
- **Kanıt:**
  1. **Astatin (Z = 85) elektron ilgisi — `2,8 eV` (`measured`):** `src/data/elements.json:14819` (`mendeleev`, CRC 2014). 2014 yılında astatinin elektron ilgisi henüz deneysel olarak ölçülmemişti; `2,8 eV` eski bir tahmindir. İlk deneysel ölçüm CERN-ISOLDE'de Leimbach ve ark. (*Nature Communications* 2020, 11, 3824, DOI `10.1038/s41467-020-17599-2`, açık erişim CC BY 4.0) tarafından **`2,41578(7) eV`** olarak yapılmıştır. Mevcut değer gerçek ölçümden `%16` (`0,384 eV`) sapmakta ve yanlış biçimde `measured` görünmektedir.
  2. **Polonyum (Z = 84) elektron ilgisi — `1,9 eV` (`measured`):** `src/data/elements.json:14612` (`mendeleev`, CRC 2014). Polonyumun elektron ilgisi hâlen deneysel olarak ölçülmemiştir; `1,9 eV` eski yarı ampirik bir tahmindir (güncel görelilikli kuantal hesaplar ~`1,4–1,47 eV` aralığını verir; bkz. Borschevsky ve ark. / Göteborg lazer fotokoparma grubu değerlendirmeleri).
  3. **Hafniyum (Z = 72) elektron ilgisi — `0,014 eV` (`measured`):** `src/data/elements.json:12213` (`mendeleev`, CRC 2014). `0,014 eV` eski bir kuramsal tahmindir; ilk yüksek hassasiyetli deneysel ölçüm Tang ve ark. (2019, *Phys. Rev. Lett.* / Tsinghua SEVI grubu) tarafından **`0,1780(6) eV`** olarak belirlenmiştir (12 kattan fazla fark).
  4. **Polonyum (`13,0 eV`), astatin (`14,1 eV`) ve radon (`15,4 eV`) Allen elektronegatifliği (`measured`):** `src/data/elements.json:14619, 14826, 15033`. Mann, Meek ve Allen (*J. Am. Chem. Soc.* 2000, 122, 2780–2783) çalışmasında bu üç ağır p-bloğu elementi için serbest atom tayf verileri eksik olduğundan değerler ekstrapolasyon/tahminle türetilmiştir (örneğin astatinin birinci iyonlaşma enerjisi bile ilk kez 2013'te ölçülmüştür).
  5. **Aktinyum (Z = 89) kaynama noktası — `3473,15 K` (`measured`):** `src/data/elements.json:15646` (`mendeleev`, CRC 2016: `3200 °C`). Aktinyumun yüksek sıcaklık kaynama noktası deneysel olarak ölçülmemiş, lantan ve periyodik eğilimlerden tahmin edilmiştir (`~3500 ± 300 K`).
- **Öneri:**
  - Astatin elektron ilgisi için açık erişimli (CC BY 4.0) Leimbach ve ark. (2020) kaynağını `sources.json`'a ekleyip deneysel `2,41578 eV` değerini kullan ya da CRC'deki eski `2,8 eV` tahminini bastır (`absent/unknown`).
  - Polonyum ve hafniyum elektron ilgileri, polonyum–astatin–radon Allen elektronegatiflikleri ve aktinyum kaynama noktası için `measured` etiketini kaldır: kaynaklı biçimde `estimated` olarak işaretle veya mevcut "durumu doğrulanamayan şüpheli değer bastırılır" kullanıcı kararıyla `absent/unknown` yap.

### 3. Başvuru izotopu hesabı doğrulanmamış süper ağır izotopları seçiyor (`[295]`, `[290]`, `[282]`)

- **Sorun:** `build_10_elements.py`, CIAAW standart atom kütlesi olmayan 34 element için `mendeleev` `isotopes` tablosunda en uzun yarılanma süresine sahip izotopu hiçbir doğrulama süzgeci olmadan seçiyor. Ancak `mendeleev` tablosu NUBASE2020'deki doğrulanmamış/tartışmalı (`#` veya unconfirmed) izotop kayıtlarını işaretlerini atarak içe aktarmıştır. Bu nedenle **oganesson** için bugüne kadar deneysel olarak doğrulanmış tek izotop olan **`294`** yerine doğrulanmamış **`295`** (`680 ± 540 ms`), **flerovyum** için **`289`** yerine doğrulanmamış **`290`** (`80 ± 60 s`), **darmstadtiyum** için **`281`** yerine doğrulanmamış **`282`** (`4,2 ± 3,3 dk`) seçilmiştir.
- **Kanıt:**
  - Kod ve çıktı: `pipeline/build_10_elements.py:107–116`; `src/data/elements.json:22116` (Og: `295`), `21211` (Fl: `290`), `20314` (Ds: `282`); `docs/veri-raporu.md:462, 466, 470`.
  - Orijinal kaynaklar ve proje içi çelişki:
    - CIAAW radyoaktif elementler tablosu (`https://www.ciaaw.org/radioactive-elements.htm`) ve IUPAC 2022 periyodik tablosu: darmstadtiyum `(281)`, flerovyum `(289)`, oganesson `(294)`.
    - Deponun kendi görelilik kaynağı olan Smits ve ark. (2020, `pipeline/sources/smits2020-og/PMC7814676.xml`) özeti: *"Only five atoms of Og have been successfully produced in nuclear collision experiments, with an estimate half-life for ²⁹⁴₁₁₈Og of 0.69⁺⁰·⁶⁴₋₀·₂₂ ms."*
    - Planın kendi örneği: `docs/plan/ASAMA-1.md:65` (`ör. [294]`).
    - Ayrıca kopernikyumda (Z = 112) `elements.db` içinde `285` (`30±8 s`, doğrulanmış) ile `286` (`30±30 s`, doğrulanmamış) eşit yarılanma süresine sahip olduğundan `285` yalnızca `-mass_number` bağ kırma kuralı sayesinde tesadüfen seçilmiştir.
- **Öneri:** Başvuru izotopu için `mendeleev` `isotopes` tablosundan filtresiz `max(half_life)` almak yerine, CIAAW radyoaktif elementler tablosunu (`https://www.ciaaw.org/radioactive-elements.htm`) veya IUPAC periyodik tablosunun doğrulanmış başvuru izotoplarını anlık görüntü olarak al (veya `elements.db`'de zaten CIAAW radyoaktif tablosundan çekilmiş olan `elements.atomic_weight` ile çapraz kontrol zorunluluğu koy).

### 4. Lütesyumun (Z = 71) Pauling elektronegatifliği yukarı akış veri hatası nedeniyle `1,0`

- **Sorun:** Lütesyumun Pauling elektronegatifliği çıktıda `1,0` (`measured`) olarak yer alıyor. Lantanit serisi boyunca Pauling elektronegatifliği `La 1,10 → Ce 1,12 → Pr 1,13 → Nd 1,14 → Sm 1,17 → Gd 1,20 → Dy 1,22 → Ho 1,23 → Er 1,24 → Tm 1,25` şeklinde monoton artarken, serinin sonundaki lütesyumda birdenbire **`1,0`** değerine (lantandan bile aşağıya) düşmektedir. Bu fiziksel eğilimi bozan belirgin bir yukarı akış veri hatasıdır.
- **Kanıt:**
  - Çıktı: `src/data/elements.json:12029` (`value: 1.0`, `status: "measured"`, `source: "mendeleev"`).
  - Rapor: `docs/veri-raporu.md:131` (mendeleev `1`, PubChem `1,27`).
  - Orijinal kaynaklar: Allred (1961, *J. Inorg. Nucl. Chem.* 17, 215–221) ve güncel *CRC Handbook of Chemistry and Physics* tabloları ile PubChem Periodic Table lütesyum için **`1,27`** verir (Pauling 1960 özgün tablosunda dahi `1,2`'dir, `1,0` değildir).
  - Ek bağlam: `mendeleev` `en_pauling` sütunu, bazı 6. periyot metallerinde Allred (1961) güncellemesi yerine eski Pauling (1960) değerlerini tutuyor (`W: 1,7` vs PubChem `2,36`; `Au: 2,4` vs `2,54`; `Pb: 1,8` vs `2,33`; `Tl: 1,8` vs `1,62` — `src/data/elements.json:12623, 13613, 14217`; `AGENTS.md` §4.2'nin kendi şema örneği bile altın için `2,54` değerini kullanmaktadır).
- **Öneri:** Lütesyumun hatalı `1,0` değerini çıktıda bırakma: ya `absent_reasons.csv` ile bastır (`unknown`) ya da kullanıcı kararıyla `en_pauling` için Allred (1961) uyumlu kaynak/istisna tanımla. Tungsten, altın, kurşun ve talyumdaki Pauling (1960) ile Allred (1961) farkını Yöntem sayfasında açıkça belirt.

### 5. Keşif yılında alüminyum ve kalsiyum "antik çağ", flor "1670" olarak kaydedilmiş

- **Sorun:** PubChem `YearDiscovered` sütununun birincil alınması nedeniyle **alüminyum** ve **kalsiyum** `ancient: true` ("antik çağdan beri bilinir"), **flor** `1670`, **silisyum** ise `1854` olarak üretilmiştir. PubChem bu sütunda elementin yalıtımını değil, bileşiklerinin (şap, kireç, hidroflorik asitle cam aşındırma) ilk tarihsel kullanımını esas almıştır. Metalik alüminyum (1825, Ørsted / 1827, Wöhler), metalik kalsiyum (1808, Davy) ve elementel flor (1886, Moissan) modern kimyanın keşifleridir; Türk kimya müfredatı ve bilim tarihi açısından "Alüminyum: antik çağ" ve "Flor: 1670" açık olgusal yanlıştır.
- **Kanıt:**
  - Çıktı: `src/data/elements.json:1705` (Al: `ancient: true, year: null`), `2781` (Ca: `ancient: true, year: null`), `1123` (F: `year: 1670`), `1858` (Si: `year: 1854`).
  - Çapraz kontrol: `docs/veri-raporu.md:234–237` (`mendeleev`: Al `1825`, Ca `1808`, F `1886`, Si `1824`).
- **Öneri:** Keşif yılı birincil kaynağını elementin yalıtım/tanımlanma yılını esas alan `mendeleev`'e geçir (antik elementler `mendeleev`'de boş bırakılan 11 klasik/erken elementle sınırlandırılır; çinko `1746` ve bizmut `1753` için PubChem veya tarihsel kaynakla tutarlı karar verilir) ya da PubChem korunacaksa Al, Ca, F, Si gibi bariz bileşik-tarihi girişleri için kaynaklı küratörlü düzeltme uygula.

---

## Önemli

### 6. Elektron ilgisinde kararlı anyonu olmayan elementler tutarsız ayrılmış (`undefined` vs `not_measured`)

- **Sorun:** Kararlı negatif iyon oluşturmayan kapalı/yarı-dolu kabuklu elementlerin yalnızca altısı (`He, Be, N, Ar, Xe, Yb`) `absent/undefined` işaretlenirken, aynı fiziksel nedene sahip **`Ne, Mg, Mn, Zn, Kr, Cd, Hg, Rn`** elementleri `absent/not_measured` ("ölçülmemiş") olarak bırakılmıştır. Bu ayrım fiziksel değil, yalnızca `mendeleev` veritabanının Andersen (2004) metastabil anyon değerlerini ilk altı element için saklayıp diğerlerini `NULL` bırakmasından doğan bir veri artefaktıdır. Öğrenci arayüzde "Argon: tanımsız" ama "Neon: ölçülmemiş" veya "Berilyum: tanımsız" ama "Magnezyum ve çinko: ölçülmemiş" gördüğünde yanlış bilimsel sonuç çıkarır.
- **Kanıt:** `docs/veri-raporu.md:341–342`; `src/data/elements.json:1334` (Ne), `1630` (Mg), `3679` (Mn), `4494` (Zn), `5502` (Kr), `7627` (Cd), `13797` (Hg), `15026` (Rn) — tamamı `status: "absent", note: "not_measured"`.
- **Öneri:** En azından kararlı anyonu bulunmadığı yerleşik bilgi olan soy gazlar (Ne, Kr, Rn) ve kapalı alt kabuklu metaller (Mg, Zn, Cd, Hg, Mn) için birincil kaynak gösterilerek `absent_reasons.csv` üzerinden `undefined` atanmalı; yapılamıyorsa Yöntem sayfasında bu ayrımın sınırları açıkça yazılmalıdır.

### 7. Helyumun 1 atm erime noktası `not_measured` kalmış; oysa dayanak deponun içinde mevcut

- **Sorun:** Helyumun standart basınçtaki (101,325 kPa) erime noktası `absent/not_measured` ("ölçülmemiş") etiketli. Rapor buna gerekçe olarak "helyumun 1 atm'de katılaşmadığını belirten açık bir kaynak bulunamadığını" yazıyor. Oysa bu fiziksel olgu (`absent/undefined` olmalı, bkz. `docs/plan/ASAMA-1.md:92` K1c) hem deponun kendi `mendeleev` veritabanında hem de kamu malı NIST yayınlarında açıkça kayıtlıdır.
- **Kanıt:**
  - Çıktı ve rapor: `src/data/elements.json:228` (`note: "not_measured"`); `docs/veri-raporu.md:492`.
  - Kaynak 1 (depoda mevcut): `pipeline/sources/mendeleev/elements.db` `elements.description` (Z = 2): *"Lowest boiling point of all elements and can only be solidified under pressure."*
  - Kaynak 2 (kamu malı): NIST Technical Note 1334 (Arp, McCarty & Friend, 1998, *Thermophysical Properties of Helium-4*, NIST) — 1 atm'de 0 K'ye dek sıvı kalır, katılaşma için ≈2,5 MPa (~25 atm) gerekir.
- **Öneri:** `pipeline/curated/absent_reasons.csv` dosyasına Z = 2 `melting_point` → `undefined` satırını ekle (`mendeleev` `elements.description` ve/veya NIST TN 1334 dayanağıyla).

### 8. Standart atom kütleleri 2013/2016 döneminden geliyor; depodaki CIAAW 2024 tablosuyla 15 elementte uyuşmuyor

- **Sorun:** `src/data/sources.json:24` CIAAW kaynağını `"2024 (Gd, Lu ve Zr 2024'te güncellendi)"` şeklinde belgelemekte; ancak `build_10_elements.py:169–170` atom kütlesi sayılarını hâlâ Meija ve ark. (2016 / CIAAW 2013) tabanlı `mendeleev` `atomic_weight` sütunundan alıyor. Sonuç olarak depodaki `pipeline/sources/ciaaw/atomic-weights.htm` (2024) tablosuyla **14 tekil elementte** ve **argonda** sayısal fark oluşmuştur.
- **Kanıt:** `pipeline/sources/ciaaw/atomic-weights.htm` ile `src/data/elements.json` karşılaştırması:
  - **Zr (`elements.json:6169`):** `91,224` vs CIAAW 2024 `91,222(3)`
  - **Gd (`elements.json:10624`):** `157,25` vs CIAAW 2024 `157,249(2)`
  - **Lu (`elements.json:11980`):** `174,9668` vs CIAAW 2024 `174,966 69(5)`
  - **Hf (`elements.json:12178`):** `178,49` vs CIAAW 2024 `178,486(6)`
  - **Ar (`elements.json:2513`):** `39,948` (2017 öncesi değer; CIAAW 2017+ aralığı `[39,792, 39,963]` ve geleneksel değer `39,95`)
  - Daha küçük son-basamak güncellemeleri (10 element): F, Al, Sc, Mn, Y, Rh, Tb, Ho, Tm, Au.
- **Öneri:** Standart atom kütlesi değerlerini doğrudan depodaki CIAAW 2024 anlık görüntüsünden (aralık biçimli 14 element için CIAAW geleneksel değerler tablosuyla birlikte) oku; ya da `mendeleev` (Meija 2016) korunacaksa `docs/veri-raporu.md` ile Yöntem sayfasında sayısal değerlerin 2013/2016 döneminden olduğu ve CIAAW 2024'ün yalnızca "standart değer var/yok" süzgeci için kullanıldığı açıkça yazılmalıdır.

### 9. `magpie.csv` içindeki sessiz medyan doldurmalar ve `mat2vec.csv` metin gürültüsü benzerlik komşuluklarını etkiliyor (`DURUM.md` R2 notu)

- **Sorun:** `DURUM.md:71`'de R2 değerlendirmesi istenen `magpie.csv` dosyasının ayrıntılı incelemesinde, CBFV/ElementEmbeddings kaynağının eksik özellikleri sessizce **medyan/sabit değerlerle doldurduğu** doğrulandı. Benzer biçimde `mat2vec.csv` de İngilizce kelime çakışmaları ve seyrek literatürden belirgin biçimde etkileniyor.
- **Kanıt:**
  - `pipeline/sources/elementembeddings/magpie.csv`:
    - `MeltingT`: **He** ve **Fr** = `1211,4 K` (Ge ile aynı medyan değer).
    - `Electronegativity`: **He, Ne, Ar, Rn** = `1,63` (V ile aynı medyan değer).
    - `GSvolume_pa`: **Po, At, Rn, Fr, Ra** = `38,73125` (özdeş doldurma); **Pu, Am, Cm, Bk** = `18,08`. `GSmagmom`: **Pu–Bk** = `0,3180036375`. `CovalentRadius`: **Bk** = `146,0` (Pb medyanı).
  - Komşuluk etkisi (`src/data/neighbors.json`): Magpie'de hidrojenin 4 komşusu `['Li', 'Be', 'N', 'Cu']` (bakır dahil), helyumun komşuları `['Ne', 'Ar', 'N', 'H']` (kripton yerine azot ve hidrojen).
  - Mat2Vec etkisi (`src/data/neighbors.json`): İngilizce sözcük çakışmaları ("in", "as", "at", "I", "°C/K") nedeniyle **indiyum (`In`)** komşuları `['As', 'At', 'K', 'I']`, **karbon (`C`)** komşuları `['K', 'At', 'Ni', 'N']`; seyrek literatür nedeniyle **oganesson (`Og`)** komşuları `['Bi', 'Nb', 'Mo', 'W']`.
- **Öneri:** Bu dosyalar yalnızca benzerlik haritası için kullanıldığından ve ekranda özellik değeri olarak gösterilmediğinden v1'de tutulabilir. Ancak Aşama 6 Yöntem sayfasında (1) `magpie.csv`'deki medyan doldurmaların soy gazlar ve ağır elementlerde yapay komşuluklar doğurabildiği (helyuma `1211,4 K` ve `1,63` atanması örneğiyle) ve (2) Mat2Vec'te `In`, `As`, `At`, `I`, `C`, `K` gibi sembollerin İngilizce metin gürültüsüne, `Og` gibi süper ağırların seyrek literatüre maruz kaldığı açıkça belirtilmelidir.

### 10. `mewes2019-og` görelilik kartında makaledeki `±0,6 eV` belirsizliği eksik; `smits2020-og` yer bilgisi kesin değil

- **Sorun:** `og_semiconductor` kartı oganessonun bant aralığını `1,5 eV` ve `uncertainty: null` olarak veriyor; oysa aynı makale sonuç bölümünde `±0,6 eV` (%40) kuramsal belirsizlik bildiriyor. Ayrıca `og_melting` kartında `450±10 K` ve `325±15 K` için yer bilgisi `"Özet ve sonuç"` yazılmış; oysa bu tam ifadeler ana metin özetinde (`<abstract>`) değil, grafik özet (`<abstract abstract-type="graphical">`) ve sonuç bölümünde geçiyor (ana özette yalnızca `≈325 K` ve `220 K` yer alıyor).
- **Kanıt:**
  - `pipeline/sources/mewes2019-og/PMC6790653.xml`: *"For Rn and Og, theoretical best estimates of 7.1±0.5 eV and 1.5±0.6 eV are provided"*. Çıktı: `src/data/relativity_cards.json:41–51` (`uncertainty: null`).
  - `pipeline/sources/smits2020-og/PMC7814676.xml`: `<abstract>` içinde `450±10 K` yok; yalnızca `<abstract abstract-type="graphical">` ve sonuç paragrafında geçiyor. Çıktı: `src/data/relativity_cards.json:5–30`.
- **Öneri:** `og_semiconductor` kartına `uncertainty: 0.6` ve `match: "1.5±0.6 eV"` (sonuç bölümü yer bilgisiyle) ekle; `og_melting` kartında `locator` alanlarını `"Grafik özet ve sonuç"` / `"Sonuç"` olarak düzelt.

### 11. `pipeline/curated/phase_choices.csv` satır 5'te tırnaksız virgül kalay gerekçesini kesiyor

- **Sorun:** `phase_choices.csv` dosyasının 5. satırında (Sn) `reason` sütunu çift tırnak içine alınmadığı için `286,35 K` ifadesindeki ondalık virgülü CSV sütun ayırıcısı olarak ayrışmış ve metnin geri kalanı veri hattında sessizce düşmüştür.
- **Kanıt:**
  - `pipeline/curated/phase_choices.csv:5`: `...,Oda sıcaklığındaki hâl beyaz kalay; gri satırdaki 286,35 K gri→beyaz dönüşüm sıcaklığı. Kaynama iki satırda aynı.` (`csv.DictReader` çıktısında `None: ['35 K gri→beyaz dönüşüm sıcaklığı. Kaynama iki satırda aynı.']` oluşuyor).
  - Bozuk çıktı: `docs/veri-raporu.md:422` (`| 50 | Sn | white | Oda sıcaklığındaki hâl beyaz kalay; gri satırdaki 286 |`).
- **Öneri:** `phase_choices.csv:5` satırındaki `reason` alanını çift tırnak içine al. `pipeline/mercek_pipeline/inputs.py` içindeki `read_curated_csv()` fonksiyonuna fazladan/eksik sütun (`None in row` veya `None in row.values()`) denetimi ekle.

### 12. Yoğunlukta gaz–katı sıcaklık koşulu farkı belgesiz ve `sources.json` `mendeleev` alt kaynaklarını (`upstream`) listelemiyor

- **Sorun:** (a) Birincil yoğunluk kaynağı olan PubChem, gaz elementler (H, He, N, O, F, Ne, Cl, Ar, Kr, Xe, Rn) için **0 °C (273,15 K, STP)** yoğunluğu, katı/sıvılar için oda sıcaklığı (~20–25 °C) yoğunluğu verir. Veri raporundaki 9 gaz elementinin `%8,4`'lük sistematik farkı (`docs/veri-raporu.md:180–189`) tamamen bu sıcaklık farkından (`298,15 / 273,15 ≈ 1,092`, mendeleev 25 °C ideal gaz) kaynaklanır; ancak ne JSON'da ne raporda yoğunluk koşulu belirtilmiştir. (b) `src/data/sources.json:178–184` altında `mendeleev` kaydının `upstream` listesinde yalnızca `mendeleev-data` yer alır; oysa Mercek'in fiilen tükettiği ve Yöntem sayfasında atıf gerektiren bilimsel kaynaklar (NIST ASD, CRC Handbook 2014/2016, Rahm ve ark. 2016/2017, Cordero ve ark. 2008, Mann ve ark. 2000, Villars 2004, NUBASE2020/Kondev 2021) ve `status_overrides.csv`'nin astatin yoğunluğu için dayandığı `enwiki:1039678864` (CC BY-SA 4.0) burada yapılandırılmış olarak kayıtlı değildir.
- **Kanıt:** `docs/veri-raporu.md:180–189`; `src/data/sources.json:160–189`; `pipeline/curated/status_overrides.csv:2`.
- **Öneri:** Yoğunluk için sıcaklık koşulunu (gazlar 0 °C ve 1 atm; katı/sıvılar ~oda sıcaklığı) rapora ve Aşama 6 Yöntem sayfasına ekle. `mendeleev` kaydının `upstream` listesine fiilen kullanılan temel bilimsel kaynakları ekle; astatin yoğunluğu (`7 g/cm³`) için `status_overrides.csv` dayanağında Wikipedia derlemesi yerine hakemli literatürü (ör. Hermann, Hoffmann & Ashcroft 2013, *Phys. Rev. Lett.* 111, 116404 — fcc metalik astatin için `6,35 ± 0,15 g/cm³` öngörüsü) değerlendir.

---

## Küçük

### 13. Hidrojenin iyonlaşma enerjisinin `calculated` görünmesi ve Risk #2 (`is_semi_empirical → estimated`) için R2 görüşü

- **Sorun / Değerlendirme:** Hidrojenin birinci iyonlaşma enerjisi (`13,598434599702 eV`, `src/data/elements.json:88`) NIST ASD'deki QED kuramsal sınırı parantez `()` ile verdiği için `calculated` ("hesap") etiketini almıştır; bu kaynak bayrağına teknik olarak sadıktır, ancak deneysel ölçümlerle 12 basamakta örtüşen hidrojenin "ölçülmemiş, hesap" gibi algılanması riskini taşır. `docs/plan/ASAMA-1.md:343` (Risk #2) için R2 görüşü: Pr (`[5,4702 ± 0,0004] eV`, NIST `L19006`), Pa, Fm, Md, Sg, Bh ve Hs için NIST ASD yarı ampirik köşeli parantezlerinin `estimated` sınıfına eşlenmesi `AGENTS.md` §4.2'ye uygundur ve bilimsel olarak doğrudur.
- **Kanıt:** `src/data/elements.json:88, 9706`; NIST ASD (`https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html`, Pr I `[5.4702]` eV, `L19006`).
- **Öneri:** Her iki eşlemeyi koru; Aşama 6 Yöntem sayfasında hidrojenin 12 basamaklı QED değerinin neden `calculated` etiketlendiğini ve praseodim/protaktinyumun neden `estimated` sınıfında olduğunu birer cümleyle açıkla.

### 14. Cordero (2008) kovalent yarıçapında karbon ile Mn, Fe, Co için ortalama değer kullanımı

- **Sorun:** `mendeleev` `covalent_radius_cordero` sütunu, Cordero ve ark. (2008) tablosunda birden fazla değer verilen karbon (`sp³ 76`, `sp² 73`, `sp 69` → ortalama `73 pm`) ile düşük/yüksek spinli mangan (`139/161 → 150 pm`), demir (`132/152 → 142 pm`) ve kobalt (`126/150 → 138 pm`) için aritmetik ortalamayı saklar.
- **Kanıt:** `pipeline/sources/mendeleev/elements.db` `propertymetadata` (`elements.covalent_radius_cordero` `annotations` alanı); `src/data/elements.json` (C: `73 pm`, Fe: `142 pm`).
- **Öneri:** Veri hatası değildir; ancak Aşama 5–6'da Teknik mod ve Yöntem sayfasında bu dört elementte ortalamanın kullanıldığı not edilmelidir.

### 15. Veri raporunda kayan nokta artığı ve eksik kategori özeti

- **Sorun:** `docs/veri-raporu.md:178` (`-0,03000000000000025`) ve `188` (`-0,120000000000001`) satırlarında ikili kayan nokta çıkarma artığı görünüyor (`build_90_report.py:79`'daki `clean_float(b - a)` yalnızca `ulp(b - a)` baktığı için `ulp(max(|a|, |b|))` kaynaklı hatayı temizleyemiyor). Ayrıca raporda polonyum istisnası anılmış (`docs/veri-raporu.md:491`) ama altı yarı metalin tam listesi (`B, Si, Ge, As, Sb, Te`) ve 12. grup elementlerinin (`Zn, Cd, Hg, Cn`) PubChem sınıflandırmasıyla "geçiş metali" sayıldığı açıkça yazılmamıştır.
- **Kanıt:** `docs/veri-raporu.md:178, 188, 491`; `pipeline/build_90_report.py:79`.
- **Öneri:** Fark sütunu hesabında `Decimal` veya `max(|a|, |b|)` tabanlı yuvarlama kullan; rapora ve Yöntem sayfasına 6 yarı metal sınırını ve 12. grup sınıflandırma notunu ekle.

### 16. `elements.json` içindeki `sources.block` değeri `sources.json` kimlikleriyle eşleşmiyor

- **Sorun:** `pipeline/build_10_elements.py:303` her elementte `sources.block: "derived:madelung"` yazıyor; ancak `"derived:madelung"` kimliği `src/data/sources.json` içinde tanımlı değildir (kimlik alanları §4.2 şeması dışında kaldığı için mevcut testler buna izin veriyor).
- **Kanıt:** `pipeline/build_10_elements.py:303`; `src/data/sources.json` (12 kayıt; `derived:madelung` yok).
- **Öneri:** `derived:` ön ekini şema dokümantasyonunda açıkça tanımla ki Aşama 6 Yöntem sayfası kaynak kimliklerini çözerken kırılmasın.

---

## Doğrulanamadı

Aşağıdaki maddelerde birincil/ödeme duvarlı kaynaklara doğrudan erişilemediği için kesin hüküm verilmemiştir; tahmin yürütülmemiştir:

1. **Lantanit elektron ilgilerinin güncel doğruluğu ve kaynak durumu (Pr `0,962 eV`, Nd `1,916 eV`, Eu `0,864 eV`, Tb `1,165 eV`, Dy `0,352 eV`, Tm `1,029 eV`):** `mendeleev` (CRC 2014) bu değerleri eski deneysel çalışmalardan (ör. Davis & Thompson 2002–2004) almış görünmektedir; 2015–2020 dönemindeki modern SEVI lazer fotokoparma ölçümlerinde bu değerlerin çoğunun çok daha düşük olduğu (ör. Nd `~0,098 eV`, Pr `~0,109 eV`, Eu `~0,116 eV`, Tb `~0,131 eV`, Tm `~0,032 eV`) rapor edilmiştir. CRC 2014 basılı dipnotlarına doğrudan erişilemediğinden her bir satırın özgün ölçüm mü yoksa tahmin mi olduğu kesinleştirilemedi; Aşama 5 öncesinde güncel derlemelerle kontrolü önerilir.
2. **Mann, Meek ve Allen (2000a/b) tam tablo dipnotları:** Po, At ve Rn dışındaki `en_allen` değerleri (özellikle radyoaktif teknetyum `8,94 eV` ve ağır geçiş metalleri) için özgün *J. Am. Chem. Soc.* (2000, 122, 2780 ve 5132) ödeme duvarlı tam metinlerine erişilemediğinden her birinin tümüyle deneysel tayf verisine dayanıp dayanmadığı tek tek doğrulanamadı.
3. **Mendelevyumun (Z = 101) elektron dizilimi statüsü (`[Rn] 5f13 7s2`, `measured`):** `src/data/elements.json:18146` mendelevyumu `measured` olarak etiketliyor. Fermiyum (Z = 100) ve nobelyum (Z = 102) için doğrudan lazer spektroskopisi ölçümleri biliniyor; mendelevyum temel durumunun doğrudan deneysel tayf ölçümüyle mi yoksa kuramsal atamayla mı belirlendiği NIST ASD referansından bu oturumda kesinleştirilemedi.
4. **Dışlanan altın (`10.1021/cr00085a006`) ve cıva (`10.1002/anie.201302742`) görelilik kartlarının tam metni ile depoya alınmayan Türkçe ad PDF'leri (`tubitak-bt-poster`, `meb-kimya10`):** İki makalenin DOI'leri çözülmekte ve bibliyografik bilgileri doğru olmakla birlikte tam metinleri açık erişimli değildir; inşa rolünün bunları `src/data/relativity_cards.json` dışında bırakması `AGENTS.md` §2.1'e uygundur. Telif nedeniyle depoya alınmayan TÜBİTAK posteri ve MEB 10. sınıf ders kitabı PDF'leri de bu denetimde yeniden indirilmedi (yalnızca SHA-256 kayıtları ve `ASAMA-1-ad-farklari.md` tutarlılığı kontrol edildi).
5. **Berkelyumun (Z = 97) PubChem yoğunluğu (`14 g/cm³`, `measured`):** PubChem tek basamaklı `14` veriyor (`mendeleev`: α-Bk `14,78 g/cm³`; β-Bk literatürde `13,25 g/cm³`). PubChem'in bu yuvarlanmış değerinin hangi birincil ölçüme dayandığı makine tarafından okunabilir JSON'da belirtilmediği için doğrulanamadı.

---

## Denetim kapsamı ve temiz geçen kontroller

### Örneklem karşılaştırması (28 element × 11 özellik)

Zorunlu 23 element (`H, He, Li, C, N, O, F, Ne, Na, Fe, Cu, Zn, Br, Ag, La, Lu, Au, Hg, Pb, U, Pu, Cn, Og`) ve ek olarak seçilen 5 element (`S, As, Kr, Pr, At`) için `src/data/elements.json` değerleri hem ham anlık görüntülerle (`elements.db`, `periodictable.json`, `atomic-weights.htm`) hem dış referanslarla karşılaştırıldı:

- **Birim ve şema uyumu:** 118 × 11 özelliğin tamamında birimler `properties.json` ve birincil kaynak meta verileriyle uyumlu; `elements.json` içinde kayan nokta artığı yok; tanımsız hiçbir özellik için `0` değeri yazılmamış.
- **Sert kurallar:** Oganesson ve kopernikyum dahil `Z ≥ 104` için hiçbir özellikte `measured` etiketi yok; `He, Ne, Ar` Pauling değeri `absent/undefined`; kripton `absent/not_measured` (ikincil kaynak PubChem'den otomatik doldurulmamış); karbon ve arsenikte hem erime hem kaynama noktası `absent/undefined` ve `sublimes.value: true`.
- **Örneklemde temiz geçen tipik elementler:** `Li, N, O, Na, Fe, Cu, Br, Ag, La, U, Pu, S, As, Kr` (yukarıdaki sistemik bulgular — ör. `CIAAW 2024` son basamakları, gaz yoğunluğu sıcaklığı, `C/Fe` Cordero ortalaması, `Zn/Ne/Hg/Kr` elektron ilgisi `not_measured` ayrımı — dışında birincil kaynaklarıyla tutarlı).

### Düzenler, komşuluk, görelilik ve lisanslar

- **Düzenler (`src/data/layouts.json`):** Janet'in bütün kontrol noktaları (`H (30,0)`, `He (31,0)` doğrudan `Be (31,1)` üstünde, `La (0,6)`, `Lu (14,6)` doğrudan `Y (14,5)` altında, `Ac (0,7)`, `Lr (14,7)`, `Ra (31,6)`, `Og (29,7)`), satır uzunlukları (`2, 2, 8, 8, 18, 18, 32, 30`), `f < d < p < s` blok sırası ve 1–118 okuma sırası tam doğru; konumlar `madelung.py` tarafından saf algoritmayla üretiliyor. Klasik 18 (`iupac`, `la_ac`, `lu_lr` + IUPAC 4 Mayıs 2022 yer tutucuları `57–71`, `89–103`) ve Klasik 32 (`la_ac`, `lu_lr`) düzenlerinde 118 elementin tamamı çakışmasız ve `(0, 1)` aralığında.
- **Komşuluk ve benzerlik (`src/data/neighbors.json`, `src/data/similarity.json`):** `pipeline/build_50_neighbors.py:31–43` ve `pipeline/mercek_pipeline/embeddings.py:62–73` kodunda komşuların kesinlikle **orijinal çok boyutlu uzayda** (Magpie: 22B z-puanlı Öklid; Mat2Vec: 200B kosinüs) hesaplandığı doğrulandı. Bağımsız yeniden hesaplamada orijinal uzay k-NN ile **0 uyuşmazlık** bulundu; buna karşılık 2B UMAP koordinatlarından hesaplanan k-NN Magpie'de 86/97, Mat2Vec'te 111/118 elementte farklı çıkıyor. Kare çakışması yok (`min L∞ = 0,0402 ≥ 0,04`), sınırlar `[0,02, 0,98]` içinde, en büyük yer değiştirme `0,0375` ve `0,0181` (`≤ 0,1`).
- **Görelilik kartları (`src/data/relativity_cards.json`):** Üç doğrulanmış makalenin DOI'leri (`10.1002/anie.202011976`, `10.1002/anie.201908327`, `10.1002/anie.201906966`) çözülüyor, depodaki PMC XML'leri `CC BY 4.0` lisansını doğruluyor, bütün iddialar `calculated` etiketli ve metin alıntıları birebir mevcut (#10'daki belirsizlik ve yer bilgisi düzeltmesi hariç).
- **Lisanslar ve bütünlük (`src/data/sources.json`):** Depodaki bütün ham dosyaların SHA-256 sağlama toplamları eşleşiyor; 12 kaynağın tamamında `attribution_required: true` işaretli; açık lisansı olmayan kaynaklar kullanıcı kararlarıyla belgelenmiş; `npm run test:data` (156/156) hatasız geçiyor.

---

## İnşa rolünün yanıtları

Yanıtlayan: Antigravity, Gemini 4 Neon (kullanıcının açık izniyle R2 düzeltme ve Aşama 1 kapanış adımı)   Tarih: 2026-12-03

Bütün kritik ve bu aşamada çözülebilir önemli/küçük bulgular uygulandı; `npm run data`, `npm run test:data` (160/160), `npm run test` (12/12), `npm run lint`, `npm run build` ve `npm run check:slop` hatasız geçti.

1. **Uygulandı.** `pipeline/curated/econf_overrides.csv` eklendi; lavrensiyumun (Z = 103) elektron dizilimi `mendeleev` (`elements.electronic_configuration` ve NIST ASD kaynaklı `ionizationenergies.ground_shells`) üzerinden `[Rn] 5f14 7s2 7p1` (`source: "mendeleev"`) olarak güncellendi. `build_10_elements.py` istisnayı `mendeleev` verisiyle çapraz doğruluyor; `test_elements_identity.py` ve `test_curated_overrides.py` testleri eklendi.
2. **Uygulandı.** Mevcut kullanıcı kararı (`durumu doğrulanamayan değer bastırılır`, 2026-12-03) uyarınca 7 yanlış `measured` değeri `pipeline/curated/absent_reasons.csv` üzerinden `absent/unknown` olarak bastırıldı: Hf (`0,014 eV`), Po (`1,9 eV`) ve At (`2,8 eV`) elektron ilgisi; Po (`13,0 eV`), At (`14,1 eV`) ve Rn (`15,4 eV`) Allen elektronegatifliği; Ac (`3473,15 K`) kaynama noktası. Astatin elektron ilgisi için açık erişimli (CC BY 4.0) Leimbach ve ark. (2020; `2,41578 eV`) seçeneği isteğe bağlı kullanıcı kararı olarak `docs/DURUM.md`'ye not edildi. `test_element_values.py` regresyon testi eklendi.
3. **Uygulandı (canlı birincil kaynak doğrulamasıyla).** `https://www.ciaaw.org/radioactive-elements.htm` (11 KB) dosyası `pipeline/sources/ciaaw/` altına alındı ve `reference_isotope` doğrudan bu tablodan okunacak şekilde güncellendi (`source: "ciaaw"`, `basis: "ciaaw_radioactive_elements_2026"`, ayırt edilemez adaylar `candidates` alanında). **Önemli birincil kaynak notu:** Canlı `ciaaw.org/radioactive-elements.htm` sayfasının 2 Aralık 2026'da *The Nubase2026 Evaluation* (Kondev ve ark., *Chinese Physics C* 2026, 50, 120001) ile güncellendiği görüldü. Güncel CIAAW 2026 tablosunun kendisi oganesson için `295` (`680(540) ms`), moskovyum için `286` (`80(60) s`), metneryum için `276 / 278` (eski `277` artık yok), hassiyum için `269 / 270 / 271`, darmstadtiyum için `281 / 282`, kopernikyum için `285 / 286 / 287` ve flerovyum için `289 / 290 / 291` adaylarını vermektedir. Dolayısıyla `mendeleev`'in eski NUBASE2020 filtresiz tablosu yerine doğrudan güncel CIAAW 2026 tablosu ve `candidates` listesi esas alındı.
4. **Uygulandı.** Lütesyumun `en_pauling = 1,0` yukarı akış hatası `absent_reasons.csv` üzerinden `absent/unknown` olarak bastırıldı (`test_element_values.py` testi eklendi). Pauling (1960) ile Allred (1961) arasındaki farklar (W, Au, Pb, Tl) `docs/veri-raporu.md` §9'a ve Yöntem sayfası notlarına eklendi.
5. **Uygulandı.** Keşif yılı birincil kaynağı, `AGENTS.md` §4.3 ile uyumlu biçimde elementin yalıtım yılını esas alan `mendeleev` (`elements.discovery_year`) olarak değiştirildi; PubChem çapraz kontrol olarak veri raporunda kaldı. Alüminyum `1825`, kalsiyum `1808`, flor `1886`, silisyum `1824` oldu (`test_elements_identity.py` testi eklendi).
6. **Uygulandı.** Kapalı/yarı dolu alt kabuğu nedeniyle kararlı anyonu bulunmayan `Ne, Mg, Mn, Zn, Kr, Cd, Hg, Rn` elementleri `rule:K1b.2` ile `absent_reasons.csv` üzerinden `absent/undefined` olarak işaretlendi; soy gazlar (He–Rn), 2. grup (Be, Mg), 12. grup (Zn, Cd, Hg) ve Mn/N/Yb tutarlı hâle getirildi (`test_element_values.py` testi eklendi).
7. **Uygulandı.** Helyumun 1 atm erime noktası, depodaki `mendeleev` `elements.description (Z=2)` kaydına dayanarak `absent_reasons.csv` üzerinden `absent/undefined` olarak işaretlendi (`test_element_values.py` testi eklendi; rapordaki eski "açık kaynak bulunamadı" notu kaldırıldı).
8. **Uygulandı.** `https://www.ciaaw.org/abridged-atomic-weights.htm` (18 KB) anlık görüntüsü `pipeline/sources/ciaaw/` altına eklendi ve `atomic_mass` birincil kaynağı `ciaaw` (CIAAW 2024 tam tablo + aralık biçimli 14 elementte CIAAW 2024 kısaltılmış değeri; `mendeleev` çapraz kontrol) oldu. Zr (`91,222`), Gd (`157,249`), Lu (`174,96669`), Hf (`178,486`), Ar (`39,95`) ve diğer 10 element CIAAW 2024 ile birebir hizalandı (`test_element_values.py` testi eklendi).
9. **Uygulandı (belgelendi) / Aşama 6'ya aktarıldı.** `magpie.csv` medyan doldurmaları (He/Fr `1211,4 K`, He/Ne/Ar/Rn `1,63`) ve `mat2vec.csv` metin/seyreklik gürültüsü (`In, As, At, I, C, K, Og`) `docs/veri-raporu.md` §9'a ve `docs/DURUM.md` Aşama 6 Yöntem sayfası notlarına işlendi.
10. **Uygulandı.** `pipeline/curated/relativity_cards.json` güncellendi: `og_semiconductor` kartına `uncertainty: 0.6` ve `match: "1.5±0.6 eV"` eklendi (`test_relativity.py` testi eklendi); `og_melting` kartında `locator` alanları grafik özet ve sonuç ayrımına göre kesinleştirildi.
11. **Uygulandı.** `pipeline/curated/phase_choices.csv:5` satırındaki `reason` alanı çift tırnak içine alındı (kalay gerekçesi artık kesilmiyor); `mercek_pipeline/inputs.py` içindeki `read_curated_csv()` fonksiyonuna tırnaksız virgül / sütun uyuşmazlığı denetimi ve `test_curated_overrides.py` birim testi eklendi.
12. **Uygulandı.** Yoğunluk sıcaklık koşulları (PubChem gazlarda 0 °C STP, katı/sıvılarda ~20–25 °C) `docs/veri-raporu.md` §2 ve §9'a işlendi; `pipeline/curated/sources.json` içindeki `mendeleev.upstream` listesi fiilen tüketilen bilimsel kaynakları (NIST ASD, CRC 2014/2016, Rahm 2016/2017, Cordero 2008, Pyykkö 2009, Mann 2000, Villars 2004, NUBASE2020, `enwiki:1039678864` CC BY-SA 4.0) kapsayacak şekilde genişletildi.
13. **Uygulandı (korundu ve belgelendi).** Hidrojen `calculated` ve yarı ampirik → `estimated` eşlemeleri korundu; Aşama 6 Yöntem sayfasında açıklanmak üzere `docs/veri-raporu.md` §9'a kaydedildi.
14. **Uygulandı (belgelendi) / Aşama 5–6'ya aktarıldı.** Cordero (2008) karbon ve mangan/demir/kobalt ortalama bilgisi `docs/veri-raporu.md` §9'a eklendi.
15. **Uygulandı.** `pipeline/build_90_report.py` fark sütunu `Decimal` çıkarmasına geçirildi (`-0,03` ve `-0,12` temiz; `test_report.py` testi eklendi); 6 yarı metal listesi (`B, Si, Ge, As, Sb, Te`) ve 12. grup sınıflandırması `docs/veri-raporu.md` §9'a yazıldı.
16. **Uygulandı (belgelendi).** Kimlik alanlarındaki `derived:` kaynak öneki kuralı `docs/veri-raporu.md` §9'a ve `docs/plan/ASAMA-1.md`'ye işlendi.

