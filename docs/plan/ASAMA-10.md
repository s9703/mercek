# Aşama 10 — Odak, temalar ve komşuluk yolu

## Amaç

Kullanıcının iki isteğini ve bir sürprizi tek aşamada bitirmek: (1) bir element seçilince, ona çizgiyle bağlı elementler dışındaki her şeyin soluklaştığı bir **odak** görünümü; (2) emek verilmiş, her biri bir dünyadan türetilmiş **yeni temalar** ve bunları gösteren bir tema seçicisi; (3) Mercek'in ana fikrini, "düzen değişince komşuluk değişir"i, iki element arasındaki **komşuluk yolu**yla sayıya döken yeni bir karşılaştırma satırı. Kullanıcı planı onaylatmadan başlamamızı istedi (2026-12-14).

## Okunan belgeler

`docs/DURUM.md`, `AGENTS.md`, `DESIGN.md` (§1–§10), `PRODUCT.md` (v1 ve v2 sınırı), `TERIMLER.md`, `src/styles/tokens.css`, `src/stage/Stage.tsx` (çizim döngüsü, derinlik ipucu), `src/stage/ElementTile.*`, `src/lib/neighbors.ts`, `src/inspector/useNeighbors.ts`, `src/lib/theme.ts`, `src/controls/ThemeSwitch.tsx`.

Kullanıcının verdiği üç kaynak (2026-12-14'te okundu; kodları çalıştırılmadı, yalnızca kuralları uygulandı):

- **heydamir/unslop** (CC BY 4.0): Değişiklikten önce beş satırlık yön (ürün, karakter, dünya, an, imza); sırayla dokuz geçiş (boşluk, renk, ikon, metin, yazı, yerleşim, ayrıntı, görsel, hareket); "zenginlik arayüze değil, bir iki içerik anına harcanır"; nötrler dünyaya doğru hafifçe renklenir; şablon testi ("ürün adını değiştirsen ekran yine uyar mı?").
- **erkamyaman/unslop-anything**: Önce kullanıcıyı yavaşlatan şeyler, sonra görünüş; "yeni varsayılan" görünüm listesi (her denetim ince gri çerçeveli kutuda, tek mavi vurgu, her satırda ikon karesi, izlenen büyük harfli etiketler, orta noktalı meta); bir stil marka renginin yerine geçmez; "logoyu kapat, bu ekran başka bir ürünün olabilir mi?" testi.
- **Leonxlnx/taste-skill**: Pazarlama sitesi kurmak için (fotoğraf, kahraman bölümü, gölgelendiriciler); Mercek bir veri aracıdır, bu yüzden yalnızca genel ilkeleri alındı: tek sistem, tek düğme ailesi, tek yarıçap ölçeği, sessiz mikro etkileşimler, azaltılmış harekette her şeyin durması, mor ve lavanta yasağı.

## Yön (unslop'un beş satırı, Mercek için)

- **Ürün:** Aynı 118 elementi farklı merceklerden gösteren, kaynaklı, Türkçe periyodik sistem; lise öğrencisi ve kimya bilen kişi için.
- **Karakter:** ölçülü, kesin, biraz sıcak.
- **Dünya:** optik laboratuvarı ve kimya sınıfı. Temalar bu dünyanın malzemelerinden türer: karanlık ölçüm odası, kâğıt, sınıf tahtası, siyanotip (mavi baskı), projektör ışığı.
- **An:** mercek geçişi ve seçili elementin komşuluk ağı. Renk ve hareket bütçesi buraya harcanır; arayüz geri çekilir.
- **İmza:** komşuluk çizgisi (kalıcı, yeni, kopan). Odak görünümü ve komşuluk yolu bu imzayı güçlendirir; yeni bir süs eklemez.

## Mevcut arayüzün denetimi (üç kaynağın listelerine göre)

Arayüz büyük ölçüde temiz: mor gradyan, parıltı, emoji, rozet, hero, iç içe kart yok; renkler tek kaynaktan; boşluklar ölçekte. Kalan bulgular:

| # | Bulgu | Kaynaktaki karşılığı | Karar |
|---|---|---|---|
| D1 | Sağ üstte beş ayrı çerçeveli kutu yan yana (Hakkında, Yöntem, ?, Koyu/Açık, Element ara): gezinme bağlantıları, yardım, tema ve arama aynı ağırlıkta | "her denetim ince gri çerçeveli kutuda" (yeni varsayılan); "gezinme sessiz kalır" | Hakkında ve Yöntem çerçevesiz metin bağlantısı, `?` küçük tuş başlığı (keycap), tema tek düğme + açılır seçici. Arama kutusu çerçevesini korur (giriş alanıdır). |
| D2 | Tema seçici iki düğmelik bir anahtar; üç ve daha fazla temaya ölçeklenmiyor, temanın ne olduğunu göstermiyor | "her an bir fikir; ekran bu ürüne ait olmalı" | Her temanın kendi token'larıyla çizilmiş küçük önizlemesi ve tek satırlık dünyası olan açılır seçici. |
| D3 | Seçili elementin komşuları çizgiyle gösteriliyor, ama öteki 110+ kutu aynı parlaklıkta: çizgiler kalabalıkta kayboluyor | "her şey vurgulanınca hiçbir şey öne çıkmaz" | Odak görünümü (kullanıcı isteği, G2). |
| D4 | İki tema da aynı yoğunlukta; projeksiyonla ders anlatan öğretmen için açık temanın pastelleri soluk kalıyor | "önce görevi yavaşlatan şey" | Projeksiyon teması (yüksek kontrast, kalın çerçeve). |

Kaynakların önerip **Mercek'e uymadığı için alınmayanlar:** lucide ikon seti (Mercek ikonsuz, metin düğmeli), vurgu rengi (DESIGN.md §3.1: arayüz renksiz), gölgelendirici zeminler ve fotoğraflar (taste-skill pazarlama sayfaları için), fontu değiştirmek (Atkinson Hyperlegible Next kullanıcı kararı).

## Temalar

Her tema bir dünyadan türer; yalnızca renk değil, o dünyanın malzemesine uyan birkaç biçim token'ı da değişir (çerçeve kalınlığı, gölge, köşe). Veri paletlerinin **ton açıları bütün temalarda aynıdır** (alkali metal her temada kiremit, halojen her temada yeşil): kullanıcı tema değiştirince renk dilini yeniden öğrenmez. Açıklık ve doygunluk temaya göre ayarlanır. Bütün değerler bir Vitest testiyle WCAG kontrastına karşı denetlenir.

| Tema | Kod | Dünya | Biçim farkları |
|---|---|---|---|
| Koyu (varsayılan) | `koyu` | Spektrometre odası (mevcut) | Mevcut |
| Kâğıt | `acik` | Gün ışığında mat kâğıt (mevcut) | Mevcut |
| Kara tahta | `tahta` | Sınıf tahtası: koyu yeşilimsi arduvaz, tebeşir beyazı yazı, renkli tebeşir çerçeveler | Gölge yok (tebeşir düz yüzeydedir), 1,5 px çerçeve, dolgular soluk |
| Mavi baskı | `mavi` | Siyanotip: demir tuzlarıyla yapılan, Prusya mavisi zemin üzerinde beyaz çizgili eski kopya baskısı | Gölge yok, köşeler keskin (teknik çizim), ince açık çizgiler |
| Projeksiyon | `projeksiyon` | Sınıftaki projektör ve güçlü ışık | Neredeyse beyaz zemin, doygun dolgular, 2 px çerçeve, kalın komşuluk çizgileri, gölge yok |

## Görevler (her biri tek commit)

- [x] G1: Plan ve denetim (bu dosya) | Dosyalar: `docs/plan/ASAMA-10.md` | Test: —
- [ ] G2: **Odak görünümü.** Seçili element, komşuları (kalıcı, yeni, kopan, çapraz), karşılaştırılan element, köprüler ve komşuluk yolu dışındaki kutular `--opaklik-odak` ile solar; üzerine gelinen solgun kutu okunacak kadar belirir. Alt çubukta ve mobil çubukta "Odak" anahtarı (varsayılan açık); adreste `odak=0`. Derinlik ipucu solgun kutuyu ezmez. Arama ve zaman filtresinin sönük durumu önceliklidir. | Dosyalar: `src/lib/focus.ts`, `src/stage/*`, `src/controls/BottomBar.tsx`, `MobileBottomDock.tsx`, `src/lib/urlState.ts`, `src/i18n/tr.ts`, `tokens.css`, `DESIGN.md` §6.1/§6.6 | Test: Vitest (odak kümesi), Playwright (Fe seçilince solgun kutu sayısı, Esc ile kalkması, anahtar)
- [ ] G3: **Tema altyapısı ve seçici.** `theme.ts` tema kaydı (kod, ad, dünya cümlesi); eski `acik` saklama değeri korunur. Token blokları `[data-tema-onizleme]` ile alt öğelere de uygulanabilir; seçici her temayı kendi token'larıyla küçük bir kule kesiti olarak çizer. Sağ üstteki tema düğmesi ("Tema: Koyu") açılır listeyi açar; ok tuşları, Enter, Esc. `meta theme-color` temaya göre güncellenir. Tema değişimi, destekleyen tarayıcıda 180 ms'lik çapraz solmadır (azaltılmış harekette anında). Hakkında, Yöntem ve mobil üst çubuk aynı seçiciyi kullanır. | Dosyalar: `src/lib/theme.ts`, `src/controls/ThemePicker.*`, `App.tsx`, `MobileTopBar.tsx`, sayfalar, `tr.ts`, `TERIMLER.md` | Test: Vitest (saklama ve geri uyumluluk), Playwright (seçici, klavye, kalıcılık)
- [ ] G4: **Üç yeni tema** (Kara tahta, Mavi baskı, Projeksiyon): bütün nötr, kategori, blok, faz ve sıralı palet token'ları; biçim token'ları (`--kutu-cerceve`, gölgeler, yarıçap, çizgi kalınlığı). Değerler OKLCH'de, ortak ton açılarıyla üretilir. | Dosyalar: `tokens.css`, `DESIGN.md` §2.2–§2.4, §3.2 | Test: Vitest `tests/unit/themes.test.ts` (her temada metin/zemin ≥ 4,5:1, çerçeve/sahne ≥ 3:1, kategori çiftleri ayırt edilebilir), ekran görüntüleri
- [ ] G5: **Sağ üst denetimlerin sadeleşmesi** (D1): Hakkında ve Yöntem çerçevesiz, `?` tuş başlığı; aynı erişilebilir adlar. | Dosyalar: `App.tsx`, ilgili CSS | Test: mevcut e2e
- [ ] G6: **Komşuluk yolu** (sürpriz): İki element karşılaştırılırken (Shift + tık) en kısa komşuluk yolu: komşuluk ağında genişlik öncelikli arama (iki element, birinin komşu listesinde öteki varsa bağlıdır). Karşılaştırma panelinde bu mercekteki yol (sembol düğmeleri) ve **her mercekte adım sayısı** tablosu (Kuantum kulesi, Klasik, Benzerlik haritası, Özellik uzayı, Kimyasal hatlar; yol yoksa "Bağlantı yok"). Sahnede yol kesikli çizgiyle çizilir ve odak kümesine girer. Yeni veri yok: `neighbors.json` ve tarayıcıdaki komşuluk hesabı kullanılır. | Dosyalar: `src/lib/neighborPath.ts`, `ComparePanel.tsx`, `Stage.tsx`, `tr.ts`, `TERIMLER.md`, `DESIGN.md`, Yöntem sayfası | Test: Vitest (bilinen kontrol noktaları; kule ve Klasik'te He farkı; hatlarda aileler arası yol yok), Playwright
- [ ] G7: Kapanış: ekran görüntüleri (yeni temalar dahil), `DESIGN.md`, `TERIMLER.md`, `README.md`, `docs/DURUM.md`; bitti tanımının bütün komutları.

## Kabul kriterleri

- Fe seçilince yalnızca Fe, komşuları ve (varsa) karşılaştırılan element tam opaklıkta; geri kalan kutular DOM'da ve klavyeyle ulaşılabilir. Esc odağı kaldırır. Odak anahtarı kapalıyken görünüm eskisi gibi.
- Beş tema seçicide kendi renkleriyle önizlenir; seçim yenilemeden sonra korunur; eski `mercek-tema=acik` kaydı Kâğıt'a açılır.
- Her temada bütün metin ve çerçeve kontrastları test ediliyor ve geçiyor.
- Na ile Cl karşılaştırılınca panelde her merceğin adım sayısı yazıyor; sahnede yol çizili.
- Bitti tanımının bütün komutları geçiyor; `npx impeccable detect src/` temiz.

## Riskler ve açık sorular

- **"Tema" terimi:** `TERIMLER.md` "Tema" sözcüğünü yasaklıyor ("Zemin rengi: Koyu / Açık"). Beş tema artık yalnızca zemin rengi değil; kullanıcı da "tema" dedi (2026-12-14). Terim "Tema" olarak güncellenir, onay kaydına yazılır.
- **Mavi zemin:** unslop, uygulamalarda zeminin renkli okunmamasını öğütlüyor. Mavi baskı isteğe bağlı ve dünyası gereği mavidir; varsayılan değildir. Gerekçe `DESIGN.md` §10'a yazılır.
- **Odak ve derinlik ipucu:** Kulede derinlik ipucu her karede satır içi opaklık yazıyor; odak solgunluğu CSS'te kalmalı. Çizim döngüsü solgun kutuya derinlik opaklığı yazmaz.
- **R3/R4:** Takvime göre bir sonraki görsel ve Türkçe denetim yayından önce yapılır; bu aşama yeni bilimsel veri getirmediği için R2 gerekmez.

## Kapsam dışı

v2 maddeleri; yeni veri ve kaynak; işletim sisteminin açık/koyu tercihini izlemek (kullanıcı kararı, 2026-12-04'ten beri geçerli); yeni font; ikon seti.
