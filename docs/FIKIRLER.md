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

| Fikir | Mercek'e uyarlanmış hâli | Gereken veri | Öneri |
|---|---|---|---|
| Göreliliksiz karşılaştırma ("Einstein'ı kapat") | Görelilik kartında, yalnızca kaynağı doğrulanmış elementler için "görelilikle / göreliliksiz" değerlerinin yan yana gösterilmesi. Genel formül yok. | Kartlardaki doğrulanmış sayılar (Hg: Mewes ve Schwerdtfeger 2021; Au: Glantschnig ve Ambrosch-Draxl 2010; Og, Cn mevcut) | **v1, Aşama 5** (görelilik kartlarının sunuluşu) |
| Orbital kutuları (Aufbau ve Hund) | İnceleme panelinde, elektron diziliminden hesaplanan alt kabuk kutuları ve oklar | `elements.json` alt kabuk dizilimi (var) | **v1, Aşama 5** (panel) |
| Çapraz ilişki köprüleri (Li–Mg, Be–Al, B–Si) | Komşuluk panelinde ayrı bir "çapraz ilişki" notu | Kaynaklı küçük bir `curated` listesi | **v1 adayı, Aşama 5**; kaynak bulunursa |
| Faz durumu ve sıcaklık kaydırıcısı (1 atm) | Yeni katman: seçilen sıcaklıkta katı, sıvı, gaz; verisi olmayan "veri yok" | Erime ve kaynama noktası, süblimleşme (var) | **v1 adayı**, Aşama 6'dan önce karar |
| Pettifor (Mendeleev numarası) dizisi | Yeni mercek: elementler kimyasal benzerlik ölçeğinde tek bir çizgide | `mendeleev_number` (var) | v2 |
| Alexander–Chancourtois silindiri | Sarmal merceğiyle birlikte değerlendirilir | Yeni veri gerekmez | v2 (Sarmal kararıyla) |
| Radyal olasılık grafiği, 3B orbital bulutu | Teknik modda; "hidrojen benzeri yaklaşım" etiketiyle | Hesaplanır | v2 |
| Spektrum çizgileri ve sese dönüştürme | `PRODUCT.md` v2'deki spektrum ve ses katmanı | NIST ASD anlık görüntüsü | v2 (zaten listede) |
| Van Arkel–Ketelaar üçgeni | İki element karşılaştırmasında bağ türü | Elektronegatiflik (var) | v2 (karşılaştırma özelliği gerekir) |
| Kimyasal "metro ağı" ve en kısa yol | Aile hatları ve köprüler üzerinde rota | Savunulabilir bir bağlantı tanımı gerekir | v2, tanım netleşirse |
| Seçilmiş tepkimeler ve entalpiler | İki element seçilince tepkime kartı | NIST-JANAF gibi lisanslı bir kaynak | Kapsam dışı |

## Diğer fikirler

| Tarih | Fikir | Kimden | Not |
|---|---|---|---|
| | | | |
