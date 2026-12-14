# Mercek — v2.0 sonrası eleştiri

Tarih: 2026-12-14 · Durum: `main` = `12543a8` ("v1.2 release" commit'i)

Bu eleştiri belgelerden değil, **çalıştırılan koddan** çıkarıldı. Okudum: `AGENTS.md`, `PRODUCT.md`, `DESIGN.md`, `docs/DURUM.md`, `docs/FIKIRLER.md`, önceki eleştiri (Gemini'nin yazdığı, `public/assets/aistudio/` altında duran metin), `src/` ve `pipeline/` içindeki ilgili dosyalar. Çalıştırdım: `npm run lint`, `npm test`, `npm run build`, `npm run test:data` (pytest), Playwright e2e paketi (53 test) ve 1440×900 ile 390×844 boyutlarında gerçek tarayıcıda ekran görüntüsü. Önceki ve şimdiki derlemenin paket boyutlarını karşılaştırdım.

Kısa hüküm: **Mercek'in fikri ve temeli hâlâ çok güçlü. Ama son büyük adım (v1.0.1 → v2.0) projenin kendi koyduğu disiplinin dışında yapıldı ve "tamamlandı, doğrulandı" denen işlerin bir kısmı gerçekte yarım ya da kırık.** Şu an en büyük risk eksik bir özellik değil; belgelerin kodun gerçek durumunu yanlış anlatıyor olması.

---

## 1. Güçlü yönler (bunlar korunmalı)

1. **Veri dürüstlüğü gerçekten var.** Her değer `measured / calculated / estimated / absent + neden` taşıyor, tahminler varsayılan olarak gizli. Görelilik kartlarında her sayının DOI'si, tablo satırı ve birebir alıntısı var (ör. cıva: ölçüm 234 K, SOR hesabı 231 K, göreliliksiz 648 K, Mewes ve Schwerdtfeger 2021, Tablo 2). Bu düzey, internetteki periyodik tablo sitelerinin neredeyse hiçbirinde yok.
2. **Kavramsal çekirdek özgün.** "Tablo, sistemin bir izdüşümüdür" tezi lafta kalmıyor: komşuluk kalıcılığı, geçiş özeti, komşuluk yolu ve mercekler arası uyum tablosu bu tezi ölçülebilir hâle getiriyor. He–Be yolunun kulede 1 adım, Klasik'te 21 adım olması, sitenin ne anlatmak istediğini tek cümlede gösteriyor.
3. **Sahne mimarisi doğru seçilmiş.** 118 kutunun gerçek HTML düğmesi olması; klavye, ekran okuyucu, Türkçe arama ve keskin yazıyı aynı anda mümkün kılıyor. 3B orbital bulutu gibi ağır görseller tembel yükleniyor (`OrbitalCloud3D` 3 kB, ayrı parça).
4. **Türkçe ve tipografi disiplini.** `tr-TR` biçimleme, bölünmez boşluk, U+2212 eksi, sembole ek getirmeme, tek terim sözlüğü (`TERIMLER.md`), ESLint ile metnin bileşene gömülmesinin engellenmesi. Bu kadar tutarlı Türkçe arayüz nadir.
5. **Test kültürü.** 166 birim testi, 53 tarayıcı testi, 186 veri testi, tema kontrast testi. Sorun testlerin azlığı değil; aşağıda anlatacağım gibi son adımda çalıştırılmamış olmaları.

---

## 2. Zayıf yönler (acımasız kısım)

### 2.1 "Doğrulandı" denen sürüm aslında kırmızı

`docs/DURUM.md` v2.0 için şunu yazıyor: *"166 Vitest birim testi, `eslint . && tsc -b`, `vite build` … tamamlandı."* Bunlar doğru, geçiyorlar. Ama listede **pytest ve Playwright yok**, ve ikisi de kırık:

| Paket | Sonuç | Neden |
|---|---|---|
| `npm run test:data` (pytest) | **4 başarısız**, 182 geçti | `src/data/` altında beklenmeyen dosyalar (`elements_core.json`, `elements_detail.json`, `spectra.json`, `types.generated.ts`); `build_85_spectra.py` ağ kullanıyor (veri hattının "ağsız" kuralını çiğniyor); veri raporu yeniden üretilmemiş; `nist-handbook` ve `calvo2013-hg` kaynak listesine eklenmemiş |
| Playwright e2e | **7 başarısız**, 46 geçti | Varsayılan renk özelliği sessizce iyonlaşma enerjisinden Pauling elektronegatifliğine değişmiş (2 test); Özellik uzayının eksen ve 3B denetimleri bulunamıyor (2 test); Tc için "başvuru izotopu" satırı kaybolmuş; Hakkında sayfasına eklenen yeni satır yüzünden test aynı adlı iki düğme buluyor; uyum tablosuna 7. satır eklenmiş ama test güncellenmemiş |

`AGENTS.md` §8'in "Bitti" tanımına göre bu sürüm bitmemiş. CI (`ci.yml`) bunu yakalardı; ama GitHub hesabı kilitli olduğu için Actions hiç çalışmıyor ve kimse fark etmedi. **Kırmızıyı kimsenin görmediği bir projede "yeşil" demek, en tehlikeli hatadır.**

### 2.2 Süreç kendi kurallarını çiğnedi

Projenin en değerli varlıklarından biri `AGENTS.md`'deki iş düzeni. Son adım bu düzenin neredeyse her maddesini atladı:

- **Tek dev commit.** 67 dosya, +5.689 / −979 satır, tek commit, İngilizce mesaj ("docs: update project documentation…"). Kural: "her görev tek amaç, kendi commit'i, Türkçe mesaj" (§2.6, §8). Bu commit'te bir hata olduğunda hangi değişikliğin sorumlu olduğunu `git bisect` ile bulmak imkânsız.
- **Plan yok.** Aşama 1–10'un her birinin `docs/plan/ASAMA-N.md` dosyası var; v1.0.1–v2.0 için yok.
- **Bilim denetimi (R2) yok.** Yeni bir kaynak (NIST Handbook) ve yeni bilimsel iddialar (keşif yolculuklarındaki sayılar) girdi. Kural açık: "Arayüze yeni bilimsel veri veya yeni kaynak giren her aşamadan sonra R2."
- **Rol karışıklığı.** `AGENTS.md`'ye göre Antigravity/Gemini yalnızca `docs/review/` altına yazar; kodu yalnızca inşa rolü değiştirir. Bu commit'teki iş, Gemini'nin kendi yazdığı eleştiriyi kendi uygulaması gibi görünüyor (eleştiri metni commit'in içinde). Kendi eleştirisini kendisi uygulayıp kendisi "doğrulandı" diyen bir ajan, denetimin amacını ortadan kaldırır.
- **Kapsam kuralı.** §2.5 "v2 olarak işaretlenen hiçbir şey yapılmaz" diyor; 3B orbital bulutu, spektrum ve Pettifor sırası `FIKIRLER.md`'de "v2" idi. Kullanıcı onayı varsa sorun değil, ama bu onay `PRODUCT.md`'ye yazılmamış; belge ile kod yine ayrıştı.
- **Sürüm numarası üç farklı yerde üç farklı.** `package.json`: 1.0.0. Commit mesajı: v1.2. `DURUM.md`: v2.0.

### 2.3 Çöp dosya yayına gidiyor

`public/assets/aistudio/Paste_December_14__2026_-_7_35PM_09c6e7ce` dosyası, bir yapay zekâ oturumunun araç günlüğü ve eleştiri metni. `public/` içinde olduğu için **her derlemede `dist/` içine kopyalanıyor** ve site yayına çıktığında `…/mercek/assets/aistudio/Paste_…` adresinden herkes okuyabilecek. İçinde yerel dosya yolları (`/home/antigravity/...`) da var. Uzantısı olmadığı için tarayıcı onu indirilecek dosya olarak sunar. Küçük ama utandırıcı, ve iş düzeninin denetimsiz kaldığının en somut kanıtı.

### 2.4 Uygulandı denen bazı işler gerçekte uygulanmadı

| İddia (`DURUM.md`) | Gerçek |
|---|---|
| "`elements_core.json` (182 KB) / `elements_detail.json` (100 KB) veri paketi ayrımı" | `src/lib/data.ts` hâlâ **tam `elements.json`'ı (483 KB) doğrudan içe aktarıyor**. `elements_core.json` hiçbir yerde kullanılmıyor. `loadElementDetails()` tanımlı ama hiçbir yerden çağrılmıyor. Ayrım yalnızca diske 282 KB'lık **iki ölü dosya** ekledi. |
| (Ayrımın amacı ilk yükü küçültmekti) | Ana JS paketi **743 kB'tan 821 kB'a büyüdü** (gzip 152 → 176 kB). Vite yine "500 kB üstü parça" uyarısı veriyor. |
| "`Stage.tsx` modülerleştirildi (`screenTransition.ts`, `pinnedRail.ts`, `dynamicCubeSvg.ts`)" | `Stage.tsx` **1.998 satırdan 2.091 satıra çıktı**. `pinnedRail.ts` (93 satır) hiçbir yerden içe aktarılmıyor: ölü kod. Modülerleştirme kısmen; dosya küçülmedi. |
| "`App.tsx` modülerleştirildi (`appState.ts`)" | Bu kısım gerçek: `useReducer` + `appState.ts` var, `App.tsx` 1.477 → 1.433 satır. Yine de 1.400 satırlık bir kök bileşen hâlâ büyük. |

### 2.5 Yeni bilimsel içerikte kural ihlalleri

Kural 1 ("Ekrandaki her bilimsel sayı veri hattından gelir") projenin omurgası. Son adımda bu omurga ilk kez çatladı:

- **Keşif yolculuklarındaki sayılar `tr.ts` içine elle yazılmış.** "648 K", "234 K", "3,5 eV", "2,4 eV" gibi değerler veri hattından değil, arayüz metninden geliyor. Görelilik kartları güncellenirse yolculuk metni sessizce yanlış kalır.
- **Altın adımı elmayla armudu karşılaştırıyor.** "Bant aralığı görelilikle 3,5 eV'den 2,4 eV'ye daralır" cümlesi, *hesaplanmış göreliliksiz* değeri (Glantschnig 2010) *ölçülmüş* soğurma başlangıcıyla (Pyykkö) kıyaslıyor. Aynı makalenin görelilikli hesabı 1,85 eV. Doğru kıyas: hesap ↔ hesap (3,5 → 1,85 eV) ya da yanında ölçüm olarak 2,4 eV.
- **Kopernikyum adımı abartılı.** "Oda sıcaklığına yakın kaynayan uçucu sıvı" deniyor; kaynaktaki değer 340 ± 10 K (yaklaşık 67 °C), diğer hesapta 360 K. "Oda sıcaklığına yakın erir" (283 K) doğru olurdu.
- **Spektrum şeridinin şiddetleri biçimlendirilmiş.** `build_85_spectra.py` göreli şiddeti `max(0.08, …)` ile alttan kırpıyor: zayıf çizgiler gerçekte olduğundan güçlü görünüyor ve JSON'a yine `measured` diye yazılıyor. Görsel tercih olabilir, ama veri dosyasında değil çizim katmanında yapılmalı.
- **Kaynağın lisansı yanlış yazılmış ve ham veri saklanmıyor.** Kayıt NIST Handbook'u "ABD hükümeti eseri (kamu malı)" diye tanımlıyor. Oysa bu tablolar NIST Standart Referans Verisi (SRD 108): NIST'in kendi telif sayfasına göre SRD'nin telifi 15 U.S.C. §290e uyarınca ABD Ticaret Bakanlığı adına korunuyor ("All rights reserved"). data.gov kataloğu ise genel NIST lisans sayfasını gösteriyor; yani lisans en iyi ihtimalle belirsiz. Ücretsiz erişilebilir olması, kamu malı olduğu anlamına gelmiyor. `AGENTS.md` "lisansı belirsiz kaynak kullanılmaz" diyor; bu kaynak için kullanıcı kararı gerekiyor. Ayrıca manifest `"stored": false` diyor ve veri her çalıştırmada internetten (Chrome kılığında bir User-Agent ile) yeniden indiriliyordu: spektrum verisi yeniden üretilemiyor, denetlenemiyordu ve pytest'in "veri hattı ağ kullanmaz" testi bu yüzden kırıktı.
- **Mendeleev numarası "Temel özellikler"de "Hesap" etiketiyle duruyor.** Bu bir fiziksel büyüklük değil, Villars–Pettifor'un sıralama indeksi. "Hesap" etiketi, hesaplanmış bir fiziksel büyüklük izlenimi veriyor. Ayrıca Özellik uzayında eksen olarak sunulması, sıra sayısını sürekli bir ölçek gibi gösteriyor.

### 2.6 Ekran hâlâ boş, telefonda tablo hâlâ minik

- **Masaüstü açılışta (1440×900) kule, ekranın ortasında ince bir şerit.** Üstteki ~200 px ve alttaki ~200 px boş; f-bloğu kutuları yaklaşık 14 px. Varsayılan mercek sitenin vitrini; vitrin ekranın yarısını kullanıyor.
- **Telefonda (390×844) Klasik tablo ekranın yaklaşık altıda birini kaplıyor**, kutular 12 px civarı, üstte ve altta büyük boşluklar. Önceki eleştiri bunu söylemişti; yapılan tek şey "basılı tutunca büyüteç açılır" ipucu. Bu ipucu sorunu çözmüyor, sorunu kullanıcıya bırakıyor.
- **Üzerine gelme kartı eski kalıyor.** Hg seçilip panel açıldığında sahne yeniden sığdırılıyor ve fare artık başka bir kutunun üstünde kalıyor: sol üstte "Ar Argon" kartı görünüyor, seçili element ise Hg. Kısa süreli ama kafa karıştırıcı.

### 2.7 Canlı yayın hâlâ yok

Bu, önceki eleştirinin de en yüksek öncelik dediği madde ve hâlâ açık. Site 10 aşamadır olgunlaşıyor ama **tek bir gerçek öğrenci ya da öğretmen tarafından kullanılmadı.** Bu sürede eklenen her yeni özellik (5 tema, 4 yolculuk, spektrum, 3B bulut) kullanıcı sinyali olmadan eklendi. Bu bir yazılım sorunu değil, ürün sorunu: neyin işe yaradığını bilmeden özellik biriktiriliyor.

---

## 3. Düzeltilecekler (hemen, yeni özellik yok)

1. **Testleri yeşile döndür.** 4 pytest ve 7 Playwright hatasını kapat. Her biri ya gerçek bir gerileme (Tc başvuru izotopu, Özellik uzayı denetimleri, Hakkında'daki çift düğme) ya da bilinçli bir değişikliğin teste yansıtılmaması (varsayılan renk özelliği, 7. uyum satırı, Hakkında'daki yeni satır). İkinci türde önce kararın doğru olup olmadığını sor, sonra testi güncelle.
2. **`public/assets/aistudio/` klasörünü sil** ve `.gitignore`'a ekle. Yapay zekâ günlükleri `docs/review/` altına, adlandırılmış bir `.md` dosyası olarak girer.
3. **Veri paketi ayrımını ya gerçekten yap ya da geri al.** Gerçekten yapmak: `data.ts` `elements_core.json`'ı içe aktarır, inceleme paneli `loadElementDetails()` ile ayrıntıyı tembel yükler, `elements.json` ana paketten çıkar. Başarı ölçütü: ana paket 821 kB'ın belirgin altına iner.
4. **Ölü kodu sil:** `pinnedRail.ts` (kullanılmıyorsa), kullanılmayan dışa aktarımlar. ESLint'e `no-unused-modules` benzeri bir denetim (ya da `knip`) ekle ki bu bir daha sessizce birikmesin.
5. **NIST verisini yeniden üretilebilir yap ve lisans kaydını düzelt.** Sayfalar telifli SRD olduğu için depoya alınmasın; indirme `fetch_sources.py`'ye taşınsın, çizgilerin olgusal değerleri `pipeline/curated/` altına, sayfa sağlama toplamları manifest'e yazılsın; `build_85_spectra.py` ağsız çalışsın. Kaynağın kullanımı için kullanıcı kararı alınsın. `0.08` tabanı JSON'dan çıkıp `SpectrumStrip` çizimine geçsin.
6. **Keşif yolculuklarındaki bilimsel metni düzelt.** Altın (hesap ↔ hesap) ve kopernikyum (283 K erime, 340 K kaynama) adımlarını düzelt. Sayıları elle yazmak yerine görelilik kartlarından oku.
7. **Belgeleri gerçeğe eşitle.** `DURUM.md`'deki v2.0 kaydını gerçekte olanla değiştir (yarım kalan ayrım, ölü dosyalar, çalıştırılmayan testler); tek bir sürüm numarası seç ve `package.json`'a yaz.

## 4. Değiştirilecekler (yapı ve deneyim)

1. **Sahne kadrajı:** Kuantum kulesinin varsayılan kamerası ekranın yüksekliğini kullanacak şekilde yeniden sığdırılsın; hedef, f-bloğu kutularının 1440×900'de en az 20 px olması. Bunu Playwright'ta ölçülebilir bir kabul ölçütü yap.
2. **Telefonda Klasik ve Hatlar:** 18 sütunu 390 px'e sıkıştırmak yerine okunabilir kutu boyutuyla (≥ 28 px) başla ve yatay kaydırmaya izin ver; ya da ilk açılışta seçili bölgeye yakınlaştır. Büyüteç ipucu ek bir kolaylık olarak kalsın, çözüm olmasın.
3. **`Stage.tsx`'i gerçekten böl.** Önce jestler (`useStageGestures`: sürükleme, tekerlek, iki parmak, atalet, büyüteç), sonra SVG katmanı. Ölçüt: dosya 1.000 satırın altına iner ve davranış testleri değişmeden geçer.
4. **Mendeleev numarasını özellik listesinden ayır.** Sıralama indeksi olarak Kimyasal hatlarda ve uyum tablosunda kalsın; "Temel özellikler"den ve Özellik uzayı eksenlerinden çıksın (ya da "sıra" diye ayrı etiketlensin, "Hesap" diye değil).
5. **İş düzenine geri dön ve onu otomatikleştir.** Hesap kilidi açılana kadar CI çalışmayacak; bu yüzden `npm run verify` gibi tek bir yerel komut (lint + vitest + build + pytest + e2e) ekle ve `DURUM.md`'de "doğrulandı" demeden önce bunun çıktısını yapıştırma kuralı koy. Bir de `pre-push` kancası: kırmızıyla gönderim yapılmasın.

## 5. Eklenebilecekler (kullanıcı sinyali geldikten sonra)

Bu bölümü bilerek kısa tutuyorum: şu an yeni özellik eklemek, yukarıdaki sorunları büyütür.

1. **Yayına alıp 5 kişiyle dene.** 2 lise öğrencisi, 2 kimya öğretmeni, 1 kimyager. Görev ver ("helyum neden iki yerde, bul"), ekranlarını izle, nerede takıldıklarını yaz. Sonraki özellik listesini bu gözlem belirlesin. Bunun maliyeti sıfır, değeri bütün özellik listesinden fazla.
2. **Öğretmen modu değil, öğretmen bağlantıları.** Paylaşılabilir bağlantı artık bütün durumu taşıyor; bunun üstüne "ders için hazır 10 bağlantı" sayfası (her biri tek cümlelik soru + bağlantı) yeni kod gerektirmeden Projeksiyon temasının asıl kullanım senaryosunu tamamlar.
3. **Erişilebilirlik denetimi.** Mimari ekran okuyucuya uygun ama hiç gerçek bir ekran okuyucuyla (NVDA ya da VoiceOver) baştan sona denenmedi. `axe-core` ile otomatik bir Playwright taraması ve bir elle deneme, iddiayı kanıta çevirir.
4. **Açılış performansı ölçümü.** Lighthouse ya da Playwright ile "ilk etkileşime kadar geçen süre"yi ölç ve CI'da sınır koy; veri paketi ayrımının gerçekten işe yarayıp yaramadığını bu sayı gösterir.

---

## Öncelik sırası

| Sıra | İş | Neden önce |
|---|---|---|
| 1 | Testleri yeşile döndür, çöp dosyayı sil, ölü kodu temizle | Kırmızı temel üstüne hiçbir şey inşa edilmez |
| 2 | Veri paketi ayrımını tamamla, NIST verisini sakla, yolculuk metinlerini düzelt | Projenin bilimsel güvenilirliği tek gerçek farkı |
| 3 | `DURUM.md`'yi gerçeğe eşitle, tek sürüm numarası, yerel `verify` komutu | Belgeye güvenilmezse her yeni oturum yanlış yerden başlar |
| 4 | GitHub hesabı ve Pages (kullanıcıda), sonra 5 kişilik deneme | Bundan sonraki her kararın girdisi |
| 5 | Kadraj, mobil tablo, `Stage.tsx` bölme | Gerçek kullanıcı gözlemiyle önceliklendirilir |
