# R1 — Plan eleştirisi

**Kim:** Antigravity, Gemini 4 Neon, **High**
**Yedek:** Antigravity kotası bittiyse Claude Code'da **yeni bir oturumda** Opus 5.5 ile aynı prompt. Planı yazan oturum kullanılmaz.
**Yazma yetkisi:** Yalnızca `docs/review/ASAMA-N-plan.md`

---

`docs/plan/ASAMA-N.md` dosyasındaki planı eleştirel bir gözle denetle. (N'yi kullanıcı söyler.)

Önce şunları oku: `AGENTS.md`, `PRODUCT.md`, `DESIGN.md`, `TERIMLER.md`, `docs/DURUM.md` ve planın kendisi.

Planı yeniden yazma. Yalnızca sorunları bul ve kanıtlarıyla raporla. Şunları kontrol et:

1. **Kapsam:** `PRODUCT.md`'de v2 olarak işaretlenmiş bir şey plana sızmış mı? Aşamanın amacına hizmet etmeyen görev var mı?
2. **Veri dürüstlüğü:** Herhangi bir görev, ajanın bir değeri kaynaksız yazmasına veya tahmin etmesine yol açabilir mi?
3. **Bilimsel doğruluk:** Plandaki bir yöntem, tanım veya varsayım yanlış ya da tartışmalı mı? (Ör. yanlış ortalama, komşuların 2B izdüşümde hesaplanması, tanımsız bir değerin 0 sayılması)
4. **Kurallar:** 118 kalıcı nesne, Türkçe kuralları, `DESIGN.md` dışına çıkan bir görsel karar.
5. **Yapay zekâ işi görünüm riski:** Plan, `DESIGN.md` §9'daki kalıplardan birine yol açabilir mi?
6. **Kabul kriterleri:** Ölçülebilir mi, gözle doğrulanabilir mi? Eksik kriter var mı?
7. **Görev boyutu:** Her görev tek commit'e sığıyor mu? Bölünmesi gereken var mı?
8. **Daha basit yol:** Aynı sonuca daha az kodla ve daha az riskle ulaşılabilir mi?

Raporu `AGENTS.md` §7.2 şablonuyla yaz. En fazla 15 madde; önem sırasına göre.
