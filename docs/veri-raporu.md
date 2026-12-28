# Veri raporu — Aşama 1

Bu dosya `pipeline/build_90_report.py` tarafından `npm run data` sırasında üretilir; elle düzenlenmez. Kurallar: `AGENTS.md` §4, `docs/plan/ASAMA-1.md` (K1–K7).

## 1. Özellik başına durum sayıları

| Özellik | Birim | ölçüm | hesap | tahmini | veri yok | Veri yok ayrıntısı |
|---|---|---|---|---|---|---|
| Atom kütlesi | birimsiz | 84 | 0 | 0 | 34 | tanımsız 34 |
| Atom yarıçapı | pm | 0 | 96 | 0 | 22 | ölçülmemiş 22 |
| Kovalent yarıçap | pm | 77 | 0 | 0 | 41 | ölçülmemiş 22, bilinmiyor 19 |
| Pauling elektronegatifliği | birimsiz | 74 | 0 | 0 | 44 | ölçülmemiş 30, tanımsız 3, bilinmiyor 11 |
| Allen elektronegatifliği | eV | 68 | 0 | 0 | 50 | ölçülmemiş 47, bilinmiyor 3 |
| Birinci iyonlaşma enerjisi | eV | 98 | 3 | 7 | 10 | ölçülmemiş 10 |
| Elektron ilgisi | eV | 67 | 0 | 0 | 51 | ölçülmemiş 32, tanımsız 14, bilinmiyor 5 |
| Yoğunluk | g/cm³ | 95 | 0 | 1 | 22 | ölçülmemiş 22 |
| Erime noktası | K | 94 | 0 | 0 | 24 | ölçülmemiş 21, tanımsız 3 |
| Kaynama noktası | K | 85 | 0 | 0 | 33 | ölçülmemiş 30, tanımsız 2, bilinmiyor 1 |
| Mendeleev numarası | birimsiz | 0 | 118 | 0 | 0 | — |

Toplam her satırda 118'dir. "Tahmini" değerler arayüzde varsayılan olarak gizlidir.

## 2. Kaynaklar arası farklar

Birincil kaynak her zaman kullanılır; ikincil yalnızca çapraz kontroldür. Eşik: |a − b| > max(mutlak tolerans, %1 × |a|). Mutlak toleranslar: pm 1; eV 0,01; K 1; g/cm³ 0,0001; elektronegatiflik 0,02; atom kütlesi 0,001. Karşılaştırma ham kaynak değerleriyle yapılır (bastırılan değerler dahil).

### Atom kütlesi (0 fark)

*(yok)*

### Kovalent yarıçap (86 fark)

| Z | Sembol | Birincil (Cordero 2008) | İkincil (Pyykkö 2009) | Fark |
|---|---|---|---|---|
| 2 | He | 28 | 46 | 18 |
| 3 | Li | 128 | 133 | 5 |
| 4 | Be | 96 | 102 | 6 |
| 6 | C | 73 | 75 | 2 |
| 8 | O | 66 | 63 | -3 |
| 9 | F | 57 | 64 | 7 |
| 10 | Ne | 58 | 67 | 9 |
| 11 | Na | 166 | 155 | -11 |
| 12 | Mg | 141 | 139 | -2 |
| 13 | Al | 121 | 126 | 5 |
| 14 | Si | 111 | 116 | 5 |
| 15 | P | 107 | 111 | 4 |
| 16 | S | 105 | 103 | -2 |
| 17 | Cl | 102 | 99 | -3 |
| 18 | Ar | 106 | 96 | -10 |
| 19 | K | 203 | 196 | -7 |
| 20 | Ca | 176 | 171 | -5 |
| 21 | Sc | 170 | 148 | -22 |
| 22 | Ti | 160 | 136 | -24 |
| 23 | V | 153 | 134 | -19 |
| 24 | Cr | 139 | 122 | -17 |
| 25 | Mn | 150 | 119 | -31 |
| 26 | Fe | 142 | 116 | -26 |
| 27 | Co | 138 | 111 | -27 |
| 28 | Ni | 124 | 110 | -14 |
| 29 | Cu | 132 | 112 | -20 |
| 30 | Zn | 122 | 118 | -4 |
| 31 | Ga | 122 | 124 | 2 |
| 33 | As | 119 | 121 | 2 |
| 34 | Se | 120 | 116 | -4 |
| 35 | Br | 120 | 114 | -6 |
| 37 | Rb | 220 | 210 | -10 |
| 38 | Sr | 195 | 185 | -10 |
| 39 | Y | 190 | 163 | -27 |
| 40 | Zr | 175 | 154 | -21 |
| 41 | Nb | 164 | 147 | -17 |
| 42 | Mo | 154 | 138 | -16 |
| 43 | Tc | 147 | 128 | -19 |
| 44 | Ru | 146 | 125 | -21 |
| 45 | Rh | 142 | 125 | -17 |
| 46 | Pd | 139 | 120 | -19 |
| 47 | Ag | 145 | 128 | -17 |
| 48 | Cd | 144 | 136 | -8 |
| 52 | Te | 138 | 136 | -2 |
| 53 | I | 139 | 133 | -6 |
| 54 | Xe | 140 | 131 | -9 |
| 55 | Cs | 244 | 232 | -12 |
| 56 | Ba | 215 | 196 | -19 |
| 57 | La | 207 | 180 | -27 |
| 58 | Ce | 204 | 163 | -41 |
| 59 | Pr | 203 | 176 | -27 |
| 60 | Nd | 201 | 174 | -27 |
| 61 | Pm | 199 | 173 | -26 |
| 62 | Sm | 198 | 172 | -26 |
| 63 | Eu | 198 | 168 | -30 |
| 64 | Gd | 196 | 169 | -27 |
| 65 | Tb | 194 | 168 | -26 |
| 66 | Dy | 192 | 167 | -25 |
| 67 | Ho | 192 | 166 | -26 |
| 68 | Er | 189 | 165 | -24 |
| 69 | Tm | 190 | 164 | -26 |
| 70 | Yb | 187 | 170 | -17 |
| 71 | Lu | 187 | 162 | -25 |
| 72 | Hf | 175 | 152 | -23 |
| 73 | Ta | 170 | 146 | -24 |
| 74 | W | 162 | 137 | -25 |
| 75 | Re | 151 | 131 | -20 |
| 76 | Os | 144 | 129 | -15 |
| 77 | Ir | 141 | 122 | -19 |
| 78 | Pt | 136 | 123 | -13 |
| 79 | Au | 136 | 124 | -12 |
| 82 | Pb | 146 | 144 | -2 |
| 83 | Bi | 148 | 151 | 3 |
| 84 | Po | 140 | 145 | 5 |
| 85 | At | 150 | 147 | -3 |
| 86 | Rn | 150 | 142 | -8 |
| 87 | Fr | 260 | 223 | -37 |
| 88 | Ra | 221 | 201 | -20 |
| 89 | Ac | 215 | 186 | -29 |
| 90 | Th | 206 | 175 | -31 |
| 91 | Pa | 200 | 169 | -31 |
| 92 | U | 196 | 170 | -26 |
| 93 | Np | 190 | 171 | -19 |
| 94 | Pu | 187 | 172 | -15 |
| 95 | Am | 180 | 166 | -14 |
| 96 | Cm | 169 | 166 | -3 |

### Pauling elektronegatifliği (12 fark)

| Z | Sembol | Birincil (mendeleev) | İkincil (PubChem) | Fark |
|---|---|---|---|---|
| 43 | Tc | 2,1 | 1,9 | -0,2 |
| 71 | Lu | 1 | 1,27 | 0,27 |
| 74 | W | 1,7 | 2,36 | 0,66 |
| 78 | Pt | 2,2 | 2,28 | 0,08 |
| 79 | Au | 2,4 | 2,54 | 0,14 |
| 80 | Hg | 1,9 | 2 | 0,1 |
| 81 | Tl | 1,8 | 1,62 | -0,18 |
| 82 | Pb | 1,8 | 2,33 | 0,53 |
| 83 | Bi | 1,9 | 2,02 | 0,12 |
| 92 | U | 1,7 | 1,38 | -0,32 |
| 93 | Np | 1,3 | 1,36 | 0,06 |
| 94 | Pu | 1,3 | 1,28 | -0,02 |

### Birinci iyonlaşma enerjisi (9 fark)

| Z | Sembol | Birincil (mendeleev) | İkincil (PubChem) | Fark |
|---|---|---|---|---|
| 43 | Tc | 7,11938 | 7,28 | 0,16062 |
| 73 | Ta | 7,549571 | 7,89 | 0,340429 |
| 74 | W | 7,86403 | 7,98 | 0,11597 |
| 76 | Os | 8,43823 | 8,7 | 0,26177 |
| 77 | Ir | 8,96702 | 9,1 | 0,13298 |
| 85 | At | 9,31751 | 9,5 | 0,18249 |
| 87 | Fr | 4,0727411 | 3,9 | -0,1727411 |
| 89 | Ac | 5,380235 | 5,17 | -0,210235 |
| 90 | Th | 6,3067 | 6,08 | -0,2267 |

### Elektron ilgisi (12 fark)

| Z | Sembol | Birincil (mendeleev) | İkincil (PubChem) | Fark |
|---|---|---|---|---|
| 9 | F | 3,4011897 | 3,339 | -0,0621897 |
| 26 | Fe | 0,151 | 0,163 | 0,012 |
| 31 | Ga | 0,43 | 0,3 | -0,13 |
| 32 | Ge | 1,232712 | 1,35 | 0,117288 |
| 37 | Rb | 0,48592 | 0,468 | -0,01792 |
| 41 | Nb | 0,917406 | 0,893 | -0,024406 |
| 50 | Sn | 1,112067 | 1,2 | 0,087933 |
| 51 | Sb | 1,046 | 1,07 | 0,024 |
| 57 | La | 0,47 | 0,5 | 0,03 |
| 58 | Ce | 0,65 | 0,5 | -0,15 |
| 81 | Tl | 0,377 | 0,2 | -0,177 |
| 87 | Fr | 0,486 | 0,47 | -0,016 |

### Yoğunluk (14 fark)

| Z | Sembol | Birincil (PubChem) | İkincil (mendeleev) | Fark |
|---|---|---|---|---|
| 5 | B | 2,37 | 2,34 | -0,03 |
| 6 | C | 2,267 | 2,2 | -0,067 |
| 7 | N | 0,0012506 | 0,001145 | -0,0001056 |
| 8 | O | 0,001429 | 0,001308 | -0,000121 |
| 9 | F | 0,001696 | 0,001553 | -0,000143 |
| 17 | Cl | 0,003214 | 0,002898 | -0,000316 |
| 18 | Ar | 0,0017837 | 0,001633 | -0,0001507 |
| 36 | Kr | 0,003733 | 0,003425 | -0,000308 |
| 54 | Xe | 0,005887 | 0,005366 | -0,000521 |
| 55 | Cs | 1,93 | 1,873 | -0,057 |
| 84 | Po | 9,32 | 9,2 | -0,12 |
| 86 | Rn | 0,00973 | 0,009074 | -0,000656 |
| 95 | Am | 13,69 | 12 | -1,69 |
| 97 | Bk | 14 | 14,78 | 0,78 |

### Erime noktası (2 fark)

| Z | Sembol | Birincil (mendeleev) | İkincil (PubChem) | Fark |
|---|---|---|---|---|
| 87 | Fr | 294,15 | 300 | 5,85 |
| 97 | Bk | 1259,15 | 1323 | 63,85 |

### Kaynama noktası (3 fark)

| Z | Sembol | Birincil (mendeleev) | İkincil (PubChem) | Fark |
|---|---|---|---|---|
| 31 | Ga | 2502,15 | 2477 | -25,15 |
| 49 | In | 2300,15 | 2345 | 44,85 |
| 56 | Ba | 2118,15 | 2170 | 51,85 |

Atom kütlesi eşiği aşan elementler (CIAAW 2024 ile mendeleev 2016 karşılaştırması): yok. Standart atom kütlesi olan 84 elementte CIAAW 2024 (aralık biçimli 14 elementte CIAAW 2024 kısaltılmış değeri) kullanılır; diğer 34 element `absent/undefined` olup başvuru izotopu ayrı alandadır (bölüm 6). Yoğunluktaki gaz farkları (N, O, F, Cl, Ar, Kr, Xe, Rn) sıcaklık koşulu farkından kaynaklanır (PubChem 0 °C STP, mendeleev 25 °C ideal gaz).

### Elektron dizilimi (çıktı ile mendeleev alt kabuk dolulukları)

| Z | Sembol | Çıktı (PubChem) | mendeleev (değerlik) |
|---|---|---|---|
| 110 | Ds | [Rn] 5f14 6d8 7s2 | 5f14 6d9 7s1 |
| 111 | Rg | [Rn] 5f14 6d9 7s2 | 5f14 6d10 7s1 |

Lavrensiyum (Z = 103) `econf_overrides.csv` ile mendeleev/NIST ASD görelilikli temel durumuna (`[Rn] 5f14 7s2 7p1`) çekildiği için fark listesinde yalnızca Ds ve Rg kalır.

### Blok (Madelung ile mendeleev)

| Z | Sembol | Madelung (çıktı) | mendeleev |
|---|---|---|---|
| 57 | La | f | d |
| 71 | Lu | d | f |
| 89 | Ac | f | d |
| 103 | Lr | d | f |

Beklenen farklar La, Ac (f) ve Lu, Lr (d): çıktı idealleştirilmiş Madelung dolumunu kullanır (K4).

### Keşif yılı (ilk gözlem kararı; mendeleev ve PubChem karşılaştırması)

| Z | Sembol | Çıktı (ilk gözlem) | Kaynak | mendeleev | PubChem |
|---|---|---|---|---|---|
| 2 | He | 1868 | pubchem | 1895 | 1868 |
| 9 | F | 1886 | mendeleev | 1886 | 1670 |
| 13 | Al | 1825 | mendeleev | 1825 | antik |
| 14 | Si | 1824 | mendeleev | 1824 | 1854 |
| 20 | Ca | 1808 | mendeleev | 1808 | antik |
| 23 | V | 1801 | pubchem | 1830 | 1801 |
| 27 | Co | 1735 | pubchem | 1739 | 1735 |
| 30 | Zn | antik | mendeleev | antik | 1746 |
| 34 | Se | 1817 | pubchem | 1818 | 1817 |
| 39 | Y | 1794 | pubchem | 1789 | 1794 |
| 44 | Ru | 1844 | mendeleev | 1844 | 1827 |
| 60 | Nd | 1885 | pubchem | 1925 | 1885 |
| 76 | Os | 1803 | pubchem | 1804 | 1803 |
| 77 | Ir | 1803 | pubchem | 1804 | 1803 |
| 83 | Bi | antik | mendeleev | antik | 1753 |
| 86 | Rn | 1900 | pubchem | 1898 | 1900 |
| 91 | Pa | 1913 | pubchem | 1917 | 1913 |
| 95 | Am | 1944 | pubchem | 1945 | 1944 |
| 100 | Fm | 1952 | pubchem | 1953 | 1952 |
| 104 | Rf | 1969 | iupac-twg-1993 | 1969 | 1964 |
| 105 | Db | 1970 | iupac-twg-1993 | 1970 | 1967 |
| 113 | Nh | 2004 | iupac-jwp-2016 | 2015 | 2004 |
| 118 | Og | 2002 | iupac-jwp-2016 | 2002 | 2006 |

Çıktı ilk gözlem ilkesini kullanır (`pipeline/curated/discovery_years.csv`); 23 uyuşmazlıkta sınır notları Teknik modda gösterilir.

## 3. İkincil kaynakta olup birincilde olmayan değerler

Bu değerler otomatik doldurulmaz (K1); `absent/not_measured` kalırlar.

| Özellik | Z | Sembol | İkincil değer |
|---|---|---|---|
| Pauling elektronegatifliği | 36 | Kr | 3 |
| Pauling elektronegatifliği | 95 | Am | 1,3 |
| Pauling elektronegatifliği | 96 | Cm | 1,3 |
| Pauling elektronegatifliği | 97 | Bk | 1,3 |
| Pauling elektronegatifliği | 98 | Cf | 1,3 |
| Pauling elektronegatifliği | 99 | Es | 1,3 |
| Pauling elektronegatifliği | 100 | Fm | 1,3 |
| Pauling elektronegatifliği | 101 | Md | 1,3 |
| Pauling elektronegatifliği | 102 | No | 1,3 |
| Pauling elektronegatifliği | 103 | Lr | 1,3 |
| Yoğunluk | 87 | Fr | 1,87 |
| Yoğunluk | 98 | Cf | 15,1 |
| Yoğunluk | 99 | Es | 8,84 |
| Yoğunluk | 100 | Fm | 9,7 |
| Yoğunluk | 101 | Md | 10,3 |
| Yoğunluk | 102 | No | 9,9 |
| Yoğunluk | 103 | Lr | 15,6 |
| Yoğunluk | 104 | Rf | 23,3 |
| Yoğunluk | 105 | Db | 29,3 |
| Yoğunluk | 106 | Sg | 35 |
| Yoğunluk | 107 | Bh | 37,1 |
| Yoğunluk | 108 | Hs | 40,7 |
| Yoğunluk | 109 | Mt | 37,4 |
| Yoğunluk | 110 | Ds | 34,8 |
| Yoğunluk | 111 | Rg | 28,7 |
| Yoğunluk | 112 | Cn | 14 |
| Yoğunluk | 113 | Nh | 16 |
| Yoğunluk | 114 | Fl | 9,928 |
| Yoğunluk | 115 | Mc | 13,5 |
| Yoğunluk | 116 | Lv | 12,9 |
| Yoğunluk | 117 | Ts | 7,2 |
| Yoğunluk | 118 | Og | 7 |
| Kaynama noktası | 61 | Pm | 3273 |
| Kaynama noktası | 88 | Ra | 1413 |
| Kaynama noktası | 93 | Np | 4175 |
| Kaynama noktası | 95 | Am | 2284 |
| Kaynama noktası | 96 | Cm | 3400 |
| Kovalent yarıçap | 97 | Bk | 168 |
| Kovalent yarıçap | 98 | Cf | 168 |
| Kovalent yarıçap | 99 | Es | 165 |
| Kovalent yarıçap | 100 | Fm | 167 |
| Kovalent yarıçap | 101 | Md | 173 |
| Kovalent yarıçap | 102 | No | 176 |
| Kovalent yarıçap | 103 | Lr | 161 |
| Kovalent yarıçap | 104 | Rf | 157 |
| Kovalent yarıçap | 105 | Db | 149 |
| Kovalent yarıçap | 106 | Sg | 143 |
| Kovalent yarıçap | 107 | Bh | 141 |
| Kovalent yarıçap | 108 | Hs | 134 |
| Kovalent yarıçap | 109 | Mt | 129 |
| Kovalent yarıçap | 110 | Ds | 128 |
| Kovalent yarıçap | 111 | Rg | 121 |
| Kovalent yarıçap | 112 | Cn | 122 |
| Kovalent yarıçap | 113 | Nh | 136 |
| Kovalent yarıçap | 114 | Fl | 143 |
| Kovalent yarıçap | 115 | Mc | 162 |
| Kovalent yarıçap | 116 | Lv | 175 |
| Kovalent yarıçap | 117 | Ts | 165 |
| Kovalent yarıçap | 118 | Og | 157 |

## 4. Verisi olmayan elementler

Her özellik için "veri yok" olan elementler (nedenleriyle). Bu elementler arayüzde gizlenmez; "Veri yok" şeridine gider.

| Özellik | Neden | Sayı | Elementler |
|---|---|---|---|
| Atom kütlesi | tanımsız | 34 | Tc, Pm, Po, At, Rn, Fr, Ra, Ac, Np, Pu, Am, Cm, Bk, Cf, Es, Fm, Md, No, Lr, Rf, Db, Sg, Bh, Hs, Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Atom yarıçapı | ölçülmemiş | 22 | Bk, Cf, Es, Fm, Md, No, Lr, Rf, Db, Sg, Bh, Hs, Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Kovalent yarıçap | ölçülmemiş | 22 | Bk, Cf, Es, Fm, Md, No, Lr, Rf, Db, Sg, Bh, Hs, Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Kovalent yarıçap | bilinmiyor | 19 | He, Ne, Ar, Kr, Xe, Pm, Po, At, Rn, Fr, Ra, Ac, Th, Pa, U, Np, Pu, Am, Cm |
| Pauling elektronegatifliği | ölçülmemiş | 30 | Kr, Pm, Eu, Tb, Yb, Rn, Am, Cm, Bk, Cf, Es, Fm, Md, No, Lr, Rf, Db, Sg, Bh, Hs, Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Pauling elektronegatifliği | tanımsız | 3 | He, Ne, Ar |
| Pauling elektronegatifliği | bilinmiyor | 11 | Lu, Po, At, Fr, Ra, Ac, Th, Pa, U, Np, Pu |
| Allen elektronegatifliği | ölçülmemiş | 47 | La, Ce, Pr, Nd, Pm, Sm, Eu, Gd, Tb, Dy, Ho, Er, Tm, Yb, Tl, Fr, Ra, Ac, Th, Pa, U, Np, Pu, Am, Cm, Bk, Cf, Es, Fm, Md, No, Lr, Rf, Db, Sg, Bh, Hs, Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Allen elektronegatifliği | bilinmiyor | 3 | Po, At, Rn |
| Birinci iyonlaşma enerjisi | ölçülmemiş | 10 | Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Elektron ilgisi | ölçülmemiş | 32 | Pm, Sm, Gd, Ho, Er, Pa, Np, Pu, Am, Cm, Bk, Cf, Es, Fm, Md, No, Lr, Rf, Db, Sg, Bh, Hs, Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Elektron ilgisi | tanımsız | 14 | He, Be, N, Ne, Mg, Ar, Mn, Zn, Kr, Cd, Xe, Yb, Hg, Rn |
| Elektron ilgisi | bilinmiyor | 5 | Hf, Po, Fr, Ra, Ac |
| Yoğunluk | ölçülmemiş | 22 | Fr, Cf, Es, Fm, Md, No, Lr, Rf, Db, Sg, Bh, Hs, Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Erime noktası | ölçülmemiş | 21 | At, Fr, Fm, Md, No, Lr, Rf, Db, Sg, Bh, Hs, Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Erime noktası | tanımsız | 3 | He, C, As |
| Kaynama noktası | ölçülmemiş | 30 | Pm, At, Fr, Ra, Pa, Np, Am, Cm, Bk, Cf, Es, Fm, Md, No, Lr, Rf, Db, Sg, Bh, Hs, Mt, Ds, Rg, Cn, Nh, Fl, Mc, Lv, Ts, Og |
| Kaynama noktası | tanımsız | 2 | C, As |
| Kaynama noktası | bilinmiyor | 1 | Ac |

## 5. Durum istisnaları ve bastırılan değerler

### Durum istisnaları (`status_overrides.csv`)

| Z | Sembol | Özellik | Durum | Dayanak |
|---|---|---|---|---|
| 85 | At | Yoğunluk | tahmini | mendeleev |

### Bastırılan ham değerler

Birincil kaynakta değer olduğu hâlde kullanılmayanlar (`absent_reasons.csv` ve CIAAW kuralı). Kaynak bulunursa geri alınabilir.

| Özellik | Z | Sembol | Ham değer | Çıktı | Dayanak |
|---|---|---|---|---|---|
| Kaynama noktası | 6 | C | 4098,15 | tanımsız | mendeleev |
| Kaynama noktası | 33 | As | 889,15 | tanımsız | mendeleev |
| Kaynama noktası | 89 | Ac | 3473,15 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 2 | He | 28 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 10 | Ne | 58 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 18 | Ar | 106 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 36 | Kr | 116 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 54 | Xe | 140 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 61 | Pm | 199 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 84 | Po | 140 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 85 | At | 150 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 86 | Rn | 150 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 87 | Fr | 260 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 88 | Ra | 221 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 89 | Ac | 215 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 90 | Th | 206 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 91 | Pa | 200 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 92 | U | 196 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 93 | Np | 190 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 94 | Pu | 187 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 95 | Am | 180 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Kovalent yarıçap | 96 | Cm | 169 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Elektron ilgisi | 2 | He | -19,7 | tanımsız | mendeleev |
| Elektron ilgisi | 4 | Be | -2,4 | tanımsız | mendeleev |
| Elektron ilgisi | 7 | N | -1,4 | tanımsız | mendeleev |
| Elektron ilgisi | 18 | Ar | -11,5 | tanımsız | mendeleev |
| Elektron ilgisi | 54 | Xe | -0,056 | tanımsız | mendeleev |
| Elektron ilgisi | 70 | Yb | -0,02 | tanımsız | rule:K1b.2 |
| Elektron ilgisi | 72 | Hf | 0,014 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Elektron ilgisi | 84 | Po | 1,9 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Elektron ilgisi | 87 | Fr | 0,486 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Elektron ilgisi | 88 | Ra | 0,1 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Elektron ilgisi | 89 | Ac | 0,35 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Elektron ilgisi | 118 | Og | 0,056 | ölçülmemiş | rule:K1b.6 |
| Allen elektronegatifliği | 84 | Po | 13 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Allen elektronegatifliği | 85 | At | 14,1 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Allen elektronegatifliği | 86 | Rn | 15,4 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 71 | Lu | 1 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 84 | Po | 2 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 85 | At | 2,2 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 87 | Fr | 0,7 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 88 | Ra | 0,9 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 89 | Ac | 1,1 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 90 | Th | 1,3 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 91 | Pa | 1,5 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 92 | U | 1,7 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 93 | Np | 1,3 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Pauling elektronegatifliği | 94 | Pu | 1,3 | bilinmiyor | kullanıcı kararı: durumu doğrulanamayan değer bastırılır (2026-12-03) |
| Erime noktası | 33 | As | 1090,15 | tanımsız | mendeleev |
| Erime noktası | 85 | At | 575,15 | ölçülmemiş | rule:K1b.6 |
| Erime noktası | 87 | Fr | 294,15 | ölçülmemiş | rule:K1b.6 |
| Erime noktası | 100 | Fm | 1800,15 | ölçülmemiş | rule:K1b.6 |
| Erime noktası | 101 | Md | 1100,15 | ölçülmemiş | rule:K1b.6 |
| Erime noktası | 102 | No | 1100,15 | ölçülmemiş | rule:K1b.6 |
| Erime noktası | 103 | Lr | 1900,15 | ölçülmemiş | rule:K1b.6 |

Ayrıca 34 elementin atom kütlesi CIAAW standart değeri olmadığı için `absent/undefined` (bölüm 6).

### Literatür değerleri (`literature_values.csv`)

Birincil kaynaktaki değerin yerine hakemli makalelerden alınan değerler. Tam metni depoda olan (açık lisanslı) makalelerde alıntı her çalıştırmada makale metninde aranır; açık lisansı olmayan makalelerin metni depoya alınmaz (AGENTS.md §4.3), bu alıntılar bilim denetiminde (R2) elle kontrol edilir.

| Z | Sembol | Özellik | Değer | Durum | Kaynak | Yer | Alıntı denetimi | Birincil kaynaktaki değer |
|---|---|---|---|---|---|---|---|---|
| 85 | At | Elektron ilgisi | 2,41578 | ölçüm | leimbach2020-at | Özet (belirsizlik son hanede ±7) | otomatik | 2,8 |
| 57 | La | Elektron ilgisi | 0,557546 | ölçüm | blondel2020-la | Özet (Lu ve ark. 2019 eşik ölçümlerinin yeniden değerlendirmesi; belirsizlik son hanelerde ±20) | elle (R2) | 0,47 |
| 58 | Ce | Elektron ilgisi | 0,60016 | ölçüm | fu2020-ce | Özet | elle (R2) | 0,65 |
| 59 | Pr | Elektron ilgisi | 0,10923 | ölçüm | fu2020-prndtb | Özet | elle (R2) | 0,962 |
| 60 | Nd | Elektron ilgisi | 0,09748 | ölçüm | fu2020-prndtb | Özet | elle (R2) | 1,916 |
| 63 | Eu | Elektron ilgisi | 0,116 | ölçüm | cheng2015-eu | Özet ve Tartışma (belirsizlik ±0,013 eV) | otomatik | 0,864 |
| 65 | Tb | Elektron ilgisi | 0,13131 | ölçüm | fu2020-prndtb | Özet | elle (R2) | 1,165 |
| 71 | Lu | Elektron ilgisi | 0,23882 | ölçüm | fu2019-lu | Özet | elle (R2) | 0,34 |
| 90 | Th | Elektron ilgisi | 0,60769 | ölçüm | tang2019-th | Özet (Lund Üniversitesi deposundaki kayıt; arXiv:1910.02188 tam metni ücretsiz; belirsizlik son hanelerde ±60) | elle (R2) | yok |
| 92 | U | Elektron ilgisi | 0,31497 | ölçüm | tang2021-u | Özet (yazarların sitesindeki yayımlanmış PDF; belirsizlik ±0,09 meV) | elle (R2) | yok |

### Faz satırı seçimleri ve süblimleşme

| Z | Sembol | Seçilen allotrop | Gerekçe |
|---|---|---|---|
| 15 | P | white | Standart referans hâli beyaz fosfor; kırmızı fosfor satırı süblimleşme noktası. |
| 16 | S | monoclinic | Standart hâl rombik kükürttür (density annotations: 'Sulfur (rhombic)'), ama rombik satırdaki 368,35 K katı–katı dönüşüm sıcaklığıdır; erime monoklinik hâlden 388,36 K'de olur. Kaynama iki satırda aynı (717,76 K). |
| 34 | Se | gray | Standart hâl gri selenyum; camsı satır (id=83) dönüşüm sıcaklığı. |
| 50 | Sn | white | Oda sıcaklığındaki hâl beyaz kalay; gri satırdaki 286,35 K gri→beyaz dönüşüm sıcaklığı. Kaynama iki satırda aynı. |

Standart basınçta süblimleşen elementler; süblimleşme sıcaklığı (K) kaynama noktası yerine yazılmaz:

| Z | Sembol | Süblimleşme sıcaklığı (ham) |
|---|---|---|
| 6 | C | 4098,15 |
| 33 | As | 889,15 |

## 6. Başvuru izotopları

CIAAW standart atom kütlesi vermeyen 34 element; CIAAW radyoaktif elementler tablosu (2 Aralık 2026, Nubase2026) üzerinden en uzun yarılanma süreli izotop ve CIAAW'ın ayırt edilemez saydığı adaylar. PubChem atom kütlesi sütunu karşılaştırma içindir.

| Z | Sembol | Başvuru izotopu | CIAAW adayları | PubChem atom kütlesi |
|---|---|---|---|---|
| 43 | Tc | 97 | 97, 98 | 96.90636 |
| 61 | Pm | 145 | 145 | 144.91276 |
| 84 | Po | 209 | 209 | 208.98243 |
| 85 | At | 210 | 210 | 209.98715 |
| 86 | Rn | 222 | 222 | 222.01758 |
| 87 | Fr | 223 | 223 | 223.01973 |
| 88 | Ra | 226 | 226 | 226.02541 |
| 89 | Ac | 227 | 227 | 227.02775 |
| 93 | Np | 237 | 237 | 237.048172 |
| 94 | Pu | 244 | 244 | 244.06420 |
| 95 | Am | 243 | 243 | 243.061380 |
| 96 | Cm | 247 | 247 | 247.07035 |
| 97 | Bk | 247 | 247 | 247.07031 |
| 98 | Cf | 251 | 251 | 251.07959 |
| 99 | Es | 252 | 252 | 252.0830 |
| 100 | Fm | 257 | 257 | 257.09511 |
| 101 | Md | 258 | 258 | 258.09843 |
| 102 | No | 259 | 259 | 259.10100 |
| 103 | Lr | 266 | 262, 264, 266 | 266.120 |
| 104 | Rf | 267 | 267 | 267.122 |
| 105 | Db | 268 | 268 | 268.126 |
| 106 | Sg | 269 | 267, 269 | 269.128 |
| 107 | Bh | 270 | 270, 274 | 270.133 |
| 108 | Hs | 271 | 269, 270, 271 | 269.1336 |
| 109 | Mt | 276 | 276, 278 | 277.154 |
| 110 | Ds | 282 | 281, 282 | 282.166 |
| 111 | Rg | 282 | 282 | 282.169 |
| 112 | Cn | 286 | 285, 286, 287 | 286.179 |
| 113 | Nh | 286 | 285, 286, 290 | 286.182 |
| 114 | Fl | 291 | 289, 290, 291 | 290.192 |
| 115 | Mc | 286 | 286 | 290.196 |
| 116 | Lv | 293 | 291, 292, 293 | 293.205 |
| 117 | Ts | 294 | 294 | 294.211 |
| 118 | Og | 295 | 295 | 295.216 |

## 7. Benzerlik haritası

| Harita | Vektörü olan | Veri yok | Mesafe | Boyut | Kare kenarı | Tur | En büyük yer değiştirme | Ortalama yer değiştirme |
|---|---|---|---|---|---|---|---|---|
| magpie | 97 | 21 | euclidean | 22 | 0,04 | 77 | 0,0375 | 0,0069 |
| mat2vec | 118 | 0 | cosine | 200 | 0,04 | 24 | 0,0181 | 0,0037 |

## 8. Görelilik kartları

| Kart | Element | Durum | Kaynak / gerekçe |
|---|---|---|---|
| og_melting | Oganesson | doğrulandı | `smits2020-og`, DOI 10.1002/anie.202011976 |
| og_semiconductor | Oganesson | doğrulandı | `mewes2019-og`, DOI 10.1002/anie.201908327 |
| cn_noble_liquid | Kopernikyum | doğrulandı | `mewes2019-cn`, DOI 10.1002/anie.201906966 |
| cn_pbed3 | Kopernikyum | doğrulandı | `mewes2021-g12`, DOI 10.1002/anie.202100486 |
| au_colour | Altın | doğrulandı | `glantschnig2010-au`, DOI 10.1088/1367-2630/12/10/103048 |
| au_colour_measured | Altın | doğrulandı | `pyykko1988-au`, DOI 10.1021/cr00085a006 |
| hg_melting | Cıva | doğrulandı | `mewes2021-g12`, DOI 10.1002/anie.202100486 |

## 9. Doğrulanamayan kaynaklar ve açık noktalar

- Yarı metal sınırı altı elementle çizilir: B, Si, Ge, As, Sb, Te. Polonyumun geçiş sonrası metal istisnası kullanıcı kararıdır; Vernon (2013, J. Chem. Educ. 90, 1703) metni ücretli erişim nedeniyle doğrulanamadı. 12. grup elementleri (Zn, Cd, Hg, Cn) PubChem sınıflandırmasıyla geçiş metali grubundadır.
- Helyumun standart basınçtaki (101,325 kPa) erime noktası `mendeleev` açıklamasına dayanarak `absent/undefined` olarak işaretlendi.
- Süper ağır bayrağı (Z ≥ 104) için IUPAC'ın sayısal bir tanımı bulunamadı; bayrak Red Book 2005 IR-3.5'teki aktinit tanımından (Ac–Lr) türetildi.
- Kullanıcı kararıyla (2026-12-03), durumu kaynakta belirtilmeyen veya güncel ölçümlerle çelişen şüpheli değerler bastırıldı (bölüm 5; R2 düzeltmesiyle Hf/Po/At elektron ilgisi, Po/At/Rn Allen elektronegatifliği, Ac kaynama noktası ve Lu Pauling `1,0` hatası dahil).
- Pauling elektronegatifliğinde mendeleev (CRC 2014) bazı 6. periyot metallerinde Pauling 1960 değerlerini verir (W 1,7; Au 2,4; Pb 1,8; Tl 1,8), PubChem ise Allred 1961 güncellemesini (W 2,36; Au 2,54; Pb 2,33; Tl 1,62); bu ayrım Yöntem sayfasında açıklanır.
- Yoğunluk (PubChem) gaz elementler için 0 °C (1 atm, STP), katı ve sıvılar için yaklaşık oda sıcaklığı (20–25 °C) değerlerini verir; mendeleev ise gazlarda 25 °C ideal gaz yoğunluğunu kullanır.
- Birinci iyonlaşma enerjisinde hidrojenin 12 basamaklı NIST ASD QED sınırı `calculated`, yarı ampirik köşeli parantezli değerler (Pr, Pa, Fm, Md, Sg, Bh, Hs) `estimated` olarak etiketlenir; Yöntem sayfasında açıklanır.
- Kovalent yarıçapta (Cordero 2008) mendeleev, karbonun hibritlenme değerleri (sp³/sp²/sp → 73 pm) ile mangan, demir ve kobaltın düşük/yüksek spin değerlerinin aritmetik ortalamasını saklar.
- Benzerlik haritasındaki `magpie.csv` (CBFV/ElementEmbeddings) eksik özellikleri medyan/sabit değerlerle doldurur (ör. He ve Fr erime sıcaklığı 1211,4 K; He, Ne, Ar, Rn elektronegatifliği 1,63); `mat2vec.csv` ise İngilizce kelime çakışmalarından (In, As, At, I, C, K) ve süper ağır seyrekliğinden (Og) etkilenir. Bu dosyalar ekranda özellik değeri olarak gösterilmez; Yöntem sayfasında belgelenir.
- Magpie ve Mat2Vec dosyaları lisanssız ara depo CBFV'den gelir; ElementEmbeddings'in MIT lisansıyla kullanılır (kullanıcı kararı).
- Kimlik alanlarında `derived:` öneki (ör. `sources.block: "derived:madelung"`) dış kaynak yerine deterministik algoritmadan türetilen alanları gösterir; Yöntem sayfasında açıklanır.
- Varsayılan "ölçüm" politikası (K1b.4): derlenmiş tablolar değer bazında durum bildirmez; bilinen sınırlamalar Yöntem sayfasında belirtilir.

Açık lisans metni taşımayan, atıfla kullanılan kaynaklar: `blondel2020-la`, `calvo2013-hg`, `ciaaw`, `fu2019-lu`, `fu2020-ce`, `fu2020-prndtb`, `glantschnig2010-au`, `iupac-jwp-2016`, `iupac-pt`, `iupac-redbook-2005`, `iupac-twg-1993`, `meb-kimya10`, `pyykko1988-au`, `tang2019-th`, `tang2021-u`, `tdk-gts`, `tubitak-bt-poster`.

## 10. Türkçe adlar

Kararı bekleyen ad sayısı: 0. Kaynak farkları ve kararlar: `docs/plan/ASAMA-1-ad-farklari.md`.
