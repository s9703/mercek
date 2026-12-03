# R2 — Bilimsel denetim

**Kim:** Antigravity, Gemini 4 Neon, **Extra (xhigh)**. Projede xhigh'ın kullanıldığı tek yer burası.
**Ne zaman:** Aşama 1 sonunda (bütün veri) ve Aşama 5 sonunda (panel içeriği ve görelilik kartları).
**Yedek:** Claude Code'da yeni bir oturumda Opus 5.5 (xhigh veya max).
**Yazma yetkisi:** Yalnızca `docs/review/ASAMA-N-bilim.md`

---

Mercek'in veri katmanını bağımsız bir bilim denetçisi gibi denetle. Hedefin hata bulmak; onaylamak değil.

Önce şunları oku: `AGENTS.md` §4, `docs/KAYNAKLAR.md`, `docs/veri-raporu.md`, `src/data/sources.json`.

## Kontroller

1. **Örneklem karşılaştırması.** Şu elementleri seç: H, He, Li, C, N, O, F, Ne, Na, Fe, Cu, Zn, Br, Ag, La, Lu, Au, Hg, Pb, U, Pu, Cn, Og, ayrıca rastgele seçtiğin 5 element.
   - Her biri için en az 6 özelliği `src/data/elements.json` ile **orijinal kaynakta** (PubChem sayfası, mendeleev verisi vb.) karşılaştır.
   - Birim, değer ve durum etiketi doğru mu?
2. **Durum etiketleri.**
   - Tanımsız değerler (ör. soy gazların Pauling elektronegatifliği) `absent/undefined` mı, yoksa yanlışlıkla 0 mı yazılmış?
   - Og ve Cn için "ölçüm" etiketli bir değer var mı? (Olmamalı.)
   - Süper ağır elementlerin tahmini değerleri doğru etiketlenmiş mi?
3. **Düzenler.**
   - Janet kontrol noktaları doğru mu?
   - 3. grubun üç seçeneği doğru mu?
   - Kategori atamaları belgelenmiş kaynakla tutarlı mı? Yarı metal sınırının nasıl çizildiği açıkça yazılmış mı?
4. **Komşuluk.** Benzerlik haritasının komşuları çok boyutlu uzayda mı hesaplanıyor, yoksa 2B koordinatlardan mı? Kodda kontrol et.
5. **Görelilik kartları.** Her kart için makalenin açık erişimli metnini aç:
   - Karttaki her sayı makalede var mı?
   - Bağlam doğru aktarılmış mı? (Ör. "hesap" mı, "ölçüm" mü; hangi koşulda?)
   - DOI çözülüyor mu?
6. **Lisanslar.** Her kaynağın lisansı `sources.json`'da doğru mu? Atıf gereken kaynaklar Yöntem sayfası için işaretlenmiş mi?
7. **Aşama 5 için ek:**
   - Orbital çizimlerinin matematiği (reel küresel harmonikler; doğru l ve m).
   - Elektron dizilimlerinin istisnaları (Cr, Cu, Pd, Au vb.).
   - İzotop verileri.

## Rapor

`AGENTS.md` §7.2 şablonu. Her bulguda kanıt olarak kaynağın bağlantısı ve oradaki değer bulunsun. Emin olmadığın bulguları "doğrulanamadı" diye ayrı bir başlık altında yaz; tahmin yürütme.
