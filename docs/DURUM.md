# DURUM.md — Projenin anlık durumu

Her oturum bu dosyayı okuyarak başlar; her görev ve aşama sonunda güncellenir.

## Şu anki aşama

**Benzerlik haritasında iki yakınlık birlikte** (2026-12-21, Claude Code; kullanıcı: haritada yan yana duran elementler komşu bağlanmıyor). Komşular yine özgün çok boyutlu uzaydan gelir (k = 4); haritada en yakın görünen 4 karodan komşu olmayanlar artık ince kısa kesikli çizgiyle (`mapNear`, `--komsu-harita`) işaretlenir ve panelde "haritada yakın" diye ayrı listelenir (`mapNearest` in `src/lenses/similarity.ts`). Ölçüm: 2B en yakın 4 ile gerçek komşular Magpie'de %61, Mat2Vec'te %53 örtüşür. Komşuluk hesabı, geçiş özeti, uyum tablosu ve komşuluk yolu değişmedi. Aynı PR'da Hakkında kaynakçasına Villars 2004 eklendi ve `sources.json`'daki yanlış künyesi düzeltildi (doğrusu 367, 167–175, doi 10.1016/j.jallcom.2003.08.060). Testler: lint, 227 Vitest, 90 Playwright e2e, build, check:slop, 203 pytest (ilk commit'te).

**Hatlar'da yakınlaştırma korunur** (2026-12-15, Claude Code; kullanıcı: "hatlar kısmında sürekli %100'e geri dönmesi ... atomların nasıl dizildiğini görmek zor"). 3B Kimyasal hatlarda her döndürme `getLinesScene`'i yeni bir konum haritasıyla yeniden kuruyordu; sahne bunu yeni düzen sayıp yakınlaştırmayı %100'e, kaydırmayı merkeze sıfırlıyordu. Konumlar artık kamera dışındaki seçeneklere göre önbellekte tutulur (Özellik uzayındaki gibi); döndürme ve Bakış düğmeleri yalnızca kamerayı değiştirir. Hat sırası, özellik, log, tahmin ya da 2B/3B değişince sıfırlama sürer. Testler: `tests/e2e/lines-zoom.spec.ts` (3B testi eski kodda kırmızı), `tests/unit/viewport-3d.test.ts`; 224 Vitest, 89 Playwright e2e, lint. pytest çalıştırılmadı (veri değişmedi).

**Keşifler kaldırıldı** (2026-12-15, Claude Code; kullanıcı kararı: "Menüdeki keşifler kısmı berbat duruyor. Keşifleri direkt yok et."). Rehberli keşif özelliği bütünüyle silindi: `src/lib/journeys.ts`, Menü ve telefon menüsündeki Keşifler bölümü, Hakkında sayfasındaki "Rehberli bilimsel keşifler" bölümü, sol üstteki adım kutusu, `AppState` alanları ve `START/STEP/CLOSE_JOURNEY` eylemleri, `kesif`/`adim` URL parametreleri, `tr.journeys` metinleri ve rehberdeki Keşifler maddesi. Eski `?kesif=` bağlantıları hata vermez, parametre yok sayılır (birim testi var). Keşif metinleri için bekleyen R2 denetimi artık gerekmez.

**Erişilebilirlik taraması ve `npm run verify`** (2026-12-14 gecesi, Claude Code; v2.0 eleştirisi §5.3 ve §4.5). `@axe-core/playwright` ile `tests/e2e/a11y.spec.ts`: altı temada Klasik + inceleme paneli, beş mercek, karşılaştırma ve komşuluk yolu, faz ve zaman katmanları, Menü, Nasıl kullanılır? penceresi, Hakkında, Yöntem, telefonda kule ve inceleme sayfası; WCAG 2.0/2.1 A ve AA kuralları. Kontrast ve yapı kurallarında ihlal çıkmadı. Tek bulgu WCAG 2.5.3 (görünen yazı erişilebilir adda yok) idi ve 100'ü aşkın düğmede düzeltildi: element kutularının adı artık görünen sembolle başlar ("Fe, Demir, atom numarası 26, geçiş metali"; `DESIGN.md` §8), komşu ve köprü düğmeleri adlarını içeriklerinden alır ("Mn Mangan"), mercek düğmeleri "1 Kuantum kulesi" (rakam `aria-keyshortcuts`), yakınlaştırma düğmesi görünen yüzdeyle başlar, Bağlantı, Menü öğeleri, komşuluk yolu sembolleri ve telefondaki bakış düğmesi aynı kurala uyar. Kutulardaki atom numarası ve özellik değeri etiket değil veri olduğundan bu kural kutularda ayrı tutulur (gerekçe testte). Bu tarama bir ekran okuyucuyla (NVDA, VoiceOver) elle denemenin yerini tutmaz; o deneme hâlâ yapılmadı. `npm run verify` lint, Vitest, derleme, kalıp taraması, pytest ve Playwright'ı art arda çalıştırır (`AGENTS.md` §8, §9).

**Radyal dağılım sekmesi** (2026-12-14 gecesi, Claude Code; kullanıcı gece boyunca özelliği inşa rolünün seçmesine izin verdi). İnceleme panelindeki orbital şekline üçüncü sekme: dış alt kabukların hidrojen benzeri radyal olasılık dağılımı r²R² (`src/lib/radial.ts`, `RadialPlot` `ElectronDiagrams.tsx` içinde). Seçim gerekçesi: `FIKIRLER.md`'deki kalan fikirlerden yeni veri ve kaynak gerektirmeyen, yeniden tasarımla (PR 7) ve gece çalışan veri işiyle çakışmayan, öğrenciye bir ders kitabı kavramını (alt kabukların çekirdeğe sokulması, ör. demirde 4s ile 3d) element üstünde gösteren tek fikir. Eksende sayı yok: Z = 1 ölçeği elemente özgü değildir; yeni bilimsel değer ekranda görünmez, R2 gerekmez. `tests/unit/radial.test.ts` (48 test: Laguerre ve kapalı biçimler, n ≤ 7 ve ℓ ≤ 3 için normalizasyon, ⟨r⟩ = [3n² − ℓ(ℓ+1)]/2, düğüm sayısı, ℓ = n − 1 tepesi n²), `tests/e2e/radial.spec.ts`. Testler: 224 Vitest, 60 Playwright e2e + 1 akıcılık, 190 pytest (+1 atlanan), `npm run lint`, `npm run build`. PR 7 dalının üstüne kuruldu.

**Elektron ilgisi verisi tamamlandı ve düzeltildi** (2026-12-14, Claude Code, kullanıcı gece otonom çalışma istedi). Bütün "veri yok" değerleri tarandı; ölçümü olan ve ücretsiz okunabilen kaynak bulunan tek alan elektron ilgisiydi. Ağır elementlerdeki boşlukların (erime/kaynama noktası, yoğunluk, iyonlaşma enerjisi Z ≥ 109) çoğu gerçekten ölçülmemiş.

- **Hatalı eski değerler:** mendeleev'deki lantanit elektron ilgileri eski ölçümlerdi ve yeni fotoelektron ölçümlerinin dokuz-yirmi katıydı (Nd 1,916 → 0,09748 eV; Pr 0,962 → 0,10923; Tb 1,165 → 0,13131; Eu 0,864 → 0,116; Lu 0,34 → 0,23882; La 0,47 → 0,557546; Ce 0,65 → 0,60016). Toryum (0,608 eV) ve uranyum (0,309 eV) ilk kez değer aldı. Hepsi `literature_values.csv` üzerinden, kaynak ve birebir alıntıyla.
- **Kaynak katmanları:** Eu CC BY (tam metin depoda, alıntı otomatik denetlenir). U, Th (Ciborowski 2021, OSTI'de ücretsiz) ve Ce (Fu 2020, IOP'de ücretsiz) AGENTS.md §4.3 kuralına tam uyar. **Pr, Nd, Tb, Lu ve La değerleri yalnızca herkese açık özetlerden alındı** (tam metin ücretli). Kullanıcı kararı (2026-12-15): herkese açık özet, ücretsiz okunabilir kaynak sayılır; kural AGENTS.md §4.3'e eklendi.
- **Kod:** `literature_values.csv` artık açık lisansı olmayan (metni depoda olmayan) makaleleri de kabul ediyor; alıntı denetimi raporda "elle (R2)" diye işaretleniyor. Yöntem sayfasına bir sınırlama notu eklendi.
- **R2 (bilim denetimi) gerekli:** yeni 6 kaynak ve 9 değer.
- **Not:** `npm run data` bu makinede `similarity.json`'ı farklı üretti (UMAP koordinatları), veri değişikliği olmadan. Dosya geri alındı; bilinen sorun (`docs/FIKIRLER.md`, 2026-12-13 satırı).

**Tam ekran sahne düzeni** (2026-12-14 gece, Claude Code; kullanıcı Ayıraç etiketi sonucunu beğenmedi, en çok yerleşim ve boşluktan rahatsızdı, üç önizlemeden "Tam ekran sahne"yi seçti). Ayrıntı `DESIGN.md` §6.0; önizlemeler proje dosyalarında `mercek/tasarim-arastirma/yerlesim/`.

- **Kule:** eğik bakış alttan bakar (`TOWER_CAMERAS.oblique` = yaw −0,32, pitch −0,5, distance 46). Bloklar sol alttan sağ üste basamaklanır; 1440×900'de kule yüksekliğin ≈%45'i yerine ≈%65'ini kaplar. Başlık bu bakışta sahneyi aşağı itmez. Telefonda f-bloğu yukarı alındı.
- **Sol üst:** büyük marka, mercek adı başlık olarak, kulede kategori lejandı.
- **Sağ üst:** arama + tek Menü (yedi bağlantının yerine; `src/controls/MainMenu.tsx`, eski `TopUtilityMenus.tsx` silindi).
- **Alt:** mürekkep zeminli mercek şeridi solda; Bakış, Renk, Katmanlar açılır grupları sağda.
- **Testler:** 175 Vitest, 114 Playwright (e2e + ekran görüntüleri), `npm run lint`. E2e testleri düğmelerin yeni yerine göre güncellendi (Menü, Bakış ve Katmanlar panelleri önce açılır). `focus.spec` solma opaklığı paralel koşuda bir kez 0,41 okudu (geçiş sürerken), tek başına geçiyor.
- **Gece eki (kullanıcı uyurken, aynı PR):** telefonda kule büyütüldü (eğik bakış yaw −0,45, kulede sağ pay 56 → 16 px, f-bloğu 10 satır aşağıda; 390 px'te Fe kutusu 10 → 13 px). İnceleme panelinin başı etiket kartı oldu (çerçeve, büyük sembol). 176 Vitest, 114 Playwright, 2 alt yol, 190 pytest, lint, build.
- **Açık kalan:** telefonda kule hâlâ genişliğe takılıyor (18 sütun 390 px'e sığmak zorunda); üstten bakışta telefonda 6 f-bloğu sembolü p-bloğunun arkasında kalıyor (bu oturumdan önce de 7 idi).

**Tam ekran düzeninde hata ayıklama** (2026-12-14 gece, Claude Code; kullanıcı uyurken, PR 7'nin dalına ayrı PR). Beş mercek, bütün seçenekler, altı tema, rehber, klavye ve 1920–360 px arası on iki boyut tarandı:

- **Kule ara boyutlarda başlığın arkasındaydı:** Sol üst başlık ve lejant zeminli kutu olarak sahnenin üstünde durur. 1024×768'de 38, 900×700'de 61, 1120×600'de 10 element görünmüyordu (eski "paneller kutulara binmez" testi `elementFromPoint` kullandığından `pointer-events: none` başlığı görmüyordu). Sığdırma (`Stage.computeFit`, `avoidCorner`) kutular başlık köşesine girerse köşenin basamaklarının (yazı bloğu, dar lejant sütunu) altındaki ya da sağındaki alanı seçer. Başlığın zemini yalnızca yazılarındadır.
- **Pusula:** eksen adları üst üste biniyordu; ad, öteki adlara, uçlara ve çizgilere binmeyen yere konur.
- **Açık kalan paneller:** Menü ve Bakış/Renk/Katmanlar odak klavyeyle dışarı geçince kapanır ("/" ile arama); kapanırken gelen Esc aramayı kapatır.
- **Zaman şeridi:** Zaman açıkken alt çubukta kaydırıcı, yıl ve "Bu yılda bilinen: N element" (telefonda da). Önceden yıl yalnızca Katmanlar panelindeydi.
- **Odak halkası:** mürekkep zeminli mercek şeridinde görünmüyordu (altı temada); şeritte zemin tonunda, içe çizilir.
- **Yakınlaştırma:** `will-change: transform` kutuları ilk ölçeğinde boyuyordu, %400'de semboller bulanıktı. Yakınlaştırılmış sahne durunca (`data-yakin`) katman bırakılır.
- **Dar ekran menüsü:** Esc ile kapanır, rehber kapanınca odak menü düğmesine döner, Sayfalar başlığı var (Keşifler 2026-12-15'te kaldırıldı). Telefonda karşılaştırma ipucunda "Shift + tık" yazmaz.
- **Testler:** `tests/e2e/design-regressions.spec.ts` (8 test, hepsi eski kodda kırmızı ya da yeni davranışı denetler). 176 Vitest, 68 Playwright (e2e + akıcılık), 2 alt yol, 190 pytest (+1 atlanan), lint, build.
- **Açık kalan:** Yatay telefonda (844×390) kule küçük, inceleme sayfası açılınca sahne ≈60 px'e iner. Telefonda Özellik uzayı ve Benzerlik haritası kutuları ≈8–10 px (çizim alanı 32 × 17,5 birim, genişliğe takılıyor; dikey çizim alanı çakışma payını bozar). 3B Özellik uzayında kutular küçük, "Veri yok" rayı büyük. Klasik'te 1440 px'te uzun adlar üç noktayla kısalıyor (yazı 11 px altına inmiyor).

**Yeniden tasarım: "Ayıraç etiketi" ve metinler** (2026-12-14 akşam, Claude Code; kullanıcı isteği: tasarım ve Hakkında/Yöntem metinleri "AI slop" gibi duruyordu). Araştırma ve yön önizlemeleri proje dosyalarında `mercek/tasarim-arastirma/`.

- **Skill'ler:** `pbakaus/impeccable` depoya eklendi (`.claude/skills/impeccable/`, Apache 2.0; telemetri `.impeccable/config.json` ile kapalı, kancalar kurulmadı). Türkçe metinler için kullanıcı hesabına `turkce-sade-yazim` skill'i kaydedildi. `theclaymethod/unslop` (yalnız İngilizce) ve `taste-skill` (şirket sitesi kuralları Mercek'le çelişiyor) elendi.
- **Teşhis:** impeccable koyu varsayılanı "tek vurgulu gri ekran" olarak işaretledi. Dedektör: Hakkında telefonda 266 px sağdan taşıyordu (geniş şekil ızgara sütununu esnetiyordu), başlık ölçeği düzdü (1,2:1).
- **Yeni varsayılan tema `etiket`** (DESIGN.md §2.0): beyaz etiket kutular, mürekkep kenar, kategori renginde üst şerit, Archivo dar kesim semboller; panel başı kategori şeridiyle açılır. Koyu tema `data-tema="koyu"` ile isteğe bağlı. Tanımsız `--yazi-baslik` / `--yazi-sm` token'ları (marka yazısı, dışa aktarım) düzeltildi.
- **Metinler:** Hakkında baştan yazıldı (somut neon örneğiyle açılır, "X değil, Y" zinciri, noktalı virgül yığınları ve savunmacı cümleler çıktı; bütün sayılar, atıflar ve tarihler korundu). Yöntem'in Hakkında'yı tekrar eden giriş paragrafı yeniden yazıldı, sınırlamalardaki noktalı virgüller bölündü.
- **Testler:** 175 Vitest, 59 Playwright e2e, 2 alt yol testi, 190 pytest (+1 atlanan), `eslint`, `tsc -b`, `vite build`.
- **Açık kalan:** Kule masaüstünde hâlâ ekranın ortasında ince bir şerit; alt çubuk kalabalığı (≈20 denetim tek satırda) gruplanmadı. Diğer beş temaya etiket şeridi uygulanmadı (bilinçli: şerit `--kutu-serit: 0px`).

**"Nasıl kullanılır?" rehberi** (2026-12-14, kullanıcı isteği: Görelilik, Tahminler, Köprüler, Magpie, Mat2Vec, Mendeleev sırası vb. bütün seçenekler açıklansın). Üst çubukta Hakkında'nın solunda (telefonda menüde) "Nasıl kullanılır?" düğmesi; açılan pencere altı bölümde her merceği, mercek seçeneğini, renk ve katmanı, inceleme ve karşılaştırma araçlarını ve üst çubuk araçlarını anlatır. Metinler `tr.help` içinde; `tests/unit/help.test.ts` arayüzdeki bütün denetim adlarının rehberde geçtiğini, `tests/e2e/help.spec.ts` açma, kapatma, odak ve 390 px sığmayı denetler. `DESIGN.md` §6.7, `TERIMLER.md`. Yeni bilimsel sayı yok (Magpie 97 / Mat2Vec 118 ve ±%3 mevcut metinlerden).
**Canlı site düzeltmeleri** (2026-12-14, Claude Code). Site 1440×900 ve 390×844'te gezilerek bulunan kusurlar:

- **Üzerine gelme kartı yanlış elementi gösteriyordu:** Bir kutuya tıklayınca panel açılıyor, sahne yeniden sığıyor ve imlecin altına başka bir kutu geliyordu; tarayıcı bunun için "pointerenter" verdiğinden kart Hg seçiliyken "Ar Argon" gösteriyordu (v2.0 eleştirisi §2.6). Sahne yeniden sığınca (mercek, panel, boyut) kart susturulur, imleç gerçekten kımıldayınca yeniden çalışır (`Stage.tsx`, `hoverArmedRef`).
- **Başlıklarda kutu çerçevesi:** Bağlantıyla açılan inceleme panelinde ve Hakkında / Yöntem sayfalarında başlık, ekran okuyucu için odaklandığında görünür bir odak çerçevesi çiziyordu. Başlıklar etkileşimli olmadığından çerçeve kaldırıldı; odak taşınmaya devam eder.
- **Panelde "Geçiş / metali":** 320 px panelde Bağlantı ve Karşılaştır düğmeleri kategori adını ikiye bölüyordu. Ad tek satırda kalır, yer yoksa düğmeler alta geçer.
- **Telefonda Kimyasal hatlar okunmuyordu:** 34 elementlik geçiş metali hattı 390 px'e sığdırılınca kutular ≈5 px'e iniyor, aile adları üst üste biniyordu. Dar ekranda (≤ 860 px) hatlar en çok 15 elementlik satırlara bölünür, aile adı hattın üstüne yazılır; kutular ≈20 px.
- **Telefonda eksen yazıları:** Özellik uzayında "Atom yarıçapı (pm)" başlığı tik yazısına biniyordu. Eksen yazılarının dünya birimindeki aralığına ekranda en az piksel uzaklığı eklendi (`GuideText.anchorFrom` / `minPx`).
- **Büyüteç ipucu:** Telefondaki "Bir elemente basılı tutulduğunda büyüteç açılır." şeridi sahnenin alt satırını örtüyordu (Hatlar'da soy gazlar), inceleme sayfası açıkken de sayfanın üstünde kalıyordu. Sahne artık ipucunun üstüne sığar; inceleme sayfası açıkken ipucu gizlenir.
- **Testler:** `tests/e2e/regressions.spec.ts` (4 test, eski kodda dördü de kırmızı) ve Hatlar dar ekran birim testi. 167 Vitest, 57 Playwright e2e + 1 akıcılık, 190 pytest (+1 atlanan), `npm run lint`, `npm run build`.
- **Açık kalan (tasarım kararı):** Kule açılışta 1440×900'de ekranın ortasında ince bir şerit; telefonda inceleme sayfası yarı açıkken sahne yine küçük kalıyor. Bunlar "Açık denetim maddeleri"ndeki telefon yerleşimi kararına bağlı.

**v2.0 onarımı** (2026-12-14, Claude Code; eleştiri: proje dosyalarında `mercek/ELESTIRI-v2.md`). Aşağıdaki v2.0 kaydı "doğrulandı" diyordu, ama pytest (4 hata) ve Playwright (7 hata) hiç çalıştırılmamıştı; bazı maddeler yarım kalmıştı. Bu onarımda:

- **Testler yeşil:** 166 Vitest, 53 Playwright e2e, 190 pytest (+1 platforma bağlı atlanan), `npm run lint`, `npm run build`.
- **Gerilemeler:** Varsayılan renklendirilen özellik sessizce Pauling elektronegatifliğine geçmişti; birinci iyonlaşma enerjisine döndü (soy gazlar yine renkli). Tc gibi elementlerdeki köşeli parantez notu "en uzun ömürlü" diyordu (CIAAW başvuru izotopu her zaman en uzun ömürlü değildir); "başvuru izotopunun kütle numarası" oldu. Hakkında sayfasındaki keşif satırları "Bu mercekte aç" yazıyor ve mercek tuşu gibi numaralanıyordu; düğme "Keşfi başlat" oldu, numara kalktı. Özellik uzayının eksen seçicileri 1440 px'te artık "Boyut" açılır panelinde (eğilim ve "Gerçek konumlar" denetimleri çubuğu doldurdu); testler buna göre güncellendi.
- **Veri paketi ayrımı kaldırıldı:** `elements_core.json` / `elements_detail.json` üretiliyordu ama arayüz ikisini de kullanmıyordu; ana paket tam `elements.json`'ı yüklemeye devam ediyordu. Ölçüm: gerçek bir ayrım element verisini yalnızca ≈%18 küçültür (kule ve kutular alt kabuklara ve basamak bilgisine ilk çizimde ihtiyaç duyar). Dosyalar ve kullanılmayan `loadElementDetails` silindi; `build_95_types.py` yalnızca `types.generated.ts` üretir. Gerekçe `docs/FIKIRLER.md` içinde.
- **Ölü kod ve sızan dosya:** Hiçbir yerden içe aktarılmayan `src/stage/pinnedRail.ts` silindi. `public/assets/aistudio/` altındaki yapay zekâ oturum günlüğü her derlemeyle sitede yayımlanacaktı; silindi ve `.gitignore`'a eklendi.
- **NIST spektrumu:** `build_85_spectra.py` her çalıştırmada internetten indiriyordu (veri hattının ağsız kuralı). İndirme `fetch_sources.py nist-handbook`'a taşındı; sayfaların SHA-256 özetleri `pipeline/sources/nist-handbook/manifest.json`, görünür bölgedeki çizgilerin olgusal değerleri `pipeline/curated/nist_handbook_lines.json` içinde. Çıkan çizgi kümesi öncekiyle birebir aynı; `rel` artık 0,08'e kırpılmıyor (çizimdeki alt sınır `SpectrumStrip` içinde zaten var). `calvo2013-hg` ve `nist-handbook` `KAYNAKLAR.md` ve kaynak testlerine eklendi.
- **Kullanıcı kararı (2026-12-14): spektrum şeridi kalır**, NIST atıfla ve yalnızca olgusal değerlerle kullanılır. Kaynak kaydı NIST Handbook'u "kamu malı" diye yazıyordu. Bu tablolar NIST Standart Referans Verisi'dir (SRD 108); NIST'in telif sayfasına göre SRD'nin telifi ABD Ticaret Bakanlığı adına korunur. Sayfalar bu yüzden depoya alınmaz; kayıt düzeltildi.
- **Keşif metinleri:** Altın adımı göreliliksiz hesabı (3,5 eV) ölçümle (2,4 eV) kıyaslıyordu; artık hesap ↔ hesap (3,5 → 1,85 eV), ölçüm ayrıca yazılı. Kopernikyum "oda sıcaklığına yakın kaynar" diyordu; kaynaktaki değerler (erime 283 K, kaynama 340 K, göreliliksiz erime 643 K) yazıldı. Cıva adımında görelilikli hesap (231 K) ile ölçüm (234 K) ayrıldı. Yeni birim testi, görelilik yolculuğundaki her sayının bir görelilik kartında kayıtlı olduğunu denetler.
- **R2 (bilim denetimi) hâlâ gerekli:** v2.0'da giren NIST spektrumu ve Mendeleev sırası için (keşif metinleri 2026-12-15'te kaldırıldı) bağımsız bilim denetimi yapılmadı.

**Kapsamlı eleştiri uygulaması — v1.0.1 → v1.1 → v1.2 → v2.0** (2026-12-14; tek commit `12543a8`, onarım yukarıda). Eleştirideki "Hemen", "Kısa vade", "Orta vade" ve "Uzun vade" maddelerinin tamamı uygulandı ve doğrulandı:

- **Hemen (v1.0.1):** Çift yakınlaştırma çarpımı hatası (`Stage.tsx`) düzeltildi; kaynaksız `|Δχ| = 1,7` kesikli çizgisi (`ComparePanel.tsx`) kaldırıldı; `ThemePicker` capture-phase `Escape` eklendi; `index.html` tek `<meta name="theme-color">` hâline getirildi; kullanılmayan `computeSphericalFit` silindi; `HoverProbe` üst simge (`<sup>`) ve `ElectronDiagrams` orbital alt simgesi (`<sub>`) düzeltildi; `Inspector` bölüm katlama durumu `sessionStorage` ile korunuyor; `calvo2013-hg` kaynağı `pipeline/sources/calvo2013-hg/manifest.json` + `sources.json` içine resmî olarak kaydedildi; eski "Derinlik" yorum kalıntıları temizlendi.
- **Kısa vade (v1.1):** Üzerine gelme (`hoverStore.ts`) React üst yeniden çiziminden ayrıştırıldı; `Stage.tsx` (`screenTransition.ts`, `pinnedRail.ts`, `dynamicCubeSvg.ts`) ve `App.tsx` (`appState.ts`, `TopUtilityMenus.tsx`) modülerleştirildi; mercek geçişinde ekran uzayında sıçramasız (`screenTransition`) interpolasyon eklendi; Faz katmanında alt çubukta her zaman görünür sıcaklık şeridi ve anlık `Katı`/`Sıvı`/`Gaz` sayacı eklendi; `urlState` tüm mercek/eks/katman/keşif durumunu kapsayacak biçimde genişletildi ve üst çubuk + inceleme paneline `Bağlantı` kopyalama düğmesi eklendi; masaüstü aramaya açılır sonuç listesi, Kuantum kulesine belirgin `Mercek` markası, `n + ℓ = 8` kesikli kılavuzu ve 3 kademeli odak hiyerarşisi (`focusIds` / `secondaryFocusIds`), Özellik uzayına çakışma bildirimi ve `Gerçek konumlar` anahtarı, mobile tek seferlik dokunmatik büyüteç ipucu ve 390 px kırpılmasız alt çubuk eklendi.
- **Orta vade (v1.2):** 4 rehberli bilimsel keşif yolculuğu (`src/lib/journeys.ts` + `Keşifler` menüsü + `Hakkında` sayfası bölümü), 2B Özellik uzayında Periyot/Grup eğilim çizgileri (`buildPropertyTrendPaths`), Faz katmanında 6 fiziksel referans sıcaklık ön ayarı (`0 K`, `Sıvı N₂`, `Oda`, `Su kaynama`, `Demir erime`, `Güneş yüzeyi`), geçerli görünümü `SVG` / `PNG` olarak dışa aktarma (`src/lib/exportView.ts`) ve standart atom kütlesi olmayan radyoaktif elementler için IUPAC `[295]` köşeli parantez gösterimi eklendi.
- **Uzun vade (v2.0):** Kimyasal hatlara Villars–Pettifor **Mendeleev sırası** (6 yatay şerit + `LensMatrix` uyumu); İnceleme paneline tembel yüklenen etkileşimli **3B orbital açısal olasılık bulutu** (`OrbitalCloud3D.tsx`, gerçek küresel harmonikler) ve **NIST Handbook görünür atomik yayma tayfı şeridi** (`pipeline/build_85_spectra.py` → 99 resmî NIST sayfasından 97 element, SHA-256 manifest, `src/data/spectra.json`, `SpectrumStrip.tsx`, `--spektrum-zemin` token'ı); `pipeline/build_95_split_and_types.py` ile `elements_core.json` (182 KB) / `elements_detail.json` (100 KB) veri paketi ayrımı ve üretilmiş `types.generated.ts` (`as unknown as` dönüşümleri kaldırıldı); `build_40_similarity.py` tek iş parçacıklı UMAP sertleştirme ve `test_similarity.py` Procrustes yapısal kararlılık testi eklendi.
- **Doğrulama (eksikti, bkz. onarım):** 23 dosya / 166 Vitest birim testi, `eslint . && tsc -b`, `vite build`, `npx impeccable detect src/` (0 bulgu) ve 1440×900 + 390×844 gerçek tarayıcı görsel denetimi tamamlandı.

**Aşama 10 tamamlandı — odak görünümü, temalar ve komşuluk yolu** (2026-12-14, plan ve kayıt: `docs/plan/ASAMA-10.md`; `main`'e ileri sarmayla birleştirildi). v1 yayın durumu aşağıda değişmeden duruyor.

**Aşama 9 tamamlandı — yayın (v1.0)** (2026-12-13, plan ve kayıt: `docs/plan/ASAMA-9.md`). Son görsel kusurlar kapatıldı. Yayın öncesi zorunlu görsel (R3) ve Türkçe (R4) denetimler bağımsız bağlamda yapıldı; bütün maddeler yanıtlandı. Site `/mercek/` alt yolunda çalışıyor; Aşama 9 `main`'e birleştirildi (s9703/mercek#2). `v1.0` etiketi ve GitHub sürümü bu oturumdan oluşturulamadı: oturumun git vekili etiket gönderimini (HTTP 403), GitHub API'si de sürüm oluşturmayı bu oturum türü için reddediyor. İkisi kullanıcıya kaldı (aşağıdaki kontrol listesi); sürüm notları `docs/SURUM-NOTLARI-v1.0.md` içinde hazır.

**Canlı yayın kullanıcıyı bekliyor.** GitHub Pages iş akışı (`.github/workflows/yayin.yml`) hazır, ama çalışamıyor. Nedenleri:

1. GitHub hesabı ödeme sorunu nedeniyle kilitli; Actions iş akışları başlamıyor.
2. Depo ayarlarında Pages kaynağı "GitHub Actions" seçilmeli (Settings → Pages → Source). Bu ortamdan değiştirilemiyor; Pages API'si vekil sunucuda kapalı.

İki adım yapılıp `v1.0` etiketi gönderilince "Yayın" iş akışı kendiliğinden başlar (ya da Actions sekmesinden elle başlatılır). Site `https://s9703.github.io/mercek/` adresinde açılır.

## Tamamlanan aşamalar

- **Aşama 10 — Odak görünümü, temalar ve komşuluk yolu** (2026-12-14; kullanıcı isteği: odaklanma efekti ve "emek gösterilmiş" temalar, gerisi inşa rolüne bırakıldı):
  - **Ön çalışma:** heydamir/unslop, erkamyaman/unslop-anything ve Leonxlnx/taste-skill kuralları okundu; sitenin denetimi plana yazıldı (D1–D4). İndirilen denetim betiği güvenilmeyen kod olduğu için çalıştırılmadı, kurallar elle uygulandı.
  - **Odak görünümü (kullanıcı isteği):** Seçili element, çizgiyle bağlı komşuları (kalıcı, yeni, kopan, çapraz), karşılaştırılan element, köprüler ve komşuluk yolu dışındaki kutular `--opaklik-odak` ile solar; üzerine gelinen solgun kutu okunacak kadar belirir. 118 kutu DOM'da kalır. Alt çubukta ve mobilde `Odak` anahtarı, adreste `odak=0`. `DESIGN.md` §6.8.
  - **Beş tema:** Koyu, Kâğıt ve üç yeni tema: Kara tahta (yeşil-siyah zemin, tebeşir tonları, gölgesiz 1,5 px çerçeve), Mavi baskı (siyanotip: koyu mavi zemin, pastel çerçeveler, keskin köşeler) ve Projeksiyon (sınıf projektörü için açık zemin, 2 px çerçeve, kalın komşuluk çizgileri). Renkler OKLCH'de ortak ton açılarıyla üretildi; her tema biçim değerlerini de taşır. `tests/unit/themes.test.ts` her temada metin ≥ 7:1, ikincil metin ≥ 4,5:1, çerçeve ≥ 3:1, kategori çiftlerinin ayırt edilebilirliğini ve token kümesinin eşitliğini denetler. `DESIGN.md` §2.2, §10 (Mavi baskı zemini için istisna).
  - **Tema seçici:** Sağ üstte "Tema: <ad>" düğmesi; panelde her tema kendi token'larıyla çizilmiş dört kutuluk önizleme, adı ve dünyası. Ok tuşları temayı hemen uygular; destekleyen tarayıcıda 180 ms çapraz solma (azaltılmış harekette anında). `meta theme-color` temaya uyar. Eski "Açık" saklama değeri çalışır. `DESIGN.md` §6.9.
  - **Komşuluk yolu (sürpriz):** Shift + tıkla karşılaştırılan iki element arasında, sahnedeki merceğin komşuluk ağında en kısa yol. Sahnede karşılaştırma çizgisi yolun düğümlerinden kesikli geçer ve yol odak kümesine girer; panelde yolun sembolleri ve beş merceğin adım sayısı tablosu (He–Be: kulede 1, Klasik'te 21; Na–Cl: kulede 3, Klasik'te 18; Kimyasal hatlarda aileler arası "Yol yok"). Yeni veri yok; yöntem `/yontem` sayfasında. `DESIGN.md` §6.10.
  - **Sadeleşme:** Sağ üstte Hakkında ve Yöntem çerçevesiz, `?` tuş başlığı biçiminde; tema seçicide renkli kare kaldırıldı. Kule merceğinde üzerine gelme kartı artık açıklamanın arkasında kalmıyor (önceden kalma kusur).
  - **Testler:** 157 Vitest, 53 Playwright e2e + 1 akıcılık (ilk kareden sonra 20 ms'yi aşan kare 2), 2 alt yol denemesi, 184 pytest (+1 platforma bağlı atlanan); 54 standart ekran görüntüsü (yeni: üç tema, tema seçici, odak, iki komşuluk yolu). `npx impeccable detect src/` temiz; canlı taramada yalnızca §10'daki `monotonous-spacing` istisnası.
  - **Denetim:** Bu aşamada yeni bilimsel veri ya da kaynak yok; R2 gerekmez. Yeni temalar ve metinler için görsel ve Türkçe denetim (R3, R4) bir sonraki kilometre taşında önerilir.

- **Aşama 9 — Yayın (v1.0)** (2026-12-13; kararları kullanıcı inşa rolüne bıraktı):
  - **Görsel kusurlar:** Klasik + özellik renginde 1280 px'te kesilen değer satırı düzeldi. Kutudaki değer birimsiz ve kutuya göre yuvarlanmış; birim açıklama satırında. Canlı taramadaki satır uzunluğu, iç içe kart ve taralı kutu kontrastı bulguları düzeltildi; `monotonous-spacing` gerekçesiyle `DESIGN.md` §10'a yazıldı.
  - **Alt yol ve yayın altyapısı:** Yönlendirme, 404 yönlendirmesi ve fontlar `BASE_URL`'e duyarlı (`src/lib/route.ts`). `npm run build:pages` `/mercek/` tabanıyla derler; `npm run test:pages` Pages benzeri yerel sunucuda dener. `yayin.yml` `v*` etiketinde ve elle başlatılır. `package.json` sürümü 1.0.0.
  - **Türkçe denetim (R4, `docs/review/ASAMA-9-turkce.md`):** 36 madde yanıtlandı. Sayı ile birim arasında bölünmez boşluk; Vitest bütün `tr` metinlerini denetler. Eksi işareti U+2212. Sembol araması Türkçe harf kuralından bağımsız (`symbolKey`), ad araması Türkçe kurala bağlı. Doğrudan seslenme kaldırıldı. Tahmini değerler "Tahminler" kapalıyken kutuda ve ipucunda gizli. Pusula eksen adları anlamlı ("Sütun", "n + ℓ", "ℓ"). Kaynaksız "1,5 ile 2,0" cümlesi çıkarıldı. Keşif notları "elde edildi" ve "Antik Çağ". `TERIMLER.md`'ye yeni terimler eklendi.
  - **Görsel denetim (R3, `docs/review/ASAMA-9-gorsel.md`):** 31 madde yanıtlandı. Sıkışık kutu düzeni yakınlaştırmasız CSS boyutuyla seçilir, eşik 52 px. Açılır listeler Arial yerine sayfa fontuyla çiziliyor. Pusula ve bağ üçgeni yazıları en az 11 px. Karşılaştırma tablosu kaydırmasız sığıyor. Kutu ve çekmece dışındaki gölgeler kaldırıldı. Telefonda Seçenek/Katman sayfası açıkken sahne yeniden sığıyor. Hakkında sayfası sadeleşti (başlık ölçüsü, Şekil 1 çerçeveleri, sıra numaraları, dar ekranda kaydırılabilir şekiller). Klasik'te köprü yayları ızgaranın üstünden geçiyor.
  - **Ölçüm:** Örtülen sembol ölçümü 21 durumda 0. Akıcılık ölçümünde kule ↔ Klasik geçişinde ilk kareden sonra 20 ms'yi aşan kare 0–2.
  - **Testler:** 120 Vitest, 45 Playwright e2e + 1 akıcılık, 2 alt yol denemesi, 184 pytest (+1 platforma bağlı atlanan); 40 standart ekran görüntüsü yeniden çekildi. `npx impeccable detect src/` temiz. Canlı taramada yalnızca gerekçesi `DESIGN.md` §10'da olan notlar kaldı (`monotonous-spacing`, `flat-type-hierarchy`, `repeating-stripes-gradient`).

- **Aşama 8 sonrası — 1280×720 düzeni ve mobil alt sayfa** (2026-12-13, kullanıcı talebi; Stitch karşılaştırmasıyla seçilen panel yerleşimi):
  - **Panel kalan alana sığar:** İnceleme çekmecesi her masaüstü genişliğinde sahneyi daraltır; sahne kalan genişliğe yumuşakça yeniden sığar ve ortalanır (önceki "≤ 1320 px'te üstüne biner" kuralı kalktı). 1280 + Fe'de çekmecenin örttüğü sembol 15–44 → 0.
  - **Tek ince alt çubuk:** Mercekler, bakış/seçenekler, Renk, Zaman, Görelilik, Tahminler ve Köprüler ekranın altında tek satırda; renk lejantı açılır panelde (`BottomBar`). Sığmazsa önce kısa mercek adları, sonra seçenekler açılır panele geçer, en son ikinci satıra kayar. Sol alttaki renk kutusu ve sağ alttaki köşe kontrolü (`CornerControl`) kaldırıldı. `DESIGN.md` §6.2 yeniden yazıldı.
  - **İnceleme paneli:** 320 px sabit sütun; sıra başlık (Kategori, Blok, Periyot ayrı etiketli satırlarda) → Elektron dizilimi (yanında küçük kabuk diyagramı) → Orbital kutuları → Komşular → Temel özellikler → Kimlik. İlk dört bölüm katlanabilir; katlanan bölüm element değişince kapalı kalır. `DESIGN.md` §6.3.
  - **Mobil alt sayfa:** Sayfa mobil alt çubuğun üstünde durur; yarı açıkta başlık ve üç temel özellik (atom yarıçapı, birinci iyonlaşma enerjisi, Pauling elektronegatifliği). Sahne sayfanın üstüne yeniden sığar; yakınlaştırılmışsa seçili kutu sayfanın üstüne kaydırılır. 390 + Fe'de sayfanın örttüğü sembol 15 → 0.
  - **Türkçe:** Blok adları `TERIMLER.md`'ye uygun olarak küçük harfle yazılıyor ("s-bloğu"); alt çubuktaki blok odağı düğmeleri s, p, d, f.
  - **Ölçüm:** Örtülen sembol ölçümü (1440, 1280, 1024, 390 ve 360 px; dört bakış, Klasik, Özellik, Benzerlik, Hatlar, Zaman; seçimli ve seçimsiz 21 durum) hepsinde 0.
  - **Testler:** 107 Vitest, 39 Playwright e2e, 184 pytest (+1 atlanan); 40 standart ekran görüntüsü (iki yeni mobil görüntü, 390×844).

- **Aşama 8 — Toparlama, geçiş özeti ve paylaşılabilir bağlantı** (2026-12-13; kararları kullanıcı inşa rolüne bıraktı):
  - **Kule onarımı:** Açılış bakışı v1 boyutuna döndü (hedef bakışın izdüşümüne göre sığdırma); kapanan semboller Yandan 37 → 0, Üstten 86 → 0; dar ekranda p/d düzlemlerinin arkasında kalan f-bloğu ayrıldı; sağ üstteki ikinci hazır bakış grubu kaldırıldı; açıklama üst çubuğa binmiyor.
  - **Veri uydurma düzeltmesi:** Karşılaştırma panelindeki Van Arkel–Ketelaar bağ türü etiketi kaynaksız eşiklerle veriliyordu; kaldırıldı (konum ve başvuru noktaları kaldı).
  - **Geçiş özeti (yeni):** Mercek değişince sol üstte bütün tablo için korunan komşuluk ve bütün komşularını değiştiren elementler (Klasik → kule: %98, He). Yöntem sayfasında 6 × 6 **komşuluk uyumu** tablosu aynı hesapla.
  - **Paylaşılabilir bağlantı (yeni):** Mercek, bakış, katmanlar, Klasik seçenekleri, eksenler ve seçili element adrese yazılır ve geri yüklenir (`/?mercek=klasik&el=Au`).
  - **Testler:** 107 Vitest, 37 Playwright e2e, 184 pytest (+1 platforma bağlı atlanan). Benzerlik haritası testi ikiye ayrıldı: aynı makinede iki üretim bayt bayt aynı (her yerde), depodaki dosyayla eşitlik yalnızca üretildiği platformda (`MERCEK_SIMILARITY_EXACT=1`).
  - **CI:** `.github/workflows/ci.yml` (lint, Vitest, derleme, kalıp taraması, Playwright, pytest). İlk çalıştırma GitHub'da başlatılamadı: hesap ödeme sorunu nedeniyle kilitli. Tetikleyiciler ana dal, çekme isteği ve elle başlatmayla sınırlı.
  - **Belgeler:** `PRODUCT.md`, `AGENTS.md` (§1, §3.5), `DESIGN.md` (Derinlik notu ve ek bölüm), `TERIMLER.md` (yeni terimler ve onay kaydı), `README.md`, `docs/FIKIRLER.md` kodla eşitlendi; `docs/shots/` yeniden çekildi.
- **Aşama 7 — Yayın öncesi denetimler, açık v1 bilimsel kalemler, SEO ve son kontroller** (2026-12-13):
  - **İlk gözlem keşif yılları:** `pipeline/curated/discovery_years.csv` ve 3 yeni kaynak manifesti (`iupac-twg-1993`, `iupac-jwp-2016`, `openstax-chem2e`) eklendi; `mendeleev` ile PubChem arasındaki 23 fark tek tek doğrulanarak 118 elementin tamamı "ilk gözlem" (`first_observation` / `ancient`) standardına geçirildi. İnceleme paneline Keşif yılı satırı ve Teknik modda sınır notu (`note_tr`) eklendi.
  - **Çapraz ilişkiler (`Li–Mg`, `Be–Al`, `B–Si`):** `pipeline/curated/diagonal_pairs.json` ve `pipeline/build_80_diagonals.py` ile `src/data/diagonals.json` üretildi (Pauling EN, Cordero kovalent yarıçap, Shannon 1976 iyonik yarıçap ve koordinasyon sayısı, `z/r` yük/yarıçap oranı, 1. iyonlaşma enerjisi + OpenStax *Chemistry 2e* CC BY 4.0 özeti). İnceleme panelinde `DiagonalSection` bileşeni ve Klasik mercekte seçili 6 elementte kesikli SVG bağlantı çizgisi eklendi.
  - **SEO, favicon ve statik rota:** `index.html` içine `<meta name="description">`, `theme-color`, OpenGraph (`og:locale="tr_TR"`), Twitter Card ve Schema.org `WebApplication` JSON-LD işlendi; `public/favicon.svg` (koyu/açık uyumlu geometrik simge) ve `public/404.html` (`sessionStorage` tabanlı `/yontem` statik yönlendirme yedeği) oluşturuldu.
  - **Birim ve uçtan uca testler:** `tests/unit/diagonals.test.ts` eklendi, `tests/unit/time.test.ts` güncellendi (**78/78 Vitest** testi); `tests/e2e/phase-method.spec.ts` ve `tests/e2e/diagonals-relativity.spec.ts` eklendi; Python veri hattı doğrulamalarında **156/156** kontrol geçti.
  - **Denetimler (R2, R3, R4):** `docs/review/ASAMA-7-bilim.md`, `ASAMA-7-gorsel.md` ve `ASAMA-7-turkce.md` yazıldı. R2'de yakalanan `/yontem` Magpie/Mat2Vec sayı uyumsuzluğu (`103/102` → `97/118`) düzeltildi; R3'te `SearchBar` odak halkası, `MethodPage` `:focus-visible` ve `ShortcutsDialog` `overscroll-behavior: contain` iyileştirildi. Koyu ve açık temada tüm token kontrastları WCAG 2.1 AA (≥ 4,5:1) matematiksel olarak doğrulandı; `npx impeccable detect src/` **0 bulgu**.
- **Aşama 6 — Yöntem sayfası, faz katmanı, derinlik cilası, erişilebilirlik ve dar ekran** (2026-12-13):
  - **Faz katmanı (1 atm):** `src/lib/phase.ts` (`classifyPhase`, 0–6.000 K sıcaklık sürgüsü, oda sıcaklığı sıfırlama; C 4.098,15 K ve As 889,15 K süblimleşme; He 1 atm'de 0 K'ye kadar sıvı; kaynama noktası ölçülmemiş elementlerde erime üstünde veri yok) + `--faz-*` renk token'ları (`DESIGN.md` §3.2, `tokens.css`).
  - **Derinlik ve anlamlı basamak cilası:** "Tahminleri göster" anahtarı yalnızca Teknik modda etkin; `elements.json` `precision` alanı ile Teknik modda atom kütlesi ve yoğunlukta sondaki anlamlı sıfırlar korunur (`Al 2,70 g/cm³`, `Au 196,966570`).
  - **Yöntem ve kaynaklar sayfası (`/yontem`):** Tek sütunlu renksiz okuma düzeni (`src/pages/MethodPage.tsx`), `src/data/sources.json` kaynak/lisans tablosu (`#kaynak-<id>` çapaları), kavramsal kaynaklar ve R2/veri hattındaki sınırlama notları; inceleme panelindeki her kaynak bağlantısı tek tıklamayla ilgili çapa satırına gider.
  - **Erişilebilirlik ve dar ekran:** `?` klavye kısayolları penceresi (`ShortcutsDialog`, odak tuzağı ve odak dönüşü), `≤ 1100 px` dar ekran Kuantum kulesi (`f`-bloğu alt bölümde), `≤ 768 px` dokunma hedefleri (`40 px`), koyu tema `--cizgi-guclu` kontrast düzeltmesi (`#68717d`, ≥ 3:1).
  - **Tembel yükleme:** `similarity.json`, `Inspector` + `isotopes.json`, `MethodPage` ve `sources.json` ayrı Vite parçalarına bölündü.
  - **Doğrulama:** 74 Vitest birim testi, 56 Python veri hattı doğrulaması, `eslint . && tsc -b`, `vite build` ve `npx impeccable detect src/` (0 bulgu) hatasız geçti.
- **Aşama 5 — Komşuluk, inceleme paneli ve görelilik** (2026-12-13):
  - Komşuluk kalıcılığı ve örtüşme oranı (`useNeighbors`, sahne çizgileri, panel listesi), sağdan açılan inceleme çekmecesi (`≤ 1320 px` sahnenin üstüne biner, `> 1320 px` sahneyi daraltır), kabuk diyagramı, orbital kutuları, 2B açısal olasılık orbital şekli (`src/lib/orbitals.ts`), NUBASE2020 + CIAAW 2026 izotop şeridi (`src/data/isotopes.json`, 253 gözlemsel kararlı + 35 doğal radyoaktif), Görelilik katmanı ve 4 doğrulanmış vaka kartı (`Au`, `Hg`, `Cn`, `Og`; `Cn` PBE-D3 226±10 K ve `Au` Glantschnig 2010 / Pyykkö 1988 eklendi), Lr `7p¹` Teknik notu.
- **Aşama 0 — Kurulum** (2026-12-03): Vite + React + TypeScript (strict) iskeleti, `tokens.css` (C ve A′ adayları), Türkçe yardımcılar ve testleri, ESLint kuralları, Vitest, Playwright, `shots` betiği, `pipeline/` (uv + pytest), tasarım skill'leri.
- **Aşama 4 — Özellik uzayı ve Benzerlik haritası** (2026-12-04, uygulama): ortak dağılım motoru (`src/lenses/scatter.ts`; eksenler, tikler, deterministik çakışma önleme, sağda "Veri yok" şeridi), X/Y ekseni, logaritmik ölçek, tahminleri göster, Magpie/Mat2Vec, izdüşüm notu, Yöntem metni. 42 Vitest, 16 e2e + 1 perf testi.
- **Aşama 3 — Kuantum kulesi, geçiş motoru, renk ve zaman katmanları** (2026-12-04, uygulama): mercekten bağımsız 3B sahne (`SceneSpec`, kendi izdüşümümüz, React dışı çizim döngüsü), kule varsayılan mercek, renk ve zaman katmanları, ekran izdüşümüne göre ok tuşu gezintisi. 37 Vitest, 13 e2e + 1 perf testi. R1 ve R3 yapılmadı.
- **Aşama 2 — Sahne, Klasik mercek ve görsel yön** (2026-12-04): Mercekten bağımsız sahne, 18/32 sütunlu ve üç 3. grup seçenekli Klasik mercek, köşe kontrolü, Türkçe arama, klavye gezintisi; görsel yön C (koyu) ve Atkinson Hyperlegible Next kesinleşti (G5), A′ yönü, Source Sans 3 ve font karşılaştırma sayfası silindi. Ek olarak 3B Kuantum kulesi denemesi yapıldı ve yön belgeleri yeniden yazıldı. Plan ve kontrol denetimleri (R1, R3) bu aşamada yapılmadı.
- **Aşama 1 — Veri hattı** (2026-12-03): 12 doğrulanmış kaynak anlık görüntüsü (`ciaaw` 2024 standart/kısaltılmış + 2026-12-02 Nubase2026 radyoaktif elementler dahil), 118 element (`src/data/elements.json`), özellik kataloğu (`properties.json`), Klasik 18/32 + Janet düzenleri (`layouts.json`), deterministik Magpie/Mat2Vec UMAP haritaları (`similarity.json`), ızgara + çok boyutlu benzerlik komşulukları (`neighbors.json`), 3 doğrulanmış görelilik kartı (`relativity_cards.json`), veri raporu (`docs/veri-raporu.md`), 160 pytest + 12 Vitest testi. R1 ve R2 bulgularının tamamı yanıtlandı ve uygulandı.

## Açık denetim maddeleri

Aşama 9 denetimlerinde ertelenen ya da bilim denetimine (R2) devredilen maddeler. Hiçbiri yayını engellemiyor; her biri raporda gerekçesiyle yazılı.

- **Telefon yerleşimi (R3 K3, Ö2c, Ö2d, M10):** 390 ve 360 px'te Özellik, Benzerlik, Hatlar ve Klasik'te semboller 3–11 px'e, kule kutuları 11–16 px'e iniyor. Masaüstünde panel açıkken ve Üstten bakışta bazı sahne kutuları da 11 px'in altında. Çözüm: mercek başına telefon yerleşimi ya da taban kutu boyutuyla kaydırılabilir sahne. Bu bir tasarım kararı. Şimdilik telefonda yakınlaştırma ve inceleme sayfası kullanılabilir. Dar kulede Üstten bakışta f-bloğu d- ve p-bloğuyla üst üste biniyor, satır etiketleri sıkışıyor; bu da aynı karara bağlı.
- **Geçişte sıçrama (R3 Ö8):** Klasik → kule geçişinde 41/118 kutu ekranda hedefini en çok 77 px geçip geri dönüyor; kule → Klasik'te 6 kutu, en çok 18 px. Neden: konum, kamera ve sığdırma yayları tek tek sıçramasız, ama izdüşümleri ekranda değil. Çözüm geçiş motorunda: ekran uzayında ara değerleme ya da kamera ile sığdırmanın birlikte zamanlanması.
- **R2 için notlar (R4'ten):**
  - Calvo 2013'teki ≈355 K değeri `docs/KAYNAKLAR.md`'de DOI, sayfa ve birebir alıntıyla kayıtlı, ama `sources.json`'da kaydı yok.
  - Soy gazların (He, Ne, Ar, Kr, Xe, Rn) kovalent yarıçapı `absent`/`unknown` işaretli. Cordero ve ark. 2008'de değer olup olmadığı kaynaktan doğrulanmalı; değer yoksa neden "kaynakta yok" olmalı (`docs/FIKIRLER.md`).
- **Benzerlik haritasının yeniden üretimi:** Sabit tohuma rağmen bulut ortamında `npm run data` farklı UMAP koordinatları üretti. Depodaki `similarity.json` korunuyor; makineler arası eşitlik yalnızca üretildiği platformda denetleniyor (`MERCEK_SIMILARITY_EXACT=1`, `docs/FIKIRLER.md`).

*(Aşama 8 ve öncesinin açık maddeleri kapandı: canlı tarama bulgusu `DESIGN.md` §10'da, Klasik + özellik 1280 px kesilmesi Aşama 9 G1'de, Aşama 8 sonrası R3/R4 Aşama 9'da.)*

## Yayın sonrası kontrol listesi (kullanıcı)

- [ ] GitHub hesabındaki ödeme kilidini kaldırmak (Actions ve CI bunu bekliyor).
- [ ] Settings → Pages → Source: **GitHub Actions**.
- [ ] `main`'in son commit'i üzerinde `v1.0` etiketi ve "Mercek v1.0" GitHub sürümü: Releases → "Draft a new release" → yeni etiket `v1.0`, hedef `main`; açıklama `docs/SURUM-NOTLARI-v1.0.md`'den. (Ya da yerelde `git fetch origin`, `git tag v1.0 origin/main`, `git push origin v1.0`, ardından sürüm.)
- [ ] "Yayın" iş akışının bittiğini görmek; `https://s9703.github.io/mercek/` adresini açıp Yöntem ve Hakkında sayfalarına geçmek.
- [ ] CI'nin (`ci.yml`) ilk gerçek çalıştırmasını izlemek.

## Kullanıcının vereceği kararlar

- [x] Görsel yön: **C (koyu, Spektrometre odası)** — verildi, 2026-12-04 (3B kule üzerinde karşılaştırılarak)
- [x] Font: **Atkinson Hyperlegible Next** — verildi, 2026-12-04
- [x] Klasik tablo varsayılan değil, isteğe bağlı görünüm; 3B düzenler onaylandı (geri alınabilir) — verildi, 2026-12-04
- [x] İlk 3B düzen yalnızca Kuantum kulesi; Sarmal, Özellik arazisi ve Veri uzayları sonraya — verildi, 2026-12-04
- [x] Varsayılan açılış merceği: Kuantum kulesi — verildi, 2026-12-04 (kullanıcı Sarmal'ı ileride yeniden değerlendirebilir)
- [x] Özellik uzayı ve Benzerlik haritası v1'de kalır (2B) — verildi, 2026-12-04; mercek sırası 1 Kuantum kulesi, 2 Özellik uzayı, 3 Benzerlik haritası, 4 Klasik
- [x] Sıra: önce atılabilir 3B deneme, sonra belgeler — verildi, 2026-12-04
- [x] 3B yerleşim: **Janet yerleşimi** (bloklar Janet sütunlarında yan yana, derinlikte ℓ'ye göre ayrık; önden bakınca Janet tablosu) — verildi, 2026-12-04. Ortalanmış yerleşim kullanılmaz.
- [x] Ad: "Kuantum kulesi" korunur — verildi, 2026-12-04; 3B terimleri `TERIMLER.md` §2 ve §4'e işlendi
- [x] Türkçe element adlarındaki kaynak farkları — verildi, 2026-12-03 (`docs/plan/ASAMA-1-ad-farklari.md`; 117 Tennesin, 104 Rutherfordiyum)
- [x] `TERIMLER.md`'ye yeni terimler (kovalent yarıçap, Pauling ve Allen elektronegatifliği, Mendeleev numarası, keşif yılı) — onaylandı, 2026-12-03
- [x] "Reaktif ametaller" terimi korunur — verildi, 2026-12-03
- [x] Kategori modeli: PubChem'in 10 sınıfı (halojenler ayrı, "bilinmeyen" yok; süper ağırlar taramalı) — verildi, 2026-12-03; `DESIGN.md` §3.2 güncellendi
- [x] Görelilik kartları — 2026-12-13: **Hg** doğrulandı (açık erişimli Mewes ve Schwerdtfeger 2021, Calvo 2013'ün yerine; göreliliksiz erime noktası 648 K, eski 355 K değil). **Au** için açık okunabilir alternatif bulundu (Glantschnig ve Ambrosch-Draxl 2010, *New J. Phys.*), ama açık lisansı yok; yeni lisans kuralıyla (AGENTS.md §4.3) Aşama 5'te DOI, sayfa ve alıntıyla girer. Kullanıcı Pyykkö 1988 ve Calvo 2013'ü indirip verdi; okundu, bulgular `docs/KAYNAKLAR.md`'de. Kullanıcının isteği: kapalı erişimli makalelerde DOI ve bağlantı verilir, kullanıcı bulmayı dener.
- [x] Astatinin elektron ilgisi (R2 #2) — 2026-12-13, kullanıcı kararı bize bıraktı: Leimbach ve ark. 2020 (CC BY 4.0) ölçümü `2,41578 eV` eklendi (`pipeline/curated/literature_values.csv`).
- [x] Keşif yılı tanımı: **ilk gözlem** — verildi, 2026-12-13 (kesin tanım ve uygulama: "Açık teknik konular")
- [x] Aşama 2–4 için ayrı R3 görsel denetimi — 2026-12-13, kullanıcı kararı bize bıraktı: yapılmıyor; Aşama 5 bittikten sonra paneli de kapsayan tek bir görsel denetim yapılır.
- [x] Dar ekran çözümü — 2026-12-13, kullanıcı kararı bize bıraktı: f-bloğu alta iner ("Açık teknik konular")
- [x] Atom Atlası fikirlerinden v1'e alınacaklar — verildi, 2026-12-13: dört fikir (görelilikli / göreliliksiz karşılaştırma, orbital kutuları, çapraz ilişkiler, faz katmanı) `PRODUCT.md`'ye taşındı
- [x] Kural gözden geçirmesi — verildi, 2026-12-13: dört değişiklik onaylandı ve uygulandı (model/plan modu, denetim takvimi, ayrı görsellerde WebGL, açık lisanssız okunabilir makaleler)
- [x] İki tema — verildi, 2026-12-13: koyu (varsayılan) ve açık "Kâğıt"; seçici "Zemin rengi: Koyu / Açık" (`TERIMLER.md` §4)
- [x] Yarı metal sınırı: altı element (B, Si, Ge, As, Sb, Te); Po geçiş sonrası metal — verildi, 2026-12-03
- [x] Durumu doğrulanamayan şüpheli değerler bastırılır ("veri yok") — verildi, 2026-12-03 (liste: `pipeline/curated/absent_reasons.csv`)
- [x] Po istisnasının dayanağı: kullanıcı kararı (Vernon 2013 ücretli, metni doğrulanamadı; yalnızca okuma önerisi) — verildi, 2026-12-03
- [x] Kaynak lisansları: Magpie/Mat2Vec ElementEmbeddings MIT'iyle; IUPAC PDF depoya alınmaz; CIAAW ve PubChem atıfla — verildi, 2026-12-03
- [x] 32 sütunlu Klasik düzen yalnızca La–Ac ve Lu–Lr seçenekleriyle — verildi, 2026-12-03

## Önceki işlerin doğrulaması (2026-12-04)

Antigravity CLI oturumu (`9dcb8960`, 3–4 Aralık) ve önceki Claude Code oturumları okundu; bulgular kaynağa inilerek sınandı.

- **Doğru çıkanlar:** Süper ağır başvuru izotopları (Og 295, Lr 266, Ds 282, Fl 291) depodaki 2 Aralık 2026 tarihli CIAAW (Nubase2026) tablosuna birebir uyuyor; kod en uzun yarılanma süreli adayı seçiyor ve diğer adayları `candidates` alanında saklıyor. R2 denetimi Og için 294 önermişti, ama o eski Nubase2020 bilgisine dayanıyordu. Font adayları `DESIGN.md` §4 listesinden seçilmiş; renk token'ları önce `DESIGN.md`'ye yazılmış.
- **Açık küçük maddeler (Aşama 5'ten önce):**
  - Lavrensiyumun `[Rn] 5f14 7s2 7p1` dizilimi doğru, ama `status: "measured"` olarak işaretli. R2 önerisinin ikinci yarısı (dizilimin doğrudan tayfla değil, iyonlaşma enerjisi ve görelilikli hesapla desteklendiğinin nota yazılması) uygulanmadı. `pipeline/curated/econf_overrides.csv` içinde `calculated` ya da açıklayıcı not düşünülmeli.
  - Sayı biçimlemesi anlamlı sıfırları düşürüyor: Teknik modda kalsiyumun Pauling değeri `1,00` yerine `1`, silisyumunki `1,90` yerine `1,9` görünüyor. Kimyacı için yanıltıcı; özelliğe göre ondalık hane sayısı tanımlanmalı.
  - Pauling elektronegatifliği Xe için var (`2,6`), Kr için yok: kaynak (`mendeleev`) böyle veriyor, uydurma değil, ama öğretmene tutarsız görünebilir. Yöntem sayfasında açıklanmalı.
- **Süreç sapmaları:** Aşama 2 planını ve uygulamasını denetçi rolündeki Antigravity yazdı (kullanıcı izniyle); planın R1 eleştirisi ve R3 görsel denetimi yapılmadı. Aşama 2'nin "Klasik mercek önce" yaklaşımı ajan hatası değil, başlangıç kitindeki `prompts/02` ve `PRODUCT.md`'den geliyor; kit kullanıcının isteklerini tam yansıtmıyordu.

## Ortam (Aşama 0'da doğrulandı)

| Araç | Sürüm |
|---|---|
| Node.js | 26.13.1 (LTS) |
| npm | 12.2.3 |
| Python | 3.14.10 (veri hattı `requires-python >= 3.11`, `.python-version` 3.11) |
| uv | 0.13.5 |
| git | 2.56.1 |

## Başlıca paketler

React 19.3, Vite 8.4, TypeScript 6.0.3, Vitest 5.1, Playwright 1.65 (Chromium), ESLint 10 + typescript-eslint 8.74, eslint-plugin-i18next 6.1, pytest 9.2.

## Kurulu tasarım skill'leri

Hepsi yalnızca proje kapsamında; Claude Code için `.claude/skills/`, Antigravity için `.agents/skills/` altında.

| Skill | Sürüm / commit | Kurulum yöntemi |
|---|---|---|
| `impeccable` (pbakaus/impeccable) | skill 4.13.1, npm paketi `impeccable@4.13.1`, motor 0.1.35 | `npx impeccable install --project` (Claude: kancayla; `.agents`: kancasız) |
| `make-interfaces-feel-better` (jakubkrehel) | commit `7e2fab5` (2026-12-01) | `npx skills add … --copy`; `skills-lock.json` |
| `web-design-guidelines` (vercel-labs/agent-skills) | skill 1.1.0, commit `5a37a63` (2026-11-20) | `npx skills add … -s web-design-guidelines --copy`; `skills-lock.json` |

`heydamir/unslop` kurulmadı; Aşama 7'de kullanılacak.

## Notlar

- **Proje kökü** deponun köküdür (`mercek/`); bütün komutlar burada çalıştırılır. (Önceki `mercek-baslangic/` alt klasörü artık yok.)
- **Bulut ortamında Playwright:** Kurulu Chromium (`/opt/pw-browsers/chromium`) paketteki Playwright sürümünden eski olabilir; o zaman `launchOptions.executablePath` ile bu yolu gösteren geçici bir yapılandırma kullanılır (depoya girmez).
- **TypeScript 6.0 kullanılıyor, 7 değil:** typescript-eslint henüz yalnızca `< 6.1` sürümlerini destekliyor. Destek gelince yükseltilebilir.
- **Lint kuralları:** `toUpperCase()`/`toLowerCase()` ve dil belirtilmemiş `toLocale…Case()` hata verir (`src/lib/tr.ts` kullanılmalı). JSX'e gömülü düz metin `i18next/no-literal-string` ile **uyarı** verir.
- **İki tema, tek font (2026-12-13):** `tokens.css` koyu temayı `:root`, açık temayı `:root[data-tema='acik']` altında tanımlar. Seçim `localStorage` anahtarı `mercek-tema` ile saklanır ve ilk çizimden önce uygulanır (`src/lib/theme.ts`, `src/main.tsx`). `npm run shots` iki temayı da çeker (`*-acik-*` dosyaları). Font Atkinson Hyperlegible Next (`public/fonts/`).
- **Sahne hareket ederken** kapsayıcıda `data-hareket` özniteliği bulunur; kutu gölgeleri bu sırada kapanır (`ElementTile.module.css`).
- **impeccable kancası** `.claude/settings.local.json` içindedir (git'e girmez): Claude her düzenlemeden sonra ve oturum sonunda dedektörü çalıştırır.
- **impeccable sadeleştirmesi (2026-12-03):** Tarayıcı köprüsü kayıtları (`NativeMessagingHosts/style.impeccable.browser.json`; Chromium, Chrome, Edge, Brave) silindi; `~/.impeccable/` yerinde bırakıldı. `.claude/agents/` altından `impeccable-documenter`, `impeccable-asset-producer` ve `impeccable-manual-edit-applier` alt ajanları silindi: `DESIGN.md` dosyasını yeniden yazabiliyor, raster görsel üretiyor ve canlı tarayıcı düzenlemesine dayanıyorlardı; bu projede kullanılmıyorlar. `impeccable-finish-reviewer` ve `impeccable-motion-reviewer` kaldı. Kancanın çalıştığı aynı gün doğrulandı (oturum başında ve düzenleme sonrasında yanıt veriyor).
- **impeccable `init` / `document` komutları çalıştırılmamalı:** bu komutlar `PRODUCT.md` ve `DESIGN.md` yazar; bizim belgelerimiz zaten var ve bağlayıcıdır.
- `npm run check:slop` kaynak dosyaları yalnızca kalıp kurallarıyla tarar; kontrast ve küçük yazı gibi kurallar için çalışan sayfa taranmalıdır: `npx impeccable detect http://localhost:5173`.
- `npm run data` `pipeline/build_*.py` betiklerini ad sırasıyla çalıştırır; şu an `build_00_sources.py` var. Betikler ortak modülü (`pipeline/mercek_pipeline/`: yollar, deterministik JSON, §4.2 değer şeması, sha256 doğrulamalı kaynak okuma) kullanır. Ham dosya okunmadan önce sha256'sı manifestle karşılaştırılır; uymazsa veri hattı durur.
- Git kimliği yalnızca bu depo için ayarlandı (genel ayar değiştirilmedi).
- **Kaynak anlık görüntüleri:** `npm run data:fetch` ağdan indirir ve `pipeline/sources/<id>/manifest.json` yazar; `npm run data` ağ kullanmaz. ElementEmbeddings commit `5ebc154`'e, mendeleev 1.4.0'a sabit. IUPAC tablosu 4 Mayıs 2022 sürümü hâlâ güncel; 3. grup Sc, Y ve "57-71", "89-103" yer tutucuları. CIAAW 2024 standart/kısaltılmış atom kütleleri ve 2 Aralık 2026 (Nubase2026) radyoaktif elementler tablosu depoda.
- **Aşama 6 Yöntem sayfasına aktarılacak bilimsel notlar (R2):** `magpie.csv` medyan doldurmaları (He/Fr `1211,4 K`, He/Ne/Ar/Rn `1,63`) ve `mat2vec.csv` metin/seyreklik gürültüsü (`In, As, At, I, C, K, Og`); yoğunluk sıcaklık farkı (gazlar 0 °C STP, katı/sıvılar ~20–25 °C); Pauling 1960 vs Allred 1961 (W, Au, Pb, Tl); H `calculated` ve yarı ampirik → `estimated`; Cordero C/Mn/Fe/Co ortalamaları; 6 yarı metal ve 12. grup sınıflandırması; `derived:` kaynak öneki. Tam liste `docs/veri-raporu.md` §9'da.
- **Literatür değerleri (2026-12-13):** Birincil kaynakta olmayan ya da bastırılmış bir değer, açık lisanslı bir makaleden `pipeline/curated/literature_values.csv` ile eklenebilir. Makalenin tam metni `npm run data:fetch <id>` ile `pipeline/sources/<id>/` altına alınır; veri hattı alıntının metinde birebir geçtiğini ve değerin alıntıda bulunduğunu her çalıştırmada denetler. Görelilik kartları da aynı denetimi kullanır (`mercek_pipeline.sources.article_text`).
- **Benzerlik haritası:** `npm run data` UMAP nedeniyle yaklaşık 15–30 saniye sürer; `npm run test:data` belirlenimcilik için haritayı ayrı bir süreçte bir kez daha üretir.
