# DURUM.md — Projenin anlık durumu

Her oturum bu dosyayı okuyarak başlar; her görev ve aşama sonunda güncellenir.

## Şu anki aşama

**Aşama 4 uygulaması tamamlandı; sırada Aşama 5 — Komşuluk, inceleme paneli ve görelilik** (`prompts/05-komsuluk-inceleme-gorelilik.md`) (2026-12-13). Dört mercek etkin: 1 Kuantum kulesi (varsayılan, 3B), 2 Özellik uzayı, 3 Benzerlik haritası, 4 Klasik. Renk ve zaman katmanları hepsinde çalışıyor. Ayrıntılar: `docs/plan/ASAMA-3.md` ve `docs/plan/ASAMA-4.md` → Sonuç.

**2026-12-13 oturumu (9 günlük aradan sonra):** Bütün testler yeniden çalıştırıldı ve geçti. Gemini'nin ayrı uygulaması **Atom Atlası** incelendi, depo dışına (`../atom-atlasi/`) taşındı; fikirleri öneri sütunuyla `docs/FIKIRLER.md`'de (veri ve kod alınmıyor, gerekçe orada). Astatinin elektron ilgisi ve cıva görelilik kartı açık erişimli kaynaklarla eklendi. Kullanıcı kuralların gözden geçirilmesini istedi; öneriler kullanıcının onayını bekliyor (aşağıda "Kullanıcının vereceği kararlar").

## Tamamlanan aşamalar

- **Aşama 0 — Kurulum** (2026-12-03): Vite + React + TypeScript (strict) iskeleti, `tokens.css` (C ve A′ adayları), Türkçe yardımcılar ve testleri, ESLint kuralları, Vitest, Playwright, `shots` betiği, `pipeline/` (uv + pytest), tasarım skill'leri.
- **Aşama 4 — Özellik uzayı ve Benzerlik haritası** (2026-12-04, uygulama): ortak dağılım motoru (`src/lenses/scatter.ts`; eksenler, tikler, deterministik çakışma önleme, sağda "Veri yok" şeridi), X/Y ekseni, logaritmik ölçek, tahminleri göster, Magpie/Mat2Vec, izdüşüm notu, Yöntem metni. 42 Vitest, 16 e2e + 1 perf testi.
- **Aşama 3 — Kuantum kulesi, geçiş motoru, renk ve zaman katmanları** (2026-12-04, uygulama): mercekten bağımsız 3B sahne (`SceneSpec`, kendi izdüşümümüz, React dışı çizim döngüsü), kule varsayılan mercek, renk ve zaman katmanları, ekran izdüşümüne göre ok tuşu gezintisi. 37 Vitest, 13 e2e + 1 perf testi. R1 ve R3 yapılmadı.
- **Aşama 2 — Sahne, Klasik mercek ve görsel yön** (2026-12-04): Mercekten bağımsız sahne, 18/32 sütunlu ve üç 3. grup seçenekli Klasik mercek, köşe kontrolü, Türkçe arama, klavye gezintisi; görsel yön C (koyu) ve Atkinson Hyperlegible Next kesinleşti (G5), A′ yönü, Source Sans 3 ve font karşılaştırma sayfası silindi. Ek olarak 3B Kuantum kulesi denemesi yapıldı ve yön belgeleri yeniden yazıldı. Plan ve kontrol denetimleri (R1, R3) bu aşamada yapılmadı.
- **Aşama 1 — Veri hattı** (2026-12-03): 12 doğrulanmış kaynak anlık görüntüsü (`ciaaw` 2024 standart/kısaltılmış + 2026-12-02 Nubase2026 radyoaktif elementler dahil), 118 element (`src/data/elements.json`), özellik kataloğu (`properties.json`), Klasik 18/32 + Janet düzenleri (`layouts.json`), deterministik Magpie/Mat2Vec UMAP haritaları (`similarity.json`), ızgara + çok boyutlu benzerlik komşulukları (`neighbors.json`), 3 doğrulanmış görelilik kartı (`relativity_cards.json`), veri raporu (`docs/veri-raporu.md`), 160 pytest + 12 Vitest testi. R1 ve R2 bulgularının tamamı yanıtlandı ve uygulandı.

## Açık denetim maddeleri

*(yok — R1 (`docs/review/ASAMA-1-plan.md`) ve R2 (`docs/review/ASAMA-1-bilim.md`) maddelerinin tamamı yanıtlandı ve uygulandı; Aşama 5–6 Yöntem sayfası notları `docs/veri-raporu.md` §9'da kayıtlı.)*

## Açık teknik konular

- **Dar ekranda kule kutuları çok küçük** (2026-12-04): Janet yerleşimi 32 sütun + 3 blok aralığı genişliğinde; 1024 px'te kutular ~25 px, 800 px'te ~18 px. Dağılım merceklerinde de 1280×720'de semboller ~10 px. `PRODUCT.md` tablet öncelikli diyor. **Yön seçildi (2026-12-13, kullanıcı kararı bize bıraktı):** dar ekranda f-bloğu d, p ve s bloklarının altına iner (Klasik tablodaki ayrık f satırları gibi); genişlik 32 yerine ~20 sütuna düşer, kutular ~%60 büyür. Satır (n + ℓ) etiketleri iki parçada da kalır. Aşama 6'da uygulanır ve ekran görüntüleriyle kesinleşir; dağılım mercekleri için ayrıca yakınlaştırma düşünülür.
- **Keşif yılı tanımı** (2026-12-13): Zaman katmanı şu an `mendeleev`'in karışık tanımlı yıllarını kullanıyor (ör. He 1895 saf elde ediliş, Nd 1925, Nh 2015 IUPAC tanıması). Kullanıcı kararıyla tanım **"ilk gözlem"** olacak; kesin hâli: elementin yeni bir element olarak ilk kez gözlendiği veya tanındığı yıl. Saf hâlde elde edilmesi gerekmez; bileşiklerinin bilinmesi ya da yalnızca kuramsal öngörü sayılmaz; yapay elementlerde sonradan kabul edilen ilk sentezin yılı. Uygulama: kaynaklı bir `curated` keşif yılı listesi (öncelikle `docs/veri-raporu.md`'deki 21 kaynak farkı ve şüpheli yıllar). Sınırdaki durumlar (ör. flor: varlığı 1810'da öne sürüldü, 1886'da elde edildi) tek tek kaynakla karara bağlanır ve Teknik modda notla gösterilir. Aşama 6'dan önce yapılır.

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
- [x] Görelilik kartları — 2026-12-13: **Hg** doğrulandı (açık erişimli Mewes ve Schwerdtfeger 2021, Calvo 2013'ün yerine; göreliliksiz erime noktası 648 K, eski 355 K değil). **Au** için açık okunabilir alternatif bulundu (Glantschnig ve Ambrosch-Draxl 2010, *New J. Phys.*), ama açık lisansı yok; kartın veri hattına girişi Aşama 5'te (kural önerisi 5'e bağlı). Kullanıcının isteği: kapalı erişimli makalelerde DOI ve bağlantı verilir, kullanıcı bulmayı dener.
- [x] Astatinin elektron ilgisi (R2 #2) — 2026-12-13, kullanıcı kararı bize bıraktı: Leimbach ve ark. 2020 (CC BY 4.0) ölçümü `2,41578 eV` eklendi (`pipeline/curated/literature_values.csv`).
- [x] Keşif yılı tanımı: **ilk gözlem** — verildi, 2026-12-13 (kesin tanım ve uygulama: "Açık teknik konular")
- [x] Aşama 2–4 için ayrı R3 görsel denetimi — 2026-12-13, kullanıcı kararı bize bıraktı: yapılmıyor; Aşama 5 bittikten sonra paneli de kapsayan tek bir görsel denetim yapılır.
- [x] Dar ekran çözümü — 2026-12-13, kullanıcı kararı bize bıraktı: f-bloğu alta iner ("Açık teknik konular")
- [ ] Atom Atlası fikirlerinden v1'e alınacaklar (`docs/FIKIRLER.md`, "Öneri" sütunu): kullanıcı "kesinlikle faydalanmalıyız" dedi (2026-12-13); hangi maddelerin `PRODUCT.md` kapsamına gireceği onay bekliyor
- [ ] Kural gözden geçirmesi (2026-12-13): kullanıcı bazı kuralları (ör. WebGL yasağı, model ve plan modu zorunluluğu) değiştirmeyi düşünüyor; önerilerimiz sohbette sunuldu, onaylanınca `AGENTS.md` ve `CLAUDE.md` güncellenir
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

- **Proje kökü** `mercek/mercek-baslangic/` klasörüdür; bütün komutlar burada çalıştırılır.
- **TypeScript 6.0 kullanılıyor, 7 değil:** typescript-eslint henüz yalnızca `< 6.1` sürümlerini destekliyor. Destek gelince yükseltilebilir.
- **Lint kuralları:** `toUpperCase()`/`toLowerCase()` ve dil belirtilmemiş `toLocale…Case()` hata verir (`src/lib/tr.ts` kullanılmalı). JSX'e gömülü düz metin `i18next/no-literal-string` ile **uyarı** verir.
- **Tek tema ve tek font:** `tokens.css` yalnızca C yönünü `:root` altında tanımlar; `data-yon` ve `data-font` öznitelikleri artık yok. Font Atkinson Hyperlegible Next (`public/fonts/`).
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
