"""NIST Handbook "Strong Lines" HTML tablolarından görünür bölgedeki çizgileri ayrıştırır (ağsız)."""

from __future__ import annotations

import html
import re

VISIBLE_NM = (380.0, 750.0)

PRE_RE = re.compile(r"<pre>(.*?)</pre>", re.IGNORECASE | re.DOTALL)
TAG_RE = re.compile(r"<[^>]+>")
LINE_RE = re.compile(
    r"^\s*(\d+(?:\.\d+)?)?\s*(?:[A-Za-z,*?()]+(?:\s+[A-Za-z,*?()]+)?)?\s+"
    r"(\d+(?:\.\d+)?)\s+([A-Z][a-z]?\s+(?:I|II|III|IV|V))\b"
)


def visible_lines(raw_html: bytes) -> list[dict[str, object]]:
    """Tablodaki 380–750 nm arasındaki bütün çizgiler: dalga boyu (Å, havada), NIST şiddeti, iyonlaşma basamağı.

    Şiddet sütunu boş olan çizgiler (ör. fransiyum) `intensity: None` ile alınır: NIST çizgiyi listeler
    ama şiddet vermez.
    """
    text = raw_html.decode("latin-1", errors="replace")
    match = PRE_RE.search(text)
    if not match:
        return []
    pre_text = html.unescape(TAG_RE.sub("", match.group(1)))
    out: list[dict[str, object]] = []
    for line in pre_text.splitlines():
        m = LINE_RE.match(line)
        if not m:
            continue
        intensity = float(m.group(1)) if m.group(1) is not None else None
        wavelength_a = float(m.group(2))
        if VISIBLE_NM[0] <= wavelength_a / 10.0 <= VISIBLE_NM[1] and (intensity is None or intensity > 0):
            out.append({"wavelength_a": wavelength_a, "intensity": intensity, "stage": m.group(3).split()[-1]})
    return out
