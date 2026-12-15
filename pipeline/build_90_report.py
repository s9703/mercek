"""Veri raporu: docs/veri-raporu.md (docs/plan/ASAMA-1.md, G10). Deterministiktir; tarih damgası yoktur."""

from __future__ import annotations

import collections
import sys
from decimal import Decimal
from typing import Any

from build_10_elements import REPLACED, SUPPRESSED, clean_float, phase_rows, pubchem_number
from build_10_elements import build as build_elements
from mercek_pipeline import econf
from mercek_pipeline.inputs import (
    ciaaw_atomic_weights,
    mendeleev_elements,
    mendeleev_query,
    pubchem_rows,
    read_curated_csv,
)
from mercek_pipeline.jsonio import load_json
from mercek_pipeline.paths import CURATED_DIR, DATA_DIR, REPO_DIR
from mercek_pipeline.properties import PROPERTIES
from mercek_pipeline.sources import article_in_repo

OUT = REPO_DIR / "docs" / "veri-raporu.md"
STATUSES = ("measured", "calculated", "estimated", "absent")
STATUS_TR = {"measured": "ölçüm", "calculated": "hesap", "estimated": "tahmini", "absent": "veri yok"}
NOTE_TR = {"not_measured": "ölçülmemiş", "undefined": "tanımsız", "unknown": "bilinmiyor"}
PROP_TR = {
    "atomic_mass": "Atom kütlesi", "atomic_radius": "Atom yarıçapı", "covalent_radius": "Kovalent yarıçap",
    "en_pauling": "Pauling elektronegatifliği", "en_allen": "Allen elektronegatifliği",
    "ionization_energy_1": "Birinci iyonlaşma enerjisi", "electron_affinity": "Elektron ilgisi",
    "density": "Yoğunluk", "melting_point": "Erime noktası", "boiling_point": "Kaynama noktası",
    "mendeleev_number": "Mendeleev numarası",
}
ABS_TOL = {"pm": 1.0, "eV": 0.01, "K": 1.0, "g/cm³": 0.0001, "en": 0.02, "mass": 0.001, "year": 0.0}


def num(x: Any) -> str:
    """Türkçe ondalık gösterim (virgül); binlik ayırıcı yok, tablo okunurluğu için."""
    if x is None:
        return "—"
    if isinstance(x, float):
        x = clean_float(x)
        text = repr(x) if abs(x) >= 1e-4 or x == 0 else f"{x:.3e}"
        if text.endswith(".0"):
            text = text[:-2]
        return text.replace(".", ",")
    return str(x)


def table(header: list[str], rows: list[list[Any]]) -> list[str]:
    if not rows:
        return ["*(yok)*", ""]
    out = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    out += ["| " + " | ".join(c if isinstance(c, str) else num(c) for c in r) + " |" for r in rows]
    return out + [""]


def differs(a: float, b: float, tol: float) -> bool:
    return abs(a - b) > max(tol, 0.01 * abs(a))


def exact_diff(a: float, b: float) -> float:
    return float(Decimal(str(b)) - Decimal(str(a)))


def cross_checks(pc: dict[int, dict[str, str]], md: dict[int, Any]) -> dict[str, list[list[Any]]]:
    ie = {r["atomic_number"]: r["ionization_energy"] for r in mendeleev_query("SELECT * FROM ionizationenergies WHERE ion_charge = 0")}
    phases = phase_rows()
    ciaaw_masses = ciaaw_atomic_weights()
    pairs: dict[str, tuple[str, str, str, Any, Any]] = {
        # özellik: (birincil adı, ikincil adı, tolerans anahtarı, birincil, ikincil)
        "atomic_mass": ("CIAAW 2024", "mendeleev", "mass", lambda z: ciaaw_masses[z], lambda z: md[z]["atomic_weight"]),
        "covalent_radius": ("Cordero", "Pyykkö", "pm", lambda z: md[z]["covalent_radius_cordero"], lambda z: md[z]["covalent_radius_pyykko"]),
        "en_pauling": ("mendeleev", "PubChem", "en", lambda z: md[z]["en_pauling"], lambda z: pubchem_number(pc[z]["Electronegativity"])),
        "ionization_energy_1": ("mendeleev", "PubChem", "eV", lambda z: ie.get(z), lambda z: pubchem_number(pc[z]["IonizationEnergy"])),
        "electron_affinity": ("mendeleev", "PubChem", "eV", lambda z: md[z]["electron_affinity"], lambda z: pubchem_number(pc[z]["ElectronAffinity"])),
        "density": ("PubChem", "mendeleev", "g/cm³", lambda z: pubchem_number(pc[z]["Density"]), lambda z: md[z]["density"]),
        "melting_point": ("mendeleev", "PubChem", "K", lambda z: phases[z]["melting_point"] if z in phases else None, lambda z: pubchem_number(pc[z]["MeltingPoint"])),
        "boiling_point": ("mendeleev", "PubChem", "K", lambda z: phases[z]["boiling_point"] if z in phases else None, lambda z: pubchem_number(pc[z]["BoilingPoint"])),
    }
    out: dict[str, list[list[Any]]] = {}
    for prop, (_, _, tol_key, primary, secondary) in pairs.items():
        rows = []
        for z in range(1, 119):
            a, b = primary(z), secondary(z)
            if a is None or b is None:
                continue
            a, b = clean_float(float(a)), clean_float(float(b))
            if differs(a, b, ABS_TOL[tol_key]):
                rows.append([z, pc[z]["Symbol"], a, b, exact_diff(a, b)])
        out[prop] = rows
    return out


def main() -> int:
    elements = build_elements()  # SUPPRESSED listesini de doldurur
    pc, md = pubchem_rows(), mendeleev_elements()
    sym = {e["z"]: e["symbol"] for e in elements}
    name = {e["z"]: e["name_tr"] for e in elements}
    sources = {s["id"]: s for s in load_json(DATA_DIR / "sources.json")}
    sim = load_json(DATA_DIR / "similarity.json")
    cards = load_json(CURATED_DIR / "relativity_cards.json")

    L: list[str] = [
        "# Veri raporu — Aşama 1",
        "",
        "Bu dosya `pipeline/build_90_report.py` tarafından `npm run data` sırasında üretilir; elle düzenlenmez. Kurallar: `AGENTS.md` §4, `docs/plan/ASAMA-1.md` (K1–K7).",
        "",
        "## 1. Özellik başına durum sayıları",
        "",
    ]
    rows = []
    for p in PROPERTIES:
        c = collections.Counter(e["properties"][p.id]["status"] for e in elements)
        notes = collections.Counter(e["properties"][p.id]["note"] for e in elements if e["properties"][p.id]["status"] == "absent")
        detail = ", ".join(f"{NOTE_TR[n]} {notes[n]}" for n in ("not_measured", "undefined", "unknown") if notes[n])
        rows.append([PROP_TR[p.id], p.unit or "birimsiz", *[str(c[s]) for s in STATUSES], detail or "—"])
    L += table(["Özellik", "Birim", "ölçüm", "hesap", "tahmini", "veri yok", "Veri yok ayrıntısı"], rows)
    L += ["Toplam her satırda 118'dir. \"Tahmini\" değerler arayüzde varsayılan olarak gizlidir.", ""]

    L += ["## 2. Kaynaklar arası farklar", "",
          "Birincil kaynak her zaman kullanılır; ikincil yalnızca çapraz kontroldür. Eşik: |a − b| > max(mutlak tolerans, %1 × |a|). "
          "Mutlak toleranslar: pm 1; eV 0,01; K 1; g/cm³ 0,0001; elektronegatiflik 0,02; atom kütlesi 0,001. "
          "Karşılaştırma ham kaynak değerleriyle yapılır (bastırılan değerler dahil).", ""]
    checks = cross_checks(pc, md)
    names = {"atomic_mass": ("CIAAW 2024", "mendeleev"), "covalent_radius": ("Cordero 2008", "Pyykkö 2009"),
             "density": ("PubChem", "mendeleev")}
    for prop, rows in checks.items():
        a_name, b_name = names.get(prop, ("mendeleev", "PubChem"))
        L += [f"### {PROP_TR[prop]} ({len(rows)} fark)", ""]
        L += table(["Z", "Sembol", f"Birincil ({a_name})", f"İkincil ({b_name})", "Fark"], rows)
    mass_diff = [r[1] for r in checks["atomic_mass"]]
    L += [f"Atom kütlesi eşiği aşan elementler (CIAAW 2024 ile mendeleev 2016 karşılaştırması): {', '.join(mass_diff) or 'yok'}. "
          "Standart atom kütlesi olan 84 elementte CIAAW 2024 (aralık biçimli 14 elementte CIAAW 2024 kısaltılmış değeri) kullanılır; "
          "diğer 34 element `absent/undefined` olup başvuru izotopu ayrı alandadır (bölüm 6). "
          "Yoğunluktaki gaz farkları (N, O, F, Cl, Ar, Kr, Xe, Rn) sıcaklık koşulu farkından kaynaklanır (PubChem 0 °C STP, mendeleev 25 °C ideal gaz).", ""]

    L += ["### Elektron dizilimi (çıktı ile mendeleev alt kabuk dolulukları)", ""]
    rows = []
    for e in elements:
        z = e["z"]
        core, val = econf.parse(md[z]["electronic_configuration"], lambda s: _core(s, md), implicit_one=True)
        m_full = econf.expand(core, val, lambda s: _core(s, md))
        p_full = {(s["n"], s["l"]): s["electrons"] for s in e["electron_configuration"]["subshells"]}
        if m_full != p_full:
            rows.append([z, sym[z], e["electron_configuration"]["shorthand"], econf.format_occ({k: v for k, v in m_full.items() if k not in _core(core, md)} if core else m_full)])
    L += table(["Z", "Sembol", "Çıktı (PubChem)", "mendeleev (değerlik)"], rows)
    L += ["Lavrensiyum (Z = 103) `econf_overrides.csv` ile mendeleev/NIST ASD görelilikli temel durumuna (`[Rn] 5f14 7s2 7p1`) çekildiği için fark listesinde yalnızca Ds ve Rg kalır.", ""]

    L += ["### Blok (Madelung ile mendeleev)", ""]
    rows = [[e["z"], e["symbol"], e["block"], md[e["z"]]["block"]] for e in elements if e["block"] != md[e["z"]]["block"]]
    L += table(["Z", "Sembol", "Madelung (çıktı)", "mendeleev"], rows)
    L += ["Beklenen farklar La, Ac (f) ve Lu, Lr (d): çıktı idealleştirilmiş Madelung dolumunu kullanır (K4).", ""]

    L += ["### Keşif yılı (ilk gözlem kararı; mendeleev ve PubChem karşılaştırması)", ""]
    rows = []
    for e in elements:
        z, d = e["z"], e["discovery"]
        m_y = md[z]["discovery_year"]
        m_str = "antik" if m_y is None else str(int(m_y))
        p = pc[z]["YearDiscovered"]
        p_str = "antik" if p == "Ancient" else p
        out_str = "antik" if d["ancient"] else str(d["year"])
        if m_str != p_str or out_str != m_str:
            rows.append([z, sym[z], out_str, d["source"], m_str, p_str])
    L += table(["Z", "Sembol", "Çıktı (ilk gözlem)", "Kaynak", "mendeleev", "PubChem"], rows)
    L += ["Çıktı ilk gözlem ilkesini kullanır (`pipeline/curated/discovery_years.csv`); 23 uyuşmazlıkta sınır notları Teknik modda gösterilir.", ""]

    L += ["## 3. İkincil kaynakta olup birincilde olmayan değerler", "",
          "Bu değerler otomatik doldurulmaz (K1); `absent/not_measured` kalırlar.", ""]
    rows = []
    for prop, (a_get, b_get) in _secondary_getters(pc, md).items():
        for z in range(1, 119):
            v = elements[z - 1]["properties"][prop]
            if v["status"] == "absent" and v["note"] == "not_measured" and a_get(z) is None and b_get(z) is not None:
                rows.append([PROP_TR[prop], z, sym[z], b_get(z)])
    L += table(["Özellik", "Z", "Sembol", "İkincil değer"], rows)

    L += ["## 4. Verisi olmayan elementler", "",
          "Her özellik için \"veri yok\" olan elementler (nedenleriyle). Bu elementler arayüzde gizlenmez; \"Veri yok\" şeridine gider.", ""]
    rows = []
    for p in PROPERTIES:
        by_note: dict[str, list[str]] = collections.defaultdict(list)
        for e in elements:
            v = e["properties"][p.id]
            if v["status"] == "absent":
                by_note[v["note"]].append(e["symbol"])
        for note in ("not_measured", "undefined", "unknown"):
            if by_note[note]:
                rows.append([PROP_TR[p.id], NOTE_TR[note], str(len(by_note[note])), ", ".join(by_note[note])])
    L += table(["Özellik", "Neden", "Sayı", "Elementler"], rows)

    L += ["## 5. Durum istisnaları ve bastırılan değerler", "", "### Durum istisnaları (`status_overrides.csv`)", ""]
    L += table(["Z", "Sembol", "Özellik", "Durum", "Dayanak"],
               [[int(r["z"]), r["sembol"], PROP_TR[r["property"]], STATUS_TR[r["status"]], r["basis"]] for r in read_curated_csv("status_overrides.csv")])
    L += ["### Bastırılan ham değerler", "",
          "Birincil kaynakta değer olduğu hâlde kullanılmayanlar (`absent_reasons.csv` ve CIAAW kuralı). Kaynak bulunursa geri alınabilir.", ""]
    reasons = {(int(r["z"]), r["property"]): r for r in read_curated_csv("absent_reasons.csv")}
    rows = []
    for s in sorted(SUPPRESSED, key=lambda s: (s["property"], s["z"])):
        if s["property"] == "atomic_mass":
            continue
        r = reasons[(s["z"], s["property"])]
        rows.append([PROP_TR[s["property"]], s["z"], sym[s["z"]], s["raw"], NOTE_TR[r["note"]], r["basis"]])
    L += table(["Özellik", "Z", "Sembol", "Ham değer", "Çıktı", "Dayanak"], rows)
    n_mass = sum(1 for s in SUPPRESSED if s["property"] == "atomic_mass")
    L += [f"Ayrıca {n_mass} elementin atom kütlesi CIAAW standart değeri olmadığı için `absent/undefined` (bölüm 6).", ""]

    L += ["### Literatür değerleri (`literature_values.csv`)", "",
          "Birincil kaynaktaki değerin yerine hakemli makalelerden alınan değerler. Tam metni depoda olan (açık lisanslı) makalelerde "
          "alıntı her çalıştırmada makale metninde aranır; açık lisansı olmayan makalelerin metni depoya alınmaz (AGENTS.md §4.3), "
          "bu alıntılar bilim denetiminde (R2) elle kontrol edilir.", ""]
    replaced = {(s["z"], s["property"]): s["raw"] for s in REPLACED}
    L += table(["Z", "Sembol", "Özellik", "Değer", "Durum", "Kaynak", "Yer", "Alıntı denetimi", "Birincil kaynaktaki değer"],
               [[int(r["z"]), r["sembol"], PROP_TR[r["property"]], float(r["value"]), STATUS_TR[r["status"]], r["source"], r["locator"],
                 "otomatik" if article_in_repo(r["source"]) else "elle (R2)",
                 replaced.get((int(r["z"]), r["property"])) or "yok"] for r in read_curated_csv("literature_values.csv")])

    L += ["### Faz satırı seçimleri ve süblimleşme", ""]
    L += table(["Z", "Sembol", "Seçilen allotrop", "Gerekçe"],
               [[int(r["z"]), r["sembol"], r["allotrope"], r["reason"]] for r in read_curated_csv("phase_choices.csv")])
    phases = phase_rows()
    rows = [[e["z"], e["symbol"], phases[e["z"]]["boiling_point"]] for e in elements if e["sublimes"]["value"]]
    L += ["Standart basınçta süblimleşen elementler; süblimleşme sıcaklığı (K) kaynama noktası yerine yazılmaz:", ""]
    L += table(["Z", "Sembol", "Süblimleşme sıcaklığı (ham)"], rows)

    L += ["## 6. Başvuru izotopları", "",
          "CIAAW standart atom kütlesi vermeyen 34 element; CIAAW radyoaktif elementler tablosu (2 Aralık 2026, Nubase2026) üzerinden en uzun yarılanma süreli izotop ve CIAAW'ın ayırt edilemez saydığı adaylar. PubChem atom kütlesi sütunu karşılaştırma içindir.", ""]
    rows = [
        [
            e["z"],
            e["symbol"],
            str(e["reference_isotope"]["mass_number"]),
            ", ".join(str(a) for a in e["reference_isotope"]["candidates"]),
            pc[e["z"]]["AtomicWeight"],
        ]
        for e in elements
        if e["reference_isotope"]
    ]
    L += table(["Z", "Sembol", "Başvuru izotopu", "CIAAW adayları", "PubChem atom kütlesi"], rows)

    L += ["## 7. Benzerlik haritası", ""]
    rows = []
    for key in ("magpie", "mat2vec"):
        m = sim[key]
        rows.append([key, str(m["count"]), str(118 - m["count"]), m["metric"], str(m["dimensions"]), m["box"],
                     str(m["resolution"]["rounds"]), m["resolution"]["max_displacement"], m["resolution"]["mean_displacement"]])
    L += table(["Harita", "Vektörü olan", "Veri yok", "Mesafe", "Boyut", "Kare kenarı", "Tur", "En büyük yer değiştirme", "Ortalama yer değiştirme"], rows)

    L += ["## 8. Görelilik kartları", ""]
    L += table(["Kart", "Element", "Durum", "Kaynak / gerekçe"],
               [[c["id"], name[c["z"]], "doğrulandı" if c["verified"] else "doğrulanamadı",
                 f"`{c['source_id']}`, DOI {c['doi']}" if c["verified"] else c["exclusion_reason"]] for c in cards])

    L += ["## 9. Doğrulanamayan kaynaklar ve açık noktalar", ""]
    L += ["- Yarı metal sınırı altı elementle çizilir: B, Si, Ge, As, Sb, Te. Polonyumun geçiş sonrası metal istisnası kullanıcı kararıdır; Vernon (2013, J. Chem. Educ. 90, 1703) metni ücretli erişim nedeniyle doğrulanamadı. 12. grup elementleri (Zn, Cd, Hg, Cn) PubChem sınıflandırmasıyla geçiş metali grubundadır.",
          "- Helyumun standart basınçtaki (101,325 kPa) erime noktası `mendeleev` açıklamasına dayanarak `absent/undefined` olarak işaretlendi.",
          "- Süper ağır bayrağı (Z ≥ 104) için IUPAC'ın sayısal bir tanımı bulunamadı; bayrak Red Book 2005 IR-3.5'teki aktinit tanımından (Ac–Lr) türetildi.",
          "- Kullanıcı kararıyla (2026-12-03), durumu kaynakta belirtilmeyen veya güncel ölçümlerle çelişen şüpheli değerler bastırıldı (bölüm 5; R2 düzeltmesiyle Hf/Po/At elektron ilgisi, Po/At/Rn Allen elektronegatifliği, Ac kaynama noktası ve Lu Pauling `1,0` hatası dahil).",
          "- Pauling elektronegatifliğinde mendeleev (CRC 2014) bazı 6. periyot metallerinde Pauling 1960 değerlerini verir (W 1,7; Au 2,4; Pb 1,8; Tl 1,8), PubChem ise Allred 1961 güncellemesini (W 2,36; Au 2,54; Pb 2,33; Tl 1,62); bu ayrım Yöntem sayfasında açıklanır.",
          "- Yoğunluk (PubChem) gaz elementler için 0 °C (1 atm, STP), katı ve sıvılar için yaklaşık oda sıcaklığı (20–25 °C) değerlerini verir; mendeleev ise gazlarda 25 °C ideal gaz yoğunluğunu kullanır.",
          "- Birinci iyonlaşma enerjisinde hidrojenin 12 basamaklı NIST ASD QED sınırı `calculated`, yarı ampirik köşeli parantezli değerler (Pr, Pa, Fm, Md, Sg, Bh, Hs) `estimated` olarak etiketlenir; Yöntem sayfasında açıklanır.",
          "- Kovalent yarıçapta (Cordero 2008) mendeleev, karbonun hibritlenme değerleri (sp³/sp²/sp → 73 pm) ile mangan, demir ve kobaltın düşük/yüksek spin değerlerinin aritmetik ortalamasını saklar.",
          "- Benzerlik haritasındaki `magpie.csv` (CBFV/ElementEmbeddings) eksik özellikleri medyan/sabit değerlerle doldurur (ör. He ve Fr erime sıcaklığı 1211,4 K; He, Ne, Ar, Rn elektronegatifliği 1,63); `mat2vec.csv` ise İngilizce kelime çakışmalarından (In, As, At, I, C, K) ve süper ağır seyrekliğinden (Og) etkilenir. Bu dosyalar ekranda özellik değeri olarak gösterilmez; Yöntem sayfasında belgelenir.",
          "- Magpie ve Mat2Vec dosyaları lisanssız ara depo CBFV'den gelir; ElementEmbeddings'in MIT lisansıyla kullanılır (kullanıcı kararı).",
          "- Kimlik alanlarında `derived:` öneki (ör. `sources.block: \"derived:madelung\"`) dış kaynak yerine deterministik algoritmadan türetilen alanları gösterir; Yöntem sayfasında açıklanır.",
          "- Varsayılan \"ölçüm\" politikası (K1b.4): derlenmiş tablolar değer bazında durum bildirmez; bilinen sınırlamalar Yöntem sayfasında belirtilir.",
          ""]
    no_license = [s for s in sources.values() if "Açık lisans yok" in s["license"]]
    L += ["Açık lisans metni taşımayan, atıfla kullanılan kaynaklar: " + ", ".join(f"`{s['id']}`" for s in no_license) + ".", ""]

    L += ["## 10. Türkçe adlar", ""]
    pending = sum(1 for e in elements if not e["name_tr"])
    L += [f"Kararı bekleyen ad sayısı: {pending}. Kaynak farkları ve kararlar: `docs/plan/ASAMA-1-ad-farklari.md`.", ""]

    OUT.write_text("\n".join(L), encoding="utf-8", newline="\n")
    return 0


def _core(symbol: str, md: dict[int, Any]) -> econf.Occupancy:
    z = {"He": 2, "Ne": 10, "Ar": 18, "Kr": 36, "Xe": 54, "Rn": 86}[symbol]
    core, val = econf.parse(md[z]["electronic_configuration"], lambda s: _core(s, md), implicit_one=True)
    return econf.expand(core, val, lambda s: _core(s, md))


def _secondary_getters(pc: dict[int, dict[str, str]], md: dict[int, Any]) -> dict[str, tuple[Any, Any]]:
    phases = phase_rows()
    return {
        "en_pauling": (lambda z: md[z]["en_pauling"], lambda z: pubchem_number(pc[z]["Electronegativity"])),
        "electron_affinity": (lambda z: md[z]["electron_affinity"], lambda z: pubchem_number(pc[z]["ElectronAffinity"])),
        "density": (lambda z: pubchem_number(pc[z]["Density"]), lambda z: md[z]["density"]),
        "melting_point": (lambda z: phases[z]["melting_point"] if z in phases else None, lambda z: pubchem_number(pc[z]["MeltingPoint"])),
        "boiling_point": (lambda z: phases[z]["boiling_point"] if z in phases else None, lambda z: pubchem_number(pc[z]["BoilingPoint"])),
        "covalent_radius": (lambda z: md[z]["covalent_radius_cordero"], lambda z: md[z]["covalent_radius_pyykko"]),
    }


if __name__ == "__main__":
    sys.exit(main())
