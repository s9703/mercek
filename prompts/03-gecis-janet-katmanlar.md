# Aşama 3 — Kuantum kulesi, geçiş motoru, renk ve zaman katmanları

**Kim:**
- **A. Plan:** Opus 5.5 High (plan modu)
- **B. Uygulama:** Opus 5.5 Medium (geçiş motorunda iki kez takılırsa High)
- **C. Kapanış:** Opus 5.5 High

**Önce oku:** `AGENTS.md` (§3.1, §3.3–3.5, §4.4), `PRODUCT.md`, `DESIGN.md` (§3, §6.4, §7), `TERIMLER.md`, `docs/DURUM.md`, `docs/plan/DENEME-3B.md`
**Denetim:** Planın ardından R1; uygulamanın ardından R3 (görsel kontrol).

> 2026-12-04'te yön değişti: varsayılan mercek 3B Kuantum kulesi, Klasik yalnızca isteğe bağlı. Bu prompt o karara göre yeniden yazıldı. Önceki sürümü "Janet merceği" diye ayrı bir 2B mercek öngörüyordu; Janet artık kulenin önden görünüşüdür.

---

## Amaç

3B denemede (`deneme-3b.html`, `src/deneme/`) doğrulanan Kuantum kulesini ana uygulamaya taşımak ve varsayılan mercek yapmak. Projenin akılda kalacak anını, yani mercek ve bakış geçişini kusursuz yapmak. Her mercekte çalışacak renk ve zaman katmanlarını eklemek.

## Kapsam

1. **Sahneyi 3B'ye taşı** (`src/stage/`)
   - Mercekler `(element) → {x, y, depth}` döndürür; Klasik için `depth = 0`. Sahne kamera (`yaw`, `pitch`, `distance`) alır; izdüşüm `src/stage/projection.ts`.
   - Denemedeki çizim döngüsü (React dışı `requestAnimationFrame`, kutu boyutunun geçiş başında bir kez yazılması, değişmeyen `z-index`'in yeniden yazılmaması) ana sahneye taşınır. Denemedeki ölçüm: GPU'suz Chromium'da geçiş karelerinin ~%95'i 60 fps bütçesinde.
   - Mevcut Klasik özellikleri (18/32 sütun, 3. grup seçenekleri, arama, klavye) bozulmadan çalışmaya devam eder.
2. **Geçiş motoru** (`src/lib/spring.ts` mevcut)
   - Kritik sönümlü yay: hedefi asla geçmez (birim testi var).
   - Kesilebilir: geçiş sürerken yeni mercek veya bakış seçilirse elementler ve kamera **o anki konumlarından** yeni hedefe yönelir.
   - Mesafeye göre kademeli başlangıç, toplam en fazla 120 ms.
   - `prefers-reduced-motion` açıkken anında geçiş veya kısa solma.
   - Seçili element, arama ve katmanlar geçiş boyunca korunur.
3. **Kuantum kulesi merceği** (`src/lenses/tower.ts` mevcut)
   - Bakışlar: Önden, Eğik (varsayılan), Yandan; sürükleyerek döndürme, bırakınca yeniden sığdırma.
   - Blok düzlemleri ve etiketleri; satır etiketleri (Öğrenci: sayı, Teknik: "n + ℓ = 4").
   - İdeal dolum sırasından sapan 20 element işaretli; seçilince gerçek dizilim ve açıklama görünür.
   - Ok tuşları ekrandaki izdüşüme göre en yakın elemente gider.
   - Merceğin kısa açıklaması `tr.ts`'te (Öğrenci ve Teknik ayrı).
4. **Köşe kontrolü.** Mercekler 1 Kuantum kulesi ve 4 Klasik etkin (2 ve 3 Aşama 4'te). Bakış seçicisi yalnızca kulede görünür. Mercek değişimi ekran okuyucuya duyurulur.
5. **Renk katmanı.** Kategori (varsayılan), blok veya özellik (sıralı palet).
   - Lejant birimli ve `tr-TR` biçimli.
   - Verisi olmayan elementler nötr taramalı görünür.
   - Palet renk körlüğü simülasyonunda test edilir ve sonuç `docs/` altına yazılır.
6. **Zaman katmanı.**
   - Keşif yılı kaydırıcısı; antik çağ ayrı bir başlangıç dilimi.
   - Seçilen yıldan sonra keşfedilen elementler dış çizgiyle görünür; silinmez.
   - Kaydırıcı klavyeyle kullanılabilir; yıl göstergesi eşit genişlikli rakamlarla yazılır.
7. **Deneme sayfasını kaldır.** Ana uygulamaya taşınınca `deneme-3b.html` ve `src/deneme/` silinir; testleri ana sahne testlerine taşınır.
8. **Performans ölçümü.** Kule ↔ Klasik geçişini ve döndürmeyi Chrome performans kaydıyla ölç. Animasyon sırasında düzen yeniden hesaplanması (layout) olmadığını doğrula. Sonucu `docs/DURUM.md` dosyasına yaz.

## Kabul kriterleri

- Site Kuantum kulesiyle açılıyor; Klasik `4` ile ve köşe kontrolünden açılıyor.
- Geçiş sıçramasız, kesilebilir ve orta seviye bir dizüstünde akıcı.
- Helyum, kulede s-bloğunda berilyumun üstünde; Klasik'e geçerken soy gazların yanına gidiyor.
- Varsayılan bakışlarda hiçbir element sembolü kapanmıyor (1440×900 ve 1280×720).
- Renk ve zaman katmanları iki mercekte de çalışıyor; hiçbir element DOM'dan kaldırılmıyor.
- `npm run check:slop` ve canlı sayfa taraması temiz; R3 raporundaki kritik maddeler kapatılmış.
