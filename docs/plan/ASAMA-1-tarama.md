# Aşama 1 — Ham değer taraması (G4)

`pipeline/tools/scan_raw.py` tarafından üretilir. Durum istisnaları (`status_overrides.csv`, `absent_reasons.csv`, `phase_choices.csv`) bu dökümden araştırılır. Değerler birincil kaynaktaki ham hâlleridir.

## 1. Dökme özellikler: At, Fr ve Z ≥ 100

Yoğunluk birincil kaynağı PubChem (g/cm³), erime ve kaynama mendeleev `phasetransitions` (K).

| Z | Sembol | PubChem yoğunluk | mendeleev yoğunluk | mendeleev erime | mendeleev kaynama | PubChem erime | PubChem kaynama |
|---|---|---|---|---|---|---|---|
| 85 | At | 7 | 7.0 | 575.15 | — | 575 | — |
| 87 | Fr | — | 1.87 | 294.15 | — | 300 | — |
| 100 | Fm | — | 9.7 | 1800.15 | — | 1800 | — |
| 101 | Md | — | 10.3 | 1100.15 | — | 1100 | — |
| 102 | No | — | 9.9 | 1100.15 | — | 1100 | — |
| 103 | Lr | — | 15.6 | 1900.15 | — | 1900 | — |
| 104 | Rf | — | 23.3 | — | — | — | — |
| 105 | Db | — | 29.3 | — | — | — | — |
| 106 | Sg | — | 35.0 | — | — | — | — |
| 107 | Bh | — | 37.1 | — | — | — | — |
| 108 | Hs | — | 40.7 | — | — | — | — |
| 109 | Mt | — | 37.4 | — | — | — | — |
| 110 | Ds | — | 34.8 | — | — | — | — |
| 111 | Rg | — | 28.7 | — | — | — | — |
| 112 | Cn | — | 14.0 | — | — | — | — |
| 113 | Nh | — | 16.0 | — | — | — | — |
| 114 | Fl | — | 9.928 | — | — | — | — |
| 115 | Mc | — | 13.5 | — | — | — | — |
| 116 | Lv | — | 12.9 | — | — | — | — |
| 117 | Ts | — | 7.2 | — | — | — | — |
| 118 | Og | — | 7.0 | — | — | — | — |

## 2. Faz geçişleri: birden fazla satırı olan, süblimleşen veya satırı olmayan elementler

| Z | Sembol | satır id | allotrop | erime | kaynama | süblimleşme | dönüşüm |
|---|---|---|---|---|---|---|---|
| 6 | C | 17 | graphite | — | 4098.15 | 1 | — |
| 15 | P | 66 | white | 317.29999999999995 | 553.65 | — | — |
| 15 | P | 67 | red | 852.35 | 704.15 | 1 | — |
| 16 | S | 89 | rhombic | 368.34999999999997 | 717.76 | — | 1 |
| 16 | S | 90 | monoclinic | 388.35999999999996 | 717.76 | — | — |
| 33 | As | 6 | gray | 1090.15 | 889.15 | 1 | — |
| 34 | Se | 83 | vitreous | 453.15 | 958.15 | — | 1 |
| 34 | Se | 84 | gray | 493.95 | 958.15 | — | — |
| 50 | Sn | 98 | gray | 286.34999999999997 | 2859.15 | — | 1 |
| 50 | Sn | 99 | white | 505.078 | 2859.15 | — | — |

`phasetransitions` satırı olmayan elementler (15): Rf (104), Db (105), Sg (106), Bh (107), Hs (108), Mt (109), Ds (110), Rg (111), Cn (112), Nh (113), Fl (114), Mc (115), Lv (116), Ts (117), Og (118)

Satırı olup erime noktası boş olanlar: He (2), C (6)

## 3. Kovalent yarıçap (Cordero 2008) ve Pyykkö

| Z | Sembol | Cordero (pm) | Pyykkö (pm) |
|---|---|---|---|
| 2 | He | 28.000000000000004 | 46.0 |
| 10 | Ne | 57.99999999999999 | 67.0 |
| 18 | Ar | 106.0 | 96.0 |
| 36 | Kr | 115.99999999999999 | 117.0 |
| 54 | Xe | 140.0 | 131.0 |
| 61 | Pm | 199.0 | 173.0 |
| 84 | Po | 140.0 | 145.0 |
| 85 | At | 150.0 | 147.0 |
| 86 | Rn | 150.0 | 142.0 |
| 87 | Fr | 260.0 | 223.0 |
| 88 | Ra | 221.0 | 200.99999999999997 |
| 89 | Ac | 215.0 | 186.0 |
| 90 | Th | 206.0 | 175.0 |
| 91 | Pa | 200.0 | 169.0 |
| 92 | U | 196.0 | 170.0 |
| 93 | Np | 190.0 | 171.0 |
| 94 | Pu | 187.0 | 172.0 |
| 95 | Am | 180.0 | 166.0 |
| 96 | Cm | 169.0 | 166.0 |
| 97 | Bk | — | 168.0 |

Cordero değeri olan Z aralığı: 1–96 (96 element).

## 4. Pauling elektronegatifliği (mendeleev, CRC 2014) ve PubChem

| Z | Sembol | mendeleev | PubChem |
|---|---|---|---|
| 2 | He | — | — |
| 10 | Ne | — | — |
| 18 | Ar | — | — |
| 36 | Kr | — | 3 |
| 54 | Xe | 2.6 | 2.6 |
| 86 | Rn | — | — |
| 118 | Og | — | — |
| 84 | Po | 2.0 | 2 |
| 85 | At | 2.2 | 2.2 |
| 87 | Fr | 0.7 | 0.7 |
| 88 | Ra | 0.9 | 0.9 |
| 89 | Ac | 1.1 | 1.1 |
| 90 | Th | 1.3 | 1.3 |
| 91 | Pa | 1.5 | 1.5 |
| 92 | U | 1.7 | 1.38 |
| 93 | Np | 1.3 | 1.36 |
| 94 | Pu | 1.3 | 1.28 |
| 95 | Am | — | 1.3 |
| 96 | Cm | — | 1.3 |
| 97 | Bk | — | 1.3 |
| 98 | Cf | — | 1.3 |
| 99 | Es | — | 1.3 |
| 100 | Fm | — | 1.3 |
| 101 | Md | — | 1.3 |
| 102 | No | — | 1.3 |
| 103 | Lr | — | 1.3 |

## 5. Elektron ilgisi (mendeleev) — negatif değerler ve ağır elementler

| Z | Sembol | mendeleev (eV) | PubChem (eV) |
|---|---|---|---|
| 2 | He | -19.7 | — |
| 4 | Be | -2.4 | — |
| 7 | N | -1.4 | — |
| 18 | Ar | -11.5 | — |
| 54 | Xe | -0.055999999999999994 | — |
| 70 | Yb | -0.02 | — |
| 87 | Fr | 0.486 | 0.47 |
| 88 | Ra | 0.1 | — |
| 89 | Ac | 0.35 | — |
| 104 | Rf | — | — |
| 105 | Db | — | — |
| 106 | Sg | — | — |
| 107 | Bh | — | — |
| 108 | Hs | — | — |
| 109 | Mt | — | — |
| 110 | Ds | — | — |
| 111 | Rg | — | — |
| 112 | Cn | — | — |
| 113 | Nh | — | — |
| 114 | Fl | — | — |
| 115 | Mc | — | — |
| 116 | Lv | — | — |
| 117 | Ts | — | — |
| 118 | Og | 0.055999999999999994 | — |

## 6. Birinci iyonlaşma enerjisi bayrakları (mendeleev, NIST ASD)

| Z | Sembol | eV | kuramsal | yarı ampirik |
|---|---|---|---|---|
| 1 | H | 13.598434599702 | True | False |
| 59 | Pr | 5.4702 | False | True |
| 91 | Pa | 5.89 | False | True |
| 100 | Fm | 6.5 | False | True |
| 101 | Md | 6.58 | False | True |
| 104 | Rf | 6.02 | True | False |
| 105 | Db | 6.8 | True | False |
| 106 | Sg | 7.8 | False | True |
| 107 | Bh | 7.7 | False | True |
| 108 | Hs | 7.6 | False | True |

İyonlaşma enerjisi olmayan elementler: Mt (109), Ds (110), Rg (111), Cn (112), Nh (113), Fl (114), Mc (115), Lv (116), Ts (117), Og (118)

## 7. Kapsam özeti (birincil kaynakta dolu değer sayısı)

| Özellik | Dolu |
|---|---|
| atom kütlesi (mendeleev) | 118 |
| atom yarıçapı Rahm | 96 |
| kovalent yarıçap Cordero | 96 |
| Pauling | 85 |
| Allen | 71 |
| elektron ilgisi | 77 |
| yoğunluk (PubChem) | 96 |
| Mendeleev numarası | 118 |
