# PRODUCT.md — Mercek

## Bir cümlede

Mercek, aynı 118 elementi farklı merceklerden gösteren ve mercekler arasında elementlerin nasıl yer değiştirdiğini canlı olarak izleten, bilimsel açıdan titiz, tamamen Türkçe bir periyodik sistem sitesidir.

## Neden var

İnternetteki periyodik tablo sitelerinin çoğu iki şeyden birini yapıyor: aynı ızgarayı bilgi kartlarıyla dolduruyor ya da aynı ızgarayı küre, sarmal veya silindir gibi başka bir şekle sarıyor. Mercek'in farkı şu: Tablo çizilmiş bir resim değil, **verilerden hesaplanan bir düzen.** Hangi düzenin seçildiği, neyin vurgulanıp neyin bozulduğunu belirler. Site, bunu kullanıcıya tek kelime anlatmadan, geçişlerin kendisiyle gösterir.

Mercek 3B kullanır, ama tabloyu süs olsun diye bir şekle sarmaz. Üçüncü boyut yalnızca gerçek bir bilgiyi kodladığında kullanılır: Kuantum kulesinde derinlik, açısal momentum kuantum sayısıdır (ℓ). Kuleye önden bakınca Janet tablosu görünür; düz tablo, bu yapının bir izdüşümüdür. Klasik periyodik tablo da sitededir, ama varsayılan değildir; isteyen için bir karşılaştırma merceğidir.

## Kitle

- **Öğrenci:** Kuantum kulesiyle başlar; blokların neden 2, 6, 10, 14 elementlik olduğunu ve elementlerin elektron yapısına göre nasıl dizildiğini görür. Merceklerle oynayarak eğilimleri ve istisnaları keşfeder; isterse tanıdık Klasik tabloya geçer.
- **Kimya bilen kullanıcı:** Değerleri birimleri, kaynakları ve belirsizlik durumlarıyla görür; özellik uzayında kendi karşılaştırmalarını yapar.

İkisi de aynı ekranı ve aynı tek teknik standardı kullanır: değerler birimleri, durumları ve kaynaklarıyla görünür. Öğrenciye yön veren, sade mercek açıklamaları, Hakkında sayfası ve geçiş özetidir. (Öğrenci ↔ Teknik **Derinlik** ayarı 2026-12-13'te kaldırıldı.)

## İlk 30 saniye

1. Sayfa açılır açılmaz, karşılama başlığı veya tanıtım metni olmadan, **Kuantum kulesi** eğik bakışla görünür: 118 element, s, p, d ve f blokları ayrı derinlik düzlemlerinde.
2. Köşede sade bir kontrol vardır: beş mercek, bakış, katman.
3. Kullanıcı kuleyi sürükleyip döndürür ya da "Önden"e basar; bloklar tek düzleme iner ve Janet tablosu görünür. Helyumun soy gazların yanında değil, s-bloğunda berilyumun üstünde durduğunu görür.
4. `4`e basar; elementler akarak tanıdık Klasik tablodaki yerlerine geçer. Helyum soy gazların yanına gider. Sol üstteki geçiş özeti bunu sayıyla söyler: komşulukların büyük çoğunluğu korunur, bütün komşularını değiştiren element helyumdur.
5. Bir elemente tıklar; sağdan inceleme paneli açılır ve elementin komşuları işaretlenir. Mercek değiştirince hangi komşuların yanında kaldığını, hangilerinin koptuğunu görür.

## v1 kapsamı

### Mercekler (köşede 1–5)

1. **Kuantum kulesi (varsayılan, 3B).** Janet'in sol basamak düzeninden algoritmayla hesaplanır: satır n + ℓ, derinlik ℓ (s önde, f arkada), sütun alt kabuktaki sıra; bloklar soldan sağa f, d, p, s. Bakış seçenekleri: Önden (Janet tablosu), Eğik (varsayılan), Yandan; sürükleyerek serbest döndürme. Konumlar **ideal (Madelung) dolum sırasına** göredir; gerçek dizilimi bu sıradan sapan 20 element işaretlenir ve gerçek dizilimleri gösterilir.
2. **Özellik uzayı.** X ve Y eksenleri kullanıcı tarafından seçilen dağılım grafiği: atom yarıçapı, birinci iyonlaşma enerjisi, elektronegatiflik, yoğunluk, erime noktası vb. Gerekli eksenlerde logaritmik ölçek seçeneği. Verisi olmayan elementler çizim alanının sağındaki **"Veri yok" şeridine** dizilir. İsteğe bağlı **3B** kipte üçüncü eksen (Z) eklenir (2026-12-13'te v1'e alındı).
3. **Benzerlik haritası.** Element vektörlerinden (varsayılan Magpie, seçenek Mat2Vec) hesaplanmış 2B harita. Altında "Bu bir izdüşümdür; mesafeler yaklaşıktır." notu görünür. Özellik uzayıyla aynı dağılım motorunu kullanır.
4. **Klasik (isteğe bağlı).** 18 sütunlu tanıdık düzen; 32 sütun anahtarı. 3. grup seçeneği: IUPAC'ın güncel gösterimi (varsayılan), La–Ac ya da Lu–Lr. Karşılaştırma içindir; açılış merceği değildir.
5. **Kimyasal hatlar (2026-12-13).** On kimyasal aile (PubChem sınıfları), atom numarası sırasıyla paralel yatay hatlar hâlinde dizilir. 2B'de düz şema; 3B'de seçilen özellik hattın yüksekliği olur, verisi olmayan element sahte sıfır almadan taban düzlemde kalır. Komşu, aynı hattaki önceki ve sonraki elementtir.

### Her mercekte çalışan katmanlar

- **Renk:** Kategori (varsayılan), blok veya seçilen bir özellik (sıralı renk ölçeği).
- **Zaman:** Keşif yılı kaydırıcısı. Seçilen yıldan sonra keşfedilen elementler silinmez, yalnızca dış çizgiyle gösterilir. Antik çağdan beri bilinen elementler ayrı bir dilimdedir.
- **Görelilik:** Vaka kartları (hedef: Au, Hg, Og, Cn; şu an kaynağı doğrulanmış olanlar Og, Cn ve Hg, bkz. `docs/DURUM.md`). Bu elementler küçük bir işaretle vurgulanır; kart inceleme panelinde açılır. Her kartta "ölçüm" ya da "hesap" etiketi ve kaynak bulunur. Kaynağında hem görelilikli hem göreliliksiz değer olan büyüklükler **yan yana karşılaştırılır** (ör. cıvanın erime noktası: ölçüm 234 K, göreliliksiz hesap 648 K). Karşılaştırma yalnızca kaynaktaki sayılarla yapılır; genel bir formülle tahmin üretilmez (2026-12-13, Atom Atlası'ndaki fikrin doğrulanmış verili hâli).
- **Faz:** Sıcaklık kaydırıcısı (1 atm): seçilen sıcaklıkta her elementin katı, sıvı ya da gaz olduğu, ölçülmüş erime ve kaynama noktalarından hesaplanır. Bu değerlerden biri olmayan element "veri yok" görünümünü alır; tahmini değerler yalnızca "Tahminleri göster" açıkken kullanılır (2026-12-13).

### Tek teknik standart

Ayrı "Öğrenci" ve "Teknik" kipleri yoktur (kullanıcı kararı, 2026-12-13). Site her zaman birimli değerler, `ölçüm/hesap/tahmini/veri yok` durumları, kaynak bağlantıları ve K (yanında °C) sıcaklıklarıyla çalışır; öğrenciye yön veren sade açıklamalar, Hakkında sayfası ve geçiş özetidir. (Rehberli keşifler 2026-12-15'te kullanıcı kararıyla kaldırıldı.)

### İmza özellik: Komşuluk kalıcılığı

Seçili bir elementin o merceğe göre en yakın komşuları ince çizgilerle işaretlenir. Kuantum kulesinde komşu Janet ızgarasındaki bitişik elementlerdir, Klasik'te Klasik ızgaradaki (`neighbors.json`). Mercek değiştirince:

- yanında kalan komşular **"kalıcı"**,
- uzaklaşanlar **"kopan"**,
- yeni gelenler **"yeni"**

olarak gösterilir. Panelde iki mercek arasındaki komşuluk örtüşmesi tek bir sayıyla özetlenir.

**Geçiş özeti (2026-12-13):** Mercek değişince, seçili element olmasa da, sol üstte bütün tablo için korunan komşuluk oranı ve bütün komşularını değiştiren elementler yazılır (ör. "Klasik → Kuantum kulesi: korunan komşuluk %98. Bütün komşuları değişen: He"). Tanım paneldeki örtüşmeyle aynıdır; verisi olmayan elementler karşılaştırmaya girmez. Yöntem sayfasındaki **komşuluk uyumu** tablosu aynı hesabı bütün mercek çiftleri için verir.

**Çapraz ilişkiler** (Li–Mg, Be–Al, B–Si): Kaynağı bulunursa panelde komşuluktan ayrı bir not olarak gösterilir; kaynağı olmayan çift eklenmez (2026-12-13).

### İnceleme paneli (sağdan açılan çekmece)

- Ad, sembol, atom numarası, atom kütlesi, elektron dizilimi
- Kabuk diyagramı (2B SVG)
- Orbital kutuları (Aufbau ve Hund kuralı): elektron diziliminden hesaplanan alt kabuk kutuları ve spin okları; ideal sıradan sapan elementlerde gerçek dizilim kullanılır (2026-12-13)
- Orbital şekli: 2B kesit, 3B bulut ve **radyal dağılım** sekmeleri. Etiketi: "Orbital şekli (elemente özgü değildir)". Radyal dağılım (2026-12-14, kullanıcının gece boyunca kendi seçtiğim özellikleri ekleme izniyle; `docs/FIKIRLER.md`'den taşındı): dış alt kabukların hidrojen benzeri r²R² eğrileri; eksende sayı yoktur, çünkü Z = 1 ölçeği elemente özgü değildir. Biçim, radyal düğüm sayısı (n − ℓ − 1) ve sıra gösterilir.
- İzotop şeridi (kararlı / radyoaktif)
- Temel özellikler, durum ve kaynaklarıyla
- Bu mercekteki komşular ve kalıcılık durumu
- Varsa görelilik vaka kartı
- **Karşılaştır (2026-12-13):** İki elementin özellikleri yan yana ve farkları; aynı aile, blok, periyot, komşuluk ve çapraz ilişki bilgisi; Van Arkel–Ketelaar bağ üçgeninde konum (Pauling). Bölge sınırları kaynaktan kaynağa değiştiği için bağ türü etiketi verilmez.
- **Köprüler (2026-12-13):** Seçili elementle aynı özellikte, ölçek aralığının ±%3'ü içinde değeri olan, başka ailelerden en yakın elementler.

### Yöntem ve kaynaklar sayfası

Her merceğin nasıl hesaplandığı, her verinin kaynağı ve lisansı, bilinen sınırlamalar. Bilimsel güvenilirlik için zorunludur.

### Paylaşılabilir bağlantı (2026-12-13)

Sahnenin durumu (mercek, bakış, renk ve zaman katmanları, Klasik seçenekleri, Özellik uzayı eksenleri, seçili element) adres çubuğuna yazılır; bağlantıyla açılan sayfa aynı görünümü geri yükler (`/?mercek=klasik&el=Au`).

### Platform

Masaüstü ve tablet öncelikli. Telefonda bütün işlevler çalışır; düzen sadeleşir (≤ 860 px'de üst çubuk ve alt mercek çubuğu). Telefonda kusursuz bir deneyim v1 hedefi değildir.

## Kapsam dışı (v2)

- Bütün tablo için görelilik etkisi ısı haritası (1–103; verisi temiz ve lisanslı biçimde çekilebilirse)
- Basınç katmanı (yalnızca verisi olan elementler; oda sıcaklığındaki yapı geçişleri)
- Kozmik köken katmanı (Jennifer Johnson'ın verisi, CC BY-SA 4.0)
- Spektrum ve ses katmanı (NIST)
- Mendeleev'in 1869 boşlukları, tarihsel tablolar
- İngilizce arayüz
- Başka 3B mercekler (karar bekliyor): Sarmal (Janet'in 1928 sarmalı; 1'den 118'e kesintisiz dizi), Özellik arazisi (yükseklik = seçilen özellik), Benzerlik haritasının 3B sürümü (Özellik uzayının 3B kipi 2026-12-13'te v1'e alındı)
- Kuantum kulesinin ortalanmış (ADOMAH benzeri) yerleşimi: denendi, öndeki bloklar arkadakileri kapattığı için reddedildi (2026-12-04)

## Başarı ölçütleri

- Bir öğrenci, açıklama okumadan 1 dakika içinde mercek değiştirip bir elemente tıklayabiliyor.
- Kuantum kulesinin varsayılan bakışlarında (Önden, Eğik, Yandan) hiçbir element sembolü kapanmıyor; döndürme ve geçiş akıcı.
- Kimya bilen biri, gördüğü her sayının kaynağını en fazla iki tıklamayla bulabiliyor.
- Hiçbir ekran görüntüsü "yapay zekâ yapmış" izlenimi vermiyor (`DESIGN.md` yasak listesine göre denetlenir).
- Geçişler orta seviye bir dizüstü bilgisayarda takılmadan akıyor.
- Tek bir Türkçe yazım veya terim hatası yok.
