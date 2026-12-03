# R4 — Türkçe denetimi

**Kim:** Antigravity, Gemini 4 Neon, **High**
**Ne zaman:** Aşama 6'da kesin olarak; metin eklenen her aşamanın sonunda isteğe bağlı.
**Yedek:** Claude Code'da yeni bir oturumda Opus 5.5
**Yazma yetkisi:** Yalnızca `docs/review/ASAMA-N-turkce.md`

---

Mercek'in bütün Türkçe metinlerini titiz bir Türkçe editörü ve kimya öğretmeni gözüyle denetle.

**Oku:**
- `TERIMLER.md` (kesin otorite)
- `src/i18n/tr.ts` (bütün arayüz metinleri)
- `pipeline/curated/names_tr.csv` (element adları)
- Yöntem sayfası metinleri
- Varsa son R3 ekran görüntüleri

## Kontroller

1. **Yazım ve noktalama:** Türk Dil Kurumu yazım kuralları; birleşik ve ayrı yazılan kelimeler; "de/da" ve "ki" yazımı; büyük harf kullanımı.
2. **Ekler:** Ünlü uyumu, kesme işareti kullanımı. Sembole ek getirilmiş mi? (Getirilmemeli; `AGENTS.md` §5.)
3. **Terim tutarlılığı:** Her terim `TERIMLER.md`'deki biçimle birebir aynı mı? Aynı kavram için iki farklı kelime kullanılmış mı?
4. **Başlık yazımı:** İngilizce tarzı her kelimesi büyük harfli başlık var mı?
5. **Ton:** Ünlem, emoji, pazarlama dili, kullanıcıya samimi hitap, gereksiz uzunluk var mı?
6. **Sayı ve birim biçimi:** Ondalık virgül, binlik nokta, yüzde işaretinin yeri, sayı ile birim arasında boşluk, °C/K kullanımı.
7. **Çeviri kokusu:** İngilizceden kelimesi kelimesine çevrilmiş gibi duran ifadeler. Doğal Türkçe karşılığını öner.
8. **Kimya doğruluğu:** Türkçe ifade kimyasal olarak yanlış veya belirsiz bir anlam taşıyor mu?

## Rapor

Tablo biçiminde: **Konum (dosya:satır) | Mevcut | Önerilen | Kural veya gerekçe.**

`TERIMLER.md` içinde bir hata veya eksik görürsen ayrı bir bölümde yaz. Sözlükte değişikliğe kullanıcı karar verir.
