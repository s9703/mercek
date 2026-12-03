# Aşama 1 — Türkçe element adlarındaki kaynak farkları

Bu belge `pipeline/curated/names_tr.csv` dosyasının hangi kararlarla oluştuğunu kaydeder. Adlar ajan tarafından üretilmedi veya çevrilmedi; yalnızca aşağıdaki yayımlanmış kaynaklardan aktarıldı (`TERIMLER.md` §1).

## Kaynaklar

| Kimlik | Kaynak | Nasıl okundu |
|---|---|---|
| `tubitak-bt-poster` | TÜBİTAK Bilim ve Teknik, "Elementlerin Bilimsel Verileri" periyodik tablo posteri (PDF, oluşturma tarihi 25.10.2019) | PDF'in metin katmanından, her elementin kutusundaki ad atom numarasıyla konum üzerinden eşlenerek |
| `meb-kimya10` | MEB, Kimya 10. Sınıf Ders Kitabı (tymm.meb.gov.tr, 2026), s. 288 "Periyodik Tablo" | Tablo vektör çizim olduğu için metin katmanı yok; adlar sayfanın 300 dpi görüntüsünden satır satır okunarak aktarıldı |
| `tdk-gts` | TDK Güncel Türkçe Sözlük (sozluk.gov.tr) | Yalnızca iki kaynağın ayrıştığı adlarda, her iki biçim sorgulandı |

Ham okumaların tamamı `pipeline/curated/names_tr_sources.csv` dosyasındadır. Dosyaların sha256 değerleri `pipeline/sources/<kimlik>/manifest.json` içindedir; telifli oldukları için PDF'ler depoya alınmadı.

## Sonuç

- 118 elementin 104'ünde iki kaynak aynı adı veriyor.
- 14 elementte fark ya da `TERIMLER.md` ile çelişki vardı. Hepsi kullanıcı tarafından 2026-12-03'te karara bağlandı.
- TÜBİTAK posteri dört elementte ikinci bir ad veriyor: Azot (Nitrojen), Kükürt (Sülfür), Mangan (Manganez), Lavrensiyum (Lorentiyum). İki kaynak birinci adda aynı olduğu için birinci ad kullanıldı; ikinci ad `not` sütununda.
- Bilinen tuzak doğrulandı: TÜBİTAK posteri 104 numarayı "Rutherfordyum (Kurçatovyum)" olarak veriyor.

## Farklar ve kararlar

| Z | Sembol | TÜBİTAK posteri | MEB 10. sınıf | TDK | Karar | Gerekçe |
|---|---|---|---|---|---|---|
| 10 | Ne | Neon | Neo | neon | **Neon** | MEB biçimi yazım hatası görünüyor; TDK 'neon'. |
| 41 | Nb | Niyobyum | Nibobyum | niyobyum | **Niyobyum** | MEB biçimi yazım hatası görünüyor; TDK 'niyobyum'. |
| 43 | Tc | Teknetyum | Teknesyum | teknetyum | **Teknetyum** | TDK 'teknetyum'. |
| 60 | Nd | Neodim | Neodymium | neodim | **Neodim** | MEB biçimi İngilizce yazım; TDK 'neodim'. |
| 66 | Dy | Disprosyum | Disprozyum | disprosyum | **Disprosyum** | TDK 'disprosyum'. |
| 71 | Lu | Lütesyum | Lutesyum | lütesyum | **Lütesyum** | TDK 'lütesyum'. |
| 104 | Rf | Rutherfordyum (Kurçatovyum) | Rutherfordiyum | rutherfordyum | **Rutherfordiyum** | TERIMLER.md §1'deki onaylı biçim korundu; TÜBİTAK ve TDK 'Rutherfordyum' yazıyor. |
| 106 | Sg | Siborgiyum | Seaborgiyum | siborgiyum | **Siborgiyum** | TDK 'siborgiyum'. |
| 109 | Mt | Metneryum | Meitneriyum | metneryum | **Metneryum** | TDK 'metneryum'. |
| 113 | Nh | Nihonyum | Nihoniyum | — | **Nihonyum** | TERIMLER.md §1 ile aynı. |
| 114 | Fl | Flerovyum | Fleroviyum | — | **Flerovyum** | TDK'de kayıt yok; TERIMLER.md'deki Nihonyum/Moskovyum kalıbıyla tutarlı. |
| 115 | Mc | Moskovyum | Moskoviyum | — | **Moskovyum** | TERIMLER.md §1 ile aynı. |
| 116 | Lv | Livermoryum | Livermoriyum | — | **Livermoryum** | TDK'de kayıt yok; TERIMLER.md'deki Nihonyum/Moskovyum kalıbıyla tutarlı. |
| 117 | Ts | Tennesin | Tennesin | — | **Tennesin** | İki kaynak aynı ('Tennesin'); TERIMLER.md'deki 'Tenesin' iki kaynakla çelişiyordu, sözlük düzeltildi. |

Kararlar: 10 ad için TÜBİTAK/TDK yazımı; 104 için `TERIMLER.md`'deki Rutherfordiyum; 117 için iki kaynağın ortak yazımı Tennesin (kullanıcı, 2026-12-03).
