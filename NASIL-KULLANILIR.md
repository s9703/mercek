# Mercek başlangıç kiti — Nasıl kullanılır?

Bu klasör, Mercek'i Claude Code ve Google Antigravity ile kurman için gereken her şeyi içeriyor. Kod bilmen gerekmiyor. Senin işin üç şey: dosyaları doğru yere koymak, prompt'ları sırayla vermek ve sonuçları gözle kontrol etmek.

---

## 1. Klasörde ne var?

| Dosya | Ne işe yarar | Kim okur |
|---|---|---|
| `AGENTS.md` | Bütün ajanlar için bağlayıcı kurallar: mimari, veri, Türkçe, roller | İki ajan da |
| `CLAUDE.md` | Claude Code'a özel notlar (AGENTS.md'yi içe aktarır) | Claude Code |
| `.agents/rules/mercek-denetci.md` | Antigravity'nin denetçi rolü | Antigravity |
| `PRODUCT.md` | Ne yapıyoruz: mercekler, katmanlar, kapsam, v2 | İki ajan da |
| `DESIGN.md` | Nasıl görünecek: iki aday yön, tipografi, hareket, yasak listesi | İki ajan da |
| `TERIMLER.md` | Türkçe sözlük ve yazım kuralları | İki ajan da |
| `docs/KAYNAKLAR.md` | Bilimsel kaynak kaydı | İki ajan da |
| `docs/DURUM.md` | Projenin anlık durumu; her oturum buradan başlar | İki ajan da |
| `prompts/00–07` | Aşama prompt'ları | Claude Code |
| `prompts/R1–R5` | Denetim prompt'ları | Antigravity |

## 2. Kurulum (bir kez)

1. Bilgisayarında boş bir klasör aç, adı `mercek` olsun.
2. Bu kitin içindeki her şeyi oraya kopyala. Noktayla başlayan `.agents` klasörünü de kopyala; dosya yöneticisinde gizli dosyaları göstermen gerekebilir (çoğunda Ctrl+H).
3. **Antigravity ayarı:** Aynı klasörü Antigravity'de aç. Model olarak **Gemini 4 Neon**'u seç ve düşünme seviyesini **High** yap. Varsayılan Medium'dur; mutlaka değiştir.
4. **Claude Code:** `mercek` klasöründe Claude Code'u başlat ve `prompts/00-kurulum.md` dosyasının içeriğini ver (ya da "prompts/00-kurulum.md dosyasını oku ve uygula" yaz).

## 3. Her aşamanın döngüsü

```
A. Plan        Claude Code (kısa, yazılı)          → docs/plan/ASAMA-N.md
B. Uygulama    Claude Code                         → kod, testler, commit'ler
C. Denetim     Antigravity, Neon High              → yalnızca takvimdeki aşamalarda
D. Düzeltme    Claude Code                         → rapora yanıt, düzeltmeler
E. Kapanış     Claude Code                         → docs/DURUM.md
```

Model ve düşünme seviyesi senin seçimin; plan modu gerekmez (2026-12-13 kararı).

**Denetim takvimi** (`AGENTS.md` §7):
- **R2 (bilim):** Yeni bilimsel veri giren aşamadan sonra (Aşama 5).
- **R3 (görsel) ve R4 (Türkçe):** Aşama 5'ten sonra ve yayından önce (Aşama 6–7).
- **R1 (plan eleştirisi) ve R5 (ikinci görüş):** İstersen ya da Claude Code aynı sorunda iki kez takılırsa.

**Somut olarak:**

- **A–B:** Claude Code'da şunu yaz: *"prompts/0N-....md dosyasını oku ve uygula."*
- **C:** Antigravity'de şunu yaz: *"prompts/R3-gorsel-kontrol.md dosyasını oku ve Aşama N için uygula."* (R2 veya R4 için ilgili dosya.)
- **D:** Claude Code'da: *"docs/review/ASAMA-N-gorsel.md raporunu oku, maddelere yanıt yaz ve kritikleri düzelt."*
- **E:** Claude Code'da: *"Aşama N'nin kapanış adımını uygula."*

## 4. Hangi model, ne zaman?

Claude Code'da hangi modeli ve düşünme seviyesini kullanacağın senin kararın (`/model`). Aşağıdaki satırlar yalnızca öneridir.

| İş | Araç ve model | Neden |
|---|---|---|
| Aşama planı, mimari, iki kez takılınan hatalar, kapanış | Claude Code, Opus 5.5 **High** (öneri) | Derin düşünme gereken işler için |
| Günlük uygulama ve düzeltmeler | Claude Code, Opus 5.5 **Medium** (öneri) | Daha kısa düşündüğü için kotayı daha yavaş tüketir |
| Plan eleştirisi, görsel kontrol, Türkçe, ikinci görüş | Antigravity, Neon **High** | Farklı model, farklı bakış; görsel muhakemede güçlü |
| Bilimsel denetim (Aşama 1 ve 5'te iki kez) | Antigravity, Neon **Extra (xhigh)** | Bilim testlerinde önde; kotayı çok harcar, o yüzden yalnızca burada |
| Fable 5.2 | Kullanma (Pro'da ayrıca ücretli) | İstersen yalnızca Aşama 2'deki yön seçiminde, tek bir ücretli eleştiri oturumu |

## 5. Kota taktikleri (iki Pro plan)

- **Oturumlar sürebilir.** Aynı oturumda birden çok görevle devam edilebilir; Claude Code uzun konuşmayı gerektiğinde kendisi özetler. Her görev commit'lenip `docs/DURUM.md` güncellendiği için yeni oturum açmak zorunlu değildir.
- Kalan kullanımı Claude Code'da `/usage` ile kontrol et.
- **High düşünme seviyesini yalnızca plan, kapanış ve iki kez takılınan hatalarda kullan;** asıl yükü Opus 5.5 Medium taşısın.
- **Antigravity'de Neon'u High'da tut.** xhigh, High'dan çok az daha iyi ama çok daha uzun düşünüyor ve kotayı hızla eritiyor.
- **Antigravity kilitlenirse süreç durmasın:** R prompt'larını Claude Code'da yeni bir oturumda Opus'a ver. Prompt'lar buna göre yazıldı.
- **Claude Code'un haftalık limiti dolarsa:** O gün denetimleri ve kendi gözle kontrollerini yap; uygulamaya limit yenilenince dön.

## 6. Dört haftalık takvim (esnek)

| Hafta | Aşamalar |
|---|---|
| 1 | 0 Kurulum, 1 Veri hattı (+R1, R2), 2'nin başı |
| 2 | 2 Görsel yön seçimi (senin kararın), 3 Geçişler ve Janet |
| 3 | 4 Özellik uzayı ve benzerlik haritası, 5 Komşuluk, panel, görelilik (+R2) |
| 4 | 6 Derinlik, erişilebilirlik, Türkçe (+R4), 7 Son denetim ve yayın |

## 7. Senin vereceğin kararlar

- **Aşama 1:** Türkçe element adlarında iki kaynak arasındaki farklar
- **Aşama 2:** Görsel yön (C veya A′) ve font. Ekran görüntülerine bakarak seçeceksin.
- **Her aşama sonunda:** Siteyi tarayıcıda aç ve şu dört soruyu sor:
  1. Türkçe kusursuz mu?
  2. Geçişler akıcı mı?
  3. Her şey okunuyor mu?
  4. Herhangi bir yer "yapay zekâ yapmış" gibi duruyor mu?

## 8. Takılırsan

- **Claude Code aynı hatada iki kez takıldıysa:** Antigravity'de `R5-ikinci-gorus.md`'yi çalıştır, sonra raporu Claude Code'a ver.
- **Bir ajan bir sayıyı kaynak göstermeden yazdıysa:** Dur ve *"AGENTS.md §2 kural 1'i ihlal ettin; bu değerin kaynağını göster ya da absent yap"* de.
- **Bir ajan kapsam dışı bir şey yapmaya başladıysa:** *"Bu v2 kapsamında; docs/FIKIRLER.md dosyasına not et ve geri dön"* de.
- **Tasarım "yapay zekâ işi" gibi durmaya başladıysa:** Claude Code'da *"npm run check:slop çalıştır ve DESIGN.md §9'a göre düzelt"*.
