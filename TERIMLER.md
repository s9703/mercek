# TERIMLER.md — Mercek Türkçe sözlüğü

Bu sözlük, sitede kullanılan her terimin **tek doğru biçimidir**. Arayüz metinleri (`src/i18n/tr.ts`) ve belgeler buradan beslenir. Sözlükte olmayan bir terim gerekiyorsa önce buraya eklenir; kaynağı yazılır ve kullanıcı onaylar.

---

## 1. Element adları

- 118 elementin Türkçe adı `pipeline/curated/names_tr.csv` dosyasında tutulur: `Z, sembol, ad_tr, kaynak, not`.
- **Yapay zekâ adları kendisi üretmez veya çevirmez.** Liste en az iki yayımlanmış Türkçe kaynaktan derlenir (ör. TÜBİTAK Bilim ve Teknik'in periyodik tablo posteri ve MEB ders kitabı ya da başka bir resmî kaynak). İki kaynak arasındaki her fark ayrı satırda işaretlenir ve kararı kullanıcı verir.
- **Bilinen tuzak:** TÜBİTAK Bilim ve Teknik posterinde 104 numaralı element "Kurçatovyum" olarak geçiyor. Bu ad IUPAC tarafından kabul edilmemiştir; doğrusu **Rutherfordiyum**dur. Resmî kaynaklar bile denetlenmelidir.
- Son eklenen dört elementin Türkçe adları: **Nihonyum (113), Moskovyum (115), Tennesin (117), Oganesson (118).**
- Kaynaklar arasındaki farklar ve verilen kararlar: `docs/plan/ASAMA-1-ad-farklari.md`.
- Element adları cümle içinde küçük harfle başlar ("altın", "demir"); başlıkta ve kutu etiketinde büyük harfle başlar.
- **Sembole ek getirilmez** ("Au'nun" değil, "altının").

## 2. Temel kavramlar

| Terim | Kullanım | Kullanılmaz |
|---|---|---|
| periyodik tablo | Tablonun kendisi | periyodik cetvel (eski kullanım) |
| periyodik sistem | Elementler arası sıra ve benzerlik ilişkilerinin bütünü | |
| element | | eleman |
| atom numarası | | atomik numara |
| atom kütlesi | | atomik ağırlık |
| periyot | Yatay sıra | |
| grup | Dikey sütun | kolon |
| blok | s-bloğu, p-bloğu, d-bloğu, f-bloğu | |
| alt kabuk | s, p, d, f alt kabukları; bloğun genişliği alt kabuğa sığan elektron sayısıdır | alt seviye, orbital grubu |
| açısal momentum kuantum sayısı (ℓ) | Teknik modda kısaca "ℓ"; blokları ayırır (s = 0, p = 1, d = 2, f = 3) | yan kuantum sayısı |
| ideal dolum sırası | Madelung (n + ℓ) kuralına göre alt kabukların dolma sırası; Teknik modda "ideal (Madelung) dolum sırası" | Aufbau sırası (Teknik modda parantez içinde verilebilir) |
| elektron dizilimi | | elektron konfigürasyonu |
| değerlik elektronu | | valans elektronu |
| elektronegatiflik | | |
| birinci iyonlaşma enerjisi | | iyonizasyon enerjisi |
| elektron ilgisi | | elektron afinitesi |
| atom yarıçapı | | |
| kovalent yarıçap | Aynı iki atom arasındaki tek kovalent bağın uzunluğunun yarısı. Kaynak: MEB OGM kimya ders materyalleri | |
| Pauling elektronegatifliği | Pauling'in bağ enerjilerine dayanan ölçeği. Kaynak: MEB Kimya 9 (2026), s. 84'te Pauling ölçeği anlatılır | |
| Allen elektronegatifliği | Allen'ın değerlik elektronlarının ortalama iyonlaşma enerjisine dayanan ölçeği (eV). Kişi adı + terim kalıbı; yayımlanmış Türkçe karşılık bulunamadı | |
| Mendeleev numarası | Elementleri benzerliklerine göre tek bir sıraya dizen sayı (Pettifor, Villars). Kişi adı + terim kalıbı | |
| keşif yılı | Elementin keşfedildiği yıl; antik çağdan bilinenler ayrı işaretlenir | |
| yoğunluk | | |
| erime noktası, kaynama noktası | | |
| faz (katı, sıvı, gaz) | Maddenin 1 atm basınçtaki fiziksel hâli; sıcaklık kaydırıcısıyla gösterilir | hâl (faz katmanı adı "Faz"dır) |
| süblimleşme | Katıdan doğrudan gaza geçiş (1 atm'de karbon ve arsenik) | |
| izotop, kararlı izotop, radyoaktif izotop | | |
| doğal bolluk | Bir izotopun doğadaki yüzde oranı (`%` işareti sayıdan önce) | |
| yarılanma süresi | Ders kitaplarındaki yaygın biçim | yarı ömür (Teknik modda parantez içinde verilebilir) |
| orbital | | yörünge (atom bağlamında yanlış) |
| orbital kutusu | Bir alt kabuktaki tek tek orbitalleri ve elektron spinlerini gösteren diyagram | |
| spin | Elektronun yukarı veya aşağı okla gösterilen içsel açısal momentumu | |
| kabuk | Arayüzdeki "Katman" ayarıyla karışmaması için | katman. Ders kitapları "katman" (K, L, M…) da kullandığından, Öğrenci modunda ilk geçtiği yerde "kabuk (katman)" yazılır. |
| görelilik etkisi | | rölativistik etki (Teknik modda parantez içinde verilebilir) |
| görelilikli / göreliliksiz | Görelilik etkilerinin hesaba katıldığı veya katılmadığı durumlar | rölativistik / non-rölativistik |
| çapraz ilişki | 2. ve 3. periyotlardaki çapraz element çiftlerinin benzerliği (Li–Mg, Be–Al, B–Si) | diyagonal ilişki |

## 3. Element grupları

| Terim | Not |
|---|---|
| alkali metaller | |
| toprak alkali metaller | |
| geçiş metalleri | |
| geçiş sonrası metaller | |
| yarı metaller | |
| reaktif ametaller | |
| soy gazlar | "asal gazlar" kullanılmaz |
| halojenler | |
| lantanitler | |
| aktinitler | |
| süper ağır elementler | |

## 4. Arayüz terimleri

| Terim | Anlamı |
|---|---|
| Mercek | Elementlerin dizilme biçimi (Kuantum kulesi, Özellik uzayı, Benzerlik haritası, Klasik, Kimyasal hatlar). Arayüzde "düzen" denmez. |
| Katman | Rengin veya vurgunun neyi gösterdiği (Renk, Zaman, Görelilik) |
| ~~Derinlik~~ | Öğrenci ↔ Teknik ayarı 2026-12-13'te kaldırıldı; arayüz tek teknik standartla çalışır. Terim, 3B kulede yalnızca ℓ ekseni için kullanılır ("derinlik ekseni"). |
| Kuantum kulesi | 1. mercek, varsayılan, 3B; Janet sol basamak düzeninin blokları ayrı düzlemlere ayrılmış hâli |
| Janet | Kuantum kulesinin önden görünüşü; açıklamada "sol basamak tablosu" |
| Özellik uzayı | 2. mercek |
| Benzerlik haritası | 3. mercek |
| Klasik | 4. mercek, isteğe bağlı karşılaştırma |
| Kimyasal hatlar | 5. mercek; on kimyasal aile atom numarası sırasıyla paralel hatlar hâlinde |
| bakış | Kuantum kulesinde kamera açısı seçicisi: Önden, Eğik, Yandan, Üstten. "kamera" ve "perspektif" denmez. |
| Komşular | Seçili elemente o mercekte en yakın elementler |
| kalıcı / kopan / yeni | Komşuluk durumları |
| korunan komşuluk | Mercek değişince önceki komşulardan yeni mercekte de komşu kalanların oranı (`%98`). Yüzdeye iyelik eki getirilmez ("%98'i" yazılmaz); cümle eki gerektirmeyecek biçimde kurulur. |
| geçiş özeti | Mercek değişince sol üstte beliren, bütün tablo için korunan komşuluk satırı |
| komşuluk uyumu | Yöntem sayfasında mercek çiftleri arasındaki korunan komşuluk tablosu |
| Veri yok | Değeri olmayan elementlerin şeridi |
| ölçüm / hesap / tahmini / veri yok | Değer durumları |
| İnceleme paneli | Sağdan açılan çekmece |
| Yöntem ve kaynaklar | Yöntem sayfası |
| Tahminleri göster | Tahmini değer anahtarı (Katmanlar panelinde) |
| Faz | 1 atm basınçta katı, sıvı, gaz renk katmanı ve sıcaklık kaydırıcısı |
| Kısayollar | `?` tuşuyla açılan klavye kısayolları penceresi |
| Zemin rengi: Koyu / Açık | Tema seçicisi (arama kutusunun solunda). "Tema", "karanlık mod" ve "aydınlık mod" denmez. |

## 5. Yazım ve biçim

- Ondalık ayırıcı virgül, binlik ayırıcı nokta: `2,54`, `1.064`.
- Yüzde: `%45`.
- Sayı ile birim arasında bölünmez boşluk: `146 pm`, `1.064 °C`, `7,87 g/cm³`.
- Sıcaklık: K; inceleme panelinde yanında °C (2026-12-13'ten beri tek standart; önceden Öğrenci modunda yalnızca °C idi).
- Sıra sayıları: `26. element` (nokta ile).
- Başlıklar Türkçenin olağan yazımıyla yazılır, her kelime büyük harfle başlamaz: "Yöntem ve kaynaklar", "Yöntem Ve Kaynaklar" değil.
- Ünlem, emoji, "Hadi", "Keşfet!" gibi ifadeler kullanılmaz.
- Kullanıcıya doğrudan seslenilmez; nötr ve kısa yazılır: "Bir element seçin" yerine panel boşken "Element seçilmedi."

## 6. Onay kaydı

| Tarih | Değişiklik | Onaylayan |
|---|---|---|
| 2026-12-03 | Kategori sınıfları PubChem'in 10 sınıfıdır; "halojenler" ayrı sınıf, "bilinmeyen" sınıfı yok. "Reaktif ametaller" terimi halojenler hariç ametaller (H, C, N, O, P, S, Se) için korunur. | Kullanıcı |
| 2026-12-03 | Element adları: TÜBİTAK posteri ve MEB 10. sınıf kitabı arasındaki 10 farkta TÜBİTAK/TDK yazımı (Neon, Niyobyum, Teknetyum, Neodim, Disprosyum, Lütesyum, Siborgiyum, Metneryum, Flerovyum, Livermoryum); 104 Rutherfordiyum korunur; 117 "Tenesin" yerine iki kaynağın ortak yazımı "Tennesin". | Kullanıcı |
| 2026-12-03 | Yeni terimler: kovalent yarıçap, Pauling elektronegatifliği, Allen elektronegatifliği, Mendeleev numarası, keşif yılı. | Kullanıcı |
| 2026-12-04 | 3B yön: Kuantum kulesi (ad korunur), alt kabuk, açısal momentum kuantum sayısı (ℓ), ideal dolum sırası, bakış; mercek sırası Kuantum kulesi, Özellik uzayı, Benzerlik haritası, Klasik. | Kullanıcı (yön ve ad kararı); terim yazımları inşa rolü önerisi |
| 2026-12-13 | Yeni terim: Zemin rengi (Koyu / Açık). | Kullanıcı (iki tema kararı); terim inşa rolü önerisi |
| 2026-12-13 | Aşama 5–6 terimleri: faz (katı, sıvı, gaz), süblimleşme, doğal bolluk, orbital kutusu, spin, görelilikli / göreliliksiz, çapraz ilişki, kısayollar. | Plan onayı (2026-12-13); terim yazımları inşa rolü önerisi |
| 2026-12-13 | Derinlik (Öğrenci ↔ Teknik) ayarı kaldırıldı (kullanıcının kendi commit'i `6487925`); yeni terimler: Kimyasal hatlar, Üstten (bakış), korunan komşuluk, geçiş özeti, komşuluk uyumu. | Kullanıcı (Derinlik kararı); terim yazımları inşa rolü önerisi (Aşama 8) |
