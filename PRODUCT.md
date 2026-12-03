# PRODUCT.md — Mercek

## Bir cümlede

Mercek, aynı 118 elementi farklı merceklerden gösteren ve mercekler arasında elementlerin nasıl yer değiştirdiğini canlı olarak izleten, bilimsel açıdan titiz, tamamen Türkçe bir periyodik sistem sitesidir.

## Neden var

İnternetteki periyodik tablo sitelerinin çoğu iki şeyden birini yapıyor: aynı ızgarayı bilgi kartlarıyla dolduruyor ya da aynı ızgarayı küre, sarmal veya silindir gibi başka bir şekle sarıyor. Mercek'in farkı şu: Tablo çizilmiş bir resim değil, **verilerden hesaplanan bir düzen.** Hangi düzenin seçildiği, neyin vurgulanıp neyin bozulduğunu belirler. Site, bunu kullanıcıya tek kelime anlatmadan, geçişlerin kendisiyle gösterir.

## Kitle

- **Öğrenci:** Tanıdık tabloyla başlar, merceklerle oynayarak eğilimleri ve istisnaları görür.
- **Kimya bilen kullanıcı:** Değerleri birimleri, kaynakları ve belirsizlik durumlarıyla görür; özellik uzayında kendi karşılaştırmalarını yapar.

İkisi de aynı ekranı kullanır. Fark, **Derinlik** ayarındadır.

## İlk 30 saniye

1. Sayfa açılır açılmaz, karşılama başlığı veya tanıtım metni olmadan, Klasik mercekte 118 element görünür.
2. Köşede sade bir kontrol vardır: dört mercek, katman, derinlik.
3. Kullanıcı `2`ye basar veya "Janet"e tıklar; elementler akarak yeni yerlerine geçer. Helyum'un soy gazların yanından s-bloğuna taşındığını görür.
4. Bir elemente tıklar; sağdan inceleme paneli açılır ve elementin komşuları işaretlenir. Mercek değiştirince hangi komşuların yanında kaldığını, hangilerinin koptuğunu görür.

## v1 kapsamı

### Mercekler (köşede 1–4)

1. **Klasik.** 18 sütunlu tanıdık düzen; 32 sütun anahtarı. 3. grup seçeneği: IUPAC'ın güncel gösterimi (varsayılan), La–Ac ya da Lu–Lr.
2. **Janet (sol basamak).** Elektron yapısına göre dizilim: satırlar n+l değerine göre, bloklar soldan sağa f, d, p, s.
3. **Özellik uzayı.** X ve Y eksenleri kullanıcı tarafından seçilen dağılım grafiği: atom yarıçapı, birinci iyonlaşma enerjisi, elektronegatiflik, yoğunluk, erime noktası vb. Gerekli eksenlerde logaritmik ölçek seçeneği. Verisi olmayan elementler alt kenardaki **"Veri yok" şeridine** dizilir.
4. **Benzerlik haritası.** Element vektörlerinden (varsayılan Magpie, seçenek Mat2Vec) hesaplanmış 2B harita. Altında "Bu bir izdüşümdür; mesafeler yaklaşıktır." notu görünür. Özellik uzayıyla aynı dağılım motorunu kullanır.

### Her mercekte çalışan katmanlar

- **Renk:** Kategori (varsayılan), blok veya seçilen bir özellik (sıralı renk ölçeği).
- **Zaman:** Keşif yılı kaydırıcısı. Seçilen yıldan sonra keşfedilen elementler silinmez, yalnızca dış çizgiyle gösterilir. Antik çağdan beri bilinen elementler ayrı bir dilimdedir.
- **Görelilik:** Dört vaka kartı (Au, Hg, Og, Cn). Bu elementler küçük bir işaretle vurgulanır; kart inceleme panelinde açılır. Her kartta "ölçüm" ya da "hesap" etiketi ve kaynak bulunur.

### Derinlik (Öğrenci ↔ Teknik)

- **Öğrenci:** Sembol, ad, atom numarası; sade açıklamalar; sıcaklıklar °C.
- **Teknik:** Birimli değerler, `ölçüm/hesap/tahmini/veri yok` durumları, kaynaklar, sıcaklıklar K (yanında °C), tahminleri göster anahtarı.

### İmza özellik: Komşuluk kalıcılığı

Seçili bir elementin o merceğe göre en yakın komşuları ince çizgilerle işaretlenir. Mercek değiştirince:

- yanında kalan komşular **"kalıcı"**,
- uzaklaşanlar **"kopan"**,
- yeni gelenler **"yeni"**

olarak gösterilir. Panelde iki mercek arasındaki komşuluk örtüşmesi tek bir sayıyla özetlenir.

### İnceleme paneli (sağdan açılan çekmece)

- Ad, sembol, atom numarası, atom kütlesi, elektron dizilimi
- Kabuk diyagramı (2B SVG)
- Orbital tipinin şekli (2B kesit SVG). Etiketi: "Orbital tipinin şekli (açısal kısım; elemente özgü değildir)"
- İzotop şeridi (kararlı / radyoaktif)
- Temel özellikler, durum ve kaynaklarıyla
- Bu mercekteki komşular ve kalıcılık durumu
- Varsa görelilik vaka kartı

### Yöntem ve kaynaklar sayfası

Her merceğin nasıl hesaplandığı, her verinin kaynağı ve lisansı, bilinen sınırlamalar. Bilimsel güvenilirlik için zorunludur.

### Platform

Masaüstü ve tablet öncelikli. Telefonda bütün işlevler çalışır; düzen sadeleşir. Telefonda kusursuz bir deneyim v1 hedefi değildir.

## Kapsam dışı (v2)

- Bütün tablo için görelilik etkisi ısı haritası (1–103; verisi temiz ve lisanslı biçimde çekilebilirse)
- Basınç katmanı (yalnızca verisi olan elementler; oda sıcaklığındaki yapı geçişleri)
- Kozmik köken katmanı (Jennifer Johnson'ın verisi, CC BY-SA 4.0)
- Spektrum ve ses katmanı (NIST)
- Mendeleev'in 1869 boşlukları, tarihsel tablolar
- İngilizce arayüz
- 3B herhangi bir şey

## Başarı ölçütleri

- Bir öğrenci, açıklama okumadan 1 dakika içinde mercek değiştirip bir elemente tıklayabiliyor.
- Kimya bilen biri, gördüğü her sayının kaynağını en fazla iki tıklamayla bulabiliyor.
- Hiçbir ekran görüntüsü "yapay zekâ yapmış" izlenimi vermiyor (`DESIGN.md` yasak listesine göre denetlenir).
- Geçişler orta seviye bir dizüstü bilgisayarda takılmadan akıyor.
- Tek bir Türkçe yazım veya terim hatası yok.
