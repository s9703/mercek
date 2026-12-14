# Mercek

Aynı 118 kimyasal elementi beş farklı bilimsel mercekten gösteren ve mercekler arasında elementlerin nasıl yer değiştirdiğini canlı olarak izleten, kaynaklı ve tamamen Türkçe etkileşimli periyodik sistem.

![Mercek — Kuantum kulesi](docs/shots/ana-1440x900.png)

## Mercekler ve özellikler

- **1 — Kuantum kulesi (varsayılan, 3B):** Janet'in sol basamak düzeninden (`n + ℓ`, derinlik `ℓ`) hesaplanır; önden bakışta Janet tablosu görünür. İdeal (Madelung) dolum sırasından sapan 20 element işaretlenir.
- **2 — Özellik uzayı:** Atom yarıçapı, birinci iyonlaşma enerjisi, elektronegatiflik, yoğunluk, erime/kaynama noktası gibi özellikler arasında seçilebilir X–Y (isteğe bağlı 3B'de X–Y–Z) dağılım grafiği (logaritmik ölçek ve "Veri yok" şeridi).
- **3 — Benzerlik haritası:** ElementEmbeddings (Magpie / Mat2Vec) vektörlerinden sabit rastgelelik tohumuyla hesaplanan 2B izdüşüm haritası.
- **4 — Klasik tablo:** 18 ve 32 sütunlu, üç farklı 3. grup seçeneğine (`IUPAC`, `La–Ac`, `Lu–Lr`) sahip tanıdık düzen.
- **5 — Kimyasal hatlar:** On kimyasal aile atom numarası sırasıyla paralel hatlar hâlinde; 3B'de seçilen özellik hattın yüksekliği olur.
- **Geçiş özeti:** Mercek değişince bütün tablo için korunan komşuluk oranı ve bütün komşularını değiştiren elementler (ör. "Klasik → Kuantum kulesi: korunan komşuluk %98. Bütün komşuları değişen: He"). Yöntem sayfasında aynı hesap bütün mercek çiftleri için tablo olarak verilir.
- **Katmanlar:** Kategori, blok veya sıralı özellik rengi; keşif yılı (`Zaman`) kaydırıcısı; 1 atm `Faz` sıcaklık kaydırıcısı; `Au`, `Hg`, `Cn`, `Og` için kaynaklı `Görelilik` vaka kartları.
- **İnceleme paneli ve komşuluk kalıcılığı:** Seçilen elementin o mercekteki en yakın komşuları işaretlenir; mercek değiştiğinde hangi komşuların kalıcı, kopan veya yeni olduğu ve çapraz ilişkiler (`Li–Mg`, `Be–Al`, `B–Si`) gösterilir. Panelde kabuk diyagramı, orbital kutuları, 2B açısal orbital şekli ve izotop şeridi bulunur.
- **Odak görünümü:** Bir element seçilince ona çizgiyle bağlı olmayan elementler solar; 118 kutu yerinde kalır. Alt çubuktaki `Odak` anahtarıyla kapatılır (`odak=0`).
- **Karşılaştırma, komşuluk yolu ve köprüler:** İki elementin özellikleri yan yana, Van Arkel–Ketelaar üçgeninde konum; iki element arasındaki en kısa komşuluk yolu ve her mercekte adım sayısı (ör. He–Be: kulede 1, Klasik'te 21 adım); başka ailelerden aynı değere yakın elementler.
- **Beş tema:** Koyu, Kâğıt, Kara tahta, Mavi baskı ve Projeksiyon. Her tema kendi renkleri ve biçim değerleriyle (çerçeve kalınlığı, köşe yarıçapı, gölge) ayrı bir ortam için tasarlanmıştır; kontrast oranları Vitest ile denetlenir.
- **Tek teknik standart:** Birimli değerler, `ölçüm/hesap/tahmini/veri yok` durumları, anlamlı basamaklar ve doğrudan `/yontem` kaynak çapaları her zaman görünür.
- **Paylaşılabilir bağlantı:** Görünüm ve seçili element adres çubuğuna yazılır (`/?mercek=klasik&el=Au`).
- **Yöntem ve kaynaklar (`/yontem`):** Tüm merceklerin hesaplanma yöntemi, veri kaynakları, lisansları ve bilinen sınırlamalar.

| Önden bakış (Janet) | İnceleme paneli | Özellik uzayı |
|---|---|---|
| ![Kuantum kulesi önden](docs/shots/kule-onden-1440x900.png) | ![İnceleme paneli](docs/shots/panel-kule-1440x900.png) | ![Özellik uzayı](docs/shots/ozellik-uzayi-1440x900.png) |
| **Komşuluk yolu (He–Be, Kâğıt)** | **Kara tahta** | **Mavi baskı** |
| ![Komşuluk yolu](docs/shots/yol-klasik-acik-1440x900.png) | ![Kara tahta teması](docs/shots/tahta-panel-kule-1440x900.png) | ![Mavi baskı teması](docs/shots/mavi-klasik-1440x900.png) |

## Geliştirme ve kurulum

Gereksinimler: **Node.js** (Vite + React + TypeScript) ve isteğe bağlı olarak veri hattı için **uv** (Python).

```bash
npm ci
npm run dev        # geliştirme sunucusu
npm run build      # üretim derlemesi (dist/)
npm run preview    # üretim paketini yerelde önizle
```

### Testler ve kontroller

```bash
npm run lint       # eslint . && tsc -b
npm test           # Vitest birim testleri
npm run test:e2e   # Playwright uçtan uca ve akıcılık testleri
npm run test:data  # Python veri hattı pytest doğrulamaları (pipeline/)
```

Aynı denetimler ana dala her push'ta, çekme isteklerinde ve elle başlatılınca GitHub Actions ile çalışır (`.github/workflows/ci.yml`).

Alt yolda yayın denemesi (site `/mercek/` tabanıyla derlenir ve GitHub Pages gibi davranan yerel sunucuda açılır):

```bash
npm run build:pages   # dist-pages/ (taban yolu /mercek/)
npm run test:pages    # Playwright: sayfalar, derin bağlantılar, 404 yönlendirmesi, fontlar
```

Veri JSON'larını (`src/data/*.json`) sıfırdan yeniden üretmek için:

```bash
npm run data
```

## Yayın

Site statiktir ve GitHub Pages proje sitesi olarak yayınlanır: `https://s9703.github.io/mercek/`. Bütün yollar derlemenin taban yolundan türetilir (`src/lib/route.ts`); bilinmeyen yollarda derlemenin ürettiği `404.html` istenen adresi saklayıp siteye döner ve uygulama adresi geri yükler.

Yayın, sürüm etiketiyle (`git tag v1.0 && git push origin v1.0`) ya da Actions sekmesinden elle başlatılan **Yayın** iş akışıyla (`.github/workflows/yayin.yml`) yapılır. Ön koşul: depo ayarlarında **Settings → Pages → Source: GitHub Actions**.

## Belgeler

- [PRODUCT.md](PRODUCT.md) — Ürün kapsamı, mercekler ve katmanlar
- [DESIGN.md](DESIGN.md) — Görsel tasarım ilkeleri ve token'lar
- [TERIMLER.md](TERIMLER.md) — Türkçe kimya terimleri sözlüğü
- [docs/KAYNAKLAR.md](docs/KAYNAKLAR.md) — Bilimsel kaynak ve lisans kayıtları
- [docs/DURUM.md](docs/DURUM.md) — Aşama geçmişi ve doğrulama durumu

## Lisans ve kaynaklar

Uygulama kodu [MIT Lisansı](LICENSE) ile lisanslanmıştır. Kullanılan bilimsel veri kümeleri ve açık erişimli makaleler kendi özgün lisanslarına ve atıf koşullarına tabidir (bkz. [docs/KAYNAKLAR.md](docs/KAYNAKLAR.md)); yerel yazı tipi `Atkinson Hyperlegible Next` [SIL Open Font License](public/fonts/atkinson-hyperlegible-next-LICENSE.txt) altındadır.
