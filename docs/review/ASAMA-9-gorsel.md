# Denetim — Aşama 9 — görsel

Model ve ayar: Claude Opus 5.5 (Claude Code, bağımsız denetim bağlamı; R3 görsel denetim)   Tarih: 2026-12-13

**Kapsam.** Yayın (v1.0) öncesi görsel denetim. Aşama 7 görsel denetiminden bu yana gelen her şey ve genel görünüm incelendi: Derinlik ayarının kaldırılması, 5. mercek Kimyasal hatlar, karşılaştırma paneli (Shift + tık), köprüler, 3B Özellik uzayı, mobil arayüz (≤ 860 px: üst çubuk, alt çubuk, Seçenek ve Katman sayfaları, inceleme alt sayfası), geçiş özeti, Yöntem sayfasındaki komşuluk uyumu tablosu, Hakkında, alt çubuk ve açılır paneller, inceleme paneli, kutu içi değer (DESIGN.md §6.1), açık tema, klavye odağı, `prefers-reduced-motion`. DESIGN.md §9 ve AGENTS.md §6 yasakları tek tek karşılaştırıldı.

**Ortam ve yöntem.** Canlı sunucu `http://localhost:5174`, Playwright ile Chromium (`/opt/pw-browsers/chromium`). Masaüstü 1440×900 ve 1280×720; gerekli yerlerde 1920, 1536, 1366, 1280×800, 1024 ve 900 px. Mobil 390×844 ve 360×740 (`isMobile`, dokunmatik, DPR 2–3). Koyu ve açık tema. Ölçümler DOM'dan alındı (`getBoundingClientRect`, `getComputedStyle`, `scrollWidth`/`clientWidth`). "Etkin boyut", yazı boyutunun kutunun ekrandaki ölçeğiyle çarpımıdır, yani gözün gördüğü piksel boyutudur.

**Çalışma ağacı.** Denetim sırasında HEAD `144bd1d` idi; inşa rolünün commit edilmemiş değişiklikleri de çalışma ağacındaydı (yaklaşık 28 dosya: `src/i18n/tr.ts`, `src/stage/Stage.tsx`, `src/stage/ElementTile.tsx`, `src/lenses/tower.ts`, `src/lenses/lines.ts`, `src/App.tsx` vb.). Satır numaraları bu ağaca göredir. Uygulama bir süre bu değişiklikler yüzünden açılmadı (`Cannot read properties of undefined (reading 'tower')`). Ölçümlere 118 kutu ve sıfır sayfa hatası görüldükten sonra devam edildi.

**Kanıt dosyaları.** Ekran görüntüleri ve ölçüm betikleri geçici klasördedir: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/`. Bu klasör silinebileceği için her maddede durumu yeniden üreten adres de verildi.

**R4 ile ilişki.** `docs/review/ASAMA-9-turkce.md` içindeki maddeler (Hakkında övgü dili, pusuladaki "k", Tahminler anahtarı, eksi işareti vb.) burada tekrarlanmadı. R4'ün R3'e devrettiği iki madde M7 ve M8'dedir.

### Geçen kontroller (bulgu yok)

- **Klavye odağı:** Tab ile gezilen her denetimde 2 px `--odak` halkası görünüyor (koyu temada #E7E6E3, açıkta #1C1B18). Fareyle tıklayınca halka çıkmıyor. Kanıt: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/tab-koyu-ana-12.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/tab-acik-ana-12.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/tab-koyu-klasik-20.png`.
- **`prefers-reduced-motion`:** Kutular yaklaşık 99 ms'de son konumdadır (anında değişim). Çekmece ve alt sayfa animasyonları kapalı.
- **Geçiş süreleri:** Kutuların yolun %95'ine varış süresinin ortancası 444–592 ms, en geç varış 582–675 ms. DESIGN.md §7 aralığına uyuyor (sıçrama için bkz. Ö8).
- **Aşama 7'den açık kalan madde kapandı:** "Klasik + özellik, 1280 px'te üst satırdaki değer kırpılıyor": 1440 ve 1280 px'te kırpılan değer 0/118.
- **Kontrast (WCAG AA):** Görünüm alanındaki, opaklığı ≥ 0,95 olan bütün HTML metin düğümleri ölçüldü. Sayfalar: `/`, `/?mercek=klasik&el=Fe` (610 öğe), `/?mercek=ozellik`, `/yontem`, `/hakkinda`; iki tema. Başarısız öğe: 0. SVG metinleri (pusula, eksenler, üçgen) bu ölçüme girmedi.
- **İnceleme paneli:** Genişlik 320 px. Bölümler `aria-expanded` ile katlanabiliyor (Elektron dizilimi, Orbital kutuları, Komşular, Temel özellikler).
- **Yöntem, komşuluk uyumu tablosu:** Rakamlar sağa hizalı ve eşit genişlikte, yalnızca yatay `--cizgi` çizgileri var, tablo başlığı mevcut. 390 px'te yatay kaydırma çıkıyor (514 / 358 px); dar ekranda beklenen davranış. Kanıt: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/matris-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/matris-390.png`.
- **Açık tema:** Ana sayfa, beş mercek, Yöntem ve Hakkında tutarlı. Kanıt: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/acik-ana-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/acik-klasik-fe-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/acik-hakkinda-1440.png`.
- **Renk açılır paneli:** 900–1440 px'te görünüm alanının içinde kalıyor, gölgesi yok (ör. 1440 px'te x = 919–1431). Kanıt: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/pop-renk-kule-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/pop-renk-ozellik-900.png`.
- **Geçiş özeti:** Beş geçişin hepsinde düzgün. Kanıt: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/ozet-klasik-kule-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/ozet-hatlar-klasik-1280.png`.
- **Kısayol listesi:** Renksiz, iki sütun, ince çerçeve. Gölgesi Ö6'da. Kanıt: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/kisayol-1440.png`.
- **Hakkında'daki "Belgelenmiş kaynak 19":** `src/data/sources.json` içindeki kayıt sayısıyla (19) aynı; uydurma sayı değil.
- **impeccable (canlı):** `/`, `/yontem`, `/?mercek=klasik&el=Fe` ve `/hakkinda` sayfalarında yalnızca `monotonous-spacing` çıktı; DESIGN.md §10'da istisna olarak kabul edilmiş. Uyarı düzeyinde üç bulgu var: `flat-type-hierarchy` (Yöntem, Klasik), `straggler` ve Hakkında'da `repeating-stripes-gradient`. Sonuncusu taralı kutu, yani veri durumunu kodluyor; kabul edilebilir. Çıktılar: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/imp-*.txt`.

## Kritik (düzeltilmeden ilerlenmez)

**K1. Kuantum kulesinde %210 ve üstü yakınlaştırmada kutu içeriği kutudan taşıyor**
- **Sorun:** Yakınlaştırma %210'a çıkınca kulede kutu yazıları kutuya sığmıyor. Semboller kutudan dışarı taşıyor, değerler "2…" diye kesiliyor, adlar görünmüyor. Anomali işaretinin noktalı alt çizgisi alttaki kutunun üstüne biniyor. Neden şu: kutunun CSS genişliği küçük kalıyor (29 px) ve yalnızca `scale(2,37)` ile büyütülüyor. Sıkışık düzenden çıkma kararı ise yakınlaştırmayı da hesaba katan etkin boyuta göre veriliyor (29 × 2,37 ≈ 69 px > 49). Sonuçta kutu tam düzene geçiyor (atom numarası, değer, sembol, ad), ama 29 px'lik kutu bu düzeni taşıyamıyor. Diğer dört mercekte aynı yakınlaştırma basamaklarında taşma yok.
- **Kanıt:** Ölçüm, 1440×900: %210'da görünen 82/82 kutuda sembol taşıyor ve 80'inde değer kısalmış; %268'de 71/71, %344'te 54/54. 1280×720'de oranlar aynı (%210'da 82/82, %268'de 71/71). %164 sorunsuz. Kod: `src/stage/Stage.tsx:597–608` (`syncDetailThresholds`; `COMPACT_ENTER = 45`, `COMPACT_EXIT = 49`, `:138–139`), `src/stage/ElementTile.module.css:167–212` (`.topRow`, `.z`, `.metric`, `.symbol`, `.name`). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/zoom3-kule-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/zoom3-kule-1440-crop.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/zoom-kule-1440.png` (%400). Sorunsuz %164: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/zoom2-kule-1440.png`. Yeniden üretme: `/` adresinde sağ üstteki "+" ile %210'a çıkmak.
- **Öneri:** Sıkışık ↔ tam düzen kararı kutunun yakınlaştırmasız CSS boyutuna göre verilmeli. Tam düzen isteniyorsa, yakınlaştırma bitince kutunun CSS boyutu bir kez yeniden yazılmalı (AGENTS.md §3.3 buna izin veriyor). Bunu korumak için bir e2e testi eklenebilir: her mercekte, her yakınlaştırma basamağında `.symbol` ve `.metric` için `scrollWidth > clientWidth` olan öğe sayısı 0 olmalı.

**K2. Klasik + inceleme paneli, 1440×900: bütün element adlarının alt uzantıları kesik**
- **Sorun:** Ana hedef çözünürlükte, Klasik'te bir element seçilince kutular 48×48 px'e iniyor. Ad satırı bu kutuya sığmıyor ve g, j, y, ş, ç harflerinin alt uzantıları kesiliyor. Örnekler: "Hidrojen" "Hidroien", "Lityum" "Litvum", "Sodyum" "Sodvum" gibi okunuyor. DESIGN.md §6.1 eşiğine göre ad ancak "48 px'ten dar" kutuda düşüyor; tam 48 px'te ad kalıyor ama satır yüksekliği yetmiyor.
- **Kanıt:** Ölçüm: kutu 48×48 px; `.name` için `clientHeight` 9 px, `scrollHeight` 13 px; 118/118 kutuda. Karşılaştırma için panel açıkken: 1920 px'te kutu 71 px, kesik 0; 1536 px'te kutu 52 px, kesik 0; 1366 ve 1280 px'te ad doğru biçimde düşüyor. Kod: `src/stage/ElementTile.module.css:204–212` (`.name`: `overflow: hidden`, `line-height: 1.1`). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/desc-klasik-fe-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/klasik-fe-1440.png`. Yeniden üretme: 1440×900'de `/?mercek=klasik&el=Fe`.
- **Öneri:** Adın düşme eşiği, ad satırının gerçekten sığdığı yüksekliğe göre belirlenmeli (ör. 48 px'te de düşsün ya da gereken yükseklik hesaplansın). Ya da ad satırının yüksekliği ve iç boşluğu, alt uzantılar sığacak biçimde ayarlanmalı. Test: görünen `.name` öğelerinde `scrollHeight ≤ clientHeight`.

**K3. Mobilde (390 ve 360 px) Özellik, Benzerlik, Hatlar ve Klasik mercek yazıları okunamıyor**
- **Sorun:** `docs/plan/ASAMA-9.md:22` ve `:48` yalnızca **telefonda kule yerleşimini** v1 sonrasına bırakıyor. Diğer dört mercek kapsamda ama telefonda kutu yazıları okunamayacak kadar küçük ya da kesik. DESIGN.md:185 kuralı açık: "Hiçbir yazı 11 px'in altına inmez." Aynı nedenle kutular dokunma hedefi olarak da çok küçük.
- **Kanıt:** Etkin sembol boyutu, 390×844: Özellik 3,2 px, Benzerlik 3,5 px, Hatlar 4,1 px, Klasik 11,4 px. Bilgi için ertelenmiş kule: en küçük 7,0 px, ortanca 8,4 px; 118 kutunun 111'inde 11 px'in altında. 360×740: Özellik 2,9, Benzerlik 3,2, Hatlar 3,7, Klasik 10,4, kule 6,3 px. Diğer sorunlar:
  - Klasik, 390 px: 76/118 sembol 15,7 px'lik kutudan taşıyor; Mn, Md, Mc, Am ve Cm kesik görünüyor ("Md", "Mc" gibi okunuyor). Yer tutucular "57–71" (33,6 px gerekiyor) ve "89–103" (40,6 px gerekiyor) "7–7" ve "9–1(" diye kırpılıyor.
  - Hatlar, 390 px: 10 hat etiketinin hepsi ekranın sol kenarının dışında kalıyor (−77 px'e kadar).
  - Özellik, 390 px: x ekseni başlığı "250" bölme etiketinin üstüne biniyor.
  - Dokunma hedefleri: varsayılan kulede kutular 390 px'te 11×11 – 16×16 px, 360 px'te 10×10 – 15×15 px.

  Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-ozellik.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-benzerlik.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-hatlar.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-klasik.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-klasik-crop-390.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-klasik-crop-360.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-ana.png`. Yeniden üretme: 390×844 mobil öykünmede `/?mercek=ozellik`, `/?mercek=benzerlik`, `/?mercek=hatlar`, `/?mercek=klasik`.
- **Öneri:** Mobil için bir taban kutu boyutu belirlenmeli: sembolün etkin boyutu ≥ 11 px ve dokunma hedefi ≥ 24 px olmalı. Sahne bu boyutla açılmalı ve gerekirse kaydırılarak gezilmeli. Bu bir tasarım kararı gerektiriyorsa (kule maddesinde olduğu gibi), dört mercek için de karar açıkça `docs/plan/ASAMA-9.md` içine yazılmalı. O durumda bu madde "ertelendi" yanıtıyla kapatılabilir; ama yayında telefonda bu dört merceğin okunamadığı bilinerek kapatılmalı. Klasik'teki "57–71" ve "89–103" yer tutucuları ile Hatlar etiketlerinin taşması, karardan bağımsız olarak düzeltilebilir.

**K4. Bütün açılır listeler (`<select>`) Arial ile çiziliyor**
- **Sorun:** Arial, DESIGN.md §4 ve AGENTS.md §6'da yasaklı. Genel stil yalnızca `button` ve `input` öğelerine fontu devrettiriyor; `select` bu kurala girmediği için tarayıcının varsayılan fontuyla çiziliyor.
- **Kanıt:** `src/styles/global.css:35–37` (`button, input { font-family: inherit; … }`). `src/controls/ColorPanel.module.css:121–130` (`.select` font ailesi tanımlamıyor). Ölçüm: görünen dört listenin hepsinde `getComputedStyle(select).fontFamily` = `Arial`: X ekseni ve Y ekseni (Özellik uzayı), Hat filtresi (Kimyasal hatlar), Renklendirilen özellik (Renk paneli). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/pop-renk-ozellik-klasik-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/ozellik-1440.png`.
- **Öneri:** `src/styles/global.css` içinde seçici `button, input, select, textarea` olarak genişletilmeli.

## Önemli

**Ö1. "Gösterilen değer: …" yazısı, kutularda değer görünmeyen mercekte de duruyor**
- **Sorun:** Mercek açıklamasında "Gösterilen değer: Pauling elektronegatifliği" satırı kulede (Eğik, Önden, Yandan) ve Kimyasal hatlar'da da çıkıyor. Oysa bu merceklerde hiçbir kutuda değer görünmüyor. Kullanıcı ekranda olmayan bir değeri arıyor.
- **Kanıt:** `src/controls/LensCaption.tsx:63–67`: satır, `lens === 'tower' || 'classic' || 'lines'` koşuluyla, kutuda değerin görünüp görünmediğine bakılmadan basılıyor. Ölçüm: değer gösteren kutu sayısı kulede 0/118, Hatlar'da 0/118 (%400 yakınlaştırmada bile 0), Klasik'te 118/118. Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/ana-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/hatlar-1440.png`.
- **Öneri:** Satır yalnızca kutularda değer gerçekten görünürken gösterilmeli; bu, sahnenin sıkışık düzen durumuna bağlanabilir. Değerin yakınlaştırınca çıktığı mercekte bunu söyleyen ayrı bir `tr.ts` metni kullanılabilir.

**Ö2. 11 px altındaki işlevsel yazılar (sahne dışı ve panel açıkken sahne)**
- **Sorun:** DESIGN.md:145 "bütün işlevsel metinler ≥ 11 px" diyor, DESIGN.md:185 "Hiçbir yazı 11 px'in altına inmez" diyor. Aşağıdaki yazılar bu sınırın altında.
- **Kanıt:**
  - (a) Pusula eksen yazıları `font-size: 9px` (`src/stage/ViewportHud.module.css:61`); sıkışık etiket de 9 px (`:178`).
  - (b) Karşılaştırma panelindeki Van Arkel–Ketelaar üçgeni yazıları sabit 10,5 ve 9,5 px (`src/inspector/ComparePanel.module.css:117, 123, 132, 148`). SVG ölçeklendiği için masaüstünde ekranda 8,6–9,5 px ölçüldü (mobilde 10,8–11,9 px). Kanıt: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/tri-crop.png`.
  - (c) Panel açıkken sahne kutularındaki etkin sembol boyutu (en küçük; kaç kutunun 11 px'in altında kaldığı parantezde):
    - 1280×720: Özellik + panel 8,3 px (118/118), Hatlar + panel 10,5 px (118/118), Kule Yandan + panel 10,3 px (68/118), Kule Eğik + panel 10,2 px (24/118).
    - 1024 px: Özellik + panel 5,8 px.
  - (d) Kule, Üstten bakış: panelsiz 1280 px'te 9,2 px (110/118), 1440 px'te 10,5 px (38/118); panel açıkken 1280 px'te 6,5 px.

  Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/ozellik-na-1280.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/ustten-1280.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/ustten-1280-crop.png`.
- **Öneri:** Pusula ve üçgen yazıları `--yazi-2xs` jetonuna bağlanmalı; üçgen için SVG ölçeklense de ekrandaki boyut ≥ 11 px kalmalı (ör. `viewBox` küçültülmeden HTML etiket). Sahne için K3'teki taban kutu boyutu mekanizması masaüstünde panel açıkken de uygulanmalı ya da DESIGN.md:185 kuralı gerçekçi sınırla yeniden yazılmalı.

**Ö3. Klasik'te adlar yaygın biçimde üç noktayla kısalıyor**
- **Sorun:** Klasik, Mercek'in "tanıdık" karşılaştırma görünümü. Ama yaygın ekran boyutlarında adların önemli bir kısmı yarım görünüyor ("Magnezyu…", "Potasyu…").
- **Kanıt:** Ölçüm (`.name` öğesinde `scrollWidth > clientWidth`): 1440×900'de 13/118, 1366'da 28, 1280×800'de 35, 1280×720'de 46, 1536 + panel 50, 1440 + panel 62, 1920 px 32 sütunda 61. Ekran görüntüsü: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/klasik-1280.png`.
- **Öneri:** Ad satırının yazı boyutu kutu genişliğine göre küçülmeli (en az 11 px); en uzun Türkçe ad da sığmıyorsa o boyutta bütün adlar düşmeli. Böylece aynı tabloda bazı adlar tam, bazıları yarım görünmez.

**Ö4. Karşılaştırma tablosunun "Fark (Δ)" sütunu kaydırmadan görünmüyor**
- **Sorun:** Karşılaştırmanın asıl çıktısı fark sütunu, ama 320 px'lik panelde tablo yatay taşıyor. Fark sütunu ancak tablo yana kaydırılınca görünüyor. Kaydırma çubuğu da ilk bakışta fark edilmiyor.
- **Kanıt:** Ölçüm: tablo kabında `clientWidth` 287 px, `scrollWidth` 339 px (1440 ve 1920 px'te aynı; panel genişliği sabit). `src/inspector/ComparePanel.module.css:152–165` (`.tableWrap` `overflow-x: auto`; `.table` `min-width: 280px`). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/karsilastir-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/karsilastir-1440-kaydir1.png`. Yeniden üretme: `/?mercek=klasik&el=Na`, ardından Shift + tık ile Cl.
- **Öneri:** Tablo 287 px'e sığmalı. Birimler sütun başlığına ya da özellik adının altına alınabilir, tekrar eden "eV", "pm" gibi birimler hücrelerden çıkarılabilir. Ya da her özellik iki satıra bölünebilir (üstte ad, altta iki değer ve fark).

**Ö5. Kimyasal hatlar + panel: hat etiketleri sol kenarda kesiliyor**
- **Sorun:** Panel açılınca sahne yeniden sığdırılıyor ama hat etiketlerinin genişliği hesaba katılmıyor.
- **Kanıt:** Ölçüm (etiketin sol kenarı): 1280×720'de "Toprak alkali metaller" −1 px, "Geçiş sonrası metaller" −4 px; 1024 px'te −20 ve −24 px. Ekran görüntüsü: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/hatlar-na-1280.png`. Yeniden üretme: 1280×720'de `/?mercek=hatlar&el=Na`.
- **Öneri:** Sığdırma hesabına hat etiketlerinin ölçülen genişliği sol kenar payı olarak eklenmeli.

**Ö6. Kutu ve inceleme çekmecesi dışındaki öğelerde gölge var**
- **Sorun:** DESIGN.md:152: "Başka hiçbir öğede gölge yoktur." Gölge yalnızca kutularda (`--golge-kutu`) ve inceleme çekmecesinde (`--golge-cekmece`) olmalı. Ayrıca bir değer jeton yerine doğrudan koda yazılmış (AGENTS.md §2 kural 4).
- **Kanıt:**
  - `src/controls/MobileBottomDock.module.css:19`: `box-shadow: 0 -8px 24px color-mix(in oklab, var(--zemin) 45%, transparent)`. Doğrudan yazılmış değer.
  - `src/controls/MobileTopBar.module.css:149` (arama sonuçları listesi) ve `:227` (menü paneli): `--golge-kutu`.
  - `src/stage/Stage.module.css:227` (karşılaştırma seçim şeridi): `--golge-kutu`.
  - `src/stage/HoverProbe.module.css:92` (dokunmatik ipucu): `--golge-kutu`.
  - `src/controls/ShortcutsDialog.module.css:22` (kısayol listesi): `--golge-cekmece`.

  Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/kisayol-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-menu.png`.
- **Öneri:** Bu gölgeler kaldırılmalı; ayırma görevini `--cizgi-guclu` çerçeve üstlenebilir. Gölge isteniyorsa DESIGN.md §5'e gerekçeli istisna olarak yazılmalı ve `MobileBottomDock` değeri bir jetona taşınmalı.

**Ö7. Mobil inceleme alt sayfası yükseklik animasyonu kullanıyor; süreler doğrudan yazılmış**
- **Sorun:** AGENTS.md §3.3 ve DESIGN.md §7 yalnızca `transform` ve `opacity` animasyonuna izin veriyor; süreler jetonlardan gelmeli. Alt sayfa ise yarı açık ↔ tam açık geçişinde `height` animasyonu yapıyor. 240 ms de jeton olmayan bir süre.
- **Kanıt:** `src/inspector/Inspector.module.css:514–516` (`transition: height 240ms var(--egri-yavaslayan), transform 220ms var(--egri-yavaslayan);`). Hareketi azaltma tercihinde kapanıyor (`:683–688`); bu kısım doğru.
- **Öneri:** İki durak `transform: translateY(…)` ile yapılmalı (sabit yükseklikli sayfa aşağı kaydırılır); süre `--hareket-cekmece` olmalı.

**Ö8. Klasik → Kuantum kulesi geçişinde ekranda sıçrama (hedefi geçip geri dönme)**
- **Sorun:** DESIGN.md §7 ve AGENTS.md §3.4 sıçramayı yasaklıyor. Ekran koordinatlarında birçok kutu hedefini geçip geri dönüyor.
- **Kanıt:** Her animasyon karesinde ekran konumu ölçüldü (başsız Chromium):
  - Fe: x 623 → 525 (135. ms) → hedef 592.
  - He: 1324 → 1063 (235. ms) → hedef 1194.
  - La: 272 → 11 (290. ms) → hedef 76.
  - Klasik → kule: 41/118 kutu hedefini 4 px'ten fazla geçiyor, en çok 77 px. Kule → Klasik: 6 kutu, en çok 18 px. Kule → Özellik, Klasik → Benzerlik, kule → Hatlar: 0.
  - Ayrıca ilk 72–85 ms'de hiç hareket yok, ardından tek bir 13 ms'lik karede yaklaşık 97 px sıçrama var. Bu başsız tarayıcıda ölçüldü, **gerçek cihazda doğrulanamadı**.

  Kare dizisi: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/film-klasik-kule.png`. Olası neden (**doğrulanamadı**): Kamera (yaw, pitch, uzaklık) ve dünya koordinatları ayrı ayrı kritik sönümlü gidiyor; ikisinin izdüşümdeki bileşkesi ekranda tek yönlü bir yol çizmiyor.
- **Öneri:** `tests/perf/` altına, geçiş boyunca her kutunun ekran konumunun hedefi geçmediğini (eksen başına tek yönlü ilerlediğini) ölçen bir test eklenmeli. Gerekirse kamera yayı ile konum yayı aynı ilerleme parametresine bağlanmalı.

**Ö9. Hakkında sayfasının açılışı karşılama başlığı (hero) düzeninde**
- **Sorun:** Sayfa başlığı ölçek dışı bir boyutta, altındaki giriş paragrafı da büyük yazıyla basılıyor. Sonuç, DESIGN.md §9'un yasakladığı karşılama başlığı düzeni. Başlık boyutu DESIGN.md §4'teki 1,2 oranlı ölçekte de yok.
- **Kanıt:** `src/pages/AboutPage.module.css:81–88` (`.title`: `calc(var(--yazi-xl) * 1.35)` ≈ 31,1 px). `:99–104` (`.lead`: `--yazi-lg`). Ekran görüntüsü: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/hakkinda-1440.png`. Dil tarafı R4 Ö14'te.
- **Öneri:** Başlık `--yazi-xl`, giriş paragrafı `--yazi-md` olmalı; Yöntem sayfasıyla aynı başlık düzeni kullanılmalı.

**Ö10. Hakkında, Şekil 1: iç içe çerçeveler ve aynı mercek listesinin tekrarı**
- **Sorun:** Çerçeveli şeklin içinde ayrıca çerçeveli ve zeminli bir SVG var. Onun içinde de her biri çerçeveli, ikon ve başlıktan oluşan özdeş satırlar sıralanıyor. Bu, DESIGN.md §9'daki "iç içe kartlar" ve "ikonlu özdeş kart ızgarası" yasaklarına giriyor. Aynı beş mercek hemen ardından "Beş mercek, tek sahne" bölümünde ikonlarla bir kez daha listeleniyor.
- **Kanıt:** `src/pages/AboutPage.module.css:297–304` (`.diagramSvg`: çerçeve + zemin), `:319–323` (`.diagRowBox`). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/sc-hakkinda-03.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/sc-hakkinda-04.png`.
- **Öneri:** İki liste teke indirilmeli. Şeklin iç çerçeveleri ve satır kutuları kaldırılıp yalnızca ince ayraçlar bırakılmalı.

**Ö11. Mobil Katman sayfası kulenin bir kısmını örtüyor; sahne yeniden sığdırılmıyor**
- **Sorun:** Katman sayfası açıkken sahne yukarıdaki boş alana taşınmıyor; kulenin alt kenarı sayfanın altında kalıyor. İnceleme alt sayfasında bu sorun çözülmüş (`docs/DURUM.md:15`), Katman ve Seçenek sayfalarında çözülmemiş.
- **Kanıt:** Ölçüm, 390×844, `/` → Katman: sayfanın üst kenarı y = 482; kutular y = 346–499 aralığında. 3 kutu tamamen, 7 kutu kısmen sayfanın altında. Ekranın üstündeki 0–346 aralığı boş. Ekran görüntüsü: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-katman.png`.
- **Öneri:** İnceleme alt sayfasındaki yeniden sığdırma, Katman ve Seçenek sayfaları için de uygulanmalı.

**Ö12. Mobil mercek şeridinde etkin mercek görünmüyor**
- **Sorun:** Mercek şeridi yatay kaydırılıyor ve kaydırma çubuğu gizli. Sayfa Klasik ya da Hatlar ile açılınca etkin düğme görünür alanın dışında kalıyor. Kullanıcı hangi mercekte olduğunu alt çubukta göremiyor ve şeridin kaydırılabildiğine dair bir ipucu yok.
- **Kanıt:** Ölçüm: şerit genişliği 239 px (390 px ekranda) ve 209 px (360 px ekranda); `scrollWidth` 342; açılışta `scrollLeft` 0. Etkin düğmenin görünen oranı: Klasik %28 (390) ve %0 (360), Hatlar %0 (ikisinde de), Benzerlik %100 ve %85. Kod: `src/controls/MobileBottomDock.module.css:106–120` (`overflow-x: auto`, `scrollbar-width: none`). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-klasik.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-hatlar.png`.
- **Öneri:** Mercek değişince ve açılışta etkin düğme görünür alana kaydırılmalı (`scrollIntoView({ inline: 'nearest' })`). Şerit taşıyorsa kenarda kaydırılabildiğini gösteren bir solma eklenebilir (yalnızca `opacity` ve maske; renk eklemeden).

**Ö13. Klasik'te köprü yayları çoğunlukla kutuların altında kalıyor**
- **Sorun:** Köprüler açıkken inceleme panelinde beş köprü listeleniyor, ama sahnede bunlardan pratikte yalnızca biri izlenebiliyor. Yaylar SVG katmanında, kutuların altında (AGENTS.md §3.3). Klasik'te bunlar dolu tablo üzerinden geçtiği için kutuların arkasında kayboluyor.
- **Kanıt:** Ölçüm, `/?mercek=klasik&el=Fe` + Köprüler: her yayda 39 örnek noktanın kaçının bir kutunun altında kaldığı sayıldı. Dört yayda 34, 31, 32 ve 34 nokta (%79–87); yalnızca Si yayında 15 nokta. Kod: `src/stage/Stage.tsx:1825–1835`. Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/kopruler-klasik-fe-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/kopruler-klasik-fe-1440-b.png`.
- **Öneri:** Klasik'te yaylar tablo bloğunun üstünden geçecek kadar yükseltilmeli (tepe noktası tablonun dışında olmalı). Ya da hedef kutular yay dışında bir yolla işaretlenmeli (ör. kutu çerçevesi, komşuluk durumlarında olduğu gibi).

**Ö14. Mobilde Hakkında şekillerinin yazıları 6–7 px'e küçülüyor**
- **Sorun:** Hakkında'daki üç SVG şekli, 390 px'te 358 px genişliğe ölçekleniyor ve içindeki yazılar da onlarla birlikte küçülüyor. 1440 px'te bütün şekil yazıları ≥ 11 px; sorun yalnızca dar ekranda var.
- **Kanıt:** Ölçüm, 390×844, `/hakkinda`: 36 SVG yazısı 11 px'in altında. Şekil 1'deki mercek adları ("Kuantum kulesi", "Klasik"…) 7,0 px, ikincil etiketler ("Derinlik (ℓ)", "2B / 3B", "Magpie / Mat2Vec") 5,8 px. Şekil 2'deki blok adları ve He/Be 6,2 px, Şekil 3'teki semboller 7,4 px. Yöntem'de bu sorun yok (0). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-hakkinda-sekil-0.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-hakkinda-sekil-1.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-hakkinda-sekil-2.png`.
- **Öneri:** Dar ekranda şekiller dikey düzene geçmeli ya da yazılar SVG dışında HTML olarak basılmalı. Bir başka seçenek, şeklin yatay kaydırılabilir bir kapta doğal boyutunda kalması.

## Küçük

**M1. `--yazi-2xs` kutu ve eksen etiketleri dışında da kullanılıyor**
- **Sorun:** DESIGN.md:145 bu boyutu yalnızca kutu içi ve eksen etiketlerine ayırıyor. Okunaklılık eşiğinin altında değil (≈ 11,1 px); bu bir kural tutarlılığı sorunu.
- **Kanıt:** `src/inspector/ComparePanel.module.css:163`, `src/inspector/Inspector.module.css:136` (`.bridgeMeta`), `:640` (`.sheetDetentBtn`), `src/inspector/ElectronDiagrams.module.css:35`, `src/controls/CornerControl.module.css:19, 80`, `src/controls/MobileBottomDock.module.css:92`, `src/controls/MobileTopBar.module.css:114, 197, 292`, `src/controls/SearchBar.module.css:41, 82`, `src/controls/ShortcutsDialog.module.css:98`, `src/stage/HoverProbe.module.css:37, 60, 76`, `src/pages/AboutPage.module.css:395, 425, 437, 540, 552, 569`.
- **Öneri:** Bu kullanımlar `--yazi-xs`'e çekilmeli ya da DESIGN.md §4 kuralı "yardımcı küçük etiketler" ifadesiyle genişletilmeli.

**M2. χ̄ işaretinde üst çizgi yanlış yerde; Yunan harfleri yedek fonttan geliyor**
- **Sorun:** "Ortalama (χ̄)" yazısında ve üçgenin eksen başlığında birleşen üst çizgi (U+0304) χ'nin değil ")" işaretinin üstünde görünüyor. Neden şu olabilir: χ (U+03C7) ve Δ, Atkinson alt kümesinde yok ve yedek fonttan geliyor; birleşen işaret ise Atkinson'dan geliyor.
- **Kanıt:** `src/styles/fonts.css:12` ve `:21` (`unicode-range` Latin ve Latin genişletilmiş; U+0370–03FF yok, U+0304 var). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/chi-crop.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/tri-crop.png`.
- **Öneri:** Atkinson'ın Yunan alt kümesi eklenmeli (varsa) ya da χ̄ yerine "ortalama χ" yazılmalı. SVG'de üst çizgi ayrı bir çizgi olarak çizilebilir.

**M3. Mobil Seçenek sayfasında boşta kalan ayraç**
- **Sorun:** Kule seçeneklerinde "Üstten" düğmesinden sonra dikey ayraç alt alta dizilimde tek başına kalıyor.
- **Kanıt:** `src/controls/LensOptions.tsx:47` (`dock.divider`). Ekran görüntüsü: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-secenek.png`.
- **Öneri:** Mobil sayfada ayraç gizlenmeli ya da yatay çizgiye dönüştürülmeli.

**M4. Mobil inceleme alt sayfasında küçük dokunma hedefleri**
- **Kanıt:** Ölçüm, 390×844, `/?el=Fe`: "Önceki element" ve "Sonraki element" 34×30 px, "Tam aç" 50×30 px. Kod: `src/inspector/Inspector.module.css:609–614` (`.sheetStepBtn`), `:632–634` (`.sheetDetentBtn` `min-height: 30px`). Mobil alt çubuktaki diğer düğmeler 38 px yüksekliğinde.
- **Öneri:** Mobilde en az 38–40 px yükseklik; alt çubukla aynı ölçü kullanılmalı.

**M5. Komşu satırının erişilebilir adı birleşik okunuyor: "MnMangan"**
- **Kanıt:** Ölçüm: `/?mercek=klasik&el=Fe` → Komşular bölümündeki düğmenin metni "MnMangan", `aria-label` yok. Ekran okuyucu sembol ile adı tek sözcük olarak okur.
- **Öneri:** Düğmeye `aria-label="Mangan (Mn)"` verilmeli ya da sembol ile ad arasına görünmez bir ayırıcı konmalı. Metin `tr.ts` kalıbından gelmeli.

**M6. `--golge-cekmece` değeri DESIGN.md jeton tablolarında yok**
- **Kanıt:** `src/styles/tokens.css:64` (koyu: `-8px 0 24px rgba(0,0,0,.35)`), `:158` (açık). DESIGN.md:200 jetonu adıyla anıyor, ama §2 ve §2.1 tablolarında `--golge-kutu` dışında gölge satırı yok (DESIGN.md:33, :63).
- **Öneri:** İki tabloya `--golge-cekmece` satırı eklenmeli.

**M7. Mobil kulede blok ve satır etiketleri kutuların altında kalıyor (R4'ten devredildi)**
- **Kanıt:** 390×844, `/`: "f-bloğu (ℓ = 3)" etiketi p-bloğu kutularının, "n + ℓ = 8" etiketi s-bloğu kutularının altında kalıyor. Ekran görüntüsü: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/m-ana.png`. Telefonda kule yerleşimi ertelendiği için (`docs/plan/ASAMA-9.md:22`) küçük madde olarak yazıldı.
- **Öneri:** Kule yerleşimi kararıyla birlikte ele alınmalı. Kısa vadede etiketler sahne dışına sığmıyorsa mobilde gizlenebilir.

**M8. Hakkında: istatistik bandına ve "1-2-3" adımlarına benzeyen bölümler (R4'ten devredildi)**
- **Sorun:** "Mevcut veri tabanının kapsamı" bölümü (118 / 19 / 20 / 4 / 3) DESIGN.md §9'daki istatistik bandına, "01–04" numaralı sütunlar da adım dizisine benziyor. Sayılar gerçek (19 kaynak doğrulandı).
- **Kanıt:** `src/pages/AboutPage.module.css:602–640` (`.factsBlock`, `.factsList`), `:181–186` (`.pillarIndex`). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/sc-hakkinda-05.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/sc-hakkinda-02.png`.
- **Öneri:** Sayılar düz bir cümleye ya da Yöntem'deki gibi küçük bir tabloya alınmalı; sıra numaraları kaldırılmalı.

**M9. Mercek açıklamasının zemini yok; yakınlaştırılan kutular yazıyla üst üste biniyor**
- **Kanıt:** `src/controls/LensCaption.module.css:1–9` (`position: fixed`, `z-index: 40000`, zemin yok). Yakınlaştırınca kutular açıklama metninin altından geçiyor ve iki yazı karışıyor. Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/zoom-kule-1440.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/zoom-hatlar-1440.png`.
- **Öneri:** Açıklamaya `--zemin` rengiyle opak bir zemin verilmeli (gölgesiz). Ya da sahnenin yakınlaştırma alanı açıklamanın altından başlatılmalı.

**M10. Hatlar %400'de büyük kutularda bile adlar kısalıyor**
- **Kanıt:** %400'de "Tekne…", "Lütes…" görünüyor. Kod: `src/stage/ElementTile.module.css:390–401` (`.miniExpanded .z` ve `.miniName`; yazı boyutu kutu yüksekliğine bağlı, alt sınır `max(6px, …)`). 6 px'lik alt sınırın ekrandaki karşılığı ayrıca ölçülmedi (**doğrulanamadı**). Ekran görüntüsü: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/zoom-hatlar-1440.png`.
- **Öneri:** Ad boyutu kutu genişliğine göre de sınırlanmalı; alt sınır DESIGN.md:185'e göre 11 px'in etkin karşılığı olmalı.

**M11. Hakkında, Şekil 4: "Ölçüm" ve "Hesap" örnek kutuları birbirinin aynısı**
- **Sorun:** Şeklin açıklaması değer durumunun kutu biçimiyle gösterildiğini söylüyor; ama Ölçüm ve Hesap örnekleri görsel olarak ayırt edilemiyor (yalnızca alttaki yazı farklı).
- **Kanıt:** `src/pages/AboutPage.module.css:509–536` (yalnızca `estimated` ve `absent` için ayrı stil var). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/sc-hakkinda-04.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/sc-hakkinda-05.png`.
- **Öneri:** Açıklama gerçeğe uydurulmalı: hesap değerinin "hesap" etiketiyle ayrıldığı yazılmalı. Ya da sahnede gerçekten bir fark varsa örnek kutuya o fark yansıtılmalı.

**M12. Pusula eksen yazısı kesiliyor: "Sütun" → "Sütu"**
- **Kanıt:** Ölçüm: 1440 px'te "Sütun" yazısı x = 1390–1414, pusula SVG'si x = 1341–1409 (5 px dışarıda); 390 px'te 370–384 ile 343–381 (3 px dışarıda). Hatlar 3B'de "Sıra" 1 px dışarıda. Eksen ucundaki nokta "S" harfinin üstüne biniyor. Bu yazı commit edilmemiş çalışma ağacındaki yeni pusula metninden geliyor (`src/i18n/tr.ts:254–255`). Ekran görüntüleri: `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/pusula-1440-ana.png`, `/tmp/claude-0/s/702787054760/scratchpad/denetim-gorsel/pusula-390-ana.png`.
- **Öneri:** Pusula SVG'sine yazılar için iç boşluk verilmeli ya da yazı, eksen ucunun dışına göre konumlanmalı. Ö2(a)'daki 9 px yazı boyutu düzeltilince taşma artacağı için ikisi birlikte ele alınmalı.

**M13. Kule blok odak düğmeleri (s, p, d, f) dar**
- **Kanıt:** Ölçüm: 20, 22, 22 ve 18 px genişlik, 28 px yükseklik; düğme merkezleri arasında 23 px var. WCAG 2.2 ölçütü 2.5.8 (en az 24 px hedef ya da aralık) sınırın hemen altında kalıyor. Kod: `src/controls/LensOptions.tsx:57–68`, `src/controls/CornerControl.module.css:46–58` (`.segment`).
- **Öneri:** Tek harfli düğmelere `min-width: 28px`.

## İnşa rolünün yanıtları

Yanıtlayan: inşa rolü (Claude Code), 2026-12-13. Her madde kaynağında yeniden üretildi; düzeltmeler ekran görüntüsü ve DOM ölçümüyle doğrulandı. Gerilemeye karşı yeni Playwright testleri `tests/e2e/readability.spec.ts` içindedir (K1, K2, Ö2b, Ö4, M5, M12, Ö11, Ö12).

**Kritik**

- **K1 — uygulandı.** Sıkışık ↔ tam düzen kararı artık kutunun yakınlaştırmasız CSS boyutuna göre verilir (`syncDetailThresholds(cssTilePx, zoom)`, `src/stage/Stage.tsx`). Yakınlaştırma yalnızca ölçeği büyütür; 29 px'lik kutu tam düzene geçmez. Ölçüm: beş mercekte altı yakınlaştırma basamağında kesilen değer 0, kesilen ad 0. Kulede %100'de Pm, Am ve Cm sembollerinin `scrollWidth` değeri kutudan 2 px fazla, ama `.symbol` kırpmadığı için yazı tam görünüyor (ekran görüntüsüyle doğrulandı).
- **K2 — uygulandı.** Sıkışık düzen eşiği 45/49 px'ten 52/55 px'e çıktı (`COMPACT_ENTER`/`COMPACT_EXIT`). Gerekçe: dört satırlı tam düzen (atom numarası, sembol, ad, değer) alt uzantılarla birlikte en az 52 px istiyor. 1440×900'de Klasik + Fe'de kutu 47,9 px; ad düşüyor, kırpılan ad 0. DESIGN.md §6.1 güncellendi.
- **K3 — ertelendi; karardan bağımsız iki parça uygulandı.** Karar `docs/plan/ASAMA-9.md` "Beyin fırtınası ve kararlar" tablosuna ve "Kapsam dışı" bölümüne yazıldı: telefonda beş merceğin yerleşimi (sembol ≥ 11 px, dokunma hedefi ≥ 24 px) v1 sonrasına kaldı. Bu, kule için zaten ertelenmiş kararla aynı türdendir (mercek başına telefon yerleşimi ya da kaydırılabilir sahne). Yayın, telefonda bu merceklerin yakınlaştırmadan okunamadığı bilinerek yapılıyor; yakınlaştırma ve inceleme sayfası telefonda çalışıyor. Şimdi düzeltilenler:
  - Klasik'te "57–71" ve "89–103" yazısı hücreye sığmıyorsa gizlenir; kesikli çerçeve kalır (`Stage.tsx`, kılavuz çiziminde `placeholderText` için genişlik denetimi).
  - Sığdırma, kılavuz yazılarının ekrandaki piksel genişliğini hesaba katar (`computeFit` birimi üç adımda yakınsatır). 390 px'te hat etiketleri artık ekranın içinde. Aynı değişiklik Ö5'i kapatır. Masaüstünde sonuç değişmez, çünkü yazı genişliği için eski dünya birimi alt sınır olarak kalır.
  - Özellik merceğinde 390 px'te x ekseni başlığının "250"ye binmesi telefon yerleşimiyle birlikte ele alınacak.
- **K4 — uygulandı.** `src/styles/global.css`: `button, input, select, textarea { font-family: inherit; }`. Dört listenin hepsi Atkinson Hyperlegible Next ile çiziliyor.

**Önemli**

- **Ö1 — uygulandı.** Sahne, kutularda değer görünüp görünmediğini bildirir (`onTileValuesVisible`). "Gösterilen değer" satırı yalnızca kutularda değer görünürken yazılır (`LensCaption.tsx`, `metricVisible`).
- **Ö2 — (a) ve (b) uygulandı; (c) ve (d) ertelendi.**
  - (a) Pusula yazıları `--yazi-2xs` boyutunda. Masaüstü pusulası 88×76 px'lik bir kutuya genişledi. Eksen adı noktadan dışa doğru yaslanıyor; yana sığmazsa noktanın altına ya da üstüne ortalanıyor (M12 ile birlikte). 38 px'lik mobil pusulada eksen adları gösterilmiyor; altındaki bakış adı `--yazi-2xs` boyutunda.
  - (b) Üçgen `viewBox` genişliği çekmecenin iç genişliğine (288) indi; masaüstünde 1:1 çiziliyor. Bütün yazılar `--yazi-2xs` boyutunda; ölçüm en küçük 11,07 px.
  - (c, d) Panel açıkken ve Üstten bakışta sahne kutularının küçülmesi, 118 kutuyu tek ekrana sığdırma kararının sonucu. Taban kutu boyutu mekanizması K3'teki telefon yerleşimi kararına bağlı; ikisi birlikte ele alınacak. O zamana kadar yakınlaştırma ve büyüteç kullanılabilir.
- **Ö3 — reddedildi.** Bir ad sığmıyor diye bütün adları düşürmek, 1440×900'de 13 adı tamamlamak için 105 tam adı siler. Ad satırı zaten `--yazi-2xs` (11 px) boyutunda; daha fazla küçültülemez. Kısalan adın tamamı kutunun ipucunda, erişilebilir adında, büyüteçte ve inceleme panelinde yazılı. K2 değişikliğinden sonra panel açıkken 1440 px'te Klasik sıkışık düzende; ad hiç yazılmıyor, yarım ad görünmüyor.
- **Ö4 — uygulandı.** Özellik adı tablo grubunun başlık satırında (`<tbody>` içinde `th scope="rowgroup"`), altında iki değer ve fark yer alıyor. Tablo 287 px'e kaydırmasız sığıyor; "Özellik" sütun başlığı ve `tr.compare.propertyCol` kaldırıldı.
- **Ö5 — uygulandı.** K3'teki sığdırma değişikliğiyle. 1440 + panelde "Geçiş sonrası metaller" dahil bütün hat etiketleri tam görünüyor.
- **Ö6 — uygulandı.** Gölge kaldırıldı: mobil alt sayfa, mobil arama sonuçları (yerine alt çizgi), mobil menü, karşılaştırma seçim şeridi, mobil büyüteç, kısayol penceresi. Hepsinde zaten `--cizgi-guclu` çerçeve vardı. Artık gölge yalnızca kutularda ve inceleme çekmecesinde.
- **Ö7 — uygulandı.** `height` geçişi kaldırıldı (zaten `auto` ↔ sabit arasında çalışmıyordu). Yalnızca sürükleme sonrası `transform` döner; süre `--hareket-cekmece`.
- **Ö8 — ertelendi.** Sıçrama, konum yayı, kamera yayı ve sığdırma ölçeğinin aynı anda ilerlemesinden doğuyor: her biri tek başına sıçramasız, ama izdüşümleri ekranda hedefi geçebiliyor. Çözüm geçiş motorunda bir değişiklik istiyor: ekran uzayında ara değerleme ya da kamera ile sığdırmanın birlikte zamanlanması. Bu, yayından hemen önce bütün mercek geçişlerini etkileyecek bir risk. `docs/DURUM.md` bilinen sorunlar listesine yazıldı.
- **Ö9 — uygulandı.** Hakkında başlığı `--yazi-xl`, giriş `--yazi-md`; Yöntem sayfasıyla aynı başlık ölçüsü.
- **Ö10 — uygulandı.** Şekil 1'in dış çerçevesi ve zemini kaldırıldı; mercek satırlarının kutuları yerine ince ayraçlar var. Mercek listesindeki ikonlar (`LensMiniSchematic`) kaldırıldı. Böylece şema yalnızca Şekil 1'de; liste her merceğin neyi gösterip neyi feda ettiğini düz metinle anlatıyor. Liste korundu, çünkü "Mercekte aç" düğmeleri ve ödünleşim cümleleri şekilde yok.
- **Ö11 — uygulandı.** Seçenek ve Katman sayfaları yüksekliklerini bildirir (`MobileBottomDock`, `onSheetHeightChange`). Sahne, inceleme alt sayfasında olduğu gibi kalan alana sığar. Test: Katman açıkken en alttaki kutu sayfanın üstünde.
- **Ö12 — uygulandı.** Mercek değişince etkin düğme şeridin görünen kısmına kaydırılır; sayfa kaydırılmaz.
- **Ö13 — uygulandı (Klasik).** Klasik'te köprü yaylarının tepe noktası ızgaranın üst kenarının 12 px üstüne çıkar; yaylar tablonun boş orta bölgesinden geçer. Fe + Köprüler ölçümünde beş yayın beşi de izlenebiliyor. Hedef kutuya inen son parça hâlâ üstteki birkaç kutunun altından geçiyor; hedefler panel listesinde yazılı.
- **Ö14 — uygulandı.** Hakkında şekilleri 600 px'in altında küçülmez: doğal boyutta (680 ve 640 px) yatay kaydırılabilir bir kapta durur. Kap klavyeyle odaklanabilir. Yazılar ≥ 11 px.

**Küçük**

- **M1 — uygulandı (kural genişletildi).** DESIGN.md §4: `--yazi-2xs` kutu içi, eksen ve şekil etiketlerinde ve yardımcı küçük etiketlerde (durum ve kaynak satırı, kısayol tuşu, bakış adı, tablo başlığı) kullanılabilir; paragraf ve düğme yazısı en az `--yazi-xs`. Mobil "Tam aç" düğmesi `--yazi-xs`'e çıktı.
- **M2 — uygulandı.** χ̄ kaldırıldı: eksen başlığı ve alt satır "Ortalama elektronegatiflik". Δχ birleşen işaret içermediği için yedek fontta doğru çiziliyor.
- **M3 — uygulandı.** Mobil Seçenek sayfasında boş ayraçlar gizleniyor (`.optionsWrap > span[aria-hidden='true']:empty`).
- **M4 — uygulandı.** Önceki/sonraki düğmeleri 40×38 px, "Tam aç" en az 38 px yükseklikte.
- **M5 — uygulandı.** Komşu ve köprü düğmelerinin erişilebilir adı `tr.inspector.elementButtonLabel` kalıbından gelir: "Mangan (Mn)".
- **M6 — uygulandı.** `--golge-cekmece` iki tema tablosuna da eklendi.
- **M7 — uygulandı.** Dar kulede satır etiketleri s-bloğunun sağında tek sütun (ilk satırda "n + ℓ = 1", diğerlerinde yalnızca sayı). Blok etiketleri yalnızca harf; f-bloğunun etiketi bloğun altına yazılır. 390 px'te Eğik ve Önden bakışta çakışma yok. Üstten bakıştaki sıkışma K3 ile birlikte ele alınacak.
- **M8 — uygulandı.** "01–04" sıra numaraları kaldırıldı. Kapsam sayıları zaten etiket ve değer satırlarından oluşan küçük bir listeydi; değerler artık büyük ve kalın yazılmıyor (`--yazi-xs`, 500).
- **M9 — uygulandı.** Mercek açıklamasının zemini `--zemin`. Çerçeve ya da kart yok; yakınlaştırılan kutular yazının altından geçiyor.
- **M10 — ertelendi.** %400'deki genişletilmiş hat kutularında ad boyutu, telefon ve yoğun sahne yerleşimi kararıyla (K3, Ö2c) birlikte ele alınacak. Ad, ipucunda ve panelde tam yazılı.
- **M11 — uygulandı.** Açıklama gerçeğe uyduruldu: ölçüm ve hesap aynı kutuyla çizilir, hesap değeri panelde ve ipucunda "hesap" etiketiyle ayrılır; tahmini ve eksik değerler kutu biçimiyle de ayrılır. Örnek notları da buna göre düzeltildi.
- **M12 — uygulandı.** Ö2(a) ile birlikte. Test: üç eksen adı ≥ 11 px ve pusula kutusunun içinde.
- **M13 — uygulandı.** `.segment` için `min-width: 28px` ve ortalanmış içerik.
