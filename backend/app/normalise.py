"""Step 3. Match each printed row to one biomarker, and put its unit and range into a form the rules can use.

Rules of this file:
- A name either matches the registry exactly (after tidying) or it does not. We never pick the nearest name.
- The value, unit and range the lab printed are always kept. Converted numbers are only for our own checks.
- What we do not know stays visible as "not recognised".
"""
from __future__ import annotations
import json, re, difflib
from functools import lru_cache
from pathlib import Path
from .rows import Row, RANGELIKE

DATA = Path(__file__).parent / "data"
REG = json.loads((DATA / "registry.json").read_text("utf8")); BY = {r["key"]: r for r in REG}; ORDER = [r["key"] for r in REG]

def tidy(name: str) -> str:
    t = name.lower().replace("&", " and ").replace("%", " percent "); t = re.sub(r"cholestrol", "cholesterol", t); t = re.sub(r"platelate", "platelet", t); t = re.sub(r"[^a-z0-9]+", " ", t)
    return re.sub(r"\s+", " ", t).strip()
NAMES = {(r["specimen"], tidy(n)): r["key"] for r in REG for n in r["names"]}
# Measured in blood and in urine: never moved across, because the numbers mean different things
URINE_TOO = re.compile(r"creatinine|albumin|protein|calcium|sodium|potassium|chloride|uric|urea|phosph|magnesium|cortisol|glucose|sugar|bilirubin|rbc|wbc|red blood|leu[ck]ocyte|blood|urobil|\bph\b|volume|colou?r|others|appearance|casts?|crystals?")
EXTRA = re.compile(r"\b(serum|plasma|whole blood|blood|calculated|calc|direct|method|by|hplc|clia|eclia|cmia|elisa|automated|quantitative|spectrophotometry|total)\b")

# Words in brackets that make it a different test. "Testosterone (Free)" must never become testosterone.
OTHER_TEST = re.compile(r"\b(free|pp|post\w*|random|ratio|absolute|abs|ioni[sz]ed|1 ?25|24|spot|clearance|reverse|corrected|bioavailable|indirect|direct|conjugated|unconjugated|antibod\w*|igg|igm|isoenzyme|challenge|stimulated)\b")
def spelled(t: str) -> str: return re.sub(r"\b(?:[a-z] ){1,5}[a-z]\b", lambda m: m[0].replace(" ", ""), t)  # "m c v" is mcv, "s g o t" is sgot
def keys(name: str, specimen: str) -> list[str]:
    inner = re.findall(r"\(([^)]+)\)", name); tries = [name] + ([re.sub(r"\(.*?\)", " ", name)] if not any(OTHER_TEST.search(tidy(z)) for z in inner) else []) + inner; got = []
    for t in tries:
        t = tidy(t)
        for z in (t, spelled(t), re.sub(r"^(s|sr|serum|plasma) | (serum|plasma)$", "", spelled(t)) if specimen == "blood" else t):
            if k := NAMES.get((specimen, z)): got.append(k); break
    return got
def known(name: str, specimen: str, unit: str = "") -> str | None: return match(name, specimen, unit, False)[0]

@lru_cache(20000)
def match(name: str, specimen: str, unit: str = "", suggest: bool = True) -> tuple[str | None, str | None]:
    """Returns (biomarker key, None) or (None, a suggestion for a person to approve)."""
    if re.search(r"/\s*(hpf|lpf)|per field", unit, re.I) or re.search(r"\burin", name, re.I): specimen = "urine"
    name = re.sub(r"^\d{1,3}[.)]?\s+(?=[A-Za-z]{2})", "", name) if not keys(name, specimen) else name; got = keys(name, specimen)
    if not got and not URINE_TOO.search(tidy(name)):
        # A section heading can be missed. A name that exists on one side only, such as "vitamin d" or "pus cells", is still certain.
        other = "blood" if specimen == "urine" else "urine"; got = keys(name, other)
    if got: return (got[0], None) if len(set(got)) == 1 or got[0] == NAMES.get((specimen, tidy(name))) else (None, None)
    if specimen == "blood":
        k = NAMES.get((specimen, tidy(EXTRA.sub(" ", tidy(re.sub(r"\(.*?\)", " ", name)))))) if re.search(r"\b(serum|plasma)\b", tidy(name)) and not OTHER_TEST.search(tidy(name)) else None
        if k: return k, None
    if not suggest: return None, None
    near = difflib.get_close_matches(tidy(name), [n for s, n in NAMES if s == specimen], 1, .84)
    return None, NAMES[(specimen, near[0])] if near else None

# ---------- units ----------
SAME = {"10^3/ul": r"(x?10\^?3|10\*3|10³|k|thou(sands?)?|th|10e3)/(ul|cumm|mm3|cu\.?mm|mcl|mms3|cmm)|10\^9/l|x10\^9/l|10³/µl", "10^6/ul": r"(x?10\^?6|10\*6|10⁶|m|mil[li]?i?o?n?s?|10e6)/(ul|cumm|mm3|cu\.?mm|mcl|mms3|cmm)|x?10\^12/l", "10^5/ul": r"(lakhs?|lacs?)/(ul|cumm|mm3|cu\.?mm|cmm)|x?10\^5/ul",
        "/ul": r"(cells?)?/(ul|cumm|mm3|cu\.?mm|mcl|cmm)", "/hpf": r"(cells)?/?h\.?p\.?f\.?", "mm/hr": r"mm/(1st)?(1)?(hr|h|hour)s?\.?|mm(in|at)?(the)?(end)?(of)?1?(st)?(hr|hour)", "ratio": r"ratio|-|:|index|nil|", "u/l": r"i?u/l(it(re|er)?)?|units?/l", "uiu/ml": r"[uµ]?(i?u)/ml|m[iu]?i?u/l|uiu/ml", "ml/min": r"ml/min(ute)?(/1\.73(m2|m\^2|m²|sqm|sq\.?m)?)?", "meq/l": r"meq/l(it(re|er)?)?|meg/l"}
def unit_key(u: str) -> str:
    t = re.sub(r"\s+", "", u.lower()).replace("×", "x").replace("³", "^3").replace("⁶", "^6"); t = {"gm%": "g/dl", "gms%": "g/dl", "g%": "g/dl", "mg%": "mg/dl", "cumm": "/cumm", "cu.mm": "/cu.mm"}.get(t, t)
    t = t.replace("µ", "u").replace("μ", "u").replace("mcg", "ug").replace("gms", "g").replace("gm/", "g/").replace("litre", "l").replace("liter", "l").replace("meg/dl", "mg/dl").replace("ulu/", "uiu/").replace("creatinine", "").strip("()")
    if t in ("uu/ml", "micu/ml", "uiu/ml"): return "uiu/ml"
    if t in ("miu/ml", "iu/ml", "u/ml", "iu/l", "uiu/ml", "miu/l"): return {"miu/l": "uiu/ml"}.get(t, t)
    for k, rx in SAME.items():
        if k != "uiu/ml" and re.fullmatch(rx, t): return k
    return t
GRAM = {"kg": 1e3, "g": 1, "mg": 1e-3, "ug": 1e-6, "ng": 1e-9, "pg": 1e-12}; MOLE = {"mol": 1, "mmol": 1e-3, "umol": 1e-6, "nmol": 1e-9, "pmol": 1e-12}; LIT = {"l": 1, "dl": .1, "ml": 1e-3, "ul": 1e-6}; COUNT = {"/ul": 1, "10^3/ul": 1e3, "10^5/ul": 1e5, "10^6/ul": 1e6}

def convert(key: str, value: float, unit: str) -> float | None:
    """Value in the registry's unit, or None when we cannot be sure. None is never treated as fine."""
    r = BY[key]; want = r["unit"]; a, b = unit_key(unit or ""), unit_key(want or "")
    if not want: return value if a in ("ratio", "fl", "%") or key in ("usg", "uph", "afp") else None
    if a == b or (a == "iu/l" and b == "u/l") or (a == "u/l" and b == "u/l"): return value
    for u, f in (r.get("other_units") or {}).items():
        if unit_key(u) == a: return .09148 * value + 2.152 if f == "ifcc" else value * f
    if a in COUNT and b in COUNT: return value * COUNT[a] / COUNT[b]
    m, w = re.fullmatch(r"([a-z]+)/(d?l|ml|ul)", a), re.fullmatch(r"([a-z]+)/(d?l|ml|ul)", b)
    if m and w and w[1] in GRAM:
        base = GRAM[w[1]] / LIT[w[2]]
        if m[1] in GRAM: return value * GRAM[m[1]] / LIT[m[2]] / base
        if m[1] in MOLE and r.get("grams_per_mole"): return value * MOLE[m[1]] * r["grams_per_mole"] / LIT[m[2]] / base
    if w and w[1] in MOLE and m and m[1] in MOLE: return value * (MOLE[m[1]] / LIT[m[2]]) / (MOLE[w[1]] / LIT[w[2]])
    return None

UNIT_SHOW = [(r"µ|μ", "µ"), (r"^mili/cu\.mm$|^mill/mm3$|^mil/cu\.?mm$", "million/µL"), (r"^10\^3/[uµ]L$|^thou/mms?3$", "thousand/µL"), (r"^mg/g ?creatinine$", "mg/g"), (r"^(Ratio|-|:)$", "ratio"), (r"^/hpf$", "per field"), (r"/dl$", "/dL"), (r"^ug/", "µg/"), (r"^u[lI]U/", "µIU/"), (r"^meg/dL$", "mg/dL")]
def show_unit(u: str) -> str:
    for a, b in UNIT_SHOW: u = re.sub(a, b, u, flags=re.I)
    return u

# ---------- ranges ----------
GOOD = r"(?<![a-z])(?:sufficien\w*|normal|desirable|optimal|optimum|ideal|adequate|acceptable|non.?diabetic|low risk|negative|reference)\b"; BAND = re.compile(GOOD + r"|\b(?:undesir\w*|insuffic\w*|deficien\w*|borderline|high|very high|toxic\w*|pre.?diabet\w*|diabet\w*|above|near|moderate|at risk|low|positive|impaired|elevated)\b", re.I)
def one_range(s: str) -> dict | None:
    """One plain range. When the lab prints bands (Deficient, Insufficient, Sufficient), only the band called normal counts."""
    s = s.replace("–", "-").replace("—", "-"); marks = [m for m in BAND.finditer(s)]
    if len({m[0].lower() for m in marks}) >= 2:
        if re.match(r"\s*[<>≤≥\d]", s):  # labels that come after their numbers: "<30 Negative 30-50 Weak positive"
            at = 0
            for m in marks:
                if re.fullmatch(GOOD, m[0], re.I): return plain(s[at:m.start()])
                at = m.end()
            return None
        for m in marks:
            if re.fullmatch(GOOD, m[0], re.I) and not re.search(r"(above|near|less|high|borderline|below|sub)\s*$", s[:m.start()], re.I):
                nxt = next((n.start() for n in marks if n.start() > m.end() and re.search(r"\d", s[m.end():n.start()])), len(s)); r = plain(s[m.end():nxt])
                if r: return r
        return None
    return plain(s)

def plain(s: str) -> dict | None:
    s = re.sub(r"(?<![\d.])\d{1,3}(?:,\d{2,3})*,\d{3}(?![\d,])", lambda m: m[0].replace(",", ""), s)  # 1,50,000 and 150,000 are whole numbers
    s = s.replace("–", "-").replace(",", "") if not re.search(r"\d,\d\d\b(?!\d)", s) else re.sub(r"(?<=\d),(?=\d\d\b)", ".", s.replace("–", "-"))
    a = re.search(r"(?<![\^\d./])(\d+\.?\d*)(?::1)?\s*(?:-|to)\s*(\d+\.?\d*)", s); b = re.search(r"(<=|>=|>\s*/=|<|>|≤|≥|up ?to|below|less than|above|more than)\s*(\d+\.?\d*)", s, re.I)
    if b and (not a or b.start() < a.start()):
        if re.search(r"defici|undesir|insuff|toxic|very high|risk", s[:b.start()], re.I): b = None
        else:
            up = re.match(r"<|≤|up|below|less", b[1], re.I); n = float(b[2])
            return {"lo": None, "hi": n, "open": b[1] in ("<",) or b[1].lower() in ("below", "less than")} if up else {"lo": n, "hi": None, "open": False}
    if a and not re.search(r"defici|insuff|at risk", s[:a.start()], re.I): return {"lo": float(a[1]), "hi": float(a[2]), "open": False}
    a2 = re.search(r"suffici\w*\s*:?\s*(\d+\.?\d*)\s*-\s*(\d+\.?\d*)", s, re.I)
    return {"lo": float(a2[1]), "hi": float(a2[2]), "open": False} if a2 else None

BAD_LOW = re.compile(r"\b(deficien\w*|insuffic\w*|undesirable|sub-?optimal|low)\b", re.I); BAD_HIGH = re.compile(r"\b(toxic\w*|(?<!pre-)(?<!pre )(?<!non-)(?<!non )diabetic|very high|high)\b", re.I)
def band_range(s: str) -> dict | None:
    """Only the bad band is printed, such as "Deficient < 20". A value inside it can be called low. Outside it we claim nothing."""
    s = (s or "").replace("–", "-"); marks = [m for m in BAND.finditer(s)]; low, high = [], []
    if any(re.fullmatch(GOOD, m[0], re.I) for m in marks) or MANY.search(s) or any(re.search(x, s, re.I) for x in SEXES.values()): return None
    for i, m in enumerate(marks):
        nxt = next((n.start() for n in marks[i + 1:]), len(s)); r = plain(s[m.end():nxt])
        if r and BAD_LOW.fullmatch(m[0]) and r["hi"] is not None: low.append((r["hi"], m[0]))
        if r and BAD_HIGH.fullmatch(m[0]) and r["lo"] is not None: high.append((r["lo"], m[0]))
    if low: n, w = max(low); return {"lo": n, "hi": None, "open": False, "band": w}
    if high: n, w = high[0]; return {"lo": None, "hi": n, "open": True, "band": w}
    return None

SEXES = {"female": r"\b(?:females?|women|woman|f)\b", "male": r"\b(?:males?|men|man|m)\b"}
MANY = re.compile(r"follic|luteal|cycle|ovulat|menopaus|pregnan|trimester|\bphase\b|\b[ap]\.?m\b|morning|evening|\byears?\b|\byrs?\b|\badults?\b|child|\bday", re.I)
def read_range(text: str, sex: str | None) -> dict:
    """The lab's own range. If it prints one for each sex, use the one for the sex printed on the report. If it depends on age,
    cycle day or time of day, do not choose."""
    t = text or ""
    f, m = re.search(SEXES["female"] + r"[^\d<>]*([<>]?=?\s*\d[\d.]*\s*(?:(?:-|–|to)\s*\d[\d.]*)?)", t, re.I), re.search(SEXES["male"] + r"[^\d<>]*([<>]?=?\s*\d[\d.]*\s*(?:(?:-|–|to)\s*\d[\d.]*)?)", t, re.I)
    if MANY.search(t): return {"lo": None, "hi": None, "open": False, "many": True}
    if f and m:
        if sex in ("male", "female"): r = one_range((f if sex == "female" else m)[1]); return {**r, "by_sex": True} if r else {"lo": None, "hi": None, "open": False, "many": True}
        return {"lo": None, "hi": None, "open": False, "many": True}
    if (f or m) and not (f and m) and re.search(r"\b(?:fe)?males?\b", t, re.I) and sex != ("female" if f else "male"): return {"lo": None, "hi": None, "open": False, "many": True}  # only the other sex's range could be read
    return one_range(t) or {"lo": None, "hi": None, "open": False}

# ---------- values ----------
def number(v: str) -> tuple[float | None, str]:
    m = re.match(r"^([<>≤≥])?\s*(\d+(?:\.\d+)?)$", v.replace(" ", "").replace(",", ""))
    return (float(m[2]), {"≤": "<", "≥": ">"}.get(m[1], m[1] or "")) if m else (None, "")
def believable(key, v, unit) -> bool | None:
    b = BY[key].get("believable"); c = convert(key, v, unit); return None if not b or c is None else b[0] <= c <= b[1]

def settle(r: Row, key: str, others: list[Row]) -> tuple[str, list[str]]:
    """Choose between readings of a picture. A value is only accepted when separate looks agree and it is believable."""
    looks = [z for z in [r.value.replace(" ", "")] + list(r.reread) if number(z)[0] is not None]; seen = [o.value.replace(" ", "") for o in others if number(o.value)[0] is not None]
    pool = looks + seen; ok = [v for v in pool if believable(key, number(v)[0], r.unit) is not False and not re.match(r"^[<>]?0\d", v)]
    if not ok: return r.value or (pool[0] if pool else ""), ["unreadable" if not pool else "unbelievable"]
    best = max(dict.fromkeys(ok), key=lambda v: (sum(number(v) == number(w) for w in ok), "." in v)); n = sum(number(best) == number(w) for w in pool); why = []
    if n < 2: why.append("readings_differ")
    rival = [w for w in pool if number(w) != number(best) and w.replace(".", "").strip("<>") == best.replace(".", "").strip("<>") and believable(key, number(w)[0], r.unit) is not False]
    if len(rival) >= n: why.append("decimal_point")
    first = number(r.value.replace(" ", ""))
    if not r.value and len({number(v) for v in looks}) > 1 and "readings_differ" not in why: why.append("readings_differ")  # the first look saw nothing, so the others must all agree
    if first[0] is not None and first != number(best) and not any(number(v) == number(best) for v in seen) and believable(key, first[0], r.unit) is not False and "readings_differ" not in why: why.append("readings_differ")
    return re.sub(r"^([<>])", r"\1 ", best), why

def combine(rows: list[Row], sex: str | None) -> tuple[list[dict], list[dict], list[dict]]:
    """One result per biomarker, plus every row we could not match, plus the names a person should review."""
    groups: dict[str, list[Row]] = {}; unknown: list[tuple[Row, str | None]] = []
    for r in rows:
        k, hint = match(r.name, r.specimen, r.unit)
        if k and BY[k]["kind"] == "words" and number(r.value)[0] is not None: k = None
        if k: groups.setdefault(k, []).append(r)
        elif not (r.source == "ocr" and r.layout == "card"): unknown.append((r, hint))
    found = []
    for k in sorted(groups, key=ORDER.index):
        g = groups[k]; tables = [r for r in g if r.layout == "table"] or g; reg = BY[k]
        main = next((r for r in tables if r.value and r.unit and one_range(r.range_text)), None) or next((r for r in tables if r.value and one_range(r.range_text)), None) or next((r for r in tables if r.value), tables[0])
        if reg["kind"] == "words": main = next((r for r in tables if RANGELIKE.search(r.range_text) or re.search("[a-z]{3}", r.range_text, re.I)), main) if main.source == "text" else main; main = max(tables, key=lambda r: (bool(re.search("[a-z]{3}", r.range_text, re.I)), r.page)) if main.source == "text" else main
        others = [r for r in g if r is not main]; why: list[str] = []; value = main.value; unit = main.unit or next((r.unit for r in g if r.unit), "")
        if main.source == "ocr" and (reg["kind"] == "number" and (re.search(r"\d", value) or not value)): value, why = settle(main, k, others)
        n, sign = number(value); rng = read_range(main.range_text, sex)
        if n is None and (two := re.fullmatch(r"(\d+)\s*-\s*(\d+)", value)) and rng["hi"] is not None:  # "8-10" cells: compared only when both ends give the same answer
            a, b = float(two[1]), float(two[2]); n = b if b <= rng["hi"] else a if a > rng["hi"] else None
        if main.source == "ocr" and n is not None and believable(k, n, unit) is not True and re.match(r"^[pyj](?=iu|lu|g/)", unit, re.I) and believable(k, n, fixed := "µ" + unit[1:].replace("lU", "IU")): unit = fixed  # a picture reader often takes µ for p
        if k == "hdl" and (u := re.search(r"undesir[^<]*<\s*(\d+)", main.range_text, re.I)): rng = {"lo": float(u[1]), "hi": None, "open": False}
        if rng["lo"] is None and rng["hi"] is None and not rng.get("many"):
            for r in others:
                z = read_range(r.range_text, sex)
                if z["lo"] is not None or z["hi"] is not None: rng = z; break
        if rng["lo"] is None and rng["hi"] is None and not rng.get("many"): rng = next((z for r in [main, *others] if (z := band_range(r.range_text))), rng)
        if reg.get("upper_only") and rng["hi"] is not None: rng["lo"] = None
        if n is not None:
            if main.source == "text" and any(number(r.value)[0] is not None and number(r.value) != (n, sign) for r in others): why.append("two_values")
            alt = [z for r in others if (z := one_range(r.range_text)) and not reg.get("upper_only") and (z["lo"], z["hi"]) != (rng["lo"], rng["hi"])]
            side = lambda z: (z["lo"] is not None and n < z["lo"], z["hi"] is not None and (n >= z["hi"] if z.get("open") else n > z["hi"]))
            if any(side(z) != side(rng) for z in alt): why.append("two_ranges")
            if main.unsure and "two_values" not in why: why.append("two_values")
            if believable(k, n, unit) is False and "unbelievable" not in why: why.append("unbelievable")
            std = convert(k, n, unit)
            if std is None and unit and reg.get("believable"): why.append("unit_unknown")
        else:
            std = None
            if reg["kind"] == "number" and not value: why = ["unreadable"]
        found.append({"key": k, "canonical_id": reg["canonical_id"], "printed_name": main.name, "value": value, "number": n, "sign": sign, "unit": show_unit(unit), "printed_unit": unit, "standard": round(std, 4) if std is not None else None, "standard_unit": reg["unit"], "lo": rng["lo"], "hi": rng["hi"], "open": rng.get("open", False), "band": rng.get("band"), "many_ranges": bool(rng.get("many")), "range_by_sex": bool(rng.get("by_sex")), "expected": word_range(main.range_text) if n is None else None, "printed_range": main.range_text, "lab_flag": main.flag, "page": main.page, "source": main.source, "seen_on_pages": sorted({r.page for r in g}), "why": why, "_row": main})
    out, seen = [], {}; known = {(tidy(r.name), r.value.lower()) for g in groups.values() for r in g}
    for r, hint in unknown:
        n, sign = number(r.value); id_ = tidy(r.name)
        if n is not None and not r.unit and not (re.search(r"\d", r.range_text)): continue  # an address or a stray number, not a result
        if not id_ or len(id_) < 2: continue
        if (id_, r.value.lower()) in known: continue  # the same line on a summary page, where the urine heading was out of reach
        rg = read_range(r.range_text, sex); rg = rg if rg["lo"] is not None or rg["hi"] is not None or rg.get("many") else band_range(r.range_text) or rg; d = {"printed_name": r.name, "value": r.value, "number": n, "sign": sign, "unit": show_unit(r.unit), "lo": rg["lo"], "hi": rg["hi"], "open": rg.get("open", False), "band": rg.get("band"), "lab_flag": r.flag, "many_ranges": bool(rg.get("many")), "expected": word_range(r.range_text) if n is None else None, "printed_range": r.range_text, "page": r.page, "source": r.source, "specimen": r.specimen, "suggestion": hint}
        base = re.sub(r"\b(quantitative|folic acid)\b", "", id_).replace(" ", "")
        if r.source == "ocr" and len({z for z in [r.value.replace(" ", ""), *r.reread] if z}) > 1: d["unsure"] = True
        if base in seen:
            o = seen[base]
            if o["lo"] is None and o["hi"] is None and not o["expected"]: o.update({k: d[k] for k in ("lo", "hi", "open", "expected", "printed_range")})
            continue
        seen[base] = d; out.append(d)
    review = [{"name": tidy(d["printed_name"]), "specimen": d["specimen"], "unit": d["unit"], "suggestion": d["suggestion"]} for d in out]
    return found, out, review

def word_range(t: str) -> str | None:
    m = re.search(r"non.?reactive|not detected|none seen|not seen|negative|normal|clear|absent|nil\b|pale yellow|light yellow|yellow", t or "", re.I); return m[0].capitalize() if m else None
