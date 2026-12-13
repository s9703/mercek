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

## v1 — Görelilik vaka kartları

| Kart | İddia | Kaynak (doğrulanacak) | Durum etiketi |
|---|---|---|---|
| Au | Görelilik hesaba katılmazsa soğurma eşiği 3,5 eV'ye çıkar ve altın görünür ışığın tamamını yansıtır (beyaz görünür); skaler görelilik etkileri eşiği 1,85 eV'ye indirir | İlk aday Pyykkö, P. *Chem. Rev.* 1988, 88, 563, DOI 10.1021/cr00085a006: açık erişimli değil. **Açık okunabilir alternatif bulundu** (2026-12-13): Glantschnig, Ambrosch-Draxl, *New J. Phys.* 2010, 12, 103048, DOI 10.1088/1367-2630/12/10/103048. Metin okundu, sayılar (3,5 eV, 1,85 eV, yansıtma ≈%40) bulundu; ancak sayfada açık lisans yok ("Published under licence by IOP Publishing Ltd"), tam metin depoya alınamaz. Kartın veri hattına nasıl gireceği Aşama 5'te çözülecek; o zamana kadar arayüze girmez. **Pyykkö 1988 okundu** (2026-12-13, kullanıcının sağladığı kopya; depoya alınmadı): s. 583, §IV.E "Colors". Ölçülen soğurma başlangıcı 2,4 eV ("onset of an absorption at hν = 2.4 eV for fine gold"), hesaplanan görelilikli bant arası kenar 2,38 eV; gümüşte karşılık gelen soğurma ≈3,7 eV (morötede); sonuç: "Nonrelativistic gold would thus be white, like silver." Göreliliksiz altın için sayısal bir kenar değeri vermez; o sayı (3,5 eV) Glantschnig ve Ambrosch-Draxl 2010'dan gelir. Yeni lisans kuralıyla (AGENTS.md §4.3, 2026-12-13) iki makale de DOI, sayfa ve alıntıyla kullanılabilir; kart Aşama 5'te girer | hesap (ölçüm: 2,4 eV) |
| Hg | Ölçülen erime noktası 234 K; görelilikli hesap 231 K, göreliliksiz hesap 648 K; göreliliksiz hesapta 12. grubun bütün elementleri 650±30 K'de erir | `mewes2021-g12` — Mewes, Schwerdtfeger, *Angew. Chem. Int. Ed.* 2021, 60, 7703, DOI 10.1002/anie.202100486, PMC8048430 (CC BY 4.0), Tablo 2 ve özet. Doğrulandı: 2026-12-13, Claude Code. İlk aday Calvo ve ark. 2013 (DOI 10.1002/anie.201302742) açık erişimli değildi; aynı grubun daha yeni hesabı onun yerine geçti. **Calvo 2013 okundu** (2026-12-13, kullanıcının sağladığı erken görünüm kopyası, s. 3; basılı sürüm *Angew. Chem. Int. Ed.* 2013, 52, 7583; depoya alınmadı): dökme cıvanın erime noktası göreliliksiz 355 K, görelilikli 250 K ("from 355 K (82 °C) to 250 K (−23 °C) upon inclusion of relativity"), yani fark 105 K; ölçülen 234,32 K. Mewes 2021 kendi bulduğu farkın (−310 ile −390 K) daha önce bildirilen tahminlerin (PBEsol ile −160 K; kaynak 8 ve 49, ikincisi Calvo 2013) iki katından büyük olduğunu belirtiyor ve PBEsol hesabındaki farkı yöntem sorununa (k-noktası ağının yakınsamaması) bağlıyor. Kartta Mewes 2021 değerleri kalır; kart metni hesapların zamanla değiştiğini belirtebilir (Aşama 5 kararı) | hesap (ölçüm: 234 K) |
| Og | Oda koşullarında katı olduğu, erime noktasının ≈325 K olduğu hesaplanıyor; görelilik katı–sıvı geçişini ≈100 K kaydırıyor (göreliliksiz 220 K) | `smits2020-og` — Smits, Mewes, Jerabek, Schwerdtfeger, *Angew. Chem. Int. Ed.* 2020, 59, 23636, DOI 10.1002/anie.202011976, PMC7814676 (CC BY 4.0). Doğrulandı: 2026-12-03, Claude Code (G9) | hesap |
| Og | Katı Og'nin yarı iletken olacağı öngörülüyor (bant aralığı ≈1,5 eV) | `mewes2019-og` — Mewes, Jerabek, Smits, Schwerdtfeger, *Angew. Chem. Int. Ed.* 2019, 58, 14260, DOI 10.1002/anie.201908327, PMC6790653 (CC BY 4.0). Doğrulandı: 2026-12-03, Claude Code (G9) | hesap |
| Cn | Oda sıcaklığına yakın sıcaklıklarda eriyip kaynayan uçucu bir sıvı olduğu ("soy sıvı") hesaplanıyor (erime 283±11 K, kaynama 340±10 K) | `mewes2019-cn` — Mewes, Smits, Kresse, Schwerdtfeger, *Angew. Chem. Int. Ed.* 2019, 58, 17964, DOI 10.1002/anie.201906966, PMC6916354 (CC BY 4.0). Doğrulandı: 2026-12-03, Claude Code (G9) | hesap |

**Kural:** Hiçbir Og veya Cn değeri "ölçüm" olarak etiketlenemez; bu elementlerin dökme hâli hiç ölçülmedi.

**Not (Cn, 2026-12-13):** `mewes2021-g12` kopernikyumun erime noktasını başka bir yöntemle (PBE-D3) 226 K buluyor; `mewes2019-cn` kartındaki değer 283±11 K. İkisi de hesap. Aşama 5'te kart metni bu farkı açıkça söylemeli (ör. "hesaplar 226–283 K arasında").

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
