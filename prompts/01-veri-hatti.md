# Aşama 1 — Veri hattı

**Kim:**
- **A. Plan:** Claude Code, Opus 5.5 High, plan modu → `docs/plan/ASAMA-1.md`
- **B. Uygulama:** Claude Code, Opus 5.5 Medium
- **C. Kapanış:** Claude Code, Opus 5.5 High

**Önce oku:** `AGENTS.md` (özellikle §2 ve §4), `PRODUCT.md`, `TERIMLER.md`, `docs/KAYNAKLAR.md`, `docs/DURUM.md`

**Denetim:** Plan yazıldıktan sonra R1 (plan eleştirisi). Uygulama bittikten sonra R2 (bilimsel denetim).

---

## Amaç

Sitenin göstereceği bütün bilimsel veriyi, kaynağı izlenebilir ve testlerle doğrulanmış biçimde, `src/data/` altına JSON olarak üretmek. Bu aşamada arayüz yapılmaz.

**Bu projenin bir numaralı kuralı burada geçerlidir: veri uydurulmaz.** Bir değeri kaynaktan çekemiyorsan `status: "absent"` yaz ve raporla. Bir kaynağı açamıyorsan dur ve kullanıcıya söyle. Bilgini kaynak yerine koyma.

## A. Plan adımı (Opus)

Kod yazma. `AGENTS.md` §7.1 şablonuyla `docs/plan/ASAMA-1.md` dosyasını yaz. Planda şu kararlar açıkça yer almalı:

- Her özellik için **birincil kaynak** (PubChem mi, mendeleev mi) ve gerekçesi.
- **Atom yarıçapı** için hangi tanımın kullanılacağı (ampirik, kovalent vb.) ve gerekçesi. Tek bir tanım seçilir ve Yöntem sayfasında açıklanır.
- **Kategori ataması** (10 sınıf) hangi kaynaktan gelecek. Yarı metal sınırı tartışmalıdır; seçilen yaklaşım belgelenir.
- **Janet düzeninin** hesaplama algoritması ve kontrol noktaları.
- **UMAP ayarları** (komşu sayısı, mesafe ölçütü, tohum) ve çakışma çözme yöntemi.
- **Komşuluk ölçütü:** mesafe türü ve k değeri (önerilen k = 4).

Planı bitirince kullanıcıya "Plan hazır. Antigravity'de R1 denetimini çalıştırabilirsiniz." de ve dur.

## B. Uygulama adımı (Opus 5.5 Medium)

Önce `docs/plan/ASAMA-1.md` ve `docs/review/ASAMA-1-plan.md` dosyalarını oku; denetim maddelerine yanıt yaz. Sonra görevleri sırayla, her biri tek commit olacak şekilde uygula.

### Üretilecek dosyalar (`src/data/`)

| Dosya | İçerik |
|---|---|
| `sources.json` | Kaynak kaydı: kimlik, ad, URL, sürüm veya erişim tarihi, lisans, ham dosyanın sağlama toplamı |
| `elements.json` | 118 element: Z, sembol, `name_tr`, kategori, blok, grup, periyot, elektron dizilimi, keşif yılı (antik çağ ayrı işaretli) ve özellikler (`AGENTS.md` §4.2 şeması) |
| `properties.json` | Özellik kataloğu: kimlik, Türkçe ad (`TERIMLER.md`'den), birim, ölçek (doğrusal/log), Özellik uzayında eksen olabilir mi |
| `layouts.json` | Klasik (18 ve 32 sütun; 3. grup için üç seçenek) ve Janet konumları; normalleştirilmiş koordinatlar |
| `similarity.json` | Magpie ve Mat2Vec için 2B koordinatlar (UMAP, sabit tohum, çakışma çözülmüş) |
| `neighbors.json` | Klasik ve Janet için ızgara komşuları; benzerlik için çok boyutlu uzaydaki k en yakın komşu |
| `relativity_cards.json` | Yalnızca doğrulanmış kartlar (Au, Hg, Og, Cn); her sayı DOI ile |

**v1 özellik listesi (öneri; plan kesinleştirir):** atom kütlesi, atom yarıçapı, kovalent yarıçap, Pauling elektronegatifliği, Allen elektronegatifliği, birinci iyonlaşma enerjisi, elektron ilgisi, yoğunluk, erime noktası, kaynama noktası, keşif yılı, Mendeleev numarası.

### Türkçe adlar

`pipeline/curated/names_tr.csv` iki yayımlanmış Türkçe kaynaktan derlenir (`TERIMLER.md` §1). İki kaynak arasındaki bütün farkları `docs/plan/ASAMA-1-ad-farklari.md` dosyasına tablo olarak yaz ve kullanıcının kararını bekle. Adları kendin üretme veya çevirme.

### Görelilik kartları

`docs/KAYNAKLAR.md` içindeki her kart için:

1. Makalenin açık erişimli metnini aç.
2. Karttaki her sayıyı metinde bul ve sayfa veya bölüm bilgisini kaydet.
3. DOI'nin çözüldüğünü doğrula.

Doğrulanamayan kart arayüze girmez; nedeni `docs/veri-raporu.md` içinde yazılır. Hiçbir Og veya Cn değeri "ölçüm" olarak etiketlenemez.

### Veri raporu

`docs/veri-raporu.md` dosyasını üret:

- Her özellik için durum sayıları (ölçüm, hesap, tahmini, veri yok)
- Kaynaklar arası farklar (belirli bir eşiği aşanlar) ve hangisinin neden seçildiği
- Verisi olmayan elementlerin listesi
- Doğrulanamayan kaynaklar

### Testler

`AGENTS.md` §4.5'teki bütün kontroller, ek olarak:

- Janet kontrol noktaları: He, Be'nin üstünde; La, Ac, Lu ve Lr beklenen yerlerde; bloklar soldan sağa f, d, p, s.
- Benzerlik koordinatları iki çalıştırmada birebir aynı (deterministik).
- Komşuların çok boyutlu uzayda hesaplandığını doğrulayan bir test.

## C. Kapanış (Opus)

- Kabul kriterlerini tek tek kontrol et.
- `docs/DURUM.md` dosyasını güncelle; kullanıcının vereceği kararları (ad farkları) listele.
- Kullanıcıya "R2 bilimsel denetimi şimdi çalıştırılmalı" de.

## Kabul kriterleri

- `npm run data` sıfırdan çalıştırıldığında `src/data/` altındaki bütün dosyalar yeniden üretiliyor ve git'te fark çıkmıyor.
- `npm run test:data` geçiyor.
- `docs/veri-raporu.md` var ve okunabilir.
- `src/data/` altında elle yazılmış hiçbir değer yok.
