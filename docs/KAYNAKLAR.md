# KAYNAKLAR.md — Bilimsel kaynak kaydı

Bir kaynağın arayüze girebilmesi için **"Doğrulandı" sütununda tarih ve doğrulayan bulunmalıdır.** Doğrulama şu adımlardan oluşur: DOI veya URL açılmış, iddia edilen sayı kaynağın kendisinde bulunmuş, lisans kontrol edilmiş. Bu listedeki DOI'lerin bir kısmı araştırma sırasında ikincil kaynaklardan alındı; hepsi aşama 1'de yeniden doğrulanacak.

## v1 — Veri kaynakları

| Kimlik | Kaynak | Kullanım | Lisans / koşul | Doğrulandı |
|---|---|---|---|---|
| `pubchem` | PubChem Periodic Table — `https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON` | Temel özellikler | NLM kamu malı ("PubChem Elements"); açık lisans metni yok, atıfla kullanılır (kullanıcı kararı) | 2026-12-03, Claude Code (G1a) |
| `mendeleev` | mendeleev Python paketi 1.4.0 ve `mendeleev-data` deposu (lmmentel) | Elektronegatiflik ölçekleri, yarıçaplar, izotoplar, keşif yılı, Mendeleev ve Glawe numaraları | MIT (paket ve veri deposu) | 2026-12-03, Claude Code (G1a) |
| `elementembeddings` | ElementEmbeddings (WMD-group), commit `5ebc154` — Magpie, Mat2Vec vektörleri | Benzerlik haritası | MIT; dosyalar lisanssız ara depo CBFV'den gelir, Magpie'nin özgün deposu erişilemez, Mat2Vec özgün deposu MIT. ElementEmbeddings MIT'iyle ve atıfla kullanılır (kullanıcı kararı) | 2026-12-03, Claude Code (G1a) |
| `iupac-pt` | IUPAC Periodic Table of the Elements, 4 Mayıs 2022 sürümü (hâlâ güncel) | 3. grup varsayılan gösterimi | Açık lisans yok (© IUPAC, "yours to use"); PDF depoya alınmaz, yalnızca sha256 ve gözlem kaydı tutulur (kullanıcı kararı) | 2026-12-03, Claude Code (G1a) |
| `ciaaw` | CIAAW standart ve kısaltılmış atom kütleleri (2024) ile radyoaktif elementler (2026-12-02, Nubase2026) tabloları | Standart atom kütleleri (Z 1–92, 84 element) ve radyoaktif başvuru izotopları (34 element) | Açık lisans yok (© CIAAW), olgusal veri; atıfla kullanılır (kullanıcı kararı) | 2026-12-03, Claude Code (G1a) + R2 düzeltmesi |
| `iupac-redbook-2005` | IUPAC Nomenclature of Inorganic Chemistry 2005 (Red Book), IR-3.5 | Aktinit tanımı (Ac–Lr); süper ağır bayrağı Z ≥ 104 bundan türetilir (Red Book'ta transaktinit tanımı yok) | Açık lisans yok (© IUPAC); yalnızca atıf, PDF depoya alınmaz | 2026-12-03, Claude Code (G3) |
| `leimbach2020-at` | Leimbach ve ark., "The electron affinity of astatine", *Nat. Commun.* 2020, 11, 3824, DOI 10.1038/s41467-020-17599-2, PMC7393155 | Astatinin elektron ilgisi (ilk ölçüm, 2,41578 eV), `pipeline/curated/literature_values.csv` | CC BY 4.0; tam metin (XML) depoda | 2026-12-13, Claude Code (kullanıcı kararı: R2 #2 önerisi uygulandı) |
| `glantschnig2010-au` | Glantschnig, Ambrosch-Draxl (2010), *New J. Phys.* 12, 103048, DOI 10.1088/1367-2630/12/10/103048 | Altın görelilik vaka kartı (3,5 eV ve 1,85 eV soğurma eşiği) | Açık lisans yok (IOP, ücretsiz okunabilir); tam metin depoya alınmaz (AGENTS.md §4.3) | 2026-12-13, Claude Code |
| `pyykko1988-au` | Pyykkö, P. (1988), *Chem. Rev.* 88, 563–594, DOI 10.1021/cr00085a006 | Altın görelilik vaka kartı (ölçülen 2,4 eV ve hesaplanan 2,38 eV soğurma eşiği) | Açık lisans yok (© ACS); yalnızca birebir alıntı ve yer kaydı (AGENTS.md §4.3) | 2026-12-13, Claude Code |
| `iupac-twg-1993` | IUPAC/IUPAP Transfermium Working Group (1993), *Pure Appl. Chem.* 65(8), 1757–1814, DOI 10.1351/pac199365081757 | Z = 104 (Rf, 1969) ve Z = 105 (Db, 1970) keşif önceliği ve ilk kesin gözlem yılları | Açık lisans yok (© IUPAC, ücretsiz okunabilir); tam metin depoya alınmaz | 2026-12-13, Mercek Aşama 7 |
| `iupac-jwp-2016` | IUPAC/IUPAP Joint Working Party (2016), *Pure Appl. Chem.* 88(1–2), 139–160, DOI 10.1515/pac-2015-0502 ve 10.1515/pac-2015-0501 | Z = 113 (Nh, 2004) ve Z = 118 (Og, 2002) ilk sentez gözlem yılları ve tescil notları | Açık lisans yok (© IUPAC / De Gruyter, ücretsiz okunabilir); tam metin depoya alınmaz | 2026-12-13, Mercek Aşama 7 |
| `openstax-chem2e` | Flowers, Theopold, Langley, Robinson (2019), *Chemistry 2e*, OpenStax, Rice University | Çapraz ilişkilerin (Li–Mg, Be–Al, B–Si) nitel kimyasal ortaklık özetleri | CC BY 4.0; sayısal ölçütler `mendeleev` (MIT / Shannon 1976) veritabanından hesaplanır | 2026-12-13, Mercek Aşama 7 |
| `calvo2013-hg` | Calvo, Pahl, Wormit, Schwerdtfeger (2013), *Angew. Chem. Int. Ed.* 52, 7583–7585, DOI 10.1002/anie.201302742 | Cıva görelilik kartının açıklama metni (göreliliksiz 355 K, görelilikli 250 K; tarihsel yöntem karşılaştırması) | Açık lisans yok (© Wiley-VCH); tam metin depoya alınmaz (AGENTS.md §4.3) | 2026-12-13, Claude Code; kayıt 2026-12-14'te eklendi |
| `nist-handbook` | NIST Handbook of Basic Atomic Spectroscopic Data (SRD 108), "Strong Lines" tabloları, Z = 1–99; Sansonetti ve Martin, *J. Phys. Chem. Ref. Data* 34, 1559 (2005), DOI 10.1063/1.1800011 | İnceleme panelindeki görünür yayma tayfı şeridi (380–750 nm, element başına en güçlü 24 çizgi) | NIST Standart Referans Verisi: telif ABD Ticaret Bakanlığı'nda (15 U.S.C. §290e); ücretsiz erişim, atıfla kullanılır. Sayfalar depoya alınmaz; yalnızca çizgilerin olgusal değerleri ve sayfa sağlama toplamları saklanır. Olgusal değerlerin atıfla kullanılması kullanıcı kararıdır (2026-12-14); önceki kayıt kaynağı yanlışlıkla "kamu malı" diye yazmıştı | 2026-12-14, Claude Code |
| `cheng2015-eu` | Cheng ve Castleman, "Direct experimental observation of weakly-bound character of the attached electron in europium anion", *Sci. Rep.* 2015, 5, 12414, DOI 10.1038/srep12414, PMC4510523 | Evropiyumun elektron ilgisi (0,116 eV; eski 0,864 eV yerine), `literature_values.csv` | CC BY 4.0; tam metin (XML) depoda, alıntı otomatik denetlenir | 2026-12-14, Claude Code |
| `tang2019-th` | Tang ve ark., "Candidate for Laser Cooling of a Negative Ion: High-Resolution Photoelectron Imaging of Th−", *Phys. Rev. Lett.* 2019, 123, 203002, DOI 10.1103/PhysRevLett.123.203002 | Toryumun elektron ilgisi (0,607690 eV; ilk ölçüm) | Açık lisans yok (© APS); özet Lund Üniversitesi portalında, ön baskı arXiv:1910.02188'de ücretsiz. Depoya alınmaz (AGENTS.md §4.3) | 2026-12-28, Claude Code (R2) |
| `tang2021-u` | Tang, Lu, Liu, Ning, "Electron affinity of uranium and bound states of opposite parity in its anion", *Phys. Rev. A* 2021, 103, L050801, DOI 10.1103/PhysRevA.103.L050801 | Uranyumun elektron ilgisi (0,31497 eV). Ciborowski ve ark. (*J. Chem. Phys.* 154, 224307, 2021) 0,309 ± 0,025 eV ile uyumlu | Açık lisans yok (© APS); yayımlanmış PDF yazarların Tsinghua sayfasında ücretsiz. Depoya alınmaz (AGENTS.md §4.3) | 2026-12-28, Claude Code (R2) |
| `fu2020-ce` | Fu, Tang, Lu, Ning, "Accurate electron affinity of atomic cerium and excited states of its anion", *Chin. Phys. B* 2020, 29, 073201, DOI 10.1088/1674-1056/ab90e9 | Seryumun elektron ilgisi (0,60016 eV; eski 0,65 eV yerine) | Açık lisans yok (© CPS/IOP); yayıncı sitesinde ücretsiz okunur, depoya alınmaz (AGENTS.md §4.3) | 2026-12-14, Claude Code |
| `fu2020-prndtb` | Fu, Lu, Tang, Ning, "Electron affinity measurements of lanthanide atoms: Pr, Nd, and Tb", *Phys. Rev. A* 2020, 101, 022502, DOI 10.1103/PhysRevA.101.022502 | Pr (0,10923 eV), Nd (0,09748 eV) ve Tb (0,13131 eV) elektron ilgisi; eski 0,962, 1,916 ve 1,165 eV yerine | Açık lisans yok (© APS); **yalnızca herkese açık özetten** alındı, tam metin ücretli. R2'de (2026-12-28) özet ve yazarların sitesindeki PDF ile karşılaştırıldı | 2026-12-14, Claude Code (özet) |
| `fu2019-lu` | Fu, Tang, Lu, Ning, "Measurement of electron affinity of atomic lutetium via the cryo-SEVI method", *Chin. J. Chem. Phys.* 2019, 32, 187, DOI 10.1063/1674-0068/cjcp1812293 | Lutesyumun elektron ilgisi (0,23882 eV; eski 0,34 eV yerine) | Açık lisans yok; **yalnızca herkese açık özetten** alındı, tam metin ücretli. R2'de (2026-12-28) özetle karşılaştırıldı | 2026-12-14, Claude Code (özet) |
| `blondel2020-la` | Blondel, "Comment on 'Measurement of the electron affinity of the lanthanum atom'", *Phys. Rev. A* 2020, 101, 016501, DOI 10.1103/PhysRevA.101.016501 (ölçüm: Lu ve ark., *Phys. Rev. A* 99, 062507, 2019) | Lantanın elektron ilgisi (0,557546 eV; eski 0,47 eV yerine) | Açık lisans yok (© APS); yazarın kabul edilmiş metni HAL'de ücretsiz (hal-02928751) ama bu oturumda açılamadı; değer **herkese açık özetten** alındı. R2'de (2026-12-28) HAL özetiyle karşılaştırıldı | 2026-12-14, Claude Code (özet) |

## v1 — Görelilik vaka kartları

| Kart | İddia | Kaynak (doğrulanacak) | Durum etiketi |
|---|---|---|---|
| Au | Görelilik hesaba katılmazsa soğurma eşiği 3,5 eV'ye çıkar ve altın görünür ışığın tamamını yansıtır (beyaz görünür); skaler görelilik etkileri eşiği 1,85 eV'ye indirir; ölçülen soğurma başlangıcı 2,4 eV | `glantschnig2010-au` — Glantschnig, Ambrosch-Draxl, *New J. Phys.* 2010, 12, 103048, DOI 10.1088/1367-2630/12/10/103048 (3,5 eV ve 1,85 eV) ve `pyykko1988-au` — Pyykkö, P. *Chem. Rev.* 1988, 88, 563, DOI 10.1021/cr00085a006, s. 583 §IV.E "Colors" (ölçüm 2,4 eV, hesap 2,38 eV; "Nonrelativistic gold would thus be white, like silver."). İki makale de AGENTS.md §4.3 (2026-12-13) kuralıyla `stored: false` olarak DOI, yer bilgisi ve birebir alıntıyla veri hattına girdi (Aşama 5) | hesap (ölçüm: 2,4 eV) |
| Hg | Ölçülen erime noktası 234 K; görelilikli hesap 231 K, göreliliksiz hesap 648 K; göreliliksiz hesapta 12. grubun bütün elementleri 650±30 K'de erir | `mewes2021-g12` — Mewes, Schwerdtfeger, *Angew. Chem. Int. Ed.* 2021, 60, 7703, DOI 10.1002/anie.202100486, PMC8048430 (CC BY 4.0), Tablo 2 ve özet. Doğrulandı: 2026-12-13, Claude Code. İlk aday Calvo ve ark. 2013 (DOI 10.1002/anie.201302742) açık erişimli değildi; aynı grubun daha yeni hesabı onun yerine geçti. **Calvo 2013 okundu** (2026-12-13, kullanıcının sağladığı erken görünüm kopyası, s. 3; basılı sürüm *Angew. Chem. Int. Ed.* 2013, 52, 7583; depoya alınmadı): dökme cıvanın erime noktası göreliliksiz 355 K, görelilikli 250 K ("from 355 K (82 °C) to 250 K (−23 °C) upon inclusion of relativity"), yani fark 105 K; ölçülen 234,32 K. Mewes 2021 kendi bulduğu farkın (−310 ile −390 K) daha önce bildirilen tahminlerin (PBEsol ile −160 K; kaynak 8 ve 49, ikincisi Calvo 2013) iki katından büyük olduğunu belirtiyor ve PBEsol hesabındaki farkı yöntem sorununa (k-noktası ağının yakınsamaması) bağlıyor. Kartta Mewes 2021 değerleri kalır; kart metni hesapların zamanla değiştiğini belirtir | hesap (ölçüm: 234 K) |
| Og | Oda koşullarında katı olduğu, erime noktasının ≈325 K olduğu hesaplanıyor; görelilik katı–sıvı geçişini ≈100 K kaydırıyor (göreliliksiz 220 K) | `smits2020-og` — Smits, Mewes, Jerabek, Schwerdtfeger, *Angew. Chem. Int. Ed.* 2020, 59, 23636, DOI 10.1002/anie.202011976, PMC7814676 (CC BY 4.0). Doğrulandı: 2026-12-03, Claude Code (G9) | hesap |
| Og | Katı Og'nin yarı iletken olacağı öngörülüyor (bant aralığı ≈1,5 eV) | `mewes2019-og` — Mewes, Jerabek, Smits, Schwerdtfeger, *Angew. Chem. Int. Ed.* 2019, 58, 14260, DOI 10.1002/anie.201908327, PMC6790653 (CC BY 4.0). Doğrulandı: 2026-12-03, Claude Code (G9) | hesap |
| Cn | Oda sıcaklığına yakın sıcaklıklarda eriyip kaynayan uçucu bir sıvı olduğu ("soy sıvı") hesaplanıyor (PBEsol: erime 283±11 K, kaynama 340±10 K; PBE-D3: erime 226±10 K, kaynama 360 K; göreliliksiz erime 643 K) | `mewes2019-cn` (DOI 10.1002/anie.201906966, PMC6916354) ve `mewes2021-g12` (DOI 10.1002/anie.202100486, PMC8048430, CC BY 4.0). Doğrulandı: 2026-12-03 ve 2026-12-13 | hesap |

**Kural:** Hiçbir Og veya Cn değeri "ölçüm" olarak etiketlenemez; bu elementlerin dökme hâli hiç ölçülmedi.

**Not (Cn, 2026-12-13):** `mewes2021-g12` kopernikyumun erime noktasını PBE-D3 ile 226±10 K, `mewes2019-cn` PBEsol ile 283±11 K bulur; ikisi de hesap olup `cn_noble_liquid` ve `cn_pbed3` kartlarıyla birlikte gösterilir.

## v2 — Ertelenen kaynaklar

| Konu | Kaynak | Not |
|---|---|---|
| Görelilik ısı haritası | 1H–103Lr için Dirac–Hartree–Fock ile göreliliksiz Hartree–Fock karşılaştırması (PMC6644448) | Tablolar makine tarafından okunabilir biçimde çekilebilirse ve lisans uygunsa |
| Basınç | Holzapfel'in oda sıcaklığındaki geçiş basınçları derlemesi; Cannon 1974, *J. Phys. Chem. Ref. Data* 3, 781 | Yalnızca verisi olan elementler |
| Kozmik köken | Jennifer Johnson, Origin of the Elements in the Solar System | CC BY-SA 4.0 |
| Spektrum ve ses | NIST Atomic Spectra Database / Handbook of Basic Atomic Spectroscopic Data | |

## Türkçe adlar

| Kaynak | Not |
|---|---|
| `tubitak-bt-poster` — TÜBİTAK Bilim ve Teknik, "Elementlerin Bilimsel Verileri" posteri (2019) | 104 numaralı element "Rutherfordyum (Kurçatovyum)" yazılmış. Tek başına kullanılmaz. Doğrulandı: 2026-12-03, Claude Code (G2). |
| `meb-kimya10` — MEB Kimya 10. Sınıf Ders Kitabı (2026), s. 288 | İkinci kaynak. Bazı biçimler yazım hatası görünüyor ("Neo", "Nibobyum"). Doğrulandı: 2026-12-03, Claude Code (G2). |
| `tdk-gts` — TDK Güncel Türkçe Sözlük | Yalnızca iki kaynağın ayrıştığı adlarda karşılaştırma için. Doğrulandı: 2026-12-03, Claude Code (G2). |

Farklar ve kararlar: `docs/plan/ASAMA-1-ad-farklari.md`.

## Kavramsal kaynaklar (Yöntem ve kaynaklar sayfası için)

- Leal, W. ve Restrepo, G. — Periyodik sistemin biçimsel yapısı (sıra ve benzerlik; tablo bir izdüşümdür)
- Janet, C. (1928–1930) — Sol basamak tablosu
- Pettifor, D. G. (1984); Allahyari, Z. ve Oganov, A. R. (2020) — Mendeleev numaraları
- Zhou, Q. ve ark. (2018), *PNAS* — Atom2Vec
- Onwuli, A. ve ark. (2023), *Digital Discovery* — ElementEmbeddings ve element benzerliği
