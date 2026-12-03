# KAYNAKLAR.md — Bilimsel kaynak kaydı

Bir kaynağın arayüze girebilmesi için **"Doğrulandı" sütununda tarih ve doğrulayan bulunmalıdır.** Doğrulama şu adımlardan oluşur: DOI veya URL açılmış, iddia edilen sayı kaynağın kendisinde bulunmuş, lisans kontrol edilmiş. Bu listedeki DOI'lerin bir kısmı araştırma sırasında ikincil kaynaklardan alındı; hepsi aşama 1'de yeniden doğrulanacak.

## v1 — Veri kaynakları

| Kimlik | Kaynak | Kullanım | Lisans / koşul | Doğrulandı |
|---|---|---|---|---|
| `pubchem` | PubChem Periodic Table — `https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON` | Temel özellikler | PubChem kullanım koşulları kontrol edilecek | |
| `mendeleev` | mendeleev Python paketi ve `mendeleev-data` deposu (lmmentel) | Elektronegatiflik ölçekleri, yarıçaplar, izotoplar, keşif yılı, Mendeleev ve Glawe numaraları | MIT | |
| `elementembeddings` | ElementEmbeddings (WMD-group) — Magpie, Mat2Vec vektörleri | Benzerlik haritası | MIT; vektörlerin orijinal kaynakları ayrıca atıflandırılır | |
| `iupac-pt` | IUPAC Periodic Table of the Elements (güncel sürüm) | 3. grup varsayılan gösterimi | Kontrol edilecek | |
| `ciaaw` | CIAAW standart atom kütleleri tablosu (güncel sürüm) | Hangi elementlerin standart atom kütlesi olduğu; başvuru izotopu kuralı | Kontrol edilecek | |

## v1 — Görelilik vaka kartları

| Kart | İddia | Kaynak (doğrulanacak) | Durum etiketi |
|---|---|---|---|
| Au | Görelilik etkileri olmadan altın gümüş renginde olurdu (5d–6s aralığı) | Pyykkö, P. *Chem. Rev.* 1988, 88, 563 | hesap |
| Hg | Göreliliksiz hesaplanan erime noktası ≈355 K, görelilikli ≈250 K; ölçülen 234 K | Calvo, Pahl, Wormit, Schwerdtfeger, *Angew. Chem. Int. Ed.* 2013, DOI 10.1002/anie.201302742 | hesap (ölçüm: 234 K) |
| Og | Oda koşullarında katı olduğu, erime noktasının ≈325 K olduğu hesaplanıyor; görelilik katı–sıvı geçişini ≈100 K kaydırıyor | Smits, Mewes, Jerabek, Schwerdtfeger, *Angew. Chem.* 2020 (açık erişim, CC BY 4.0) | hesap |
| Og | Katı Og'nin yarı iletken olacağı öngörülüyor (bant aralığı ≈1,5 eV) | Mewes, Jerabek, Smits, Schwerdtfeger, 2019 — PMC6790653 | hesap |
| Cn | Oda sıcaklığına yakın sıcaklıklarda eriyip kaynayan uçucu bir sıvı olduğu ("soy sıvı") hesaplanıyor | Mewes, Smits ve ark., 2019 (DOI doğrulanacak) | hesap |

**Kural:** Hiçbir Og veya Cn değeri "ölçüm" olarak etiketlenemez; bu elementlerin dökme hâli hiç ölçülmedi.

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
| TÜBİTAK Bilim ve Teknik, periyodik tablo posteri | 104 numaralı element "Kurçatovyum" yazılmış; IUPAC adı Rutherfordiyum. Bu nedenle tek başına kullanılmaz. |
| İkinci kaynak | Aşama 1'de belirlenecek (MEB ders kitabı veya eşdeğeri) |

## Kavramsal kaynaklar (Yöntem ve kaynaklar sayfası için)

- Leal, W. ve Restrepo, G. — Periyodik sistemin biçimsel yapısı (sıra ve benzerlik; tablo bir izdüşümdür)
- Janet, C. (1928–1930) — Sol basamak tablosu
- Pettifor, D. G. (1984); Allahyari, Z. ve Oganov, A. R. (2020) — Mendeleev numaraları
- Zhou, Q. ve ark. (2018), *PNAS* — Atom2Vec
- Onwuli, A. ve ark. (2023), *Digital Discovery* — ElementEmbeddings ve element benzerliği
