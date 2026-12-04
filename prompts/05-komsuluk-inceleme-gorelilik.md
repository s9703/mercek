# Aşama 5 — Komşuluk kalıcılığı, inceleme paneli ve görelilik kartları

**Kim:**
- **A. Plan:** Opus 5.5 High (plan modu)
- **B. Uygulama:** Opus 5.5 Medium (orbital çizimi ve komşuluk mantığında iki kez takılırsa High)
- **C. Kapanış:** Opus 5.5 High

**Önce oku:** `AGENTS.md`, `PRODUCT.md` (İmza özellik ve İnceleme paneli bölümleri), `DESIGN.md` (§6.3), `TERIMLER.md`, `docs/KAYNAKLAR.md`, `docs/DURUM.md`
**Denetim:** Planın ardından R1; uygulamanın ardından R2 (bilimsel denetim, yalnızca panel içeriği ve görelilik kartları) ve R3.

---

## Amaç

Projeyi benzerlerinden ayıran özelliği, yani komşuluk kalıcılığını yapmak ve her elementin ayrıntısını bilimsel açıdan dürüst bir panelde sunmak.

## Kapsam

### 1. Komşuluk kalıcılığı

- Bir element seçilince o mercekteki komşuları SVG katmanında ince çizgilerle bağlanır.
  - Kuantum kulesi ve Klasik: ızgara komşuları (`neighbors.json`; kulede Janet ızgarası).
  - Benzerlik haritası: çok boyutlu uzaydaki komşular (`neighbors.json`).
  - Özellik uzayı: seçili eksenlerin standartlaştırılmış değerleriyle tarayıcıda hesaplanır. Verisi olmayan elementin komşusu yoktur; panel bunu açıkça söyler.
- Mercek değişince önceki ve yeni komşu kümeleri karşılaştırılır:
  - **kalıcı:** iki mercekte de komşu
  - **kopan:** yalnızca öncekinde komşu
  - **yeni:** yalnızca yenisinde komşu
- Bu üç durum çizgi biçimiyle ayrılır (renk tek başına taşımaz), panelde de yazıyla gösterilir.
- Panelde örtüşme özeti: "Komşuluk örtüşmesi: 2/4".
- Çizgiler geçiş boyunca elementlere bağlı kalır.

### 2. İnceleme paneli

`PRODUCT.md`'deki içerik, iki derinlikte. Bölümler:

- **Kimlik:** ad, sembol, atom numarası, atom kütlesi, kategori, blok, grup, periyot.
- **Elektron dizilimi:** üst simgeli yazım; Teknik modda soy gaz kısaltmalı ve açık biçim birlikte.
- **Kabuk diyagramı (2B SVG):** n'ye göre elektron sayıları. Öğrenci modunda ilk geçtiği yerde "kabuk (katman)" yazılır.
- **Orbital tipinin şekli (2B SVG):**
  - Elementin bloğuna karşılık gelen orbital tipi (s, p, d veya f).
  - Çizim, gerçek küresel harmoniklerin (reel form) bir düzlem kesitindeki açısal olasılık dağılımıdır; matematiksel olarak hesaplanır, elle çizilmez.
  - Etiket: "Orbital tipinin şekli (açısal kısım; elemente özgü değildir)".
  - Teknik modda hangi l ve m değerinin çizildiği yazılır.
- **İzotop şeridi:** kararlı ve radyoaktif izotoplar, doğal bolluk (varsa).
- **Özellikler:** birimli değerler, durum etiketleri (ölçüm / hesap / tahmini / veri yok) ve kaynak. Teknik modda kaynağa tıklanınca Yöntem sayfasındaki kayda gider.
- **Komşular:** bu mercekteki komşular ve kalıcılık durumları.
- **Görelilik kartı (varsa).**

### 3. Görelilik katmanı

- Katman açıkken Au, Hg, Og ve Cn küçük bir işaretle vurgulanır.
- Kart içeriği yalnızca `relativity_cards.json` dosyasındaki **doğrulanmış** verilerden gelir. Her iddianın yanında "ölçüm" veya "hesap" etiketi ve DOI bağlantısı bulunur.
- Kart metni kısa ve dürüsttür. Örneğin Hg kartı: "Görelilik etkileri hesaba katılmadığında erime noktası yaklaşık 355 K hesaplanıyor; katıldığında yaklaşık 250 K. Ölçülen değer 234 K." Bu tür sayılar elle yazılmaz, JSON'dan gelir.
- Doğrulanamamış kart gösterilmez.

## Kabul kriterleri

- Herhangi bir elementte dört mercek arasında gezinirken komşuluk durumları doğru ve okunaklı.
- Panel klavyeyle açılıp kapanıyor ve odak doğru yönetiliyor (açılınca panele, kapanınca elemente döner).
- Orbital çizimleri s, p, d, f için matematiksel olarak doğru (testle).
- R2 raporunda kritik bulgu yok.
