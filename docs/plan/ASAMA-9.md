# Aşama 9 — Yayın (v1.0)

## Amaç

Açık kalan son görsel kusurları kapatmak, yayından önce zorunlu görsel ve Türkçe denetimi (R3, R4) yapmak ve siteyi bir alt yolda (GitHub Pages proje sitesi, `/mercek/`) çalışır hâle getirmek. İş, `v1.0` etiketi ve GitHub sürümüyle biter. Kararları kullanıcı inşa rolüne bıraktı (2026-12-13).

## Okunan belgeler

`docs/DURUM.md` (açık maddeler, yayın öncesi kontrol listesi), `AGENTS.md` §7 (denetim takvimi) ve §8 (bitti tanımı), `DESIGN.md` §6 ve §10, `docs/plan/ASAMA-8.md`, `docs/review/ASAMA-7-gorsel.md` (rapor biçimi).

## Beyin fırtınası ve kararlar

| Fikir | Karar | Gerekçe |
|---|---|---|
| Yayından önce R3/R4 | **Yapılır** | AGENTS.md §7 zorunlu kılıyor. Antigravity bu ortamda yok, bu yüzden denetim yeni ve bağımsız bir Claude bağlamında, aynı rapor şablonuyla yapılır. |
| R2 bilim denetimi | Yapılmaz | Aşama 7'deki R2'den sonra arayüze yeni veri veya kaynak girmedi (`src/data`, `pipeline/curated` değişmedi). |
| Yayın hedefi | **GitHub Pages**, `https://s9703.github.io/mercek/` | Depo herkese açık, site statik; `public/404.html` zaten Pages yönlendirme kalıbını kullanıyor. Başka barındırma hesabı gerekmez. |
| Alt yol | **Yönlendirme, 404 yönlendirmesi ve fontlar `BASE_URL`'e duyarlı** | Proje sitesi `/mercek/` altında yayınlanır. Mutlak `/yontem` yolları ve `/fonts/` adresi orada kırılır. |
| Yayın tetikleyicisi | `v*` etiketi ve elle başlatma | Her push'ta değil, sürümde yayınlanır. |
| Claude artifact olarak yayın | Yapılmaz | Derlenmiş paket 734 KB'lık küçültülmüş JavaScript ve ikili font dosyaları içeriyor. Bunlar yayınlamadan önce baştan sona okunamaz. |
| Sosyal önizleme görseli (`og:image`), site haritası | v1 sonrasına (`docs/FIKIRLER.md`) | Yayının önünde değil; mutlak alan adı Pages açıldıktan sonra kesinleşir. |
| Telefonda kulenin küçük kalması | v1 sonrasına | Genişlik sınırlı; ayrı bir tasarım kararı gerektirir. |
| Telefonda beş merceğin okunabilirliği (R3 K3) | **v1 sonrasına**, bağımsız parçalar şimdi | R3, 390 ve 360 px'te Özellik, Benzerlik, Hatlar ve Klasik'te sembollerin 6–9 px'e, dokunma hedeflerinin 11–16 px'e indiğini gösterdi. Çözüm (sembol en az 11 px, dokunma hedefi en az 24 px) her mercek için ayrı telefon yerleşimi ya da kaydırılabilir sahne demektir; bu, kule için zaten ertelenmiş olan tasarım kararının aynısıdır. Karardan bağımsız iki kusur şimdi düzeltilir: Klasik'te hücreye sığmayan "57–71" yazısı gizlenir, sığdırma yazıların piksel genişliğini hesaba katar (hat etiketleri ekran dışına taşmaz). Telefonda sahne yakınlaştırılarak okunabilir. |

## Görevler (her biri tek commit)

- [x] G1: Klasik + özellik renginde 1280 px'te kesilen kutu üst satırı | Dosyalar: `src/stage/*` | Test: ekran görüntüsü, ölçüm
- [x] G2: Canlı taramadaki `monotonous-spacing` bulgusu: düzelt ya da `DESIGN.md` §10'a gerekçeli istisna | Test: `npx impeccable detect` canlı
- [x] G3: Alt yol desteği ve Pages yayın iş akışı | Dosyalar: `src/lib/route.ts`, `src/App.tsx`, `public/404.html`, `src/styles/fonts.css`, `.github/workflows/yayin.yml`, `README.md`, `package.json` | Test: Vitest (yol ayrıştırma), `/mercek/` altında derlenmiş siteyle Playwright duman denemesi
- [x] G4: R3 ve R4 denetimi (`docs/review/ASAMA-9-gorsel.md`, `ASAMA-9-turkce.md`), ardından inşa rolünün yanıtları ve düzeltmeler | Test: ilgili e2e, ekran görüntüleri
- [x] G5: Bitti tanımının tamamı, akıcılık ölçümü, `docs/DURUM.md`; çekme isteği ve merge
- [ ] G6: `v1.0` etiketi ve Türkçe sürüm notlarıyla GitHub sürümü — **kullanıcıya kaldı:** oturum etiket gönderemiyor (git vekili 403) ve sürüm oluşturamıyor (API, oturum türü için reddediyor). Sürüm notları `docs/SURUM-NOTLARI-v1.0.md` içinde hazır; adımlar `docs/DURUM.md`.

## Kabul kriterleri

- 21 durumluk örtülme ölçümü 0; 1280'de Klasik + özellik kutularında atom numarası ve değer kesilmeden okunuyor.
- `npm run build -- --base=/mercek/` ile derlenen site `/mercek/` altında açılıyor. `/mercek/yontem` doğrudan açılınca Yöntem sayfası geliyor, fontlar yükleniyor, sayfalar arası geçiş çalışıyor.
- R3/R4 raporlarının her maddesine "uygulandı", "reddedildi (gerekçe)" ya da "ertelendi" yanıtı yazılmış; kritik madde kalmamış.
- `npm run test`, `test:data`, `lint`, `build`, e2e ve `check:slop` geçiyor.
- `main` üzerinde `v1.0` etiketi ve GitHub sürümü var.

## Riskler ve açık sorular

- **GitHub Actions ödeme kilidi:** Hesaptaki ödeme kilidi kalkmadan yayın iş akışı da CI da çalışmaz. Pages kaynağının "GitHub Actions" olarak açılması bir depo ayarıdır; bu ortamdan değiştirilemez (Pages API'si vekil sunucuda kapalı). Bu iki adım kullanıcıya kalır; ikisi yapılınca `v1.0` iş akışı elle başlatılınca site yayına çıkar.
- **Denetimin bağımsızlığı:** Denetçi aynı model ailesinden. Bu yüzden ona yalnızca belgeler, kod ve ekran görüntüleri verilir, inşa rolünün kendi değerlendirmesi verilmez.

## Kapsam dışı

v2 maddeleri, yeni mercek veya veri, `og:image`, site haritası, telefonda mercek yerleşimleri (kule dahil, R3 K3).
