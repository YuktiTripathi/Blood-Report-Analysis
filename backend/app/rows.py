"""Step 2. Turn words with positions into result rows.

We never flatten a page to text or markdown. Every word keeps its place, so a value stays beside its own test.
A row is only what the lab printed: name, value, unit, range, flag, section, page, box. Nothing is interpreted here.
"""
from __future__ import annotations
import re
from dataclasses import dataclass, field, asdict

FLAG = re.compile(r"^(h|l|hh|ll|high|low|\*+|\(h\)|\(l\)|abnormal|[▲▼↑↓]+)$", re.I)
def flag_of(t: str) -> str: return "H" if t[0] in "▲↑" else "L" if t[0] in "▼↓" else t
@dataclass
class Word:
    t: str; x0: float; x1: float; top: float; bottom: float; conf: float = 100.0
    @property
    def cx(self): return (self.x0 + self.x1) / 2
    @property
    def cy(self): return (self.top + self.bottom) / 2

@dataclass
class Row:
    name: str; value: str; unit: str = ""; range_text: str = ""; flag: str = ""
    section: str = ""; specimen: str = "blood"; page: int = 0; source: str = "text"; layout: str = "table"
    box: list = field(default_factory=list); value_box: list = field(default_factory=list); conf: float = 100.0; unsure: bool = False; room: float = 10; reread: list = field(default_factory=list)
    def dict(self): return asdict(self)

NUM = r"[<>≤≥]?\s*=?\s*\d[\d,]*(?:\.\d+)?"
NUMBER = re.compile(rf"^{NUM}$")
WORDS = r"negative|positive|normal|nil|absent|present|trace|clear|hazy|slightly|cloudy|turbid|few|many|occasional|none|not|reactive|non-reactive|non|pale|light|dark|straw|yellow|amber|colou?rless|orange|red|brown|acidic|alkaline|detected|seen"
QUAL = re.compile(rf"^(?:{WORDS})$", re.I)
HEAD = {"name": r"^(test|tests|investigations?\(?s?\)?|analytes?|particulars?|parameter|parameters|description|testname|examination)$", "value": r"^(result|results|value|values|observed|observation|reading|findings?|obtained|result,|result\(s\)|results?/.*)$",
        "unit": r"^(unit|units|uom)$", "range": r"^(bio\.?|biological|reference|ref\.?|range|ranges|normal|interval|expected|permissible|b\.r\.i\.?)$", "after": r"^(method|methodology|level|status|trends?|remarks?|flag|technology)$"}
UNITISH = re.compile(r"^(%|[a-zµμ]{0,6}(\^\d+)?/[a-zµμ1.][^\s]*|.*/[a-zµμ].*|fl|f|pg|ratio|index|g|mg|ml|mm|iu|u|x?10[\^*]?\d.*|cells.*|million.*|mill.*|mili.*|thou.*|lakhs?.*|lacs?.*|seconds?|gms?%|g%|mg%|/?cumm|/?cu\.?mm|-)$", re.I)
NOISE = re.compile(r"\b(patient|customer|barcode|order|visit|collected|referred|report date|registered|address|page|phone|mobile|email|www|http|age|gender|sex|dob|uhid|lab no|sample id|collection|reg no|invoice|bill)\b|\w@\w", re.I)
MATHS = str.maketrans({"–": "-", "—": "-", "−": "-", "’": "'"})

LABEL = re.compile(r"(?:\bbio\w*\.?\s*|\bnormal\s*|\bref(?:erence|\.)?\s*|\bexpected\s*){1,3}(?:range|interval|int\b|values?|limits?)s?[\s.:\-]*|^ranges?\s*[:\-]+", re.I)

def lines_of(words: list[Word]) -> list[list[Word]]:
    """Words whose middles sit on one height belong to one line."""
    out: list[list[Word]] = []
    for w in sorted(words, key=lambda w: (w.cy, w.x0)):
        for l in reversed(out[-4:]):
            h = min(w.bottom - w.top, l[0].bottom - l[0].top)
            if abs(l[0].cy - w.cy) < max(2.0, h * .45): l.append(w); break
        else: out.append([w])
    for l in out: l.sort(key=lambda w: w.x0)
    return out

def text(ws) -> str: return re.sub(r"\s+", " ", " ".join(w.t for w in ws)).strip()

def header_of(line: list[Word]):
    """Column starts, when this line is a table heading such as: Test Name, Result, Unit, Bio. Ref. Interval, Method."""
    col = {}; prev = None; skip = False
    for w in line:
        t = w.t.lower().strip(":").replace("—", ""); joined = prev is not None and w.x0 - prev.x1 < 8; prev = w
        if joined and (skip or col.get("range") is not None and last == "range"): continue  # "Normal Value" is one heading, and so is "Previous Result"
        skip = bool(re.match(r"^(previous|last|past|earlier|old)$", t)); last = None
        if skip: continue
        for k, rx in HEAD.items():
            if k not in col and re.match(rx, t): col[k] = w; last = k; break
    if "value" in col and "range" in col and ("name" in col or "unit" in col) and len(line) <= 14:
        return {k: (w.x0, w.x1) for k, w in col.items()}
    if "value" in col and "range" not in col and "name" in col and col["name"].x0 < col["value"].x0 and ("unit" in col and len(line) <= 8 or len(line) <= 3):
        return {**{k: (w.x0, w.x1) for k, w in col.items()}, "range": (1e6, 1e6)}  # no range column: the lab prints ranges under each test, or not at all
    return None

OCRFIX = str.maketrans({"]": "1", "|": "1", "l": "1", "I": "1", "O": "0", "o": "0"})
def digits(t: str) -> str:
    """Letters that a picture reader often gives for digits. Only used where a number must stand; the value is read again later."""
    u = t.translate(OCRFIX); u = re.sub(r"(?<=\d),(?=\d\d?$)", ".", u); return u if re.search(r"\d", t) and NUMBER.match(u) else t

def split_glued(ws: list[Word]) -> list[Word]:
    """53.33% becomes 53.33 and %. >10.00mg/L becomes >10.00 and mg/L."""
    out = []; ws = list(ws)
    for k in range(len(ws) - 1, 0, -1):  # "f L" is one unit
        if ws[k].t == "L" and ws[k - 1].t.lower() == "f": ws[k - 1:k + 1] = [Word("fL", ws[k - 1].x0, ws[k].x1, ws[k].top, ws[k].bottom, ws[k].conf)]
    cut_marks = []
    for w in ws:  # "▼70.9", "10.8*" and "10.8 L" written as one word
        m = re.match(r"^([▲▼↑↓*]+)(\d[\d.,]*)$|^(\d[\d.,]*)([▲▼↑↓*]+|[HL]{1,2})$", w.t)
        if not m: cut_marks.append(w); continue
        mid = w.x0 + (w.x1 - w.x0) * len(m[1] or m[3]) / len(w.t); cut_marks += [Word(m[1] or m[3], w.x0, mid, w.top, w.bottom, w.conf), Word(m[2] or m[4], mid, w.x1, w.top, w.bottom, w.conf)]
    ws = cut_marks
    for w in ws:
        m = re.match(r"^([<>≤≥]?=?\d[\d,]*(?:\.\d+)?)(%|[a-zµμ/].*)$", w.t, re.I)
        if m and not re.match(r"^\d+(st|nd|rd|th|x|hr)$", w.t, re.I) and UNITISH.match(m[2]):
            cut = w.x0 + (w.x1 - w.x0) * len(m[1]) / len(w.t); out += [Word(m[1], w.x0, cut, w.top, w.bottom, w.conf), Word(m[2], cut, w.x1, w.top, w.bottom, w.conf)]
        else: out.append(w)
    return out

def value_at(ws, col):
    """The number or word that sits under the Result heading. Numbers inside a test name (CA 19-9, B12, T3) sit elsewhere."""
    best = None
    for i, w in enumerate(ws):
        t = w.t.translate(MATHS)
        rep = t.lower() == "report" and i + 1 < len(ws) and re.match(r"^(attached|awaited|enclosed|pending)", ws[i + 1].t, re.I)
        if not (NUMBER.match(t) or QUAL.match(t.strip(".,")) or rep or re.match(r"^[<>≤≥]=?$", t)): continue
        d = 0 if w.x0 <= col["value"][1] and w.x1 >= col["value"][0] else min(abs(w.x0 - col["value"][0]), abs(w.x0 - col["value"][1]), abs(w.x1 - col["value"][0]))
        if d < 70 and (best is None or d < best[1]): best = (i, d)
    if best is None: return None
    i = best[0]
    if i and re.match(r"^[<>≤≥]=?$", ws[i - 1].t) and ws[i].x0 - ws[i - 1].x1 < 9: i -= 1  # further away it is a colon that was read as >
    j = i + 1
    if re.match(r"^[<>≤≥]=?$", ws[i].t) and j < len(ws): j += 1
    # a number broken in two by the PDF, such as "428.7 4"
    while j < len(ws) and re.match(r"^\d+\.?\d*$", ws[j - 1].t) and "." in ws[j - 1].t and re.match(r"^\d{1,2}$", ws[j].t) and ws[j].x0 - ws[j - 1].x1 < 4 and ws[j].x0 < col["range"][0] - 5: j += 1
    if not NUMBER.match(ws[i].t.translate(MATHS)) and not re.match(r"^[<>≤≥]", ws[i].t):
        while j < len(ws) and (QUAL.match(ws[j].t.strip(".,")) or ws[i].t.lower() == "report" and j == i + 1): j += 1
        while i > 1 and (ws[i - 1].x0 >= col["value"][0] - 8 or ws[i].x0 - ws[i - 1].x1 < 5 and ws[i - 1].x0 > col["value"][0] - 45 and ws[i - 1].x0 - ws[i - 2].x1 > 20): i -= 1
    return i, j

def parse_value(ws) -> str:
    t = text(ws).translate(MATHS)
    if re.match(r"^[<>≤≥]?\s*=?\s*[\d., ]+$", t): t = re.sub(r"(?<=[\d.]) (?=\d)", "", t).replace(",", "")
    return re.sub(r"^([<>≤≥])\s*=?\s*", r"\1 ", t).strip()

def section_state(line, sec, spec):
    """Follow headings, so that RBC in urine is never read as RBC in blood."""
    t = text(line); low = t.lower()
    m = re.search(r"sample type\s*:?\s*([a-z /]+?)(?:\s{2,}|report|$)", low)
    if m: return sec, "urine" if "urine" in m[1] else "blood", True
    if len(line) <= 7 and len(t) < 60 and not re.search(r"\d{2,}", t):
        if re.search(r"\burin(e|alysis|ary)\b", low) and not re.search(r"albumin|creatinine|ratio", low): return t, "urine", True
        if re.search(r"ha?ematology|blood count|biochem|liver|lipid|thyroid|kidney|iron|vitamin|glucose (?:&|profile|metab)|^glucose$|diabet|immunology|serology|hormone|pancrea|cholesterol|cardiac|tumou?r|electrolyte|inflammat|additional tests", low): return t, "blood", True
    return sec, spec, False

RANGELIKE = re.compile(r"\d\s*(?:-|to|:)\s*[<>]?\s*\d|[<>≤≥]\s*/?=?\s*\d|^(negative|normal|nil|absent|clear|pale yellow|non.?reactive|not detected)$", re.I)
def unit_ok(u: str) -> bool:
    t = u.split(); return bool(t) and len(t) <= 3 and all(UNITISH.match(x) or x.lower() in ("creatinine", "ratio", "hpf", "cu", "mm", "lpf", "cells") for x in t)

def rows_of(words: list[Word], page: int, source="text", carry=None, force=None):
    """All result rows on one page. carry passes the section and headings on to the next page of the same table.
    force gives the columns when this page's own heading could not be read."""
    st = dict(carry or {"sec": "", "spec": "blood", "col": None}); col = force; out: list[Row] = []; L = lines_of(words); last = None; body = bool(force); last_bottom = 0
    if any(re.match(r"^range:$", w.t, re.I) for l in L for w in l) and not any(header_of(l) for l in L) and not force: return card_rows(L, page, source, st["spec"]), st
    st["seen_header"] = False
    for n, raw in enumerate(L):
        line = split_glued(raw); h = header_of(raw)
        if h and h["range"][0] < h["value"][0]:  # the range is printed before the result: move that column to the far right, then read as usual
            a, b = h["range"][0] - 4, h["value"][0] - 4; h["range"] = (h["range"][0] + 1000, h["range"][1] + 1000); h.pop("after", None); h["swap"] = (a, b)
        if h: col = h; st["col"] = h; st["seen_header"] = True; last = None; body = True; continue
        if col and "swap" in col:
            a, b = col["swap"]; line = sorted((Word(w.t, w.x0 + 1000, w.x1 + 1000, w.top, w.bottom, w.conf) if a <= w.x0 < b else w for w in line), key=lambda w: w.x0)
        rng = col["range"][0] if col else 1e9; aft = col.get("after", (1e9, 1e9))[0] if col else 1e9; ucol = col["unit"][0] if col and "unit" in col and col["unit"][0] > rng else None; mid = None
        if aft < rng: mid = aft if col and "name" in col and col["name"][1] < aft < col["value"][0] else None; aft = 1e9  # a method printed between the name and the result
        if source == "ocr" and col: line = [Word(digits(w.t), w.x0, w.x1, w.top, w.bottom, w.conf) if w.x0 > col["value"][0] - 25 else w for w in line]
        left = [w for w in line if w.x0 < rng - 2]; rw = near_words([w for w in line if rng - 2 <= w.x0 < min(aft - 6, ucol - 2 if ucol else 1e9)]); rt = text(rw)
        v = value_at(left, col) if col else None
        if v is None or not col:
            sec, spec, hit = section_state(raw, st["sec"], st["spec"])
            if hit: st["sec"], st["spec"] = sec, spec; last = None; body = body or (bool(col) and "sample type" not in text(raw).lower()); continue
        if not col: continue
        t = text(line)
        if re.match(r"^(comments?|notes?|interpretation|clinical significance|references?|disclaimer|methodology)\s*:", t, re.I): last = None; body = False; continue
        if NOISE.search(t): last = None; continue
        if v is None and source == "ocr" and RANGELIKE.search(rt) and re.search(r"\d", rt) and any(w.x1 < col["value"][0] for w in left):
            # the range is there but the value could not be read: keep the row, so that it is asked about and never lost
            nm = [w for w in left if w.x1 < col["value"][0] - 2]; un = [w for w in left if w.x0 > col["value"][1] + 2]; x0 = col["value"][0] - 4; x1 = max(col["value"][1] + 6, x0 + 30)
            out.append(Row(name=clean_name(text(nm)), value="", unit=text(un) if unit_ok(text(un)) else "", range_text=rt, section=st["sec"], specimen=st["spec"], page=page, source=source, box=[min(w.x0 for w in line), min(w.top for w in line), max(w.x1 for w in line), max(w.bottom for w in line)], value_box=[x0, min(w.top for w in nm), x1, max(w.bottom for w in nm)], conf=0)); last = None; continue
        if v is None:
            if last is not None and line[0].x0 > rng - 12 and line[0].top - last_bottom < (22 if re.match(r"^\(?(fe)?males?\b", line[0].t, re.I) else 14):
                last.range_text = (last.range_text + " " + text([w for w in line if w.x0 < aft - 4])).strip(); last_bottom = line[0].bottom
            continue
        i, j = v; name_w, rest = left[:i], left[j:]; flag = ""; unit_w = []
        for w in rest:
            if FLAG.match(w.t): flag = flag_of(w.t)
            else: unit_w.append(w)
        # Some labs print the flag before the value: "Haemoglobin  L 10.5". It is a flag, not part of the name.
        if not flag and len(name_w) > 1 and FLAG.match(name_w[-1].t): flag = flag_of(name_w[-1].t); name_w = name_w[:-1]
        if mid: name_w = [w for w in name_w if w.x0 < mid - 4]
        if ucol and not unit_w: unit_w = near_words([w for w in line if w.x0 >= ucol - 12 and w not in rw])
        unit = text(unit_w).strip(" -—=:"); vw = left[i:j]; val = parse_value(vw); numeric = bool(re.search(r"\d", val))
        if numeric and unit and not unit_ok(unit):
            if source == "ocr" and RANGELIKE.search(rt): unit = ""
            else: last = None; continue
        if not numeric and (unit.strip(" -—=.") or rt.strip(" -—=.:") and not RANGELIKE.search(rt)): 
            if not re.match(r"^[A-Za-z ]{1,6}$", unit): last = None; continue
            val = re.sub(r"\s+", " ", val + " " + unit); unit = ""
        strict = bool(RANGELIKE.search(rt)) and (bool(unit) or not numeric) or rng > 1e5 and numeric and bool(unit) and vw[0].x0 < col["value"][1] and len(name_w) < 9
        if not body and not strict: last = None; continue
        for c in range(1, len(name_w)):  # an older result printed between the name and this result
            if NUMBER.match(name_w[c].t) and name_w[c].x0 - name_w[c - 1].x1 > 14: name_w = name_w[:c]; break
        if len(name_w) > 1 and re.match(r"^\d{1,3}[.)]?$", name_w[0].t) and name_w[1].x0 - name_w[0].x1 > 1.5 and re.match(r"^(?!oh\b|hydroxy)[a-z]", name_w[1].t, re.I): name_w = name_w[1:]  # the serial number
        name = clean_name(text(name_w)) or wrapped_name(L, n, col, line)
        if not name or len(name) > 80 or not re.search(r"[a-z]", name, re.I) or re.match(r"^(\W*\d|end of|page|less |more |greater |above |below |up ?to )", name, re.I): last = None; continue
        last = Row(name=name, value=val, unit=unit, range_text=rt, flag=flag, section=st["sec"], specimen=st["spec"], page=page, source=source,
                   box=[min(w.x0 for w in line), min(w.top for w in line), max(w.x1 for w in line), max(w.bottom for w in line)], value_box=[vw[0].x0, min(w.top for w in vw), vw[-1].x1, max(w.bottom for w in vw)], conf=min(w.conf for w in vw))
        last_bottom = line[0].bottom; out.append(last)
    return out, st

FREE = re.compile(rf"^(?P<n>[A-Za-z][^:]{{1,60}}?)\s*(?:[:=]|\s-)\s*(?:(?P<f>HH|LL|H|L|\*+)\s+)?(?P<v>{NUM})\s*(?P<u>[^\s()\[\]\d]\S*)?\s*[\[(]?\s*(?:normal|range|ref\w*)?\.?:?\s*(?P<r>[<>]?=?\s*\d[\d.,]*\s*(?:(?:-|to)\s*\d[\d.,]*)?)\s*[\])]?\s*(?P<u2>\S+)?$", re.I)
def free_rows(words, page, source, st):
    """No table at all: "Haemoglobin : 10.1 g/dL (12.0 - 15.0)". Only complete lines are taken."""
    out = []; spec = st["spec"]
    for l in lines_of(words):
        t = text(l).translate(MATHS); m = FREE.match(t)
        if not m: _, spec, _ = section_state(l, "", spec); continue
        if NOISE.search(t) or not RANGELIKE.search(m["r"]): continue
        u = m["u"] or m["u2"] or ""
        if u and not unit_ok(u): continue
        d = next((w for w in l if NUMBER.match(w.t.strip(":="))), l[-1])
        out.append(Row(name=clean_name(m["n"]), value=re.sub(r"^([<>≤≥])\s*", r"\1 ", m["v"].replace(",", "").strip()), unit=u, range_text=m["r"], flag=m["f"] or "", specimen=spec, page=page, source=source, box=[l[0].x0, l[0].top, l[-1].x1, l[0].bottom], value_box=[d.x0, d.top, d.x1, d.bottom], conf=d.conf))
    return out if len(out) >= 3 else []

def near_words(ws):
    """Keep one cell: stop at the first wide gap, where the next column starts."""
    out = []
    for w in ws:
        if out and w.x0 - out[-1].x1 > 14: break
        out.append(w)
    return out

def infer_columns(words):
    """No heading on the page. Find where the numbers and the ranges line up in at least four rows."""
    v, r = [], []
    for l in lines_of(words):
        l = split_glued(l); nums = [k for k, w in enumerate(l) if k and NUMBER.match(digits(w.t))]
        for k in nums:
            rest = [w for w in l[k + 1:] if RANGELIKE.search(w.t)] or ([w for w in l[k + 1:] if NUMBER.match(w.t)] if RANGELIKE.search(text(l[k + 1:])) else [])
            if rest and re.search(r"[a-z]{2}", text(l[:k]), re.I): v.append((l[k].x0, l[k].x1)); r.append((rest[0].x0, rest[-1].x1)); break
    if len(v) < 4: return None
    mid = sorted(a for a, _ in v)[len(v) // 2]; keep = [n for n, (a, _) in enumerate(v) if abs(a - mid) < 40]
    return {"value": (min(v[n][0] for n in keep), max(v[n][1] for n in keep)), "range": (min(r[n][0] for n in keep), max(r[n][1] for n in keep))} if len(keep) >= 4 else None

def clean_name(t: str) -> str:
    t = re.sub(r"^[^\w%(]+", "", t.translate(MATHS)); t = re.sub(r"[\s:=~.*\-—]+$", "", t)
    return t.strip()

def wrapped_name(L, n, col, line):
    """A long name can wrap above and below its own value. Join the pieces that touch this line."""
    parts = []; top, bot = min(w.top for w in line), max(w.bottom for w in line); lim = col["value"][0] - 4
    for k in (n - 1, n + 1):
        if 0 <= k < len(L):
            ws = [w for w in L[k] if w.x0 < lim]; near = ws and min(abs(ws[0].bottom - top), abs(ws[0].top - bot), abs(ws[0].cy - (top + bot) / 2)) < 9
            others = [w for w in L[k] if w.x0 >= lim and NUMBER.match(w.t)]
            if near and not others: parts.append(text(ws))
    return clean_name(" ".join(parts)) if parts else ""

def join_label(l):
    """"Normal range:" is one label, and the card starts where it starts."""
    l = list(l)
    for i in range(len(l) - 1, 0, -1):
        if re.match(r"^range:$", l[i].t, re.I):
            while i and re.match(r"^(normal|reference|ref\.?|biological|bio\.?)$", l[i - 1].t, re.I) and l[i].x0 - l[i - 1].x1 < 9: l[i - 1:i + 1] = [Word(l[i].t, l[i - 1].x0, l[i].x1, l[i].top, l[i].bottom, l[i].conf)]; i -= 1
    return l

def card_rows(L, page, source, spec0):
    """Summary pages with cards: a name, a value under it, and "Range:" under that. Used to confirm the tables."""
    L = [join_label(l) for l in L]; labels = [(n, i) for n, l in enumerate(L) for i, w in enumerate(l) if re.match(r"^range:$", w.t, re.I)]
    heads = [(n, sp) for n, l in enumerate(L) for _, sp, hit in [section_state(l, "", spec0)] if hit]
    out = []
    for n, i in labels:
        line = L[n]; starts = sorted(w.x0 for w in line if re.match(r"^range:$", w.t, re.I)); x = line[i].x0; nx = next((s for s in starts if s > x + 5), 1e9); mine = lambda l: [w for w in l if x - 10 <= w.x0 < nx - 10]
        rng = text([w for w in mine(line) if w is not line[i]]); up = [l for l in (mine(L[k]) for k in range(n - 1, max(-1, n - 5), -1)) if l and line[i].top - l[0].top < 62]
        spec = next((sp for k, sp in reversed(heads) if k < n - 1), "blood")
        for a, l in enumerate(up):
            ws = [w for w in split_glued(l) if not re.match(r"^value:?$", w.t, re.I)]
            if ws and (NUMBER.match(ws[0].t.translate(MATHS)) or QUAL.match(ws[0].t) or re.match(r"^[<>]$", ws[0].t)):
                k = 2 if re.match(r"^[<>]$", ws[0].t) else 1
                while k < len(ws) and QUAL.match(ws[k].t): k += 1
                name = clean_name(" ".join(text(z) for z in reversed(up[a + 1:a + 2])))
                if name: out.append(Row(name=name, value=parse_value(ws[:k]), unit=text(ws[k:]), range_text=rng, specimen=spec, page=page, source=source, layout="card", box=[x, up[a][0].top, line[-1].x1, line[i].bottom], value_box=[ws[0].x0, ws[0].top, ws[k - 1].x1, ws[0].bottom], conf=min(w.conf for w in ws[:k])))
                break
    return out
