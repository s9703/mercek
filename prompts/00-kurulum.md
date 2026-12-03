# Aşama 0 — Kurulum

**Kim:** Claude Code, Opus 5.5 Medium
**Önce oku:** `AGENTS.md`, `CLAUDE.md`, `PRODUCT.md`, `DESIGN.md`, `TERIMLER.md`, `docs/DURUM.md`

---

Bu depoda **Mercek** projesini kuruyoruz. Bu aşamada arayüz yapılmaz; yalnızca iskelet, araçlar ve kurallar kurulur. Kullanıcı kod bilmiyor: her adımda ne yaptığını kısa ve sade bir Türkçeyle anlat. Bilgisayarda kalıcı değişiklik yapan (ör. `sudo` gerektiren) hiçbir komutu kullanıcının onayı olmadan çalıştırma.

## Görevler

1. **Ortam kontrolü.** Node.js (güncel LTS), npm, Python 3.11+, `uv` ve git kurulu mu, kontrol et. Eksik olan varsa kurulum komutunu kullanıcıya göster ve onay iste.
2. **Depo.** Henüz yoksa git deposu başlat; uygun bir `.gitignore` ekle.
3. **Uygulama iskeleti.** Vite + React + TypeScript (strict). Klasör yapısını `AGENTS.md` §3.2'ye göre oluştur. Tailwind, shadcn/ui veya hazır bileşen kiti **kurma**.
4. **Token dosyası.** `src/styles/tokens.css` içine `DESIGN.md` §2'deki iki aday yönün değerlerini `[data-yon="c"]` ve `[data-yon="a"]` seçicileri altında yaz. Varsayılan yön henüz yok; Aşama 2'de seçilecek.
5. **Türkçe altyapı.**
   - `index.html` içinde `lang="tr"`.
   - `src/i18n/tr.ts` iskeleti (bütün arayüz metinleri burada yaşayacak).
   - `src/lib/tr.ts`: `trUpper`, `trLower`, `trCompare` (`Intl.Collator('tr')`), `formatNumber` (`tr-TR`), `formatQuantity` (sayı + bölünmez boşluk + birim).
   - Bu yardımcılar için testler: "istanbul" → "İSTANBUL", "IŞIK" → "ışık", `2.54` → "2,54", `1064` → "1.064".
6. **Lint kuralları.** ESLint'e şu kuralları ekle:
   - Türkçe metinde hataya yol açan `.toUpperCase()` / `.toLowerCase()` kullanımını yasakla; `lib/tr.ts` yardımcılarına yönlendir.
   - Uygun bir eklenti varsa JSX içine gömülü düz metni uyarıyla işaretle (metinler `tr.ts`'ten gelmeli).
7. **Testler.**
   - Vitest.
   - Playwright (Chromium).
   - `npm run shots` betiği: boş sayfanın 1440×900 ve 1280×720 ekran görüntülerini `docs/shots/` altına kaydeder.
8. **Veri hattı iskeleti.** `pipeline/` altında `uv` ile bir Python projesi; pytest; geçen boş bir test.
9. **Komutlar.** `AGENTS.md` §9'daki bütün npm komutlarını tanımla.
10. **Tasarım skill'leri.** Her biri için önce deponun README ve SKILL.md dosyalarını oku. Ne yaptığını 2–3 cümleyle kullanıcıya özetle, onay al, sonra **yalnızca bu proje kapsamında** kur. Ekosistem hızlı değiştiği için güncel kurulum yöntemini deponun kendi README'sinden al.
    - `pbakaus/impeccable` — `npx impeccable detect` komut satırı aracının çalıştığını da doğrula.
    - `jakubkrehel/make-interfaces-feel-better`
    - `vercel-labs/agent-skills` içindeki `web-design-guidelines`

    Aynı skill'leri Antigravity'nin okuyabilmesi için `.agents/skills/` altına da yerleştir. `heydamir/unslop` şimdi kurulmaz; Aşama 7'de kullanılacak.
11. **Durum.** `docs/DURUM.md` dosyasını güncelle. Commit mesajı: `Aşama 0: proje iskeleti ve araçlar`.

## Kabul kriterleri

- `npm run dev` çalışıyor ve tarayıcıda boş ama hatasız bir sayfa açılıyor.
- `npm run test`, `npm run lint`, `npm run build`, `npm run test:data` ve `npm run check:slop` hatasız çalışıyor.
- Türkçe yardımcı testleri geçiyor.
- Kurulan skill'lerin listesi ve sürümleri `docs/DURUM.md` dosyasına yazılmış.

## Kullanıcıya son mesaj

Ne kurulduğunu, siteyi nasıl açacağını (komut ve adres) ve bir sonraki adımı 5–6 satırda anlat.
