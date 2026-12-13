# Denetim — Aşama 9 — Türkçe

Model ve ayar: Claude Opus 5.5 (Claude Code, bağımsız denetim bağlamı; R4 Türkçe denetimi)   Tarih: 2026-12-13

**Kapsam.** `src/i18n/tr.ts` satır satır okundu (801 satır). Metni birleştiren bileşenler de incelendi: `src/App.tsx`, `src/controls/`, `src/inspector/`, `src/stage/`, `src/pages/`, `src/lenses/`, `src/lib/tr.ts`, `src/lib/data.ts`, `src/lib/search.ts`. Ayrıca `index.html`, `README.md`, ekranda görünen veri metinleri (`pipeline/curated/discovery_years.csv`, `pipeline/curated/sources.json` → `src/data/sources.json`, görelilik ve çapraz ilişki metinleri) ve `TERIMLER.md` ile tutarlılık denetlendi. Metinler canlı sunucuda (http://localhost:5174) 1440×900, 1280×720 ve 390×844 boyutlarında açılıp görünen hâlleriyle karşılaştırıldı. Kanıtlarda kalıcı ekran görüntüsü olarak `docs/shots/` kullanıldı. Geçici görüntüler yerine, her bulgunun yanında aynı durumu yeniden üreten adres veya adım yazıldı.

Öneriler tr.ts anahtarlarının yeni değeridir. Metin `src/data/` altında görünüyorsa değişiklik `pipeline/curated/` dosyasında yapılır ve veri hattı yeniden çalıştırılır (AGENTS.md §4.1).

## Kritik (düzeltilmeden ilerlenmez)

**K1. Sekme ve paylaşım başlığında İngilizce tarzı büyük harf: "Canlı Periyodik Sistem"**
- **Sorun:** "periyodik sistem" cins addır. Başlıkta her sözcüğün büyük harfle başlaması AGENTS.md §5'i ("Başlıklarda İngilizce tarzı her kelimesi büyük harfli yazım kullanılmaz") ve TERIMLER.md §5'i açıkça çiğniyor. Metin her sekmede, arama sonuçlarında ve paylaşım kartlarında görünüyor.
- **Kanıt:** `src/i18n/tr.ts:9` (`app.pageTitle`); `index.html:9` (`<title>`), `index.html:17` (`og:title`), `index.html:23` (`twitter:title`).
- **Öneri:** Dört yerde de `Mercek — Canlı periyodik sistem`.

**K2. `tr.ts` içinde sayı ile birim arasında bölünmez boşluk hiç yok**
- **Sorun:** AGENTS.md §5: "Sayı ile birim arasında bölünmez boşluk kullanılır". `formatQuantity` bu kurala uyuyor (`src/lib/tr.ts:10`, U+00A0). Ama `tr.ts`'deki elle yazılmış bütün sayı ve birim çiftleri düz boşlukla yazılmış; dosyada U+00A0 karakteri sayısı **0**. Satır kırılınca sayı bir satırda, birimi öbür satırda kalabiliyor. Ayrıca binlik ayırıcı da bir yerde eksik.
- **Kanıt:** `src/i18n/tr.ts:243` ve `:245` ("1 atm"); `:433` ("≈355 K", "648 K"); `:437` ("226–283 K"); `:439` ("283±11 K", "226±10 K"); `:445` ("≈100 K"); `:581` ("≤ 1100 px": hem bölünmez boşluk hem binlik ayırıcı eksik; `formatNumber(1100)` "1.100" verir); `:601` ("1 atm", "0–6.000 K"); `:635` ("0 °C, 1 atm", "25 °C"); `:640` ("283±11 K", "226±10 K", "648 K", "≈355 K"); `:644` ("4.098 K", "889 K", "1 atm", "0 K"); `:666`, `:754`, `:755` ("1 atm").
- **Öneri:** Bu boşlukları ` ` ile yazın, ör. `'≈355 K'`, `'1 atm'`, `'0–6.000 K'`, `'(≤ 1.100 px)'`. Kuralın yeniden bozulmaması için `tr` nesnesindeki bütün dizgileri gezen bir Vitest denetimi eklenebilir: `/\d (K|°C|atm|px|pm|eV)\b/` hiçbir dizgide eşleşmemeli.

**K3. Yöntem sayfası kaldırılmış Derinlik moduna gönderme yapıyor; "yalıtım" sözcüğü yanlış anlamda**
- **Sorun:** (a) Metin, keşif yılı notlarının "Teknik derinlikte" gösterildiğini söylüyor. Derinlik ayarı 2026-12-13'te kaldırıldı; notlar artık her elementte koşulsuz görünüyor. Bu yanlış bilgi. (b) "Yalıtım" Türkçede önce ısı, elektrik ve ses yalıtımını çağrıştırır. Kimyada bir elementin "isolation"ı için "elde edilmesi" veya "saf hâlde ayrılması" denir. Aynı veri dosyasında Al, Ca ve Si notları zaten "elde edildi" diyor, yani kullanım tutarsız. Bu notlar inceleme panelinde görünüyor.
- **Kanıt:** `src/i18n/tr.ts:643` ("…yalıtım veya tescil farkları Teknik derinlikte not olarak gösterilir."); `src/inspector/Inspector.tsx:687` (`note_tr` koşulsuz gösteriliyor). Veri: `pipeline/curated/discovery_years.csv:2` (He: "yeryüzünde ilk yalıtım 1895'tedir"), `:3` (F: "ilk gözlem ve yalıtım 1886'dadır"), `:9` (Zn: "Avrupa'da ilk bağımsız yalıtım"), `:12` (Ru: "İlk kesin yalıtım 1844"). Yeniden üretmek için: `/?mercek=klasik&el=He` → Kimlik → Keşif yılı.
- **Öneri:**
  - `tr.ts:643`: `'Keşif yılları bütün 118 elementte tek bir ölçütle verilir: ilk gözlem; antik çağdan bilinenler ayrıca işaretlenir. Kaynaklar arasında fark bulunan 23 elementte (ör. He 1868, V 1801, Nd 1885, Pa 1913, Rf 1969, Db 1970, Nh 2004, Og 2002) birincil tarihî kayıtlar ve IUPAC/IUPAP (1993, 2016) raporları esas alınır; saf hâlde elde etme veya IUPAC onayı tarihindeki farklar inceleme panelinde not olarak gösterilir.'`
  - `discovery_years.csv` (`note_tr`):
    - He: `…; yeryüzünde ilk kez 1895'te elde edildi (W. Ramsay).`
    - F: `…; element hâlinde ilk kez 1886'da elde edildi (H. Moissan).`
    - Zn: `…; Avrupa'da ilk kez 1746'da ayrı bir metal olarak elde edildi (A. S. Marggraf).`
    - Ru: `İlk kez 1844'te kesin olarak elde edildi (K. E. Claus); …`

**K4. Helyum-3'ün doğal bolluğu "%0" olarak görünüyor**
- **Sorun:** Kararlı bir izotopun bolluğu ekranda "%0" yazıyor; kaynaktaki değer %0,0002. Üç ondalığa yuvarlama, var olan bir izotopu yok gibi gösteriyor. Bu yanlış bilgi (AGENTS.md §2, kural 1: ekrandaki sayı kaynaktaki değer olmalı).
- **Kanıt:** `src/inspector/IsotopeStrip.tsx:92` ve `:113` (`maximumFractionDigits: iso.abundance < 0.1 ? 3 : 2`); `src/data/isotopes.json` → ³He `abundance: 0.0002`. Yeniden üretmek için: `/?mercek=klasik&el=He` → İzotoplar: "³He %0". Etkilenen tek izotop ³He; ⁴⁶Ca %0,004 doğru görünüyor.
- **Öneri:** 0,001'in altındaki bolluklarda anlamlı basamakla biçimleyin (`maximumSignificantDigits: 2`). Ekranda **"%0,0002"** görünmeli. Bu kural yalnızca çok küçük değerler için `formatPercent` çağrısına eklenebilir.

**K5. "Tahminler" kapalıyken tahmini değerler kutuda ve ipucunda durum adı olmadan görünüyor**
- **Sorun:** Tahminler anahtarı kapalıyken (varsayılan durum) yedi elementin tahmini birinci iyonlaşma enerjisi kutuda yazıyor. Fare üzerine gelince çıkan ipucu da değeri "tahmini" demeden veriyor: "Praseodim (birinci iyonlaşma enerjisi: 5,47 eV)". Aynı anda inceleme paneli bu değer için "— / Tahmini (gizli)" diyor, sol üstteki not da "Tahmini değerler … varsayılan olarak gizlidir" diyor. Metinler birbiriyle çelişiyor ve tahmin ölçüm gibi okunuyor (AGENTS.md §4.2). İpucu "hesap" durumunu da yazmıyor: "Demir (atom yarıçapı: 237 pm)". Oysa §4.2'ye göre hesap değerleri "hesap" etiketiyle gösterilir ve sol üstteki okuma kutusu (`HoverProbe`) bunu yapıyor.
- **Kanıt:** `src/stage/ElementTile.tsx:85–94` (`metricText`/`tileText` `showEstimates`'e bakmıyor; ipucunda durum adı yok); `src/lib/data.ts:244` (`formatTileValue`); karşılaştırma için `src/inspector/format.ts:36` ve `:61–63`, `src/stage/HoverProbe.tsx:33–37`. Yeniden üretmek için: `/?mercek=klasik&renk=ozellik` → Renk paneli → "Birinci iyonlaşma enerjisi". Kutularda Pr 5,47, Pa 5,89, Fm 6,5, Sg 7,8 … görünüyor (Pr, Pa, Fm, Md, Sg, Bh, Hs).
- **Öneri:**
  - Kapalıyken kutu `—` göstersin; ipucu `Praseodim (birinci iyonlaşma enerjisi: tahmini (gizli))` olsun (`tr.propertySpace.hiddenEstimate`).
  - Açıkken ipucu `Praseodim (birinci iyonlaşma enerjisi: 5,47 eV, tahmini)` olsun.
  - Hesap değerlerinde ipucu `Demir (atom yarıçapı: 237 pm, hesap)` olsun.
  - Sınır noktası bilim denetimine (R2) de bildirilmeli.

## Önemli

**Ö1. Kullanıcıya doğrudan sesleniliyor; karşılaştırma şeridi de yanlış okunuyor**
- **Sorun:** TERIMLER.md §5: "Kullanıcıya doğrudan seslenilmez; nötr ve kısa yazılır" ("Bir element seçin" yerine). Aşağıdaki cümleler "-ın / -iniz" kipiyle doğrudan sesleniyor ("sen" diye seslenme yok). Ayrıca karşılaştırma şeridi `İkinci elementi seçin:` + `Demir — Sahnede başka bir elemente tıklayın…` diye birleşiyor. Bu birleşimde "Demir" ikinci elementin adıymış gibi okunuyor; oysa Demir ilk seçilen element. "Optik nişangâh" ise silah nişangâhını çağrıştırıyor; kod bu araca büyüteç diyor.
- **Kanıt:**
  - `src/i18n/tr.ts:102`, `:148`, `:169` (sürükleme ipuçları; `docs/shots/panel-kule-1280x720.png` sol üst);
  - `:187–188` + `src/App.tsx:1188–1190` (karşılaştırma şeridi; Karşılaştır düğmesine basınca);
  - `:258` (lejant ipucu); `:311–312` (mobil menü); `:316` (aria); `:697` (Hakkında).
- **Öneri:**
  - `tower.dragHint` ve `lines.dragHint`: `'Sürükleme döndürür, tekerlek yakınlaştırır; Boşluk + sürükleme veya sağ tuş sahneyi kaydırır.'`
  - `propertySpace.dragHint`: `'Sürükleme döndürür, tekerlek yakınlaştırır; elemente çift tıklamak o elemente odaklar.'`
  - `compare.pickHintPrefix`: `'Karşılaştırma:'`
  - `compare.pickHintSuffix`: `'İkinci element için sahnede başka bir elemente tıklanır (veya Shift + tık).'`
  - Bu iki değişiklikle şerit şöyle okunur: "Karşılaştırma: Demir — İkinci element için sahnede başka bir elemente tıklanır (veya Shift + tık)."
  - `layers.legendFilterHint`: `'Üzerine gelince vurgulanır, tıklayınca sabitlenir.'`
  - `mobile.touchHintBody`: `'Tek parmak 3B sahneyi döndürür; iki parmak yakınlaştırır ve kaydırır. Basılı tutup sürükleyince büyüteç açılır; parmak kalkınca altındaki element seçilir.'`
  - `mobile.dragSheetAria`: `'Panel yüksekliği sürüklenerek ayarlanır'`
  - `about.lensesIntro`, ikinci cümle: `'Her satırdaki "Bu mercekte aç" bağlantısı sahneyi o mercekte açar.'`
  - Kısayol listesindeki tekil emir kipli düğme ve komut adları ("Mercek değiştir") AGENTS.md §3.5 ile aynı ve arayüz alışkanlığına uygun; değiştirilmeleri gerekmez.

**Ö2. Aramada "i" yazıp Enter'a basınca iyot değil indiyum seçiliyor**
- **Sorun:** Element sembolleri Latin harflidir. Arama bunları Türkçe kuralla küçültüyor: "I" → "ı", "In" → "ın", "Ir" → "ır". Bu yüzden küçük "i" iyotun sembolüyle tam eşleşmiyor. Sonuçlar ada göre Türkçe sıralanınca iyot beşinci kalıyor (indiyum, iridyum, iterbiyum, itriyum, iyot) ve Enter ilk sonucu seçiyor. Paylaşılabilir bağlantı aynı tuzağı `en-US` ile zaten çözmüş; arama çözmemiş. AGENTS.md §5'teki Türkçe yardımcıları Türkçe olmayan metne uygulanmış.
- **Kanıt:** `src/lib/search.ts:45` (`trLower(el.symbol)`); `src/App.tsx:793` (Enter → `orderedIds[0]`); doğru örnek `src/lib/urlState.ts:59` (`symbolKey`). Yeniden üretmek için: `/` → `i` → Enter → ekran okuyucu duyurusu "Seçili element: İndiyum".
- **Öneri:** Sembol karşılaştırmasında sembol `toLocaleLowerCase('en-US')` ile küçültülsün (`lib/tr.ts` içinde ortak bir `symbolKey` yardımcısı olabilir). Sorgunun sembolle karşılaştırılan kopyasında ise "ı" ve "İ" "i"ye çevrilsin, çünkü Türk klavyesinde I tuşu "ı" verir. Adlar `trLower` ile karşılaştırılmaya devam etsin. Test: `searchElements(ELEMENTS, 'i')`, `'I'` ve `'ı'` → ilk sonuç 53; `'in'` → 49; `'ir'` → 77.

**Ö3. "Altı noktalı sembol" ilk okumada "6 noktalı" anlaşılıyor**
- **Sorun:** Varsayılan merceğin ikinci açıklama satırı "Altı noktalı sembol" diyor. "Altı" sayı olarak okunabiliyor. "Altı çizili" kalıbında "çizili" yüzeyi gösterdiği için karışıklık olmuyor; "noktalı"da bu destek yok.
- **Kanıt:** `src/i18n/tr.ts:101`; `docs/shots/panel-kule-1280x720.png` ve `docs/shots/ana-1440x900.png` (sol üst, ikinci satır).
- **Öneri:** `'Sembolün altındaki noktalı çizgi: dizilimi ideal dolum sırasından sapan element.'`

**Ö4. Komşular başlığında dil bilgisi hatası: "(Kuantum kulesi mercekte)"**
- **Sorun:** Mercek adı ile "mercekte" sözcüğü tamlama eki almadan yan yana getiriliyor. Sonuç "Kuantum kulesi mercekte", "Özellik uzayı mercekte", "Benzerlik haritası mercekte", "Kimyasal hatlar mercekte". Yalnızca "Klasik mercekte" doğru, çünkü orada "Klasik" sıfat gibi okunuyor.
- **Kanıt:** `src/inspector/Inspector.tsx:583` (`` `(${lensName} ${tr.inspector.neighborsIn})` ``); `src/i18n/tr.ts:466`; `docs/shots/panel-kule-1280x720.png` (panelde "Komşular (Kuantum kulesi mercekte)").
- **Öneri:** `neighborsIn: 'mercek:'` yapın ve birleşimin sırasını çevirin: `` `(${tr.inspector.neighborsIn} ${lensName})` ``. Ekranda "Komşular (mercek: Kuantum kulesi)" görünür. Alternatif: `neighborsIn: 'merceğinde'` → "Komşular (Kuantum kulesi merceğinde)".

**Ö5. Yasaklı "kamera" sözcüğü ve iki farklı bakış adı takımı**
- **Sorun:** TERIMLER.md §4: bakış seçicisi için "kamera" ve "perspektif" denmez; bakış adları Önden, Eğik, Yandan, Üstten'dir. 3B Özellik uzayı ve 3B Kimyasal hatlar seçeneklerindeki düğme "Kamerayı sıfırla" diyor. Kimyasal hatlardaki bakış adları ise "Ön / Yan / Üst".
- **Kanıt:** `src/i18n/tr.ts:128`, `:156` (`resetView`; görünür düğme: `src/controls/LensOptions.tsx:227`, `:295`); `src/i18n/tr.ts:160–163` (`lines.views`).
- **Öneri:**
  - `resetView` (iki yerde): `'Bakışı sıfırla'`
  - `lines.views`: `{ oblique: 'Eğik', front: 'Önden', side: 'Yandan', top: 'Üstten' }`

**Ö6. "İrtifa metriği": sözlükte yok, iki yabancı sözcük ve "Ölçüt" ile tutarsız**
- **Sorun:** "İrtifa" bir havacılık terimi, "metrik" ise İngilizce "metric"in aktarması. Aynı kavram köprülerde "Ölçüt" diye geçiyor. Hiçbiri TERIMLER.md'de yok.
- **Kanıt:** `src/i18n/tr.ts:155` (`elevationLabel`), `:167` ("seçili metriğe göre"), `:597` ("seçili sayısal metriğe orantılı"), `:781` ("2B hat / 3B irtifa"); `src/lenses/lines.ts:276` (pusulada "İrtifa").
- **Öneri:**
  - `elevationLabel`: `'Yükseklik ölçütü'`
  - `caption3d`: `'Her element kendi aile hattı üzerinde seçili ölçütün değerine göre yükselir; verisi eksik elementler taban düzleminde ayrı tutulur.'`
  - `:597`, ikinci cümle: `'3B kipte her element kendi hattı üzerinde seçili özelliğin değeriyle orantılı yüksekliğe kalkar; verisi eksik elementlere 0 değeri verilmez, taban düzleminde ayrı tutulur.'`
  - `:781`: `'2B hat / 3B yükseklik'`
  - Terim TERIMLER.md §4'e eklenmeli.

**Ö7. Arayüz metni `tr.ts` dışında yazılmış; pusuladaki "k" hiçbir yerde açıklanmıyor**
- **Sorun:** AGENTS.md §2 kural 2: arayüz metinleri yalnızca `tr.ts`'de yaşar. Pusula etiketleri mercek dosyalarına gömülü. ESLint'in `i18next/no-literal-string` kuralı `.ts` dosyalarındaki nesne değerlerini yakalamadığı için bu kaçmış. Kule pusulasındaki "k" harfi ne kod ne açıklama ne de sözlükte tanımlı. "n+ℓ" boşluksuz yazılmış; öteki her yerde "n + ℓ".
- **Kanıt:** `src/lenses/lines.ts:276` (`{ x: 'Sıra', y: 'İrtifa', z: 'Aile' }`); `src/lenses/tower.ts:328` (`{ x: 'k', y: 'n+ℓ', z: 'ℓ' }`); `src/stage/HoverProbe.tsx:73` (`'n + ℓ'` düz metin); `docs/shots/panel-kule-1280x720.png` (sağ üst pusula).
- **Öneri:** `tr.ts`'ye bir `compass` bölümü ekleyin: `tower: { x: 'Sütun', y: 'n + ℓ', z: 'ℓ' }` ve `lines: { x: 'Sıra', y: 'Yükseklik', z: 'Aile' }`. `HoverProbe` etiketi `tr.tower.rowPrefix`'ten türetilebilir.

**Ö8. "Düzen" sözcüğü mercek anlamında kullanılıyor**
- **Sorun:** TERIMLER.md §4: Mercek için "Arayüzde 'düzen' denmez." Hakkında sayfası mercekler için "bilimsel düzenler" ve "seçilen düzen" diyor. Alt çubukta Klasik seçeneklerinin düğmesi de "Düzen: 18 sütun, IUPAC" yazıyor. Janet ve Klasik tablo için "düzen" (sol basamak düzeni, 18 sütunlu düzen) kullanımı yerinde; sorun yalnızca mercek anlamındaki kullanım.
- **Kanıt:** `src/i18n/tr.ts:654` ("farklı bilimsel düzenler arasında", "seçilen düzene göre"), `:662` ("Düzen değiştiğinde"), `:288` (`bar.optionsLabel.classic`).
- **Öneri:**
  - `:654`: `'Mercek, 118 kimyasal elementi sabit bir poster gibi değil, farklı bilimsel mercekler arasında canlı olarak yer değiştiren kalıcı nesneler olarak gösterir. Amaç, hangi komşulukların seçilen mercekte korunduğunu, hangilerinin koptuğunu görünür kılmaktır.'`
  - `:662`, ikinci cümle: `'Mercek değiştiğinde neyin öne çıktığı ve neyin bozulduğu, geçişin kendisiyle izlenir.'`
  - `:288`: `'Tablo'` (ekranda "Tablo: 18 sütun, IUPAC").

**Ö9. Aynı kavram iki adla geçiyor: "korunan komşuluk" ve "komşuluk örtüşmesi"**
- **Sorun:** TERIMLER.md §4 bu kavrama "korunan komşuluk" diyor: önceki komşulardan yeni mercekte de komşu kalanların oranı. Geçiş özeti ve Yöntem tablosu bu terimi kullanıyor. İnceleme paneli aynı ölçüyü tek element için "Komşuluk örtüşmesi" diye veriyor; Hakkında sayfası "örtüşme oranı" ve "Örtüşme" diyor. "Örtüşme" sözlükte yok.
- **Kanıt:** `src/i18n/tr.ts:468–469` (panel: "Komşuluk örtüşmesi: 2/3 (önceki mercekteki komşulardan kalanların sayısı)"; `/?mercek=klasik&el=Ne`, ardından `1` tuşu); `:671–672`; `:794`; `:519` (kullanılmıyor).
- **Öneri:**
  - `inspector.overlap`: `'Korunan komşuluk'`
  - `overlapNote`: `'önceki mercekteki komşulardan bu mercekte de komşu kalanlar'`
  - `:671`: `'Komşuluk kalıcılığı ve korunan komşuluk'`
  - `:672`: "…tek bir örtüşme oranıyla…" yerine `"…tek bir korunan komşuluk oranıyla…"`
  - `:794`: `'Korunan: 2/3'`

**Ö10. "Kategori" ile "kimyasal aile" aynı kavram; bir yerde "aile" grup anlamında**
- **Sorun:** İnceleme paneli "Kategori: Geçiş metali" diyor. Karşılaştırma aynı bilgiye "Farklı kimyasal aileler: Geçiş metali / Halojen" diyor; köprüler ve Kimyasal hatlar da "aile" kullanıyor. TERIMLER.md'de "kimyasal aile" tanımlı değil; yalnızca Kimyasal hatlar satırındaki açıklamada geçiyor. Hakkında sayfasında bir yerde "aile sütunları" grup (dikey sütun) anlamında kullanılmış. Böylece aynı sözcük iki ayrı kavramı karşılıyor. Kimya ders kitaplarında "aile" çoğunlukla grup anlamında kullanıldığı için karışıklık riski gerçek.
- **Kanıt:** `src/i18n/tr.ts:194–195`, `:174–179`, `:150–169`, `:597`, `:601`, `:687`, `:732–733` (kategori anlamında); `:705` ("Geleneksel kimyasal aile sütunlarından ziyade": grup anlamında).
- **Öneri:**
  - TERIMLER.md §4'e şu satırı ekleyin: `kimyasal aile | Kimyasal hatlar merceğinde, karşılaştırmada ve köprülerde kategori (PubChem'in 10 sınıfı) için kullanılır; grup (sütun) anlamında kullanılmaz.`
  - `:705`: `'Geleneksel grup sütunları yerine kuantum yapısını öne çıkarır; helyum soy gazlardan ayrılıp berilyumun üstüne gider.'`

**Ö11. "Periyot sütunları" yanlış terim: periyot yatay sıradır**
- **Sorun:** TERIMLER.md §2: periyot yatay sıradır, grup dikey sütundur. Kimyasal hatlar merceğinin tanıtımı "Periyot sütunlarını kaldırır" diyor.
- **Kanıt:** `src/i18n/tr.ts:733` (Hakkında → Beş mercek → Kimyasal hatlar).
- **Öneri:** `'Periyot ve grup ızgarasını kaldırır; elementler kendi aile hatları boyunca atom numarası sırasıyla dizilir.'`

**Ö12. Hazır uzay adlarında kesik, belirsiz ve sözlük dışı kısaltmalar**
- **Sorun:**
  - "EN" İngilizce "electronegativity"nin kısaltması; sözlükte yok.
  - "İlgi" tek başına "ilgi" demek, "elektron ilgisi" anlamı kaybolmuş.
  - "Kovalent" tek başına yarıçapı anlatmıyor.
  - "Erime / Kaynama" sözcüklerinde "noktası" düşmüş.
  - "Mendeleev sırası" ifadesi TERIMLER.md'deki "Mendeleev numarası" ile çelişiyor; ayrıca bu hazır uzayın üçüncü ekseni olan yoğunluk adda geçmiyor.
  - Eğik çizgiden sonraki her sözcük büyük harfle başlıyor (İngilizce başlık alışkanlığı).
- **Kanıt:** `src/i18n/tr.ts:134–137`; eksenler `src/lenses/property.ts:33–63`. Ekranda: Özellik uzayı → 3B → "Hazır uzaylar…" seçicisi.
- **Öneri:**
  - `periodic`: `'Periyodik eğilimler (atom yarıçapı, birinci iyonlaşma enerjisi, Pauling elektronegatifliği)'`
  - `thermal`: `'Isıl özellikler (erime noktası, kaynama noktası, yoğunluk)'`
  - `bonding`: `'Bağ eğilimi (kovalent yarıçap, Allen elektronegatifliği, elektron ilgisi)'`
  - `massMendeleev`: `'Mendeleev numarası, atom kütlesi ve yoğunluk'`

**Ö13. "Tahminler" anahtarının yeri yanlış tarif ediliyor**
- **Sorun:** Yöntem ve Hakkında sayfaları, tahmini değerlerin "Katmanlar panelindeki" anahtarla açıldığını söylüyor. Masaüstünde böyle görünür bir panel yok: anahtar alt çubukta doğrudan "Tahminler" düğmesi; "Katmanlar" yalnızca düğme grubunun erişilebilir adı. Mobilde anahtar "Katman" düğmesiyle açılan "Renk ve katmanlar" sayfasında. TERIMLER.md §4'teki "Tahminleri göster (Katmanlar panelinde)" satırı da eskimiş; arayüzdeki etiket "Tahminler".
- **Kanıt:** `src/i18n/tr.ts:585`, `:743`; `src/controls/BottomBar.tsx:224`, `:258`; `docs/shots/panel-kule-1280x720.png` (alt çubuk).
- **Öneri:**
  - `:585`: `'… Tahmini değerler varsayılan olarak gizlidir; alt çubuktaki "Tahminler" anahtarıyla (mobilde Katman sayfasında) kesikli çerçeveyle açılır. …'`
  - `:743`: `'Her özellik ölçüm, hesap, tahmini veya veri yok olarak etiketlenir. Tahmini değerler varsayılan olarak gizlidir ve alt çubuktaki "Tahminler" anahtarıyla kesikli çerçeveyle açılır.'`
  - TERIMLER.md §4: `Tahminler | Tahmini değer anahtarı (alt çubukta; mobilde Katman sayfasında)`

**Ö14. Hakkında sayfasında tanıtım ve övgü dili**
- **Sorun:** AGENTS.md §5 ve TERIMLER.md §5 pazarlama dilini yasaklıyor; ton bilimsel, sakin ve doğrudan olmalı.
  - "Nadir ve özgün kılan" ve "Dürüst bir ayrım" projenin kendini övmesi.
  - "İki tıklamada birincil kaynak" abartı: bağlantılar Yöntem sayfasındaki kaynak kaydına gidiyor, oradaki kaynakların çoğu (PubChem, mendeleev) birincil kaynak değil, derleme veri tabanı.
  - "Tek bir satır açıklamaya ihtiyaç duymadan" sözü sahnede her mercekte açıklama satırları bulunmasıyla çelişiyor.
- **Kanıt:** `src/i18n/tr.ts:667`, `:664`, `:746`, `:654`.
- **Öneri:**
  - `:667`: `'Mercek'e özgü olan, bu parçaların bir araya getirilme biçimi ve veri disiplinidir:'`
  - `:664`: `'Kaynaklar ve katkı'`
  - `:746`: `'Her değerden kaynak kaydına'`
  - `:654`: Ö8'deki önerilen metin; "tek bir satır açıklamaya ihtiyaç duymadan" ifadesi çıkarılmış hâli.

**Ö15. Yöntem sayfasındaki kaynak notlarında iç süreç dili**
- **Sorun:** Kaynak tablosundaki notlar geliştirici süreci dilini site ziyaretçisine gösteriyor. "Kullanıcı kararı (2026-12-03)" ifadesi dört kez geçiyor; burada "kullanıcı" proje sahibi, ama ziyaretçi bunu kendisi sanır. Notlarda ayrıca "AGENTS.md §4.3, 2026-12-13 kuralı", "Bkz. pipeline/curated/iupac_group3.json" ve "'superheavy' bayrağı" geçiyor. Bir notun sonundaki "Bu durum Yöntem sayfasında belirtilir." cümlesi de zaten Yöntem sayfasında duruyor.
- **Kanıt:** `pipeline/curated/sources.json:7`, `:31`, `:83`, `:335` (`license_note`) → `src/data/sources.json` → `/yontem` → Veri kaynakları ve lisanslar.
- **Öneri:**
  - "Kullanıcı kararı (2026-12-03): atıfla kullanılır." → `Atıfla kullanılır (proje kararı, 3 Aralık 2026).`
  - "(AGENTS.md §4.3, 2026-12-13 kuralı)" → `(açık lisansı olmayan makaleler için proje kuralı)`
  - "Bkz. pipeline/curated/iupac_group3.json." → silinsin.
  - "'superheavy' bayrağı (Z ≥ 104)" → `süper ağır işareti (Z ≥ 104)`
  - "Bu durum Yöntem sayfasında belirtilir." → silinsin.

**Ö16. TERIMLER.md yeni arayüzün gerisinde kaldı; "eş-değer" kısa çizgiyle yazılmış**
- **Sorun:** AGENTS.md §5: "Sözlükte olmayan bir terim gerekiyorsa önce sözlüğe eklenir." Aşama 7'den sonra gelen birçok terim sözlükte yok. Ayrıca "eş-değer" kısa çizgiyle yazılmış. TDK yazımında "eş" ile kurulan sözler ya ayrı ("eş anlamlı", "eş zamanlı") ya bitişik yazılır; kısa çizgi kullanılmaz. Bu sözcüğün TDK Güncel Türkçe Sözlük'teki biçimini ("eş değer" mi "eşdeğer" mi) bu ortamdan doğrulayamadım: sozluk.gov.tr erişilemedi.
- **Kanıt:**
  - Sözlükte olmayan terimler (`src/i18n/tr.ts`): Köprüler / eş-değer köprüsü (`:171–181`), kimyasal aile (Ö10), yükseklik/irtifa ölçütü (Ö6), hat filtresi (`:157`), özellik kabartması (`:596`, `:687`), hazır uzaylar (`:132`), blok odağı (`:93`), Van Arkel–Ketelaar bağ üçgeni (`:205`), yapısal ortaklıklar (`:193`), iyonik yarıçap ve yük/yarıçap oranı (`:489–490`), başvuru izotopu (`:362`, `:393`), doğal radyoaktif izotop (`:390`), Odaklan (`:269`), serbest bakış (`:293`), mobil Seçenek / Katman / Tam aç (`:303–315`).
  - "Eş-değer" geçen satırlar: `:174`, `:176`, `:179`, `:600`, `:601`, `:686`, `:687`, `:725`, `:732`.
- **Öneri:** Bu terimleri onay kaydıyla birlikte TERIMLER.md §4'e ekleyin. "Eş-değer" için TDK biçimi doğrulandıktan sonra kısa çizgisiz tek biçim seçilsin; ör. `panelTitle: 'Eş değer köprüleri'` (doğrulama "eşdeğer" çıkarsa `'Eşdeğer köprüleri'`).

## Küçük

**M1. Birim kısaltmasına ek ve K harfinin iki anlamı: "0 K'ye"**
- **Sorun:** TDK Yazım Kılavuzu'na göre ölçü birimi kısaltmalarına getirilen ek, kısaltılan sözün okunuşuna uyar (km'den, kg'ı). Bu kurala göre "kelvine" → "K'e" olur. "K" ayrıca potasyumun sembolü. Eki tamamen kaldırmak iki sorunu birden çözer.
- **Kanıt:** `src/i18n/tr.ts:644`.
- **Öneri:** `'… helyum 1 atm basınçta mutlak sıfıra kadar sıvı kalır; …'`

**M2. Kesme işareti iki ayrı karakterle yazılmış**
- **Sorun:** Bazı yerlerde ’ (U+2019), bazı yerlerde ' (U+0027) kullanılmış.
- **Kanıt:** U+2019: `src/i18n/tr.ts:667`, `:693`, `:759` ("Mercek’i", "Klasik’ten", "Mercek’te"). U+0027: `:635`, `:644` ("PubChem'den", "atm'de").
- **Öneri:** Tek karakter seçilsin. Kod tabanının çoğu düz kesme (') kullandığı için onun seçilmesi önerilir.

**M3. Negatif sayılarda iki ayrı eksi işareti**
- **Sorun:** `Intl.NumberFormat('tr-TR')` negatif sayıyı kısa çizgiyle (U+002D) yazıyor: "4,22 K (-268,9 °C)". Farklar ise eksi işaretiyle (U+2212) yazılıyor: "Δ −0,04". Kısa çizgiden sonra satır da kırılabiliyor.
- **Kanıt:** `src/inspector/format.ts:38` (yeniden üretmek için `/?mercek=klasik&el=He` → Kaynama noktası); `src/inspector/Inspector.tsx:119`, `src/inspector/ComparePanel.tsx:268`.
- **Öneri:** `formatNumber` (`src/lib/tr.ts`) baştaki "-" işaretini "−" (U+2212) ile değiştirsin. Ekranda "4,22 K (−268,9 °C)" görünür.

**M4. Kaynak yerlerinde iç içe parantez ve iki farklı kalıp**
- **Sorun:** Görelilik kartında "Ölçüm (Tablo 2, Hg satırı, Exp. sütunu (deneysel))", "Hesap (Özet (göreliliksiz hesapta …))" gibi iç içe parantezler var. Çapraz ilişki kaynağında da aynı durum var: "OpenStax Chemistry 2e (Bölüm 10 (iyonik ikame) ve …)". Özellik satırları ise "Ölçüm; mendeleev" kalıbını kullanıyor.
- **Kanıt:** `src/inspector/RelativitySection.tsx:56`, `src/inspector/DiagonalSection.tsx:117`; yeniden üretmek için `/?mercek=klasik&el=Hg` ve `/?mercek=klasik&el=Li`.
- **Öneri:** Dış parantezi kaldırıp noktalı virgül kullanın: `{durum}; {locator}`. Ekranda "Ölçüm; Tablo 2, Hg satırı, Exp. sütunu (deneysel)" ve "OpenStax Chemistry 2e; Bölüm 10 (iyonik ikame) ve Bölüm 18.1–18.3 (periyodiklik)" görünür.

**M5. Yarılanma süresi birimleri**
- **Sorun:** "Kentilyon", "sekstilyon" ve "septilyon" okurun çoğunun tanımadığı sayı adları. Ayrıca Türkçede yaygın yazım "seksilyon" (TDK'den doğrulanmalı). AGENTS.md §5 bunun için bilimsel gösterimi tanımlıyor (`6,02 × 10²³`). "dk" ve "sa" kısaltmalarının TDK kısaltmalar dizinindeki noktalı biçimleri ("dk.", "sa.") ile tutarlılığı da belirsiz.
- **Kanıt:** `src/i18n/tr.ts:406–407`, `:414–417`. Ekranda: `/?mercek=klasik&el=Te` → "2,25 septilyon yıl", "791 kentilyon yıl".
- **Öneri:**
  - 10¹⁵ yıl ve üstünde `formatScientific` kullanılsın: "2,25 × 10²⁴ yıl", "7,91 × 10²⁰ yıl".
  - `minute: 'dakika'`, `hour: 'saat'`.

**M6. Antik dönem için üç farklı ifade**
- **Sorun:** Etiket "Antik çağ", Yöntem metni "antik dönem", keşif notları "antik çağda", "antik dönemde" ve "Eski çağlardan beri" diyor. TDK Yazım Kılavuzu'na göre tarihî çağ adları büyük harfle başlar (İlk Çağ, Orta Çağ); "Antik Çağ" da bu kurala girer.
- **Kanıt:** `src/i18n/tr.ts:251`, `:369`, `:643`; `pipeline/curated/discovery_years.csv` (Al, Ca, Zn, Bi notları).
- **Öneri:**
  - Etiket: `'Antik Çağ'`.
  - Metinde de tek biçim: "Antik Çağ'dan beri bilinen".

**M7. Gereksiz yabancı sözcükler ve "+" ile kurulan ifadeler**
- **Sorun:** Türkçe karşılığı yerleşik olan yerlerde yabancı sözcük kullanılmış.
- **Kanıt ve öneri:**
  - `src/i18n/tr.ts:530` "ek detaylar" → `ek ayrıntılar`
  - `:147` "dinamik 3B küpte" → `3B küpte`
  - `:200–201` "Aktif mercekte" → `Bu mercekte` (inceleme panelindeki dil)
  - `:622` ve `README.md` "deterministik olarak" → `her çalıştırmada aynı sonucu verecek biçimde`
  - `:739` ve `:759` "epistemik durum" → `değer durumu` (TERIMLER.md §4: "Değer durumları")
  - `:597` "odak + bağlam" ve `:732` "odak/bağlam" → `odak ve bağlam`
  - `:597` "sahte 0 atanmadan" → Ö6'daki öneri.

**M8. Ayrı, bitişik ve kısa çizgili yazım tutarsızlıkları**
- **Kanıt ve öneri:**
  - `src/i18n/tr.ts:637` "yarı-deneysel" → `yarı deneysel` (dosyadaki "yarı metal" ve "yarı iletken" gibi)
  - `:634` "birlikte-geçişlerinden" → `birlikte geçişlerinden`
  - `:645` "veritabanından" ile `:766` "veri tabanının" → tek biçim, `veri tabanı` (TDK biçimi olarak bilinir; doğrulanmalı)
  - `:639` "diyagonal taramalıdır" → `çapraz taramalıdır` (TERIMLER.md "diyagonal"ı çapraz ilişki için yasaklıyor; aynı sözcüğün başka anlamda kullanılması da karışıklık yaratır)
  - `:639` "kategori gruptan çıkarım olduğundan" → `kategori gruptan çıkarıldığından`

**M9. Görelilik metinlerinde terim tutarlılığı**
- **Sorun:**
  - Aynı görelilik etkisi için iki sözcük kullanılmış: "daralma" (Au) ve "büzülme" (Hg, Cn). Türkçede yerleşik olan "büzülme" ("lantanit büzülmesi").
  - "Dökme hâli" belirsiz ("dökme yük", "döküm" çağrışımı).
  - "spin–yörünge" yerleşik bir fizik terimi, ama TERIMLER.md "yörünge"yi yasaklıyor; sözlüğe istisna olarak yazılmalı.
- **Kanıt:** `src/i18n/tr.ts:427` ("6s kabuğunun görelilikli daralması") ile `:433`, `:439`; `:420`, `:437`, `:640` ("dökme hâli"); `:439`, `:445`; `pipeline/curated/relativity_cards.json` (Hg, SOR sütunu notu).
- **Öneri:**
  - `:427`: "görelilikli büzülmesi".
  - `relativityNoMeasurement`: `'Bu elementin katı veya sıvı hâli hiç ölçülmedi; verilen değerler kuramsal hesaptır.'` (`:640`'ta da aynı ifade).
  - TERIMLER.md §2, "orbital" satırının notu: `"spin–yörünge etkileşimi" yerleşik fizik terimi olarak kullanılır.`

**M10. Seçenek düğmesinin etiketi mercek adıyla karışıyor**
- **Sorun:** Alt çubuk daralınca seçenekler "Hatlar: 3B" düğmesine toplanıyor. Bu ad, hemen yanındaki "5 Hatlar" mercek düğmesiyle aynı. "Eksenler: 3B" ise anlamca tutmuyor (üç eksen mi, 3B kip mi?).
- **Kanıt:** `src/i18n/tr.ts:289`, `:291`; `src/App.tsx:1104–1106`. Yeniden üretmek için: `/?mercek=hatlar` → 3B (alt çubuk "5 Hatlar │ Hatlar: 3B").
- **Öneri:** İkisi de `'Boyut'` olsun ("Boyut: 3B"). Erişilebilir ad zaten "Özellik uzayı boyutu" ve "Kimyasal hatlar boyutu".

**M11. Kısayol listesinde kısaltılmış ve tutarsız adlar**
- **Kanıt ve öneri:**
  - `src/i18n/tr.ts:528`: "Benzerlik" → `Benzerlik haritası`.
  - `:529`: "3B Hatlar" → `3B Kimyasal hatlar`.
  - `:532`: `'Çift tık elemente odaklanır; boş alana çift tık veya 0 görünümü sıfırlar'` (şimdiki "çift tıkla" hem emir hem "çift tıkla (araç)" diye okunuyor).

**M12. Anlamı netleştirilecek cümleler**
- `src/i18n/tr.ts:145`: `'Her element seçilen iki özelliğin değerine göre yerleşir; değeri olmayanlar sağdaki "Veri yok" şeridindedir.'`
- `:146–147`: `'Her element seçilen üç özelliğin değerine göre 3B küpte yerleşir; eksen etiketleri bakış açısına göre dış kenarlara geçer, verisi olmayanlar sağdaki "Veri yok" şeridindedir.'` Şimdiki öznesi "Üç özellik … konumlanır" ve bu yanlış özne.
- `:165`: `'On kimyasal aile paralel yatay hatlardır; her hatta elementler atom numarası sırasıyla dizilir.'`
- `:175`: `'Seçili elementle aynı değer bandına (±%3) giren, başka ailelerden en yakın elementler yay çizgisiyle bağlanır.'`
- `:193`: `'Yapısal karşılaştırma'`. Liste farkları da gösteriyor, "ortaklıklar" yetmiyor.
- `:208` ve `:213`: `'Elektronegatiflik farkı (|Δχ|)'`
- `:224` "mesafeler" → `uzaklıklar` (Yöntem metniyle aynı); `:226` "indirgendi" → `indirgenir`.
- `:252`: `'Seçili yıldan sonra keşfedilenler yalnızca dış çizgiyle gösterilir.'`
- `:254`: `'… elementlerin (Au, Hg, Cn, Og) sağ üst köşesinde küçük bir işaret bulunur.'`
- `:373`: `'Görelilik etkisiyle kararlılaşan 7p¹ temel durumu, iyonlaşma enerjisi ölçümüyle (Sato ve ark. 2015) ve hesaplarla desteklenir.'` Virgül eksikliği şimdi ad öbeğini yanlış okutuyor.
- `:581`: "…sapan 20 element sembollerinin altında…" → `…sapan 20 element, sembollerinin altında noktalı çizgiyle işaretlenir.`
- `:666` son yan cümle: `'… 1 atm faz, izotop ve orbital diyagramları ise yerleşik ders kitabı bilgisine ve veri kaynaklarına dayanır.'`
- `:677`: "örtüşmesiz çöker" → `önden bakıldığında 1929 Janet tablosu olduğu gibi görünür`
- `:719`: `'İki boyuta indirgeme (UMAP) uzaklıkları bozar; haritadaki uzaklıklar yaklaşıktır, kesin komşuluklar çok boyutlu özgün uzaydan okunur.'` "Uzaklıkları yaklaştırır" şimdi "yakınlaştırır" diye okunuyor.

**M13. Kullanılmayan metinler eskimiş ve hatalı içerik taşıyor**
- **Sorun:** Derinlik ayarı kalkınca bazı metinler ekrandan düştü ama dosyada kaldı. Bunların bir kısmında dil hatası var.
  - Oganesson öğrenci özetinde özne uyumsuzluğu: "Oganesson … yer alsa da … olacağı hesaplanır".
  - `similarity.method`, Yöntem sayfasındaki metnin eski bir kopyası.
- **Kanıt:** Kullanılmayan anahtarlar:
  - `relativitySummaries.*.student` (`src/i18n/tr.ts:424–443`; `RelativitySection.tsx:42` yalnızca `technical`'ı gösteriyor)
  - `similarity.method` (`:230–231`), `propertySpace.showEstimates` (`:129`)
  - `element.discoveryYear`, `superheavy`, `superheavyNote` (`:66–68`)
  - `inspector.boxesNote` (`:377`), `classic.groupAxis` ve `periodAxis` (`:115–116`), `announce.overlapPrefix` (`:519`)
- **Öneri:** Kullanılmayanları silin. `boxesNote` öğrenciye yararlı bir açıklama; Orbital kutuları bölümünde gösterilmesi önerilir. Önerilen metin: `'Her kutu bir orbitaldir, oklar elektronlardır. Elektronlar aynı enerjili orbitallere önce birer birer, sonra çift olarak yerleşir (Hund kuralı).'`

**M14. TERIMLER.md'de Derinlik kalıntıları ve eskimiş satırlar**
- **Sorun:** Derinlik ayarı kalktığı hâlde sözlükte ona bağlı kurallar duruyor. Faz satırı "kaydırıcı" diyor, Yöntem metni "sürgü".
- **Kanıt:**
  - §2'de "Teknik modda" ve "Öğrenci modunda" diye başlayan kurallar: ℓ, ideal dolum sırası, kabuk (katman), yarılanma süresi, görelilik etkisi satırları.
  - §4'te "Katman (Renk, Zaman, Görelilik)" satırında Tahminler ve Köprüler yok.
  - Faz satırında "sıcaklık kaydırıcısı"; `src/i18n/tr.ts:601`'de "sıcaklık sürgüsü".
- **Öneri:** Satırları tek standarda göre yeniden yazın. Örnek: "kabuk: ilk geçtiği yerde 'kabuk (katman)'". Tek biçim olarak `sıcaklık kaydırıcısı` seçilsin ve `:601` buna göre düzeltilsin.

**M15. Yöntem sayfasında tarih yazımı karışık**
- **Sorun:** Aynı kaynak kaydında ISO tarih ("2026-12-02") ile Türkçe tarih ("2 Aralık 2026") yan yana. Bir notta da konuşma dili var ("bağlıyor"). TDK tarihleri "3 Aralık 2026" ya da "03.12.2026" biçiminde yazar.
- **Kanıt:** `pipeline/curated/sources.json:7` (ciaaw), `:335` (pubchem: "…NLM telif sayfasına bağlıyor").
- **Öneri:**
  - Görünen notlarda tarihler `3 Aralık 2026` biçiminde yazılsın. "Sürüm / tarih" sütununda ISO biçimi kalabilir, ama bir biçim seçilip her yerde o kullanılsın.
  - "bağlıyor" → `bağlar`.

## Sorun bulunmayan kontroller

- **`<html lang="tr">`, `og:locale="tr_TR"`, JSON-LD `inLanguage: "tr"`:** Doğru (`index.html:2`, `:16`).
- **`toUpperCase` / `toLowerCase`:** `src/` içinde hiç çağrılmıyor. Tek bilinçli istisna `src/lib/urlState.ts:59` (Latin sembol için `en-US`), doğru kullanım.
- **Türkçe sıralama:** Arama `Intl.Collator('tr')` ile sıralıyor (`src/lib/search.ts:58`).
- **`formatQuantity`, `formatPercent`, `formatScientific`:** Kurala uygun: bölünmez boşluk, `%45`, `1,785 × 10⁻⁴ g/cm³`.
- **Yıllar:** Binlik ayırıcısız yazılıyor ("1868").
- **Matris ve geçiş özeti:** Yüzdeler doğru biçimde ("%98"). Geçiş özeti cümlesi TERIMLER.md'deki "yüzdeye iyelik eki getirilmez" kuralına uyuyor.
- **Element sembolüne ek:** `tr.ts`'de ve ekranda görünen veri metinlerinde 0. Tek ekli kısaltma birim "K"de (M1).
- **Ton:** Ünlem 0, emoji 0, "A · B · C" ayraçlı dizi 0. "Sen" diye seslenen samimi ton yok; doğrudan seslenme Ö1'deki "-ın / -iniz" kipli cümlelerle sınırlı.
- **Kategori, element ve blok adları:** TERIMLER.md §1–§3 ile uyumlu ("soy gazlar", "reaktif ametaller", "s-bloğu"). Yasaklı karşılıklardan yalnızca "kamera" (Ö5), "diyagonal" (M8) ve "yörünge" (M9) bulundu.
- **Hakkında sayfasındaki Neon örneği:** Şekil 3 metni canlı sahneyle aynı (Klasik → Kuantum kulesi: F ve Ar kalıcı, Na yeni, He kopan; "2/3").

## Kapsam dışı gözlemler (madde sayısına katılmadı; ilgili denetime not)

- **R2 (bilim):** Bu sayılar arayüzde görünüyor ama kaynak kaydında karşılıkları yok:
  - `src/i18n/tr.ts:217` "iyonik–kovalent ayrımı için 1,5 ile 2,0 arasında farklı değerler" (AGENTS.md §2 kural 1);
  - `:433` ve `:640` "Calvo ve ark. (2013) … ≈355 K": `src/data/sources.json`'da Calvo 2013 kaydı yok;
  - `:445` "≈100 K".
- **R2:** He, Ne, Ar, Kr, Xe ve Rn'nin kovalent yarıçapı "Bilinmiyor" (`absent`/`unknown`) olarak işaretli. Cordero ve ark. (2008) tablosunda soy gazlar için değer bulunduğunu hatırlıyorum; doğrulanmalı. Değer mendeleev'de boşsa nedeni "bilinmiyor" değil, "kaynakta yok" olmalı.
- **R3 (görsel):**
  - Hakkında sayfasındaki "Mevcut veri tabanının kapsamı" bölümü (118 / 19 / 20 / 4 / 3) bir istatistik bandı gibi duruyor; "01–04" numaralı sütunlar da "1-2-3" adım dizisini andırıyor (DESIGN.md §9).
  - 390 px mobilde kulede "f-bloğu (ℓ =" etiketi kesiliyor ve "n + ℓ = 7/8" satır etiketleri üst üste biniyor (mobilde kule görünümü, varsayılan açılış).

## İnşa rolünün yanıtları

Yanıtlayan: inşa rolü (Claude Code), 2026-12-13. Her madde kaynağında doğrulandı. Değişiklikler `npm run lint`, Vitest (120), Playwright akış testleri ve pytest (184) ile denetlendi.

**Kritik**

- **K1 — uygulandı.** `tr.app.pageTitle` ve `index.html`'deki üç yer "Mercek — Canlı periyodik sistem". Vitest başlığı denetler (`tests/unit/tr.test.ts`).
- **K2 — uygulandı.** `tr.ts`'deki bütün sayı ve birim çiftleri bölünmez boşlukla yazıldı; "≤ 1100 px" → "≤ 1.100 px". Önerilen Vitest denetimi eklendi: `tr` nesnesindeki her dizgide `\d (K|°C|atm|px|pm|eV|nm|kJ/mol|g/cm³)` aranır.
- **K3 — uygulandı.** Yöntem metni önerilen biçimde ("Antik Çağ'dan beri bilinenler" ile, M6). He, F, Zn, Ru notları `pipeline/curated/discovery_years.csv`'de "elde edildi" oldu; veri hattı yeniden çalıştırıldı. Yalnızca `elements.json` ve `sources.json` değişti; benzerlik haritası bu ortamda farklı UMAP koordinatı ürettiği için depodaki hâli korundu (`docs/FIKIRLER.md`).
- **K4 — uygulandı.** Bolluk biçimleme `formatAbundance` adıyla `src/inspector/format.ts`'e taşındı; 0,001'in altında iki anlamlı basamak. ³He "%0,0002". Vitest denetler.
- **K5 — uygulandı.** Kutu ve ipucu artık "Tahminler" anahtarına bakar (`ElementTile.tsx`, Stage'e `showEstimates` geçirildi). Kapalıyken kutu "—", ipucu "tahmini (gizli)" yazar ve kesikli çerçeve çizilmez. Açıkken ipucunda ", tahmini", hesap değerlerinde ", hesap" yazar. Yeni Playwright testi Pr ve H üzerinde denetler (`tests/e2e/color.spec.ts`). R2'ye bildirim gerekmedi: veri değişmedi, yalnızca gösterim kurala uyduruldu.

**Önemli**

- **Ö1 — uygulandı.** Önerilen metinlerin hepsi. Karşılaştırma şeridi: "Karşılaştırma: Demir — İkinci element için sahnede başka bir elemente tıklanır (veya Shift + tık)." Kod yorumlarındaki "optik nişangâh" da "büyüteç" oldu.
- **Ö2 — uygulandı.** `symbolKey` ve `symbolQueryKey` `src/lib/tr.ts`'e taşındı (paylaşılabilir bağlantı da bunu kullanır). Sorgudaki "ı" ve "İ" sembol karşılaştırmasında "i" sayılır. Testler: "i", "I", "ı" → 53; "in" → 49; "ir" ve "ır" → 77.
- **Ö3 — uygulandı.**
- **Ö4 — uygulandı** (ilk öneri): "Komşular (mercek: Kuantum kulesi)".
- **Ö5 — uygulandı.** "Bakışı sıfırla"; Kimyasal hatlarda Önden, Eğik, Yandan, Üstten.
- **Ö6 — uygulandı.** "Yükseklik ölçütü", önerilen açıklama ve Yöntem metinleri, Hakkında şeması "2B hat / 3B yükseklik"; terim TERIMLER.md §4'te.
- **Ö7 — uygulandı.** `tr.compass` bölümü eklendi; kule pusulası "Sütun / n + ℓ / ℓ", hatlar "Sıra / Yükseklik / Aile". Okuma kutusundaki "n + ℓ" ve "ℓ = " de `tr.ts`'den gelir. "Sütun" sağ kenarda kesildiği için pusula SVG'sine `overflow: visible` verildi (kutunun iç payında kalır; ekran görüntüsüyle denetlendi).
- **Ö8 — uygulandı.** Hakkında metni "mercek" der; Klasik seçenek düğmesi "Tablo: 18 sütun, IUPAC".
- **Ö9 — uygulandı.** Panel "Korunan komşuluk: 2/3 (önceki mercekteki komşulardan bu mercekte de komşu kalanlar)"; Hakkında sayfası ve Şekil 3 "Korunan: 2/3". Kullanılmayan `announce.overlapPrefix` silindi.
- **Ö10 — uygulandı.** "kimyasal aile" TERIMLER.md §2'ye eklendi; Hakkında'daki "aile sütunları" → "grup sütunları".
- **Ö11 — uygulandı.**
- **Ö12 — kısmen uygulandı.** Önerilen uzun adlar kapalı seçicide kesildi ("Periyodik eğilimler (atom yarıçapı, b…"; ekran görüntüsüyle görüldü). Eksenler hemen yandaki üç seçicide yazılı olduğu için ad kısa tutuldu: "Periyodik eğilimler", "Isıl özellikler", "Bağ eğilimi", "Mendeleev numarası ve kütle". Kısaltmalar (EN, İlgi), eğik çizgili büyük harf dizisi ve "Mendeleev sırası" kalktı.
- **Ö13 — uygulandı.** Yöntem ve Hakkında metinleri ile TERIMLER.md ("Tahminler": alt çubukta; mobilde Katman sayfasında).
- **Ö14 — uygulandı.** "Mercek'e özgü olan…", "Kaynaklar ve katkı", "Her değerden kaynak kaydına"; giriş paragrafından "tek bir satır açıklamaya ihtiyaç duymadan" çıkarıldı.
- **Ö15 — uygulandı.** `pipeline/curated/sources.json` notlarında "proje kararı, 3 Aralık 2026", "açık lisansı olmayan makaleler için proje kuralı", "süper ağır işareti"; dosya yolu ve "Bu durum Yöntem sayfasında belirtilir" silindi. Veri hattı yeniden çalıştırıldı.
- **Ö16 — uygulandı, yazım doğrulaması açık.** Kısa çizgi her yerden kalktı: "eş değer". TDK biçimini bu ortamdan ben de doğrulayamadım (sozluk.gov.tr yanıt vermedi, web aramasında kesin kaynak çıkmadı). TERIMLER.md'ye "doğrulanınca tek biçime geçilir" notuyla yazıldı. Listelenen bütün terimler TERIMLER.md §2 ve §4'e eklendi; onay kaydında "kullanıcı onayı bekliyor" olarak işaretli.

**Küçük**

- **M1 — uygulandı.** "helyum 1 atm basınçta mutlak sıfıra kadar sıvı kalır".
- **M2 — uygulandı.** `tr.ts`'deki üç U+2019 düz kesmeye çevrildi; kural TERIMLER.md §5'te.
- **M3 — uygulandı.** `formatNumber` baştaki "-" işaretini "−" (U+2212) yapar; Vitest denetler. Bütün çağrı yerleri yalnızca görüntü içindir (ayrıştırılan değer yok).
- **M4 — uygulandı.** Görelilik kartında "Ölçüm; Tablo 2, Hg satırı…"; çapraz ilişkide "OpenStax Chemistry 2e; Bölüm 10 (iyonik ikame) …; mendeleev". Ayırıcı `tr.inspector.locatorSep`.
- **M5 — uygulandı.** 10¹⁵ yıl ve üstü bilimsel gösterimle ("2,25 × 10²⁴ yıl", "7,91 × 10²⁰ yıl"); katrilyon–septilyon anahtarları silindi. "dakika" ve "saat" açık yazılır. Vitest denetler.
- **M6 — uygulandı.** Etiketler "Antik Çağ"; keşif notlarında "Antik Çağ'da", "Antik Çağ'dan beri".
- **M7 — uygulandı.** detay, dinamik, Aktif, deterministik (tr.ts ve README), epistemik ve "+" / "/" ile kurulan ifadeler.
- **M8 — uygulandı.** "yarı deneysel", "birlikte geçişlerinden", "çapraz taramalıdır", "çıkarıldığından" ve tek biçim "veri tabanı" (TERIMLER.md §5). "veri tabanı"nın TDK biçimi de bu ortamda sözlükten doğrulanamadı; denetçinin belirttiği biçim seçildi.
- **M9 — uygulandı.** "görelilikli büzülmesi"; "katı veya sıvı hâli hiç ölçülmedi" (panel ve Yöntem); spin–yörünge istisnası TERIMLER.md §2'de.
- **M10 — uygulandı.** "Boyut: 3B" (Özellik uzayı ve Kimyasal hatlar). `tests/e2e/scatter.spec.ts` yorumundaki eski ad metin denetlemez.
- **M11 — uygulandı.**
- **M12 — uygulandı.** 14 cümlenin hepsi. "Elektronegatiflik farkı (|Δχ|)" panel satırında "(|" ile "Δχ|)" arasından bölündüğü için mutlak değer çizgilerinin yanına sözcük birleştirici (U+2060) kondu.
- **M13 — uygulandı.** Listelenen kullanılmayan anahtarların hepsi silindi (`relativitySummaries.*.student`, `similarity.method`, `propertySpace.showEstimates`, `element.discoveryYear`/`superheavy`/`superheavyNote`, `inspector.boxesNote`, `classic.groupAxis`/`periodAxis`, `announce.overlapPrefix`). `boxesNote` metninin panelde gösterilmesi **ertelendi**: yeni arayüz öğesi olduğu için yayın sonrasına, `docs/FIKIRLER.md`'ye yazıldı.
- **M14 — uygulandı.** Derinlik kalıntıları (Teknik modda / Öğrenci modunda) TERIMLER.md'den kaldırıldı; Katman satırına Tahminler ve Köprüler eklendi; tek biçim "sıcaklık kaydırıcısı" (Yöntem metni de buna çevrildi).
- **M15 — uygulandı.** Görünen notlarda tarihler "3 Aralık 2026" biçiminde; "Sürüm / tarih" sütunu ISO biçiminde kaldı (kural TERIMLER.md §5'te). "bağlıyor" → "verir ve … bağlar".

**Kapsam dışı notlar**

- **R2, "1,5 ile 2,0" — uygulandı.** Kaynaksız sayılar arayüzden çıkarıldı; cümle "Bölgeler arasındaki sınırlar kaynaktan kaynağa değiştiği için bağ türü etiketi verilmez." olarak kaldı.
- **R2, Calvo 2013 ≈355 K — reddedildi (gerekçe).** Değer `docs/KAYNAKLAR.md`'de DOI, sayfa ve birebir alıntıyla kayıtlı ("from 355 K (82 °C) to 250 K (−23 °C) upon inclusion of relativity"; AGENTS.md §4.3 açık lisanssız makale kuralı). Eksik olan yalnızca `sources.json` kaydı; o da bilim denetimine not olarak `docs/DURUM.md`'ye yazıldı.
- **R2, ≈100 K — reddedildi (gerekçe).** Oganesson kartındaki Smits ve ark. 2020 değerlerinden (görelilikli 325 K, göreliliksiz 220 K) türetilir; kaynaklı iki sayının farkıdır.
- **R2, soy gazların kovalent yarıçapı — ertelendi.** Veri hattı ve kaynak incelemesi ister; `docs/FIKIRLER.md`'ye ve bilim denetimi için `docs/DURUM.md`'ye yazıldı.
- **R3 notları** görsel denetim raporunda (`docs/review/ASAMA-9-gorsel.md`) yanıtlanır.
