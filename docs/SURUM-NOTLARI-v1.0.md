# Mercek v1.0 — sürüm notları

GitHub sürümü açılırken çizginin altındaki metin sürüm açıklamasına yapıştırılır (başlık: "Mercek v1.0", etiket: `v1.0`, hedef: `main`).

---

Mercek'in ilk sürümü: aynı 118 kimyasal elementi beş bilimsel mercekten gösteren, kaynaklı ve tamamen Türkçe etkileşimli periyodik sistem. Elementler ekranda kalıcı nesnelerdir; mercek değişince yeni konumlarına akarlar ve hangi komşulukların korunup hangilerinin koptuğu görünür.

## Mercekler

1. **Kuantum kulesi** (varsayılan, 3B): Janet'in sol basamak düzeni. s, p, d ve f blokları ayrı derinlik düzlemlerinde (derinlik = ℓ); önden bakışta Janet tablosu görünür.
2. **Özellik uzayı**: seçilebilir eksenlerle 2B ya da 3B dağılım.
3. **Benzerlik haritası**: ElementEmbeddings (Magpie, Mat2Vec) vektörlerinden belirlenimci izdüşüm.
4. **Klasik**: 18 ya da 32 sütun, üç 3. grup seçeneği.
5. **Kimyasal hatlar**: on kimyasal aile, atom numarası sırasıyla paralel hatlarda.

## Öne çıkanlar

- **Geçiş özeti:** Mercek değişince bütün tablo için korunan komşuluk oranı yazılır. Yöntem sayfasında bütün mercek çiftleri için komşuluk uyumu tablosu vardır.
- **İnceleme paneli:** Paneldeki bölümler:
  - elektron dizilimi ve kabuk diyagramı
  - orbital kutuları
  - komşular (kalıcı, yeni, kopan)
  - temel özellikler
  - görelilik vaka kartları (Au, Hg, Cn, Og)
  - izotop şeridi ve çapraz ilişkiler

  Panelden iki element karşılaştırılabilir ve köprüler gösterilebilir.
- **Katmanlar:** kategori, blok, özellik ve faz rengi; keşif yılı; tahminler.
- **Veri dürüstlüğü:** Her değer belgelenmiş bir kaynaktan gelir ve durumu görünür: ölçüm, hesap, tahmini ya da veri yok. Kaynağı bulunamayan değer boş bırakılır. Kaynaklar, lisanslar ve sınırlamalar `/yontem` sayfasındadır.
- **Erişilebilirlik ve kullanım:** Klavyeyle tam kullanım, Türkçe arama, açık ve koyu tema ve mobil arayüz. Görünüm ve seçili element paylaşılabilir bağlantıya yazılır.

## Bu sürümde son yapılanlar

- **1280×720 düzeni:** İnceleme paneli 320 px'lik sabit bir sütun ve sahne kalan alana sığıyor. Kontroller tek ince bir alt çubukta toplandı. Mobilde seçim yarı açık bir alt sayfada gösteriliyor.
- **Kutu değerleri:** Kutudaki değer birimsiz ve kutuya göre yuvarlanmış yazılıyor; birim sahne açıklamasında duruyor. Önceden 1280'de değerlerin çoğu kesiliyordu.
- **Görsel ve Türkçe denetim:** Yayın öncesi Türkçe (36 madde) ve görsel (31 madde) denetim yapıldı; her maddeye yanıt yazıldı. Raporlar `docs/review/ASAMA-9-turkce.md` ve `docs/review/ASAMA-9-gorsel.md` içinde. Başlıca değişiklikler:
  - Sayı ile birim arasında bölünmez boşluk; eksi işareti U+2212.
  - Tahmini değerler "Tahminler" kapalıyken gizli.
  - Bütün işlevsel yazılar en az 11 px: pusula, bağ üçgeni, Hakkında şekilleri.
  - Yakınlaştırmada kutu içeriği taşmıyor; karşılaştırma tablosu panele kaydırmasız sığıyor.
  - Gölge yalnızca kutularda ve inceleme çekmecesinde.
- **Alt yolda yayın:** Site GitHub Pages proje sitesinde (`/mercek/`) çalışıyor. Yayın iş akışı `.github/workflows/yayin.yml` içinde.

## Yayın durumu

Sitenin GitHub Pages'e yüklenmesi için önce iki şey gerekiyor:
- Hesaptaki GitHub Actions ödeme kilidinin kalkması.
- Depo ayarlarında **Settings → Pages → Source: GitHub Actions** seçilmesi.

Bunlardan sonra Actions sekmesinden **Yayın** iş akışı bu etiket için elle başlatılınca site `https://s9703.github.io/mercek/` adresinde yayına çıkar.

## Bilinen sınırlamalar

- **Telefon:** 390 px genişlikte beş merceğin kutuları küçük kalıyor. Yakınlaştırma ve inceleme sayfası çalışıyor. Mercek başına telefon yerleşimi sonraki sürüme bırakıldı.
- **Geçiş:** Klasik → Kuantum kulesi geçişinde bazı kutular ekranda hedeflerini kısa süre geçip geri dönüyor.
- **Bilim denetimine bırakılan iki not:** soy gazların kovalent yarıçapı ve bir görelilik kaynağının kaynak kaydı.

Ayrıntılar `docs/DURUM.md` içinde.

## Doğrulama

Yerelde çalıştırıldı, hepsi geçti:
- Vitest: 120 birim testi.
- Playwright: 45 akış testi ve akıcılık ölçümü, 40 ekran görüntüsü, alt yolda yayın için 2 deneme.
- pytest: 184 veri testi (platforma bağlı 1 test atlandı).
- ESLint ve TypeScript.
- Derleme.

Örtülen sembol ölçümü 21 durumun hepsinde 0.
