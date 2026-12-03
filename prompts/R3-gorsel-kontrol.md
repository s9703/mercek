# R3 — Görsel kontrol

**Kim:** Antigravity, Gemini 4 Neon, **High**, tarayıcı ajanıyla
**Yedek:** Claude Code'da yeni bir oturumda Opus 5.5; `npm run shots` ve Playwright ile
**Yazma yetkisi:** Yalnızca `docs/review/ASAMA-N-gorsel.md` ve ekran görüntüleri için `docs/review/shots-N/`

---

Mercek'in arayüzünü deneyimli ve titiz bir arayüz tasarımcısı gözüyle denetle. Kaynak dosyaları değiştirme. Geliştirme sunucusunu (`npm run dev`) başlatabilirsin.

Önce şunları oku: `DESIGN.md` (tamamı, özellikle §9 yasak listesi), `PRODUCT.md`, `TERIMLER.md` §5.

## Çekilecek görüntüler

**Ekran boyutları:** 1440×900, 1280×720, 1024×768 (tablet), 390×844 (telefon).

**Durumlar:**
- O ana kadar yapılmış her mercek
- İki derinlik (Öğrenci, Teknik)
- İnceleme paneli açık ve kapalı
- Arama açık
- Zaman katmanı bir ara yılda
- Özellik uzayında "Veri yok" şeridi dolu bir eksen seçimi

**Hareket:** Mercekler arasında 1 → 2 → 3 → 4 → 1 geçişini kaydet (video veya sık aralıklı ekran görüntüleri). Geçişin ortasında başka bir merceğe geç ve kesilebilirliği gözle.

## Değerlendirme

1. **Yasak listesi:** `DESIGN.md` §9'dan herhangi bir şey var mı? Konumuyla birlikte yaz.
2. **Hiyerarşi ve okunabilirlik:** İlk bakışta göz nereye gidiyor? Kutulardaki metin her boyutta okunuyor mu? Taşma, kesilme, üst üste binme var mı?
3. **Tutarlılık:** Boşluklar, köşe yarıçapları ve çizgi kalınlıkları `DESIGN.md` ile uyumlu mu?
4. **Renk:** Arayüzde bilgi taşımayan renk var mı? Kategori renkleri ayırt ediliyor mu? Kontrast yeterli mi?
5. **Türkçe görünüm:** İ, ı, ş, ğ, ç, ö, ü doğru çiziliyor mu? Büyük harfe çevrilen yerlerde "I/İ" hatası var mı? Sayılar `tr-TR` biçiminde mi?
6. **Hareket:** Sıçrama, takılma veya titreme var mı? Geçiş kesilince elementler zıplıyor mu? Üzerine gelince büyüyen bir şey var mı?
7. **Telefon:** Bütün işlevlere ulaşılabiliyor mu? Dokunma alanları yeterli mi?

## Rapor

`AGENTS.md` §7.2 şablonu. Her maddede ekran görüntüsünün dosya adı bulunsun. Zevk tercihlerini "Küçük" başlığında tut; `DESIGN.md`'ye aykırı olanları "Önemli" veya "Kritik" say.
