# Aşama 5 — Komşuluk kalıcılığı, inceleme paneli ve görelilik kartları

**Kim:** Claude Code; model ve düşünme seviyesini kullanıcı seçer (AGENTS.md §7). A. Plan kısa ve yazılıdır, plan modu gerekmez.

**Önce oku:** `AGENTS.md`, `PRODUCT.md` (İmza özellik ve İnceleme paneli bölümleri), `DESIGN.md` (§6.3), `TERIMLER.md`, `docs/KAYNAKLAR.md`, `docs/DURUM.md`
**Denetim:** Uygulamanın ardından R2 (bilimsel denetim, yalnızca panel içeriği ve görelilik kartları). Ardından kilometre taşı denetimi: R3 (görsel; Aşama 2–5'in bütün görünümü) ve R4 (Türkçe).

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
- **Çapraz ilişkiler** (Li–Mg, Be–Al, B–Si; v1'e 2026-12-13'te alındı): kaynaklı küçük bir `pipeline/curated/` listesiyle, panelde komşuluktan ayrı bir not. Kaynak bulunamazsa eklenmez ve `docs/DURUM.md` dosyasına yazılır.

### 2. İnceleme paneli

`PRODUCT.md`'deki içerik, iki derinlikte. Bölümler:

- **Kimlik:** ad, sembol, atom numarası, atom kütlesi, kategori, blok, grup, periyot.
- **Elektron dizilimi:** üst simgeli yazım; Teknik modda soy gaz kısaltmalı ve açık biçim birlikte.
- **Kabuk diyagramı (2B SVG):** n'ye göre elektron sayıları. Öğrenci modunda ilk geçtiği yerde "kabuk (katman)" yazılır.
- **Orbital kutuları (v1'e 2026-12-13'te alındı):** elektron diziliminden hesaplanan alt kabuk kutuları ve spin okları (Aufbau ve Hund kuralı). Gerçek dizilimi ideal sıradan sapan elementlerde gerçek dizilim çizilir ve fark yazılır.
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
- Kart metni kısa ve dürüsttür. Bu tür sayılar elle yazılmaz, JSON'dan gelir. (Bu belgenin ilk sürümündeki "355 K" örneği eskiydi; doğrulanmış Hg değerleri: ölçüm 234 K, görelilikli hesap 231 K, göreliliksiz hesap 648 K; Mewes ve Schwerdtfeger 2021.)
- **Görelilikli / göreliliksiz karşılaştırma (v1'e 2026-12-13'te alındı):** kaynağında iki değer de olan büyüklükler kartta yan yana gösterilir. Genel bir formülle değer üretilmez.
- **Au kartı:** açık lisansı olmayan ama okunabilir makaleden (Glantschnig ve Ambrosch-Draxl 2010) yeni lisans kuralıyla girer (AGENTS.md §4.3): DOI, sayfa ve alıntı kaydedilir, tam metin depoya konmaz.
- Doğrulanamamış kart gösterilmez.

## Kabul kriterleri

- Herhangi bir elementte dört mercek arasında gezinirken komşuluk durumları doğru ve okunaklı.
- Panel klavyeyle açılıp kapanıyor ve odak doğru yönetiliyor (açılınca panele, kapanınca elemente döner).
- Orbital çizimleri s, p, d, f için matematiksel olarak doğru (testle).
- R2 raporunda kritik bulgu yok.
