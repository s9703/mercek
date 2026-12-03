@AGENTS.md

# Claude Code'a özel notlar

Bütün ortak kurallar yukarıda içe aktarılan `AGENTS.md` dosyasındadır. Bu dosya yalnızca Claude Code'a özgü çalışma biçimini anlatır.

## Model kullanımı (Claude Pro planı)

- **Opus 5.5:** Aşama planı (plan modunda), mimari kararlar, aynı hatada iki kez takılınan sorunlar ve aşama kapanışı.
- **Sonnet 5.5:** Planı yazılmış görevlerin uygulanması. Varsayılan uygulayıcıdır, haftalık kotayı Opus'tan daha yavaş tüketir.
- Model `/model` ile değiştirilir. Kullanıcı açıkça istemedikçe Fable modelleri kullanılmaz (Pro planında ayrıca ücretlendirilir).

## Oturum düzeni

1. Her oturuma `docs/DURUM.md` dosyasını okuyarak başla.
2. Tek oturumda tek görev. Görev bitince commit et, `docs/DURUM.md` dosyasını güncelle ve kullanıcıya `/clear` ile yeni oturum açmasını öner.
3. Bir görev beklenenden büyük çıkarsa dur, planı böl ve kullanıcıya bildir.
4. `docs/review/` altındaki raporlara yanıtı inşa rolü olarak sen yazarsın (§7).

## Doğrulama

- Görsel her değişiklikten sonra `npm run shots` çalıştır, ekran görüntülerini kendin aç ve `DESIGN.md` ile karşılaştır. Sorun listesini çıkarıp düzeltmeden görevi bitirme.
- Kullanıcı kod bilmiyor. Sonuçları teknik ayrıntıya boğmadan, ne değiştiğini ve tarayıcıda neyi kontrol etmesi gerektiğini anlat.
