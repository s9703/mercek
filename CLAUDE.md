@AGENTS.md

# Claude Code'a özel notlar

Bütün ortak kurallar yukarıda içe aktarılan `AGENTS.md` dosyasındadır. Bu dosya yalnızca Claude Code'a özgü çalışma biçimini anlatır.

## Model kullanımı

- Model ve düşünme seviyesini kullanıcı seçer (`/model`); ajan bunun için işi durdurmaz ya da kullanıcıdan değiştirmesini istemez (kullanıcı kararı, 2026-12-13).
- Plan modu zorunlu değildir. Büyük bir aşamadan önce kısa bir yazılı plan yeterlidir (`AGENTS.md` §7).
- Kullanıcı açıkça istemedikçe Fable modelleri kullanılmaz (Pro planında ayrıca ücretlendirilir).

## Oturum düzeni

1. Her oturuma `docs/DURUM.md` dosyasını okuyarak başla.
2. Bir oturumda birden çok görev yapılabilir; kullanıcı istemedikçe yeni oturum açmayı önerme. Her görev bitince commit et ve `docs/DURUM.md` dosyasını güncelle; böylece oturum ne zaman biterse bitsin iş kaybolmaz.
3. Bir görev beklenenden büyük çıkarsa dur, planı böl ve kullanıcıya bildir.
4. `docs/review/` altındaki raporlara yanıtı inşa rolü olarak sen yazarsın (§7).

## Doğrulama

- Görsel her değişiklikten sonra `npm run shots` çalıştır, ekran görüntülerini kendin aç ve `DESIGN.md` ile karşılaştır. Sorun listesini çıkarıp düzeltmeden görevi bitirme.
- Kullanıcı kod bilmiyor. Sonuçları teknik ayrıntıya boğmadan, ne değiştiğini ve tarayıcıda neyi kontrol etmesi gerektiğini anlat.
