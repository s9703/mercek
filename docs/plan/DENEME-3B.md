# 3B deneme — Kuantum kulesi

Bu belge, kalıcı belgeler (PRODUCT, AGENTS, DESIGN) yeniden yazılmadan önce yapılacak **atılabilir** deneme içindir. Deneme bitince kullanıcı ekranda bakıp karar verir; ancak ondan sonra belgeler 3B yönüne göre güncellenir.

## Kullanıcı kararları (2026-12-04)

- Klasik periyodik tablo **varsayılan değildir**; yalnızca kullanıcı isterse açılan bir görünüm olarak kalır.
- 3B onaylandı; ileride fikir değişebilir, bu yüzden deneme ana uygulamayı bozmaz.
- İlk sürümde tek 3B düzen: **Kuantum kulesi**. Sarmal, Özellik arazisi ve Veri uzayları için karar sonraya bırakıldı.
- Varsayılan açılış düzeni şimdilik Kuantum kulesi (kullanıcı Sarmal ile arasında kararsız; değişebilir).
- Görsel yön (C / A′) ve font kararı bu denemeden sonra, iki yön 3B düzen üzerinde gösterilerek verilir.

## Belgelerle bilinçli çelişki

`AGENTS.md` §3.1 ("3B / WebGL yok"), §3.3 (`{x, y}` konum), §3.5 (1–4 mercek adları) ve `PRODUCT.md` (Klasik varsayılan, v2'de "3B herhangi bir şey") bu deneme için geçersizdir. Kullanıcı talimatı önceliklidir (`AGENTS.md` başı). Deneme onaylanırsa bu bölümler yeniden yazılır.

Eski kuralın arkasındaki kaygılar gerçektir ve denemede ölçülmelidir: 3B'de öndeki kutular arkadakileri kapatabilir, perspektif boyutları yanıltabilir, metin bulanıklaşabilir, klavye ve ekran okuyucu bozulabilir, düzen "gösteriş" gibi durabilir. Üçüncü boyut yalnızca gerçek bir bilgiyi kodladığı için haklıdır.

## Kuantum kulesinin bilimsel tanımı

Temel: Janet'in sol basamak düzeni (1928) ve onun blokları ayrı katmanlara ayıran 3B türevi ADOMAH (Tsimmerman 2006). Her element, Madelung (n+l) doldurma sırasındaki **ayırt edici elektronuna** göre yerleşir:

| Eksen | Anlamı | Değerler |
|---|---|---|
| Dikey | Satır, n+l | 1–8 (Janet'te periyotlar çift çift) |
| Derinlik | Blok, açısal kuantum sayısı l | s = 0 (önde), p = 1, d = 2, f = 3 (arkada) |
| Yatay | Alt kabuktaki sıra (k) | 1 … 2(2l+1): s 2, p 6, d 10, f 14 |

İki yatay yerleşim denendi (URL: `?kule=ortali`):

- **Janet yerleşimi (varsayılan):** Bloklar Janet sütunlarında yan yana (soldan f, d, p, s). Önden bakınca Janet tablosu görünür; döndürünce blokların ayrı düzlemlerde olduğu ortaya çıkar. Hiçbir kutu başka kutuyu kapatmaz.
- **Ortalanmış yerleşim (ADOMAH benzeri):** Her blok kendi düzleminde ortalanır; gerçek bir kule biçimi ve güçlü 3B etkisi verir, ama öndeki bloklar arkadakilerin çoğunu kapatır.

**Veri dürüstlüğü:**

- Konum **ideal Madelung sırasıyla** hesaplanır. 20 elementin gerçek temel durum dizilimi bu sıradan sapar: Cr, Cu, Nb, Mo, Ru, Rh, Pd, Ag, La, Ce, Gd, Pt, Au, Ac, Th, Pa, U, Np, Cm, Lr (`elements.json` ile hesaplandı, 2026-12-04). Bu elementler işaretlenir ve gerçek dizilimleri gösterilir; konum "ideal dolum sırası" diye açıkça etiketlenir.
- Konum, mevcut `layouts.json` → `janet` düzeninden türetilebilir: `col` 0–13 f, 14–23 d, 24–29 p, 30–31 s; `n_plus_l` satırdır. Yeni veri uydurulmaz.
- **Ad çakışması:** Veride `z` atom numarasıdır. 3B derinlik koordinatına `z` adı **verilmez** (ör. `depth`).

## Teknik yaklaşım (deneme için)

- Ana uygulamaya dokunulmaz; ayrı bir Vite giriş sayfasında (`deneme-3b.html` + `src/deneme/`) yapılır. Atılması kolay olmalıdır.
- WebGL yok: 118 element yine **HTML kutusudur**. Döndürme ve perspektif küçük bir JS izdüşüm fonksiyonuyla hesaplanır; kutular `translate3d` + ölçek ile yerleşir, derinliğe göre sıralanır, metin keskin kalır. Kılavuz çizgileri aynı izdüşümle SVG'de çizilir.
- Fare/dokunmayla sürükleyerek döndürme; sabit kamera açıları (önden, eğik, yandan) düğmeyle.
- Kule ↔ Klasik geçişi (yay animasyonu) denenir: elementlerin akışı ve hangilerinin birlikte gittiği görülmelidir.
- Ok tuşları ve odak çalışmalı; 3B'de "komşu" kavramı (aynı katmanda yan/üst-alt, katmanlar arası) denemede tanımlanır.

## Denemenin cevaplaması gereken sorular

1. 1440×900 ve 1280×720'de 118 kutunun sembolü okunuyor mu? Kapanma ne kadar?
2. Döndürme ve geçiş orta seviye dizüstünde akıcı mı (60 fps hedefi)?
3. Öğrenci için ilk bakışta anlaşılır mı, yoksa açıklama mı gerekir?
4. Koyu (C) ve açık (A′) zeminde derinlik nasıl duruyor? (Yön kararının girdisi.)

## Çıktı

- Çalışan deneme sayfası, `docs/shots/deneme-3b/` altında birkaç ekran görüntüsü (önden, eğik, geçiş anı; C ve A′).
- Kullanıcıya kısa rapor ve karar soruları. Belgeler bu aşamada değiştirilmez.

## Sonuç (2026-12-04)

Deneme sayfası (`deneme-3b.html`, `src/deneme/`) Aşama 3'te ana uygulamaya taşındıktan sonra silindi; aşağıdaki adresler artık çalışmaz. Kalıcı dosyalar: `src/lenses/tower.ts`, `src/stage/projection.ts`, `src/lib/spring.ts`; testler `tests/unit/tower.test.ts`, `tests/e2e/deneme-3b.spec.ts`, `tests/shots/deneme-3b.spec.ts`. Açmak için `npm run dev` → `http://localhost:5173/deneme-3b.html` (`?derinlik=teknik`, `?bakis=onden|yandan`, `?duzen=klasik`, `?kule=ortali`).

1. **Okunaklılık:** Janet yerleşiminde 1440×900'de kutular ~36–40 px; sembol ve atom numarası okunuyor, adlar sığmadığı için gizli (32 sütunlu Klasik ile aynı). Kapanma yok. Ortalanmış yerleşimde kutular büyük (~90 px) ama elementlerin çoğu kapanıyor.
2. **Akıcılık:** GPU'suz başsız Chromium'da geçiş sırasında karelerin ~%95'i 60 fps bütçesinde; yalnızca geçişin ilk 1–2 karesi gecikiyor. İlk sürümde her karede kutu boyutu değiştiği için ~%25 kare gecikiyordu; düzeltildi (boyut geçiş başında bir kez yazılıyor).
3. **Anlaşılırlık:** Eğik bakış "yana yatırılmış Janet tablosu" gibi duruyor; 3B hissi ılımlı. Önden bakış Janet tablosu, yandan bakış blokların basamaklarını gösteriyor. "Tablo, sistemin bir izdüşümüdür" fikri önden ↔ eğik geçişte doğrudan görülüyor.
4. **Yön:** C ve A′ ikisinde de derinlik okunuyordu; A′ görüntüsü yön kararından sonra silindi.

**Kullanıcı kararları (2026-12-04):** Janet yerleşimi; yön C (koyu); Atkinson Hyperlegible Next; ad "Kuantum kulesi" korunur; Özellik uzayı ve Benzerlik haritası v1'de 2B kalır. Belgeler buna göre yeniden yazıldı; ana uygulamaya taşıma Aşama 3'te.
