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
| açısal momentum kuantum sayısı (ℓ) | Kısaca "ℓ"; blokları ayırır (s = 0, p = 1, d = 2, f = 3) | yan kuantum sayısı |
| ideal dolum sırası | Madelung (n + ℓ) kuralına göre alt kabukların dolma sırası; açıklamalarda "ideal (Madelung) dolum sırası" | Aufbau sırası (parantez içinde verilebilir) |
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
| keşif yılı | Elementin ilk gözlem yılı; Antik Çağ'dan bilinenler ayrı işaretlenir (etiket: "Antik Çağ"; TDK'ye göre tarihî çağ adları büyük harfle başlar) | antik dönem, eski çağlar |
| elde etmek (bir elementi) | Elementin saf hâlde ayrılması ("ilk kez 1895'te elde edildi") | yalıtım (ısı ve elektrik yalıtımını çağrıştırır) |
| yoğunluk | | |
| erime noktası, kaynama noktası | | |
| faz (katı, sıvı, gaz) | Maddenin 1 atm basınçtaki fiziksel hâli; sıcaklık kaydırıcısıyla gösterilir | hâl (faz katmanı adı "Faz"dır) |
| süblimleşme | Katıdan doğrudan gaza geçiş (1 atm basınçta karbon ve arsenik) | |
| izotop, kararlı izotop, radyoaktif izotop | | |
| doğal radyoaktif izotop | Doğada bulunan, yarılanma süresi çok uzun radyoaktif izotop (ör. ⁴⁰K) | |
| başvuru izotopu | Standart atom kütlesi olmayan elementte CIAAW'ın kütle için başvurduğu izotop | referans izotop |
| doğal bolluk | Bir izotopun doğadaki yüzde oranı (`%` işareti sayıdan önce) | |
| yarılanma süresi | Ders kitaplarındaki yaygın biçim. Birimler açık yazılır (dakika, saat, gün, yıl); 10¹⁵ yıl ve üstü bilimsel gösterimle (`2,25 × 10²⁴ yıl`) | yarı ömür (parantez içinde verilebilir); katrilyon, kentilyon, sekstilyon, septilyon; dk, sa |
| orbital | | yörünge (atom bağlamında yanlış). İstisna: "spin–yörünge etkileşimi" ve "spin–yörünge yarılması" yerleşik fizik terimi olarak kullanılır. |
| radyal dağılım | Bir alt kabuğun çekirdekten uzaklığa göre olasılık dağılımı (r²R²); arayüzde hidrojen benzeri yaklaşımla | radyal yoğunluk |
| radyal düğüm | Radyal dağılımın sıfıra indiği iç uzaklık; sayısı n − ℓ − 1 | |
| orbital kutusu | Bir alt kabuktaki tek tek orbitalleri ve elektron spinlerini gösteren diyagram | |
| spin | Elektronun yukarı veya aşağı okla gösterilen içsel açısal momentumu | |
| kabuk | Arayüzdeki "Katman" ayarıyla karışmaması için | katman. Ders kitapları "katman" (K, L, M…) da kullandığından, açıklama metninde ilk geçtiği yerde "kabuk (katman)" yazılabilir. |
| görelilik etkisi | | rölativistik etki (parantez içinde verilebilir) |
| görelilikli büzülme | s ve p kabuklarının görelilik etkisiyle küçülmesi ("lantanit büzülmesi" ile aynı kalıp) | daralma |
| katı veya sıvı hâl | Bir elementin tek atom yerine yığın hâlindeki ölçümü ("katı veya sıvı hâli hiç ölçülmedi") | dökme hâl |
| görelilikli / göreliliksiz | Görelilik etkilerinin hesaba katıldığı veya katılmadığı durumlar | rölativistik / non-rölativistik |
| çapraz ilişki | 2. ve 3. periyotlardaki çapraz element çiftlerinin benzerliği (Li–Mg, Be–Al, B–Si) | diyagonal ilişki. Süper ağır kutuların deseni de "çapraz tarama"dır, "diyagonal tarama" değil. |
| iyonik yarıçap | Shannon (1976) tablosundaki iyon yarıçapı | |
| yük/yarıçap oranı | İyon yükünün iyonik yarıçapa oranı (çapraz ilişki kıyaslaması) | |
| kimyasal aile | Kimyasal hatlar merceğinde, karşılaştırmada ve köprülerde kategori (PubChem'in 10 sınıfı) için kullanılır | grup (sütun) anlamında kullanılmaz |
| eş değer | Farklı ailelerde aynı değer bandına giren elementler ("eş değer köprüleri"). Kısa çizgiyle yazılmaz; TDK biçimi ("eş değer" / "eşdeğer") bu ortamdan doğrulanamadı, doğrulanınca tek biçime geçilir | eş-değer |
| Van Arkel–Ketelaar bağ üçgeni | Ortalama elektronegatiflik ve elektronegatiflik farkına göre bağ karakteri üçgeni (metalik, kovalent, iyonik) | |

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
| Katman | Rengin veya vurgunun neyi gösterdiği (Renk, Zaman, Görelilik, Tahminler, Köprüler) |
| ~~Derinlik~~ | Öğrenci ↔ Teknik ayarı 2026-12-13'te kaldırıldı; arayüz tek teknik standartla çalışır. Terim, 3B kulede yalnızca ℓ ekseni için kullanılır ("derinlik ekseni"). |
| Kuantum kulesi | 1. mercek, varsayılan, 3B; Janet sol basamak düzeninin blokları ayrı düzlemlere ayrılmış hâli |
| Janet | Kuantum kulesinin önden görünüşü; açıklamada "sol basamak tablosu" |
| Özellik uzayı | 2. mercek |
| Benzerlik haritası | 3. mercek |
| Klasik | 4. mercek, isteğe bağlı karşılaştırma |
| Kimyasal hatlar | 5. mercek; on kimyasal aile atom numarası sırasıyla paralel hatlar hâlinde |
| bakış | 3B merceklerde bakış açısı seçicisi: Önden, Eğik, Yandan, Üstten; sürükleyince "serbest". Sıfırlama düğmesi "Bakışı sıfırla". Arayüzde "kamera" ve "perspektif" denmez. |
| Boyut (2B / 3B) | Özellik uzayı ve Kimyasal hatlarda kip seçicisi; daralan alt çubukta "Boyut: 3B" | Eksenler: 3B, Hatlar: 3B |
| Tablo | Klasik merceğin seçenek düğmesi ("Tablo: 18 sütun, IUPAC") | Düzen |
| hazır uzaylar | 3B Özellik uzayında üç ekseni birlikte seçen hazır eksen takımları | |
| blok odağı | Kuantum kulesinde tek bloğu öne çıkaran seçici (Tümü, s, p, d, f) | |
| yükseklik ölçütü | 3B Kimyasal hatlarda elementin yüksekliğini belirleyen özellik | irtifa, metrik |
| özellik kabartması | 3B Kimyasal hatlarda seçili özelliğe göre yükselen hat görünümü | |
| hat filtresi | Kimyasal hatlarda tek bir aileyi öne çıkaran seçici (odak ve bağlam) | odak + bağlam |
| Köprüler, eş değer köprüsü | Seçili elementle farklı ailelerde aynı değer bandına (±%3) giren elementleri bağlayan yay çizgileri | |
| yapısal karşılaştırma | İki element karşılaştırmasında aile, blok, periyot ve komşuluk ortaklıkları ve farkları | yapısal ortaklıklar |
| Odaklan | Seçili elementi ortalayıp yakınlaştıran düğme | |
| Nasıl kullanılır? | Merceklerin, seçeneklerin ve katmanların ne işe yaradığını anlatan rehber penceresi ve onu açan düğme | Yardım, Kılavuz |
| Odak, odak görünümü | Bir element seçilince ona çizgiyle bağlı olmayan elementlerin solduğu görünüm; alt çubuktaki anahtarın adı "Odak". Solan kutu "solgun"dur ("sönük" arama ve zaman filtresine ayrılmıştır). "Odaklan" düğmesiyle karıştırılmasın diye düğme adı fiil değil addır. | spot ışığı, vurgu kipi |
| Komşuluk yolu, adım | İki element arasında, o merceğin komşuluklarından geçen en kısa zincir; her komşuluk bir "adım"dır ("Bu mercekte 3 adım"). Yol yoksa "Yol yok". | bağlantı zinciri, atlama, hop |
| büyüteç | Mobilde basılı tutup sürükleyince açılan hassas seçim aracı | optik nişangâh |
| Seçenek, Katman, Tam aç | Mobil alt çubuk ve inceleme sayfası düğmeleri | |
| Komşular | Seçili elemente o mercekte en yakın elementler |
| kalıcı / kopan / yeni | Komşuluk durumları |
| korunan komşuluk | Mercek değişince önceki komşulardan yeni mercekte de komşu kalanların oranı (`%98`); inceleme panelinde tek element için sayı olarak (`2/3`). Yüzdeye iyelik eki getirilmez ("%98'i" yazılmaz); cümle eki gerektirmeyecek biçimde kurulur. "Komşuluk örtüşmesi" ve "örtüşme oranı" denmez. |
| geçiş özeti | Mercek değişince sol üstte beliren, bütün tablo için korunan komşuluk satırı |
| komşuluk uyumu | Yöntem sayfasında mercek çiftleri arasındaki korunan komşuluk tablosu |
| Veri yok | Değeri olmayan elementlerin şeridi |
| ölçüm / hesap / tahmini / veri yok | Değer durumları ("değer durumu"; "epistemik durum" denmez) |
| İnceleme paneli | Sağdan açılan çekmece |
| Yöntem ve kaynaklar | Yöntem sayfası |
| Tahminler | Tahmini değer anahtarı (alt çubukta; mobilde Katman sayfasında). Kapalıyken tahmini değer kutuda "—", ipucunda "tahmini (gizli)" yazar. |
| Faz | 1 atm basınçta katı, sıvı, gaz renk katmanı ve sıcaklık kaydırıcısı ("sürgü" denmez) |
| Kısayollar | `?` tuşuyla açılan klavye kısayolları penceresi |
| Tema: Koyu, Kâğıt, Kara tahta, Mavi baskı, Projeksiyon | Tema seçicisi (arama kutusunun solunda). Açık tema "Kâğıt" adıyla anılır. "Karanlık mod", "aydınlık mod" ve "dark mode" denmez. 2026-12-14'e kadar "Zemin rengi: Koyu / Açık" idi. |
| siyanotip | Demir tuzlarıyla yapılan, Prusya mavisi zeminli eski baskı yöntemi; Mavi baskı temasının dünyası | ozalit (başka bir kopya yöntemidir) |

## 5. Yazım ve biçim

- Ondalık ayırıcı virgül, binlik ayırıcı nokta: `2,54`, `1.064`.
- Yüzde: `%45`.
- Sayı ile birim arasında bölünmez boşluk: `146 pm`, `1.064 °C`, `7,87 g/cm³`.
- Sıcaklık: K; inceleme panelinde yanında °C (2026-12-13'ten beri tek standart).
- Negatif sayılarda eksi işareti U+2212 (−) kullanılır: `−268,9 °C`.
- Kesme işareti düz kesmedir (`'`, U+0027): "Klasik'ten", "Mercek'te".
- Birim kısaltmasına ek getirmek gerekiyorsa cümle eksiz kurulur: "0 K'ye kadar" yerine "mutlak sıfıra kadar".
- Tarihler görünen metinde `3 Aralık 2026` biçimindedir; kaynak tablosunun "Sürüm / tarih" sütununda ISO biçimi (`2026-12-03`) kalabilir.
- "veri tabanı" ayrı yazılır; "yarı deneysel", "yarı metal" gibi "yarı" ile kurulan sıfatlar kısa çizgisiz ve ayrı yazılır.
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
| 2026-12-13 | Aşama 9 Türkçe denetimi (R4): Tahminler (eski "Tahminleri göster"), yükseklik ölçütü, kimyasal aile, eş değer, Boyut, Tablo, hazır uzaylar, blok odağı, özellik kabartması, hat filtresi, Köprüler, yapısal karşılaştırma, Odaklan, büyüteç, iyonik yarıçap, yük/yarıçap oranı, başvuru izotopu, doğal radyoaktif izotop, Van Arkel–Ketelaar bağ üçgeni, görelilikli büzülme, katı veya sıvı hâl, elde etmek; spin–yörünge istisnası; Derinlik kalıntıları kaldırıldı. | İnşa rolü önerisi (denetim raporu `docs/review/ASAMA-9-turkce.md`); kullanıcı onayı bekliyor |
| 2026-12-14 | Yeni terim: Odak (odak görünümü), solgun. | Kullanıcı (odaklanma efekti isteği, 2026-12-14); terim inşa rolü önerisi |
| 2026-12-14 | Yeni terim: Komşuluk yolu, adım, "Yol yok". | İnşa rolü önerisi (Aşama 10, G6) |
| 2026-12-14 | "Zemin rengi" yerine "Tema"; tema adları Koyu, Kâğıt, Kara tahta, Mavi baskı, Projeksiyon; siyanotip. | Kullanıcı ("farklı temalar" isteği, 2026-12-14); adlar inşa rolü önerisi |
| 2026-12-14 | Yeni terimler: gerçek konumlar, eğilim çizgisi, rehberli keşifler (Keşifler), dışa aktar, Mendeleev sırası (Pettifor), 3B bulut, atomik yayma tayfı, fiziksel sıcaklık referansları. | Kullanıcı (v1.1–v2.0 iyileştirme isteği, 2026-12-14) |
| 2026-12-14 | Yeni terim: Nasıl kullanılır? (rehber penceresi). | Kullanıcı ("Nasıl kullanılır?" düğmesi önerisi, 2026-12-14) |
| 2026-12-14 | Yeni terimler: radyal dağılım, radyal düğüm, hidrojen benzeri yaklaşım. | Kullanıcı (gece boyunca özellik seçimi inşa rolüne bırakıldı, 2026-12-14); terim inşa rolü önerisi |
