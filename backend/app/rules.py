"""Step 4. Fixed rules decide low, high, which results belong together, and who needs a doctor first. No model is involved."""
from __future__ import annotations
import json, re
from .advice import near
from .normalise import DATA, BY, ORDER, number, believable, convert

FIRST = json.loads((DATA / "doctor_first.json").read_text("utf8"))
NIL = re.compile(r"^(negative|absent|nil|not detected|none seen|not seen|non.?reactive)$", re.I)
OK = re.compile(r"^(negative|normal|none seen|clear|absent|nil|not detected|not seen|non.?reactive)$", re.I)
HARD = {"unreadable", "unbelievable", "readings_differ", "decimal_point", "two_values"}  # these are asked about before they are used

def status(m: dict) -> str:
    if m.get("number") is None:
        v, ref = m["value"], m.get("expected")
        if not v: return "none"
        if m.get("key") == "ucol" and re.search(r"yellow|straw", v, re.I): return "in"
        if ref: return "in" if v.lower() == ref.lower() or NIL.match(v) and NIL.match(ref) else "diff"
        return "in" if OK.match(v) else "diff" if re.match(r"^(positive|present|many|red|brown|orange|turbid|cloudy|reactive)", v, re.I) else "none"
    n, lo, hi, s = m["number"], m["lo"], m["hi"], m["sign"]
    if lo is None and hi is None:  # no range to compare with, so the lab's own mark is the only thing we can repeat
        f = re.sub(r"[()]", "", m.get("lab_flag") or "").lower(); return "low" if f in ("l", "ll", "low") else "high" if f in ("h", "hh", "high") else "none"
    if m.get("band"): return ("low" if n < lo and s != ">" else "none") if lo is not None else "high" if n >= hi and s != "<" else "none"
    if s == "<" and lo is not None and n > lo and not (hi is not None and n <= hi): return "none"
    if lo is not None and n < lo and s != ">": return "low"
    if hi is not None and s != "<" and (n >= hi if m["open"] else n > hi): return "high"
    if s == ">" and hi is not None and n < hi: return "none"
    return "in"

STORY = [("b12", ["b12"], "low"), ("vitd", ["vitd"], "low"), ("sugar", ["hba1c", "fbs", "ins", "eag"], "high"), ("lipid", ["ldl", "nonhdl", "tg", "hdl", "tc", "vldl", "ratio", "lratio", "apob", "lpa", "hlratio"], None), ("liver", ["bilt", "alb", "bild", "bili", "tp", "alt", "ast", "alp", "ggt", "ag", "glob"], None),
         ("salts", ["na", "cl", "k", "ca", "cai", "phos"], None), ("kidney", ["creat", "egfr", "urea", "bun", "ucrr", "ua"], None), ("thyroid", ["t4", "tsh", "t3"], None), ("inflam", ["hscrp", "esr", "esra"], None), ("urine", None, None),
         ("hormones", ["testo", "dheas", "igf", "cort", "pth", "prl", "lh", "fsh"], None), ("food", ["hcy", "mg", "zn", "vitc"], None), ("markers", ["psa", "cea", "afp", "ca199", "ca125", "ca153"], None)]
def stories(by: dict) -> list[dict]:
    off = {k for k, m in by.items() if m["status"] in ("low", "high", "diff")}; used: set[str] = set(); out = []; is_ = lambda k, s: k in by and by[k]["status"] == s
    def add(i, ks):
        ks = [k for k in ks if k in off and k not in used]
        if ks: used.update(ks); out.append({"id": i, "ids": ks})
    if is_("ferritin", "low") or sum([is_("tsat", "low"), is_("iron", "low"), is_("tibc", "high") or is_("uibc", "high")]) >= 2: add("iron", ["ferritin", "tsat", "iron", "uibc", "tibc", "hb", "hct", "mcv", "mch", "mchc", "rdw", "rdwg", "mentzer", "gk", "rdwi"])
    for i, ks, side in STORY:
        if side and not any(is_(k, side) for k in ks): continue
        ks = ks if ks is not None else [k for k in ORDER if BY[k]["specimen"] == "urine"]
        add(i, ks + (["tibc", "tsat"] if i == "liver" and is_("alb", "low") else []))
    add("other", [k for k in ORDER if k in off]); return out

SUMS = [("Haemoglobin, MCH and red cell count", ["hb", "mch", "rbc"], lambda a, b: a * 10 / b, .06), ("Haematocrit, cell size and red cell count", ["hct", "mcv", "rbc"], lambda a, b: a * 10 / b, .06), ("The five white cell types add up to 100%", ["neut", "lymph", "mono", "eos", "baso"], None, .015),
        ("White cells times lymphocyte share", ["wbc", "lymph", "alymph"], lambda a, b: a * b / 100, .06), ("White cells times neutrophil share", ["wbc", "neut", "aneut"], lambda a, b: a * b / 100, .06), ("Iron divided by TIBC", ["iron", "tibc", "tsat"], lambda a, b: a / b * 100, .03), ("Total minus HDL cholesterol", ["tc", "hdl", "nonhdl"], lambda a, b: a - b, .02),
        ("Direct plus indirect bilirubin", ["bild", "bili", "bilt"], lambda a, b: a + b, .05), ("Total protein minus albumin", ["tp", "alb", "glob"], lambda a, b: a - b, .05), ("Average glucose from HbA1c", ["hba1c", "eag"], lambda a: 28.7 * a - 46.7, .03), ("AST divided by ALT", ["ast", "alt", "sratio"], lambda a, b: a / b, .05)]
def sums(by: dict) -> list[dict]:
    """Numbers that must agree on any real report. Done in registry units, so labs with other units still work."""
    out = []
    for name, ks, f, tol in SUMS:
        m = [by.get(k) for k in ks]
        if any(x is None or x.get("standard") is None or x["sign"] for x in m): continue
        v = [x["standard"] for x in m]
        try: a, b = (sum(v), 100.0) if f is None else (f(*v[:-1]), v[-1])
        except ZeroDivisionError: continue
        out.append({"name": name, "ids": ks, "calculated": round(a, 3), "printed": b, "ok": abs(a - b) <= max(abs(b) * tol, .011)})
    return out

def crosses(m: dict) -> bool | None:
    """Past a draft "see a doctor first" limit? None means it could not be checked, which is never the same as no."""
    for l in FIRST["limits"]:
        if l["key"] == m["key"] and m.get("number") is not None:
            v = m.get("standard")
            if v is None: return None
            return (l["below"] is not None and v < l["below"] and m["sign"] != ">") or (l["above"] is not None and v > l["above"] and m["sign"] != "<")
    return False

def judge(found: list[dict], unknown: list[dict]) -> dict:
    by = {}
    for m in found:
        m["status"] = "check" if HARD & set(m["why"]) else status(m); m["urgent"] = crosses(m); by[m["key"]] = m
        if m["lab_flag"] and m["status"] == "in" and not re.match(r"^\*", m["lab_flag"]): m["why"] = [*dict.fromkeys(m["why"] + ["flag_differs"])]
    # Hard to read, but another printed number proves it: 53.33 is exactly iron divided by TIBC, and 49 could never give an average of 94
    for c in sums(by):
        un = [k for k in c["ids"] if by[k]["status"] == "check"]
        if c["ok"] and len(un) == 1 and HARD & set(by[un[0]]["why"]) <= {"readings_differ", "decimal_point"}:
            m = by[un[0]]; m["why"] = [w for w in m["why"] if w not in HARD]; m["proved_by"] = c["name"]; m["status"] = status(m)
    for u in unknown: u["status"] = "check" if u.get("unsure") else status(u)
    C = sums({k: m for k, m in by.items() if m["status"] != "check"}); bad = [c for c in C if not c["ok"]]
    # A sum can also settle a value that was hard to read
    for m in by.values(): m.pop("sum_suggests", None); m["odd"] = False
    for c in sums(by):
        for k in c["ids"]:
            if by[k]["status"] == "check" and not c["ok"] and k == c["ids"][-1]: by[k]["sum_suggests"] = round(c["calculated"], 2)
    good_ids = {k for c in C if c["ok"] for k in c["ids"]}; count: dict[str, int] = {}
    for c in bad:
        for k in c["ids"]:
            if k not in good_ids: count[k] = count.get(k, 0) + 1
    if count:
        top = max(count.values()); w = [k for k, v in count.items() if v == top]
        if len(w) == 1 and not by[w[0]].get("confirmed"): by[w[0]]["odd"] = True; by[w[0]]["sum_suggests"] = next(round(c["calculated"], 2) for c in bad if c["ids"][-1] == w[0]) if any(c["ids"][-1] == w[0] for c in bad) else None
    for m in by.values(): m["near"] = near(m)
    S = stories(by); first = [k for k in ORDER if k in by and by[k]["urgent"] and by[k]["status"] != "check"]
    for s in S: s["first"] = any(k in first for k in s["ids"])
    S.sort(key=lambda s: not s["first"])
    ask = [k for k in ORDER if k in by and (by[k]["status"] == "check" or by[k]["odd"])]
    ask.sort(key=lambda k: not by[k]["urgent"])
    return {"results": [by[k] for k in ORDER if k in by], "unknown": unknown, "stories": S, "first": first, "sums": C, "ask": ask, "not_safety_checked": [k for k in by if by[k]["urgent"] is None]}

def confirm(found: list[dict], key: str, value: str | None, sure: bool = False) -> dict:
    """The person checked their own report. No value means "the reading is right"."""
    m = next(x for x in found if x["key"] == key)
    if value is not None:
        n, s = number(value)
        if n is None: raise ValueError("Type the number exactly as your report shows it.")
        if believable(key, n, m["printed_unit"]) is False: raise ValueError("That number does not look possible for this test. Please check the decimal point.")
        std = convert(key, n, m["printed_unit"]); hint = m.get("sum_suggests")
        if not sure and hint and std and not (hint / 1.5 < std < hint * 1.5): raise ValueError(f"Your other results suggest a number near {hint:g}. Please check the decimal point. If your report really says {value.strip()}, press the button again.")
        m.update(value=re.sub(r"^([<>])\s*", r"\1 ", value.strip()), number=n, sign=s, standard=round(std, 4) if std is not None else None, source="you")
    elif m["number"] is None or "unbelievable" in m["why"]: raise ValueError("Please type the number from your report.")
    m["why"] = [w for w in m["why"] if w not in HARD]; m["confirmed"] = True; return m
