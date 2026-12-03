# Aşama 7 — Son denetim ve yayın

**Kim:**
- **Denetimler:** Claude Code (Opus 5.5) ve Antigravity (Neon, High)
- **Düzeltmeler:** Claude Code (Opus 5.5 Medium)
- **Yayın ve kapanış:** Claude Code (Opus 5.5 High)

**Önce oku:** `AGENTS.md`, `DESIGN.md` (tamamı), `docs/DURUM.md`, `docs/review/` altındaki açık maddeler

---

## Amaç

"Yapay zekâ yapmış" izlenimini sıfırlamak, sitenin her ayrıntısını cilalamak ve yayına almak.

## 1. Claude Code denetimleri (Opus 5.5)

Sırayla çalıştır; her birinin bulgularını `docs/review/ASAMA-7-claude.md` dosyasına yaz:

1. `npm run check:slop` (Impeccable'ın kesin kurallı tarayıcısı)
2. Impeccable'ın eleştiri ve denetim komutları (güncel komut adlarını skill'in kendi belgesinden al)
3. `make-interfaces-feel-better` tam inceleme modu
4. `web-design-guidelines` incelemesi

## 2. Antigravity denetimi (Neon, High)

Kullanıcı şu adımları Antigravity'de yapar (bu metni kullanıcıya ver):

- `heydamir/unslop` skill'ini `.agents/skills/` altına yerleştir. Kurmadan önce SKILL.md dosyasını oku.
- unslop'u **yalnızca denetim adımıyla** çalıştır: yapay zekâ işi işaretlerin listesini ve yerlerini çıkarsın. Antigravity bu projede denetçidir; düzeltmeyi kendisi yapmaz.
- Çıktıyı `docs/review/ASAMA-7-unslop.md` dosyasına yaz.
- Ardından R3 görsel kontrolünü bütün mercekler, iki derinlik ve dört ekran boyutu için çalıştır.

## 3. Düzeltmeler (Opus 5.5 Medium)

Bütün raporlardaki maddeleri önem sırasıyla uygula; her rapora yanıt yaz. `DESIGN.md` ile çelişen bir öneri gelirse `DESIGN.md` kazanır; gerekçeyi yaz.

## 4. Yayın (Opus 5.5 High)

- Yayın yöntemi: GitHub Pages ve GitHub Actions. GitHub'da depo oluşturmak ve göndermek (push) için önce kullanıcıdan onay al; her adımı sade dille anlat.
- Yayından sonra canlı adreste `npm run shots` eşdeğerini çalıştır ve ekran görüntülerini `docs/shots/v1/` altına koy.
- `docs/DURUM.md`: "v1 yayında"; açık kalan maddeler ve v2 listesi.
- `v1.0` etiketi.

## Kabul kriterleri

- Bütün denetim raporlarında açık kritik madde yok.
- `npm run check:slop` sıfır bulgu veriyor (veya her istisna `DESIGN.md` §10'da gerekçeli).
- Canlı site Chrome, Firefox ve Safari'de (mümkünse) çalışıyor.
