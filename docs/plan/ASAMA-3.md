# Aşama 3 — Kuantum kulesi, geçiş motoru, renk ve zaman katmanları

## Amaç

3B denemede doğrulanan Kuantum kulesini ana uygulamaya taşıyıp varsayılan mercek yapmak; Klasik'i isteğe bağlı 4. mercek olarak korumak. Mercekler ve bakışlar arasında kesilebilir, sıçramasız geçiş; her mercekte çalışan renk ve zaman katmanları.

## Okunan belgeler

`AGENTS.md`, `PRODUCT.md`, `DESIGN.md` (§3, §6, §7), `TERIMLER.md`, `docs/DURUM.md`, `docs/plan/DENEME-3B.md`, `prompts/03-gecis-janet-katmanlar.md`, mevcut `src/stage/`, `src/lenses/`, `src/controls/`, `src/deneme/`.

## Mimari kararlar

- **M1. Sahne sözleşmesi.** Mercek, sahneye bir `SceneSpec` verir: `positions: Map<z, {x, y, depth}>` (dünya birimi, 1 = bir kutu adımı), `camera` (`yaw`, `pitch`, `distance`), `cellAspect` (kutu yüksekliği / genişliği), `rotatable` ve `guides` (dünya koordinatlı SVG çokgenleri ve yazıları). Sahne mercekten habersizdir.
- **M2. Çizim döngüsü.** React kutuları bir kez çizer. Konum, ölçek ve derinlik sırası `requestAnimationFrame` içinde doğrudan DOM'a yazılır; kılavuzlar da aynı izdüşümle güncellenir. Kutu boyutu yalnızca geçiş başında yazılır; sıkışık düzen bir React durumudur ve yalnızca eşik geçilince değişir.
- **M3. Klasik dünya koordinatları.** `layouts.json` sütun/satırından türetilir; 18 sütunda lantanit/aktinit satırları ara boşlukla, 32 sütunda kutu oranı 1,4. Kamera önden ve uzaktan (neredeyse dik izdüşüm). Eksen etiketleri ve "57–71" yer tutucuları kılavuz olarak.
- **M4. Klavye.** Ok tuşları ekrandaki izdüşüme göre en yakın elemente gider: önce dar koni (aynı satır/sütun), bulunamazsa geniş koni. Klasik'te ızgara gezintisiyle aynı sonucu verir (H → He → Ne testi).
- **M5. Renk katmanı.** Kategori (varsayılan), blok (4 sabit ton, `tokens.css`), özellik (cividis sıralı palet, d3-scale-chromatic; metin rengi zemin parlaklığına göre açık/koyu). Lejant sağ üstte, birimli ve `tr-TR`.
- **M6. Zaman katmanı.** Keşif yılı kaydırıcısı (antik çağ ilk dilim). Seçilen yıldan sonra keşfedilenler `data-kesfedilmemis`: zemin şeffaf, yalnızca dış çizgi (arama sönüklüğünden farklı; opaklık düşmez).

## Görevler (her biri tek commit)

- [x] **G1: 3B sahne ana uygulamada.** `src/stage/Stage.tsx` (yeniden yazım), `ElementTile.tsx` (konum prop'suz), `src/stage/neighbors.ts` (ekran gezintisi), `src/lenses/classic.ts` (dünya koordinatları + kılavuzlar), `App.tsx`. Klasik eskisi gibi çalışır. | Test: mevcut Vitest + e2e
- [x] **G2: Kuantum kulesi merceği.** `src/lenses/tower.ts` (SceneSpec + kılavuzlar), bakış seçicisi, sürükleyerek döndürme, sapma işareti, mercek seçicisi (1 Kule, 4 Klasik), varsayılan açılış kule. | Test: Vitest + e2e (`tower.spec.ts`)
- [x] **G3: Renk katmanı.** `src/controls/LayerControl.tsx`, `src/lib/palette.ts`, `Legend.tsx`, token'lar. | Test: palet birim testi, e2e
- [x] **G4: Zaman katmanı.** Kaydırıcı, antik çağ dilimi, dış çizgi durumu. | Test: e2e
- [x] **G5: Denemenin kaldırılması, performans ölçümü, ekran görüntüleri, DURUM.** | Test: tümü + `shots`

## Kabul kriterleri

`prompts/03-gecis-janet-katmanlar.md` → Kabul kriterleri.

## Riskler ve açık sorular

- Özellik renk katmanında açık zeminli kutularda metin kontrastı: metin rengi parlaklığa göre seçilir, kontrast testle doğrulanır.
- Klasik 32 sütunda kutular dar (≈38 px): sıkışık düzen.
- 3B'de hover ve odak çerçevesi derinlik sırasıyla çakışabilir: odaktaki kutu en üste alınır.

## Kapsam dışı

Özellik uzayı ve Benzerlik haritası (Aşama 4), inceleme paneli ve komşuluk çizgileri (Aşama 5), görelilik katmanı (Aşama 5).

## Sonuç (2026-12-04)

- **Performans** (başsız Chromium, GPU'suz, `tests/perf/transition.spec.ts`): kule → Klasik geçişinde ilk kare ~83 ms (mercek değişiminin React ve yerleşim işi: kutular büyüyüp adlar görünür), sonraki ~32 karenin 0–6'sı 20 ms'yi aşıyor (çalıştırmalar arası dalgalanma; test sınırı %30). Gerçek donanımda (GPU'lu dizüstü) ölçülmedi. Bulunan ve düzeltilen iki darboğaz: (1) her karede kutu boyutunun değişmesi (yerleşim) → boyut geçiş başında bir kez yazılıyor; (2) derinlik sırasının CSS değişkeniyle (`--sira`) yazılması, kutu içeriğinin tamamının stilini yeniden hesaplatıyordu → `z-index` doğrudan yazılıyor. Paralel testler kare sürelerini şişirdiği için ölçüm ayrı `perf` projesinde, e2e bittikten sonra çalışır.
- **Kapanma:** Hazır bakışlarda (Önden, Eğik, Yandan; 1440×900 ve 1280×720) hiçbir sembolün kapanmadığı tarayıcı testiyle doğrulanıyor. "Yandan" bakış 0,72 rad ile sınırlı; daha büyük açıda s-bloğu sütunları birbirini kapatıyor. Kutular bakış açısıyla orantılı küçülür.
- **Bilinen küçük kusur:** 1280×720 eğik bakışta f-bloğunun en uzak kutularının (La–Ac) kenarları 1–2 px değiyor; semboller okunuyor.
- **Denetim:** R1 (plan) ve R3 (görsel) bu aşamada yapılmadı.
