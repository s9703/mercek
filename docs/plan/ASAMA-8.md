# Aşama 8 — Toparlama, geçiş özeti ve paylaşılabilir bağlantı

Tarih: 2026-12-13. Plan ve uygulama inşa rolünde (Claude Code); kullanıcı kararları bu aşamada ajana bıraktı ("kararları sen al").

## Amaç (2–3 cümle)

v1 kapanışından sonra aynı gün gelen dört büyük commit (Derinlik modunun kaldırılması, 5. mercek, karşılaştırma, 3B Özellik uzayı, mobil arayüz) görsel gerilemeler, kırık testler ve belgelerle kod arasında kayma bıraktı. Bu aşama önce bunları onarır, sonra imza özelliği (komşuluk kalıcılığı) bütün tabloya genişletir ve görünümü paylaşılabilir yapar.

## Okunan belgeler

`docs/DURUM.md`, `AGENTS.md`, `PRODUCT.md`, `DESIGN.md`, `TERIMLER.md`, `docs/FIKIRLER.md`, son sekiz commit'in farkları, `docs/shots/` (v1 başvuru görüntüleri).

## Başlangıç durumu (ölçüm)

- Lint, 100 Vitest ve derleme geçiyordu. Playwright: 32 testin 6'sı kırık.
- Kule: açılış bakışı v1'e göre yaklaşık %65 boyutta, f-bloğu okunmuyor; Yandan bakışta 37, Üstten bakışta 86 kapanan sembol.
- Dar ekranda (≤ 1100 px) alta inen f-bloğu eğik bakışta p ve d düzlemlerinin arkasında kalıyordu.
- Karşılaştırma panelindeki bağ türü sınıflandırması kaynaksız eşiklerle yapılıyordu (AGENTS.md §2.1 ihlali).
- pytest: benzerlik haritası testi bu makinede kırık (platforma bağlı UMAP sonucu).
- Belgeler Derinlik modunu ve dört merceği anlatıyordu.

## Görevler (her biri tek commit)

- [x] G1: Kule sığdırma ve çakışmalar | `src/stage/Stage.tsx`, `src/lenses/tower.ts`, `src/stage/ViewportHud.*`, `src/stage/responsive.ts`, `src/controls/LensCaption.module.css` | Test: dört bakışta 1440×900 ve 1280×720'de sıfır kapanan sembol; dar ekranda 1024/800 px'de sıfır.
- [x] G2: Bağ üçgeni — kaynaksız etiket kaldırıldı | `src/lib/compare.ts`, `src/inspector/ComparePanel.tsx` | Test: konum veriden, etiket yok.
- [x] G3: Eskiyen e2e beklentileri | `tests/e2e/*` | Test: Playwright tam takım.
- [x] G4: Geçiş özeti | `src/lib/neighbors.ts` (`summarizeTransition`), `src/controls/TransitionNote.tsx`, `useLensTransition.ts`, Stage `topInset` | Test: 3 Vitest + 2 Playwright.
- [x] G5: Paylaşılabilir bağlantı | `src/lib/urlState.ts`, `src/App.tsx` | Test: 4 Vitest + 2 Playwright.
- [x] G6: Yöntem sayfasında komşuluk uyumu tablosu | `src/pages/LensMatrix.tsx` | Test: sahnedeki %98 tabloda da aynı.
- [x] G7: Benzerlik belirlenimciliği testi platformdan ayrıldı | `pipeline/tests/test_similarity.py` | Test: aynı makinede iki süreç eşit.
- [x] G8: CI | `.github/workflows/ci.yml` | Test: GitHub Actions'ta iki iş.
- [x] G9: Belgeler kodla eşitlendi | `PRODUCT.md`, `AGENTS.md`, `DESIGN.md`, `TERIMLER.md`, `README.md`, `docs/FIKIRLER.md`, `docs/DURUM.md`.

## Kararlar ve gerekçeleri

| Karar | Gerekçe |
|---|---|
| Kule, hedef bakışın izdüşümüne göre sığdırılır (küre sığdırma bırakıldı) | Küre sığdırma her dönüşte güvenliydi ama açılış görünümünü küçültüyordu; ilk 30 saniye ölçütü daha önemli. Serbest sürüklemede sığdırma zaten sabit kaldığından zıplama yok. |
| Kutu küçültme yeniden cos(açı) ile orantılı | Yumuşatılmış formül kutuları aralıktan büyük bırakıyordu; çakışmanın kök nedeni buydu. |
| Üstten bakış 1,0 rad | Daha dik bakışta satır aralığı en küçük okunur kutudan dar kalıyor. |
| Bağ türü etiketi kaldırıldı, üçgen kaldı | Kaynak taraması: sınırlar yazara göre 1,5–2,0 (Pauling) arasında değişir; doğrulanmış tek eşik yok. Veri uydurma yasağı. |
| Geçiş özeti, seçim olmadan da görünür | İmza özelliğin mesajı ("hangi komşuluklar koptu") seçim yapmayan kullanıcıya da ulaşmalı. Veri, ürünün ana fikrini kendiliğinden gösteriyor: Klasik ↔ kule geçişinde bütün komşularını değiştiren element helyum. |
| Yüzdeye ek getirilmez | "%98'i / %50'si / %30'u" ünlü uyumu sayının okunuşuna bağlı; cümle eksiz kuruldu. |
| Ana paket bölünmedi | 726 kB'nin çoğu açılışta gereken element verisi (gzip 146 kB); bölmek kazanç sağlamaz. Sıkı veri biçimi `FIKIRLER.md`'ye yazıldı. |
| Benzerlik haritası verisi yeniden üretilmedi | Farklı platformda üretmek haritayı değiştirirdi; komşuluklar etkilenmez. Test gerçeği yansıtacak biçimde ayrıldı. |

## Kabul kriterleri

- `npm run lint`, `npm run test`, `npm run build`, `npm run test:data` hatasız; Playwright e2e takımı tam geçer.
- Kule dört hazır bakışta iki masaüstü boyutunda ve dar ekranda hiçbir sembolü kapatmaz.
- Klasik'ten kuleye geçişte sol üstte "korunan komşuluk %98" ve helyum düğmesi görünür; düğme inceleme panelini açar.
- `/?mercek=klasik&sutun=32&el=au` Altın paneliyle açılır ve adres kanonik biçime gelir.

## Riskler ve açık sorular

- **CI çalıştırılamadı:** İlk çalıştırma (run 49148708358) GitHub tarafından başlatılmadı: "The job was not started because your account is locked due to a billing issue." İş akışındaki adımların tamamı yerelde aynı komutlarla geçti; Node 26 kurulumu ve `playwright install --with-deps` adımı GitHub'da henüz doğrulanmadı. Tetikleyiciler ana dal, çekme isteği ve elle başlatma ile sınırlandı.
- Derinlik modunun kaldırılması kullanıcının kendi commit'iyle geldi; belgelerde karar olarak işlendi. Geri alınmak istenirse `6487925` öncesine bakılmalı.
- R3/R4 (görsel ve Türkçe) denetimi yayından önce yeniden yapılmalı: yeni arayüz metinleri (geçiş özeti, uyum tablosu) denetlenmedi.

## Kapsam dışı (bu aşamada yapılmayanlar)

Pettifor dizisi, rehberli sorular, Sarmal merceği, sıkı veri biçimi (hepsi `docs/FIKIRLER.md`).
