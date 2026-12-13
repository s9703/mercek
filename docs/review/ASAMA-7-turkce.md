# Denetim — Aşama 7 — Türkçe

Model ve ayar: Aşama 7 yayın öncesi Türkçe, terim ve kimya öğretmeni denetimi   Tarih: 2026-12-13

Bu denetim `AGENTS.md` §5, `TERIMLER.md`, `src/i18n/tr.ts`, `src/lib/tr.ts`, `src/lib/format.ts`, `pipeline/curated/discovery_years.csv`, `pipeline/curated/diagonal_pairs.json` ve `pipeline/curated/relativity_cards.json` metinlerini inceler.

## Kritik (düzeltilmeden ilerlenmez)

*(Yok.)*

## Önemli

*(Yok. Otomatik ve manuel taramada kural ihlali saptanmadı.)*

## Küçük

1. **Kaynak adlarının arayüzde sadeleştirilmesi ve `/yontem` tutarlılığı**
   - **Sorun:** İnceleme panelindeki yeni satırlarda (keşif yılı ve çapraz ilişkiler) kaynak adları hem kısa hem de `/yontem#kaynak-<id>` çapa başlıklarıyla eşleşebilir olmalıdır; uzun makale başlıkları dar çekmecede satır kırması yaratabilir.
   - **Kanıt:** `src/i18n/tr.ts` (`inspector.sourceShort`), `src/inspector/Inspector.tsx`, `src/inspector/DiagonalSection.tsx`.
   - **Öneri:** `inspector.sourceShort` tablosu tüm yeni kaynakları (`iupac-twg-1993`, `iupac-jwp-2016`, `openstax-chem2e`) kısa Türkçe etiketle göstermeli ve tıklandığında ilgili `/yontem#kaynak-<id>` kaydına yönlendirmelidir.

## Doğrulanan Türkçe ve pedagoji kontrolleri

- **`<html lang="tr">` ve meta veriler (`index.html`):** `<html lang="tr">`, `og:locale="tr_TR"`, `inLanguage: "tr"`, başlık ve açıklama Türkçe olağan yazım kurallarına uygun.
- **Büyük/küçük harf ve sıralama güvenliği:** `src/` altında tek bir `.toUpperCase()` veya `.toLowerCase()` çağrısı yoktur (ESLint kuralıyla engelli; tüm metin işlemleri `src/lib/tr.ts` içindeki `tr-TR` yerel yardımcıları ve `Intl.Collator('tr')` üzerinden yürür).
- **Sayı, birim ve yüzde biçimlendirmesi (`src/lib/format.ts`, `tests/unit/format.test.ts`):**
  - Ondalık ayırıcı virgül, binlik ayırıcı nokta (`2,54`; `1.064`).
  - Sayı ile birim arasında bölünmez boşluk (`\u00A0`): `146 pm`, `1.064 °C`, `2,70 g/cm³`.
  - Yüzde işareti sayıdan önce (`%45`); kaynak taramasında sayı sonrası `%` (`45%`) kullanımı **0**.
  - Teknik modda sondaki anlamlı sıfırlar korunur (`precision` alanı).
- **Element sembolüne ek getirilmemesi:** Tüm `src/i18n/tr.ts` ve `pipeline/curated/` metinlerinde sembole kesme işaretiyle ek getirilmesi (ör. `Au'nun`, `Hg'nin`, `Li'un`) **0** kez geçti; her yerde elementin Türkçe adı kullanıldı ("altının", "civanın", "lityumun").
- **Ton ve üslup:** Tüm kullanıcı metinlerinde ünlem işareti (`!`) **0**, emoji **0**, "sen" dili veya pazarlama üslubu **0**; bilimsel, sakin ve doğrudan Türkçe korundu.
- **Derinlik ayrımı (Öğrenci ↔ Teknik):**
  - Keşif yılı satırında Öğrenci modunda yalın yıl ve kaynak gösterilir; 23 kaynak farkı içeren sınır notları (`note_tr`) yalnızca Teknik modda açılır.
  - Çapraz ilişkiler bölümünde Öğrenci modunda sade 1–2 cümlelik özet ve temel nicel tablo (Pauling EN, kovalent yarıçap, iyonik yarıçap, 1. iyonlaşma enerjisi) gösterilir; Teknik modda yük/yarıçap oranı (`z/r`) ve bağlayıcı açıklayıcı not eklenir.
  - Görelilik kartları ve Lr `7p¹` notu derinliğe göre kademelenir; "Tahminleri göster" anahtarı yalnızca Teknik modda etkindir.
- **Bileşenlere gömülü düz metin:** `eslint-plugin-i18next` (`i18next/no-literal-string`) tüm `src/` üzerinde **0 uyarı, 0 hata** ile geçti.

## İnşa rolünün yanıtları

- **Küçük #1 (Kısa kaynak etiketleri ve çapa eşleşmesi):** **Uygulandı.** `src/i18n/tr.ts` içindeki `inspector.sourceShort` haritasına `iupac-twg-1993` (`IUPAC/IUPAP TWG 1993`), `iupac-jwp-2016` (`IUPAC/IUPAP JWP 2016`) ve `openstax-chem2e` (`OpenStax Chemistry 2e`) eklendi; tüm bağlantılar `/yontem#kaynak-<id>` çapasına gider.
