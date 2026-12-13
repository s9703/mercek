# Aşama 6 — Derinlik, erişilebilirlik, Yöntem sayfası, performans ve Türkçe

**Kim:** Claude Code; model ve düşünme seviyesini kullanıcı seçer (AGENTS.md §7). A. Plan kısa ve yazılıdır, plan modu gerekmez.

**Önce oku:** `AGENTS.md`, `PRODUCT.md`, `DESIGN.md` (§8), `TERIMLER.md`, `docs/KAYNAKLAR.md`, `docs/DURUM.md`
**Denetim:** Uygulamanın ardından R4 (Türkçe; yayın öncesi kilometre taşı). Görsel denetim (R3) Aşama 7'dedir.

---

## Amaç

Siteyi iki kitle için tam, herkes için erişilebilir ve bilimsel olarak hesap verebilir hâle getirmek.

## Kapsam

1. **Derinlik.** Bütün bileşenlerde Öğrenci ↔ Teknik farkını tamamla:
   - Kutu içerikleri, panel ayrıntısı, sıcaklık birimleri (Öğrenci: °C; Teknik: K, yanında °C).
   - Durum etiketlerinin görünürlüğü ve "Tahminleri göster" anahtarı (yalnızca Teknik).
   - Derinlik değişimi de geçiş kurallarına uyar.
2. **Yöntem ve kaynaklar sayfası** (`/yontem`).
   - Her merceğin ne gösterdiği ve nasıl hesaplandığı.
   - Periyodik sistem ile periyodik tablo ayrımı (kısa ve sade).
   - Veri kaynakları ve lisansları: `sources.json`'dan otomatik üretilir.
   - Bilinen sınırlamalar: tahmini değerler, Og ve Cn verilerinin hesaba dayalı olması, izdüşümün bozdukları, yarı metal sınırı, atom yarıçapı tanımı.
   - Her özellik satırından buraya bağlantı.
3. **Erişilebilirlik.**
   - Playwright ile otomatik erişilebilirlik taraması (axe); bulguları kapat.
   - Yalnızca klavyeyle baştan sona bir kullanım senaryosu testi.
   - Kontrast doğrulaması; odak görünürlüğü.
   - `?` ile kısayol listesi.
4. **Duyarlı tasarım.** Tablet ve telefonda bütün işlevler çalışır. Telefonda köşe kontrolü ve panel sadeleşir; dokunma alanları yeterli büyüklükte olur.
5. **Performans.**
   - Benzerlik verileri ilk açılışta değil, ihtiyaç duyulunca yüklenir.
   - Başlangıç JavaScript boyutu ölçülür ve `docs/DURUM.md` dosyasına yazılır.
   - Dört mercek arasındaki geçişler yeniden ölçülür.
6. **Faz katmanı (v1'e 2026-12-13'te alındı; PRODUCT.md).** Sıcaklık kaydırıcısı (1 atm), erime ve kaynama noktalarından katı / sıvı / gaz; değeri olmayan element "veri yok".
7. **Türkçe temizliği.**
   - Bütün görünen metinler `tr.ts`'te; lint uyarısı sıfır.
   - `TERIMLER.md` ile tutarlılık taraması.
   - Uygulamanın ardından R4 çalıştırılır.

## Kabul kriterleri

- Bir kullanıcı fareye hiç dokunmadan bütün işlevleri kullanabiliyor.
- Görünen her sayının kaynağına en fazla iki tıklamayla ulaşılabiliyor.
- Otomatik erişilebilirlik taramasında ciddi bulgu yok.
- R4 raporundaki bütün maddeler kapatılmış veya gerekçesiyle reddedilmiş.
