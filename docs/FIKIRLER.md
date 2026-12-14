# FIKIRLER.md — Kapsam dışı fikirler

v1 sırasında ortaya çıkan ama kapsam dışı kalan fikirler buraya yazılır. Kullanıcı onaylamadıkça hiçbiri v1'de uygulanmaz; onaylanan fikir `PRODUCT.md` kapsamına taşınır ve buradan silinir.

## Atom Atlası'ndan gelen fikirler (2026-12-13)

**Atom Atlası**, kullanıcının isteğiyle Gemini'nin 2026-12-09'da yaptığı ayrı bir uygulamadır. Kodu depo dışında, `../atom-atlasi/` klasöründe durur. Mercek'e kod ya da veri olarak alınmaz, yalnızca fikir kaynağıdır. Gerekçe (2026-12-13 incelemesi):

- **Değerlerin kaynağı ve durumu yok.** Kovalent yarıçapların Pyykkö 2009'dan alındığı yazıyor, ama değerler Cordero 2008'in (H 31, He 28; Pyykkö'de 32 ve 46). İyonlaşma enerjilerinin "yalnızca NIST" olduğu söyleniyor, ama Ta 761, W 770, Os 840 kJ/mol gibi eski değerler var (NIST: Ta 728 kJ/mol).
- **Bastırdığımız tahminleri ölçüm gibi gösteriyor:** Kr elektronegatifliği 3,0, At 2,2; Fm erime noktası 1800 K.
- **"Einstein'ı kapat" düğmesi:** 13 element için kaynaksız göreliliksiz değerler, diğer ağır elementler için katsayıları uydurulmuş bir `(Z/137)²` formülü kullanıyor. Cıva için kullandığı 355 K, aynı araştırma grubunun daha yeni hesabıyla (648 K, Mewes ve Schwerdtfeger 2021) çelişiyor.
- **Beş Türkçe ad, kaynaklı kararlarımızdan farklı:** Teknesyum, Disprozyum, Lutesyum, Seaborgiyum, Meitneriyum.
- **Tasarım kurallarımızın dışında:** WebGL (three.js), Google Fonts ve monospace yazı tipi, ikon paketi, turuncu arayüz rengi, orta noktalı etiket dizileri.
- **Kullanılabilecek kısım:** `src/science/quantumMath.ts` içindeki reel küresel harmonikler ve hidrojen benzeri radyal fonksiyonlar matematiksel olarak doğru (formüller 2026-12-13'te tek tek denetlendi). Aşama 5'te kendi orbital çizimimizi yazarken sonuçları karşılaştırmak için başvuru olarak kullanılabilir.

**v1'e alınanlar (kullanıcı onayı, 2026-12-13):** görelilikli / göreliliksiz karşılaştırma, orbital kutuları (Aufbau ve Hund), çapraz ilişkiler (Li–Mg, Be–Al, B–Si; kaynak bulunursa) ve faz katmanı. Bunlar `PRODUCT.md` v1 kapsamına taşındı ve aşağıdaki tablodan çıkarıldı.

| Fikir | Mercek'e uyarlanmış hâli | Gereken veri | Öneri |
|---|---|---|---|
| Pettifor (Mendeleev numarası) dizisi | Yeni mercek: elementler kimyasal benzerlik ölçeğinde tek bir çizgide | `mendeleev_number` (var) | v2 |
| Alexander–Chancourtois silindiri | Sarmal merceğiyle birlikte değerlendirilir | Yeni veri gerekmez | v2 (Sarmal kararıyla) |
| Radyal olasılık grafiği, 3B orbital bulutu | Teknik modda; "hidrojen benzeri yaklaşım" etiketiyle | Hesaplanır | v2 |
| Spektrum çizgileri ve sese dönüştürme | `PRODUCT.md` v2'deki spektrum ve ses katmanı | NIST ASD anlık görüntüsü | v2 (zaten listede) |
| Kimyasal "metro ağı"nda en kısa yol | Kimyasal hatlar (5. mercek) ve köprüler üzerinde rota | Savunulabilir bir bağlantı tanımı gerekir | v2, tanım netleşirse (hatlar ve köprüler 2026-12-13'te v1'e girdi; rota girmedi) |
| Seçilmiş tepkimeler ve entalpiler | İki element seçilince tepkime kartı | NIST-JANAF gibi lisanslı bir kaynak | Kapsam dışı |

## Diğer fikirler

| Tarih | Fikir | Kimden | Not |
|---|---|---|---|
| 2026-12-13 | Van Arkel–Ketelaar bölge sınırları | Aşama 8 | Karşılaştırma panelinde üçgen v1'e girdi, ama bağ türü etiketi kaynaksız eşiklerle verildiği için kaldırıldı. Açık erişimli, sayısal sınır veren bir kaynak (ör. Allen ölçeğiyle) bulunursa `pipeline/curated/` üzerinden eklenebilir. |
| 2026-12-13 | Pettifor (Mendeleev numarası) dizisi Kimyasal hatlara seçenek olarak | Aşama 8 | Veri var (`mendeleev_number`). Hatlar şu an aile içinde atom numarasına göre dizilir; Pettifor sırası bütün elementleri tek bir kimyasal benzerlik ölçeğine koyar. Komşuluk uyumu tablosuna yeni bir satır olarak da eklenebilir. |
| 2026-12-13 | Geçiş özetinden "rehberli sorular" | Aşama 8 | "Helyum neden iki yerde?" gibi, paylaşılabilir bağlantılarla kurulan kısa diziler. Her iddia kaynaklı olmalı; yazı içeriği inceleme ister. |
| 2026-12-13 | `elements.json` için sıkı biçim | Aşama 8 | Ana paket 726 kB (gzip 146 kB); çoğu element verisi. Veri hattı arayüz için ayrıca sıkıştırılmış bir JSON üretebilir. Açılış hızı ölçülmeden yapılmaz. **2026-12-14:** v2.0'daki kullanılmayan core/detail ayrımı kaldırıldı. Ölçüm: inceleme paneline özgü alanlar (açık dizilim, kaynak kimlikleri, başvuru izotopu, keşif notu) sıkıştırmasız ≈49 KB, element verisinin ≈%18'i; ana paket 821 kB. Ayrım ancak açılış süresi ölçülüp sorun çıkarsa, inceleme panelinin ayrıntıyı tembel yüklemesiyle birlikte yapılmalı. |
| 2026-12-13 | Orbital kutularının altında Hund kuralı açıklaması | Aşama 9 Türkçe denetimi (M13) | Kullanılmayan `inspector.boxesNote` metni silindi. Öğrenciye yararlı bir satır: "Her kutu bir orbitaldir, oklar elektronlardır. Elektronlar aynı enerjili orbitallere önce birer birer, sonra çift olarak yerleşir (Hund kuralı)." Yayından sonra panel uzunluğuyla birlikte değerlendirilir. |
| 2026-12-13 | Soy gazların kovalent yarıçapı | Aşama 9 Türkçe denetimi (R2 notu) | He, Ne, Ar, Kr, Xe ve Rn "bilinmiyor" (`absent`/`unknown`) işaretli. Cordero ve ark. (2008) tablosunda soy gaz değerleri olabilir; bilim denetiminde (R2) kaynaktan doğrulanır. Değer yoksa neden "bilinmiyor" yerine "kaynakta yok" (`not_measured`) olmalı. |
| 2026-12-13 | Benzerlik haritasının makineler arasında aynı çıkması | Aşama 9 | Sabit tohuma (`random_state=42`) rağmen bulut ortamında `npm run data` farklı UMAP koordinatları üretti (kütüphane sürümü veya işlemciye bağlı sayı farkları). Depodaki `similarity.json` korunuyor; komşuluklar çok boyutlu uzaydan hesaplandığı için etkilenmiyor. Sürümleri sabitleyip koordinatları karşılaştıran bir veri testi eklenebilir. |
