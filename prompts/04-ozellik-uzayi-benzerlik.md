# Aşama 4 — Özellik uzayı ve benzerlik haritası

**Kim:**
- **A. Plan:** Opus 5.5 High (plan modu)
- **B. Uygulama:** Opus 5.5 Medium
- **C. Kapanış:** Opus 5.5 High

**Önce oku:** `AGENTS.md` (§2.1, §2.3, §4), `PRODUCT.md`, `DESIGN.md` (§6.4), `TERIMLER.md`, `docs/DURUM.md`
**Denetim:** Planın ardından R1; uygulamanın ardından R3.

---

## Amaç

Tabloyu bir veri keşif aracına dönüştürmek. İki mercek (2 ve 3; 2026-12-04 mercek sırası: 1 Kuantum kulesi, 2 Özellik uzayı, 3 Benzerlik haritası, 4 Klasik) **aynı dağılım motorunu** kullanır; tek fark konumların nereden geldiğidir.

## Kapsam

1. **Dağılım motoru** (`src/lenses/scatter/`)
   - Element kutuları bu merceklerde küçülür: yalnızca sembol ve işaret. Boyut değişimi `transform: scale` ile yapılır.
   - Üst üste binmeyi önlemek için hafif ve deterministik bir çakışma önleyici kullanılabilir. Elementleri hedeflerinden fark edilir ölçüde uzaklaştırmamalıdır.
   - Klavye: ok tuşları, o yöndeki en yakın elemente gider (Kuantum kulesindeki ekran izdüşümü yöntemiyle aynı).
   - v1'de bu iki mercek düzdür (`depth = 0`); 3B sürümleri v2 kararıdır (`PRODUCT.md`).
2. **Özellik uzayı (2).**
   - X ve Y eksenleri `properties.json` içinde eksen olabilecek özelliklerden seçilir.
   - Yalnızca izin verilen özelliklerde logaritmik ölçek seçeneği.
   - Eksen etiketleri birimli; sayılar `tr-TR` biçimli.
   - **"Veri yok" şeridi:** X veya Y değeri olmayan elementler alt kenarda, kesikli çizgiyle ayrılmış şeritte atom numarası sırasıyla dizilir. Teknik modda üzerine gelince nedeni görünür (ölçülmemiş / tanımsız / bilinmiyor).
   - **"Tahminleri göster"** anahtarı (varsayılan kapalı). Açıkken tahmini değerler kesikli çerçeveyle dağılıma katılır.
   - Varsayılan eksenler plan aşamasında seçilir (öneri: atom yarıçapı × birinci iyonlaşma enerjisi).
3. **Benzerlik haritası (3).**
   - `similarity.json` koordinatları. Vektör seçimi: Magpie (varsayılan) veya Mat2Vec.
   - Eksen yoktur, çünkü izdüşüm eksenlerinin fiziksel anlamı yoktur.
   - Görünür not: "Bu bir izdüşümdür; mesafeler yaklaşıktır." (metin `tr.ts`'te).
4. **Köşe kontrolü.** Dört mercek de etkin; `1`–`4` kısayolları çalışıyor.
5. **Geçişler.** Dört mercek arasında her yönde akıcı geçiş; "Veri yok" şeridine giriş ve çıkış da yay animasyonuyla.

## Kabul kriterleri

- 118 element her eksen seçiminde ekranda: ya dağılımda ya şeritte.
- Eksen değişimi de bir geçiştir (anında sıçrama yok).
- Benzerlik haritasının notu görünür; Yöntem sayfası için açıklama metni `tr.ts`'e eklenmiş.
- R3 raporundaki kritik maddeler kapatılmış.
