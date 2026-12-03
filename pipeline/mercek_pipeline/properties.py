"""v1 özellik kataloğu (docs/plan/ASAMA-1.md, K1)."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Property:
    id: str
    unit: str | None
    primary: str
    log_allowed: bool = False


PROPERTIES: tuple[Property, ...] = (
    Property("atomic_mass", None, "mendeleev"),
    Property("atomic_radius", "pm", "mendeleev"),
    Property("covalent_radius", "pm", "mendeleev"),
    Property("en_pauling", None, "mendeleev"),
    Property("en_allen", "eV", "mendeleev"),
    Property("ionization_energy_1", "eV", "mendeleev"),
    Property("electron_affinity", "eV", "mendeleev"),
    Property("density", "g/cm³", "pubchem", log_allowed=True),
    Property("melting_point", "K", "mendeleev", log_allowed=True),
    Property("boiling_point", "K", "mendeleev", log_allowed=True),
    Property("mendeleev_number", None, "mendeleev"),
)
PROPERTY_IDS = frozenset(p.id for p in PROPERTIES)
BY_ID = {p.id: p for p in PROPERTIES}

# Küratörlü istisna dosyalarında kayıtlı kaynak dışında izin verilen dayanak biçimleri.
BASIS_PREFIXES = ("rule:", "kullanıcı kararı")
