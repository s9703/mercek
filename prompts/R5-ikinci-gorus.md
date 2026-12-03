# R5 — İkinci görüş (takılınca)

**Kim:** Antigravity, Gemini 4 Neon, **High**
**Ne zaman:** Claude Code aynı hatada iki kez takıldığında ya da bir çözümde dönüp durduğunda.
**Yazma yetkisi:** Yalnızca `docs/review/takilma-<kisa-ad>.md`

---

Claude Code'un çözemediği bir sorun için bağımsız bir ikinci görüş istiyorum. Kod yazma, dosya değiştirme; yalnızca teşhis koy ve plan öner.

**Sorun:** (Kullanıcı buraya Claude Code'un son mesajını, hata çıktısını veya yaşanan durumu yapıştırır.)

## Yapman gerekenler

1. `AGENTS.md` ve `docs/DURUM.md` dosyalarını, ardından sorunla ilgili dosyaları oku. Gerekirse testleri veya geliştirme sunucusunu çalıştır; dosya değiştirme.
2. **Olası kök nedenleri** olasılık sırasıyla listele. Her biri için o nedeni doğrulayacak veya eleyecek bir gözlem ya da test öner.
3. **En küçük düzeltme planını** yaz: hangi dosyada ne değişmeli, neden.
4. Claude Code'un önceki denemelerinde gözden kaçan varsayımı açıkça belirt.

Raporu `docs/review/takilma-<kisa-ad>.md` dosyasına yaz. Kullanıcı bu raporu Claude Code'a "Bu ikinci görüşü oku, doğrula ve uygula" diyerek verecek.
