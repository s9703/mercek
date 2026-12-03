# Aşama 2 — Sahne, Klasik mercek ve görsel yön seçimi

**Kim:**
- **A. Plan:** Opus 5.5 High (plan modu)
- **B. Uygulama:** Opus 5.5 Medium
- **C. Kapanış:** Opus 5.5 High

**Önce oku:** `AGENTS.md`, `PRODUCT.md`, `DESIGN.md` (tamamı), `TERIMLER.md`, `docs/DURUM.md`
**Denetim:** Planın ardından R1. Ekran görüntüleri çıktıktan sonra isteğe bağlı R3.

---

## Amaç

Sahnenin temelini kurmak, Klasik merceği kusursuz yapmak ve kullanıcının görsel yönü ve fontu **ekranda bakarak** seçmesini sağlamak.

## Kapsam

1. **Sahne.** `AGENTS.md` §3.3'e göre: 118 HTML element kutusu (`translate3d` ile konumlanır) ve altında tek SVG katmanı. Mercekten bağımsız; yalnızca hedef koordinat alır. Pencere boyutu değişince yeniden yerleşir.
2. **Element kutusu.** `DESIGN.md` §6.1'deki içerik ve durumların hepsi, iki derinlik için. Erişilebilir ad: "Demir, atom numarası 26, geçiş metali".
3. **Klasik mercek.** 18 sütun; 32 sütun anahtarı; 3. grup seçeneği (varsayılan, La–Ac, Lu–Lr). Lantanit ve aktinit satırları ana tablonun altında.
4. **Köşe kontrolü (ilk sürüm).** Sol altta. Şimdilik yalnızca Klasik etkin. Henüz yapılmamış mercekler gösterilmez; boş düğme veya "yakında" etiketi olmaz. Derinlik anahtarı (Öğrenci ↔ Teknik) burada.
5. **Arama.** Harfle yazmaya başlamak veya `/` aramayı açar. Ad, sembol veya (arama açıkken) atom numarasıyla bulur. Bulunan element vurgulanır, diğerleri sönükleşir. `Esc` kapatır. Arama Türkçe karakterlere duyarlıdır ("İ" ve "i" doğru eşleşir).
6. **Klavye.** Ok tuşlarıyla ızgarada gezinme, görünür odak.
7. **Fontlar.** `DESIGN.md` §4'teki adaylardan en az ikisini kendi sunucumuzdan yükle. Türkçe karakterlerin tam olduğunu kontrol et.
8. **Yön seçim matrisi.** `docs/shots/yon-secimi/` altına şu ekran görüntülerini üret (1440×900):
   - C × Öğrenci, C × Teknik, A′ × Öğrenci, A′ × Teknik (1. font adayıyla)
   - Font karşılaştırması: iki aday, aynı ekran. Örnek metinler: "Iğdır, İş, Şişli, ağ, Ğ", element adları ve sayı sütunları.

   Teknik modda kutular örnek olarak Pauling elektronegatifliğini gösterir.

## Dur ve kullanıcıya sor

Matris hazır olunca dur. Kullanıcıya dosyaların yerini söyle ve şu iki soruyu sor:

1. Hangi yön: C (Spektrometre odası) mı, A′ (Laboratuvar el kitabı) mı?
2. Hangi font?

Kullanıcı isterse önce R3 görsel denetimi Antigravity'de çalıştırabilir.

## Seçimden sonra

- `DESIGN.md` içindeki "Seçilen yön" bölümünü doldur (yön, font, tarih, kısa gerekçe).
- Kaybeden yönün değerlerini `DESIGN.md` ve `tokens.css` dosyalarından sil.
- Seçilen yönü varsayılan yap.
- `npm run check:slop` çalıştır ve bulguları kapat.

## Kabul kriterleri

- Klasik mercek, 3. grubun üç seçeneği ve 18/32 sütun anahtarıyla hatasız çalışıyor.
- Bütün etkileşimler klavyeyle yapılabiliyor.
- Kontrast `DESIGN.md` §8'e uygun.
- `DESIGN.md` §9 yasak listesinden hiçbir şey yok.
- Yön ve font seçilmiş ve belgelenmiş.
