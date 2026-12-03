# DURUM.md — Projenin anlık durumu

Her oturum bu dosyayı okuyarak başlar; her görev ve aşama sonunda güncellenir.

## Şu anki aşama

Aşama 1 — Veri hattı: plan yazıldı (`docs/plan/ASAMA-1.md`, 2026-12-03), R1 plan denetimi bekleniyor (`prompts/R1-plan-elestirisi.md`, rapor `docs/review/ASAMA-1-plan.md`). Sonra B adımı (uygulama, Sonnet 5.5) G0'dan başlar.

## Tamamlanan aşamalar

- **Aşama 0 — Kurulum** (2026-12-03): Vite + React + TypeScript (strict) iskeleti, `tokens.css` (C ve A′ adayları), Türkçe yardımcılar ve testleri, ESLint kuralları, Vitest, Playwright, `shots` betiği, `pipeline/` (uv + pytest), tasarım skill'leri.

## Açık denetim maddeleri

*(yok)*

## Kullanıcının vereceği kararlar

- [ ] Görsel yön: C (Spektrometre odası) veya A′ (Laboratuvar el kitabı) — Aşama 2
- [ ] Font — Aşama 2
- [ ] Türkçe element adlarındaki kaynak farkları — Aşama 1
- [ ] `TERIMLER.md`'ye eklenecek yeni terimler (kovalent yarıçap, Pauling ve Allen elektronegatifliği, Mendeleev numarası, keşif yılı) — Aşama 1, G5
- [ ] "Reaktif ametaller" teriminin korunması veya "ametaller" yapılması (halojenler ayrı sınıf olduğu için) — Aşama 1
- [x] Yarı metal sınırı: altı element (B, Si, Ge, As, Sb, Te); Po geçiş sonrası metal — verildi, 2026-12-03
- [x] 32 sütunlu Klasik düzen yalnızca La–Ac ve Lu–Lr seçenekleriyle — verildi, 2026-12-03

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
- **Varsayılan yön yok:** `tokens.css` yalnızca `[data-yon="c"]` ve `[data-yon="a"]` altında değer tanımlar; sayfa şimdilik tarayıcının varsayılan beyaz zemininde boş görünür. Aşama 2'de `<html data-yon="…">` ile seçilecek.
- **impeccable kancası** `.claude/settings.local.json` içindedir (git'e girmez): Claude her düzenlemeden sonra ve oturum sonunda dedektörü çalıştırır.
- **impeccable sadeleştirmesi (2026-12-03):** Tarayıcı köprüsü kayıtları (`NativeMessagingHosts/style.impeccable.browser.json`; Chromium, Chrome, Edge, Brave) silindi; `~/.impeccable/` yerinde bırakıldı. `.claude/agents/` altından `impeccable-documenter`, `impeccable-asset-producer` ve `impeccable-manual-edit-applier` alt ajanları silindi: `DESIGN.md` dosyasını yeniden yazabiliyor, raster görsel üretiyor ve canlı tarayıcı düzenlemesine dayanıyorlardı; bu projede kullanılmıyorlar. `impeccable-finish-reviewer` ve `impeccable-motion-reviewer` kaldı. Kancanın çalıştığı aynı gün doğrulandı (oturum başında ve düzenleme sonrasında yanıt veriyor).
- **impeccable `init` / `document` komutları çalıştırılmamalı:** bu komutlar `PRODUCT.md` ve `DESIGN.md` yazar; bizim belgelerimiz zaten var ve bağlayıcıdır.
- `npm run check:slop` kaynak dosyaları yalnızca kalıp kurallarıyla tarar; kontrast ve küçük yazı gibi kurallar için çalışan sayfa taranmalıdır: `npx impeccable detect http://localhost:5173`.
- `npm run data` şimdilik yalnızca `pipeline/build_*.py` betiklerini arar; henüz betik yok (Aşama 1).
- Git kimliği yalnızca bu depo için ayarlandı (genel ayar değiştirilmedi).
