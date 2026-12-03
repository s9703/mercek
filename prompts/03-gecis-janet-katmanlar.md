# Aşama 3 — Geçiş motoru, Janet merceği, renk ve zaman katmanları

**Kim:**
- **A. Plan:** Opus 5.5 High (plan modu)
- **B. Uygulama:** Opus 5.5 Medium (geçiş motorunda iki kez takılırsa High)
- **C. Kapanış:** Opus 5.5 High

**Önce oku:** `AGENTS.md` (§3.3–3.5), `PRODUCT.md`, `DESIGN.md` (§3, §7), `TERIMLER.md`, `docs/DURUM.md`
**Denetim:** Planın ardından R1; uygulamanın ardından R3 (görsel kontrol).

---

## Amaç

Projenin akılda kalacak tek anını, yani mercek geçişini kusursuz yapmak. İkinci merceği ve her mercekte çalışacak iki katmanı eklemek.

## Kapsam

1. **Geçiş motoru** (`src/stage/`, `src/lib/spring.ts`)
   - Kritik sönümlü yay: hedefi asla geçmez. Bunu doğrulayan bir birim testi yaz.
   - Kesilebilir: geçiş sürerken yeni bir mercek seçilirse, elementler **o anki konumlarından** yeni hedefe yönelir; zıplama veya başa dönme olmaz.
   - Mesafeye göre kademeli başlangıç, toplam en fazla 120 ms.
   - Yalnızca `transform` ve `opacity`.
   - `prefers-reduced-motion` açıkken solma veya anında geçiş.
   - Seçili element, arama ve katmanlar geçiş boyunca korunur.
2. **Janet merceği.** `layouts.json` içindeki konumlar. Teknik modda satır (n+l) ve blok (f, d, p, s) etiketleri; Öğrenci modunda yalnızca blok adları. Merceğin kısa açıklaması `tr.ts`'te.
3. **Köşe kontrolü.** 1 ve 2 numaralı mercekler etkin. Mercek değişimi ekran okuyucuya duyurulur.
4. **Renk katmanı.** Kategori (varsayılan), blok veya özellik (sıralı palet).
   - Lejant birimli ve `tr-TR` biçimli.
   - Verisi olmayan elementler nötr taramalı görünür.
   - Palet renk körlüğü simülasyonunda test edilir ve sonuç `docs/` altına yazılır.
5. **Zaman katmanı.**
   - Keşif yılı kaydırıcısı; antik çağ ayrı bir başlangıç dilimi.
   - Seçilen yıldan sonra keşfedilen elementler dış çizgiyle görünür; silinmez.
   - Kaydırıcı klavyeyle kullanılabilir; yıl göstergesi eşit genişlikli rakamlarla yazılır.
6. **Performans ölçümü.** Klasik ↔ Janet geçişini Chrome performans kaydıyla ölç. Düzen yeniden hesaplanması (layout) olmadığını doğrula. Sonucu `docs/DURUM.md` dosyasına yaz.

## Kabul kriterleri

- Geçiş sıçramasız, kesilebilir ve orta seviye bir dizüstünde akıcı.
- Helyum, Janet'e geçerken s-bloğuna, berilyumun üstüne gidiyor.
- Renk ve zaman katmanları iki mercekte de çalışıyor; hiçbir element DOM'dan kaldırılmıyor.
- `npm run check:slop` temiz; R3 raporundaki kritik maddeler kapatılmış.
