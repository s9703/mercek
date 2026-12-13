# Denetim — Aşama 7 — görsel

Model ve ayar: Aşama 7 yayın öncesi görsel, tasarım ve etkileşim denetimi   Tarih: 2026-12-13

Bu denetim `DESIGN.md`, `impeccable` dedektörü, `make-interfaces-feel-better` (5 kategori: animasyon, tipografi, yüzey, performans, ikonografi) ve `web-design-guidelines` kurallarına göre yapılmıştır.

> **Ortam notu:** Bu çalışma kapsayıcısında Chromium/Chrome ikilisi kurulu olmadığından canlı tarayıcı ekran görüntüsü (`npm run shots`), canlı URL taraması (`npx impeccable detect http://localhost:3000`) ve Playwright e2e koşumu çalıştırılamamıştır. Tüm tasarım token'ları, WCAG 2.1 AA kontrast oranları, CSS kuralları, statik `impeccable` taraması ve üretim paket boyutları matematiksel ve statik olarak doğrulanmıştır; canlı tarayıcı doğrulaması yayın öncesi Chromium kurulu yerel/CI ortamında çalıştırılacaktır.

## Kritik (düzeltilmeden ilerlenmez)

*(Yok.)*

## Önemli

1. **Arama kutusu odak göstergesinin global odak halkasıyla tutarlılığı**
   - **Sorun:** `src/controls/SearchBar.module.css` içindeki `.input` öğesi `outline: none` kullanıyor, dış kapsayıcı `.box:focus-within` ise yalnızca `border-color: var(--odak)` (1 px) değiştiriyordu. Diğer tüm kontrollerde 2 px `--odak` dış çizgisi varken arama kutusunun klavye odağı daha zayıf kalıyordu.
   - **Kanıt:** `src/controls/SearchBar.module.css:57–73`.
   - **Öneri:** `.box:focus-within` kuralına `outline: 2px solid var(--odak); outline-offset: 1px;` eklenerek klavye odak halkası tüm arayüzle eşitlenmelidir.

2. **Kısayollar penceresinde kaydırma taşması (`overscroll-behavior`)**
   - **Sorun:** `src/controls/ShortcutsDialog.module.css` içindeki `.dialog` öğesi `overflow-y: auto` kullanıyor ancak `overscroll-behavior: contain` tanımlı değildi; dar veya kısa ekranlarda pencere içi kaydırma arka sayfaya taşabiliyordu.
   - **Kanıt:** `src/controls/ShortcutsDialog.module.css:12–22` (karşılaştırma: `Inspector.module.css:10` içinde `overscroll-behavior: contain` tanımlı).
   - **Öneri:** `.dialog` kuralına `overscroll-behavior: contain;` eklenmelidir.

## Küçük

1. **`/yontem` başlığında `:focus-visible` tutarlılığı**
   - **Sorun:** `src/pages/MethodPage.module.css:60–62` içinde rota geçişinde programlı odaklanan `<h1>` başlığı için `.title:focus { outline: none; }` tanımlıydı; klavye odağı (`:focus-visible`) için açık bir geri dönüş kuralı yoktu.
   - **Kanıt:** `src/pages/MethodPage.module.css:60–62` (karşılaştırma: `Inspector.module.css:60–65`).
   - **Öneri:** `.title:focus-visible { outline: 2px solid var(--odak); outline-offset: 4px; }` eklenmelidir.

2. **Canlı tarayıcı ekran görüntüsü ve akıcılık doğrulaması (ortam bağımlı)**
   - **Sorun:** Kapsayıcıda Chromium bulunmadığı için `npm run shots` (1440×900, 1280×720, koyu/açık tema), `npm run test:e2e` (akış + 60 fps ölçümü) ve `npx impeccable detect http://localhost:3000` (canlı kontrast/font boyutu) çalıştırılamadı.
   - **Kanıt:** `npx impeccable detect http://localhost:3000` çıktısı (`No Chrome, Chromium, Edge, or Brave installation found`).
   - **Öneri:** Yayın etiketi (`v1.0`) öncesinde Chromium kurulu makinede `npm run shots`, `npm run test:e2e` ve `npx impeccable detect http://localhost:5173` tek seferde çalıştırılıp görsel kontrol tamamlanmalıdır.

## Kontrol listesi özeti

### `DESIGN.md` & `impeccable` anti-slop
- `npx impeccable detect src/` (52 dosya): **0 bulgu**.
- Gradyan, neon parıltı, renkli gölge, cam efekti, yasak font veya satır içi stil (`style={{...}}`): **0 kullanım**.
- Favicon (`/public/favicon.svg`): Koyu ve açık temaya duyarlı geometrik 3 düzlem simgesi; gradyan veya süsleme yok.

### WCAG 2.1 AA kontrast doğrulaması (`src/styles/tokens.css`, matematiksel hesap)
- **Koyu tema (`:root`):** `--metin` / `--yuzey` = **12,79:1**; `--metin-ikincil` / `--yuzey` = **8,18:1**; `--cizgi-guclu` / `--zemin` ≥ **3,1:1**; 10 kategori, 4 blok, 3 faz ve 5 Cividis durağının tamamı ≥ **4,5:1** (**0 hata**).
- **Açık tema (`data-tema='acik'`):** `--metin` / `--yuzey` = **16,49:1**; `--metin-ikincil` / `--yuzey` = **8,87:1**; 10 kategori, 4 blok, 3 faz ve 5 Cividis durağının tamamı ≥ **4,5:1** (**0 hata**).

### `make-interfaces-feel-better` (5 kategori)
- **Animasyon:** Yalnızca `transform` (`translate3d` + `scale`), `translate` ve `opacity` animasyonu var; sıfır `transition: all`; sahne hareketinde `data-hareket` ile gölge kapatılır; `prefers-reduced-motion` hem CSS (`tokens.css:235`) hem JS (`Stage.tsx:181`) katmanında uygulanır.
- **Tipografi:** Tek font ailesi (`Atkinson Hyperlegible Next`, yerel `public/fonts/` alt kümesi), sabit genişlikli sayılar için 18 noktada `font-variant-numeric: tabular-nums`, tüm boyutlar `tokens.css` değişkenlerinden (`0` sabit `px` font boyutu).
- **Yüzeyler:** Tek katmanlı yüzey hiyerarşisi (`--zemin`, `--yuzey`, `--yuzey-etkin`), iç içe kart yok, inceleme paneli (`≤ 1320 px` üstüne biner, `> 1320 px` sahneyi daraltır) ve kısayollar penceresi `overscroll-behavior: contain` ile yalıtılmış.
- **Performans:** 118 element kutusu `requestAnimationFrame` döngüsünde doğrudan DOM'a yazılır (React yeniden çizimi yok); ağır modüller ayrı tembel parçalara bölünmüş (`Inspector` ~81 kB, `sources` ~30 kB, `similarity` ~11 kB, `MethodPage` ~9 kB).
- **İkonografi:** Tek tip 1,5 px çizgili sade SVG ikonlar; sıfır emoji veya dekoratif grafik; Klasik mercekteki çapraz ilişki bağlantısı yalnızca seçili 6 elementte görünen kesikli SVG çizgisi.

### `web-design-guidelines`
- `touch-action: manipulation` (genel butonlar ve sahne) ve `touch-action: none` (3B kule döndürme); `≤ 768 px` dokunma hedefleri ≥ 40 px.
- Modal ve çekmece odak yönetimi (`ShortcutsDialog` odak tuzağı + dönüş, `Inspector` açılışta başlığa odak + `Esc` ile kapanış).

## İnşa rolünün yanıtları

- **Önemli #1 (`SearchBar` odak halkası):** **Uygulandı.** `src/controls/SearchBar.module.css` içindeki `.box:focus-within` kuralına `outline: 2px solid var(--odak); outline-offset: 1px;` eklendi.
- **Önemli #2 (`ShortcutsDialog` overscroll):** **Uygulandı.** `src/controls/ShortcutsDialog.module.css` içindeki `.dialog` kuralına `overscroll-behavior: contain;` eklendi.
- **Küçük #1 (`MethodPage` `:focus-visible`):** **Uygulandı.** `src/pages/MethodPage.module.css` içine `.title:focus-visible` kuralı eklendi.
- **Küçük #2 (Canlı Chromium taraması):** **Ertelendi (ortam kısıtı).** Kapsayıcıda Chromium kurulu olmadığı için yayın öncesi kullanıcı/CI ortamı kontrol listesine (`docs/DURUM.md`) işlendi.
