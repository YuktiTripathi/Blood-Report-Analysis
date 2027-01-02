"""Step 2b. Read any layout by the names of the tests, with no help from the table heading.

rows.py reads a table by its columns. That needs a heading it understands, and every lab designs its own page.
Here we start from what never changes: the name of the test. We find a name from the registry, then the number that
belongs to it (beside it, or just under it), then its unit, then its range (beside it, or under it).

Rules of this file:
- A name must match the registry exactly, as everywhere else. Nothing is guessed from a near name.
- If more than one number could be the result, the row is marked unsure, and the person is asked before it is used.
- No range printed means no range. We never fill in one of our own.
"""
from __future__ import annotations
import re
from .normalise import BY, known
from .rows import FLAG, LABEL, MATHS, NOISE, NUMBER, QUAL, RANGELIKE, Row, Word, clean_name, digits, flag_of, header_of, lines_of, parse_value, section_state, split_glued, text, unit_ok

SIGN = re.compile(r"^[<>≤≥]=?$"); SERIAL = re.compile(r"^\(?\d{1,3}[.)]?$"); SPAN = re.compile(r"^\d[\d.,]*-[<>]?\d[\d.,]*$"); DASH = re.compile(r"^(-|to)$", re.I)
STOP = re.compile(r"^(clinical|comment|note|interpret|method|remark|please|disclaimer|kit|specimen|sample|limitation|use[sd]?\b)", re.I)
BANDS = re.compile(r"\b(fe)?males?\b|suffic|deficien|toxic|normal|desirable|optimal|borderline|high|low", re.I)

def gap(a: Word, b: Word) -> float: return b.x0 - a.x1
def wide(a: Word, b: Word) -> bool: return gap(a, b) > max(5, (a.bottom - a.top) * .7)
def bare(t: str) -> str: return t.translate(MATHS).strip("()[]:,;").rstrip(".")

def names_on(line: list[Word], spec: str) -> list[tuple[int, int, str]]:
    """Every registry name on this line: (first word, word after the last, biomarker). A name starts a cell, and a cell or a number ends it."""
    out = []; i = 0
    while i < len(line):
        if i and not wide(line[i - 1], line[i]) and not SERIAL.match(line[i - 1].t): i += 1; continue
        best = None  # words in brackets stay with the name: "RDW (CV)" and "Testosterone (Free)" are their own tests
        for j in range(i + 1, min(len(line), i + 9) + 1):
            if j - i > 1 and gap(line[j - 2], line[j - 1]) > 16: break
            if not re.search(r"[\w)\]]", line[j - 1].t): continue
            end = j == len(line) or wide(line[j - 1], line[j]) or line[j - 1].t.endswith(":") or line[j].t[0] in ":=" or line[j].t == "-" and j + 1 < len(line) and NUMBER.match(bare(line[j + 1].t)) or NUMBER.match(bare(line[j].t)) or SIGN.match(line[j].t) or FLAG.match(line[j].t)
            if end and re.search(r"[a-z]", line[i].t + line[j - 1].t, re.I) and (k := known(clean_name(text(line[i:j])), spec)): best = (i, j, k)
        if best: out.append(best); i = best[1]
        else: i += 1
    return out

def parts(ws: list[Word]) -> list[tuple[str, int, int]]:
    """Name each piece of a line: a plain number, a number with < or >, or a span such as 12 - 15."""
    out = []; i = 0; t = [bare(w.t) for w in ws]
    while i < len(ws):
        if SPAN.match(t[i]): out.append(("span", i, i + 1)); i += 1
        elif NUMBER.match(t[i]) and i + 2 < len(ws) and DASH.match(t[i + 1]) and NUMBER.match(t[i + 2]): out.append(("span", i, i + 3)); i += 3
        elif re.match(r"^\d[\d.,]*-$", t[i]) and i + 1 < len(ws) and NUMBER.match(t[i + 1]) or NUMBER.match(t[i]) and i + 1 < len(ws) and re.match(r"^-\d", t[i + 1]): out.append(("span", i, i + 2)); i += 2
        elif SIGN.match(t[i]) and i + 1 < len(ws) and NUMBER.match(t[i + 1]) and gap(ws[i], ws[i + 1]) < 9: out.append(("sign", i, i + 2)); i += 2
        elif NUMBER.match(t[i]): out.append(("sign" if t[i][0] in "<>≤≥" else "num", i, i + 1)); i += 1
        else: i += 1
    return out

def cells(ws: list[Word]) -> list[tuple[int, int]]:
    out = []; a = 0
    for i in range(1, len(ws) + 1):
        if i == len(ws) or wide(ws[i - 1], ws[i]): out.append((a, i)); a = i
    return out

def reading(ws: list[Word], words_only: bool, urine=False):
    """The result, unit, range and flag among the words that follow a name. None when there is no clear result."""
    ws = [w for w in ws if w.t.strip(":=") and w.t.lower().strip(":") != "value"]
    if not ws: return None
    cs = cells(ws); cell = lambda i: next(c for c in cs if c[0] <= i < c[1]); flag = next((flag_of(w.t) for w in ws if FLAG.match(w.t)), "")
    if words_only:
        a = cs[0][0] if QUAL.match(ws[0].t.strip(".,")) else None
        if a is None: return None  # "Slight lemon yellow" must not be cut down to "yellow"
        b = cell(a)[1]; rest = [c for c in cs if c[0] >= b and RANGELIKE.search(text(ws[c[0]:c[1]]))]
        return ws[a:b], "", text(ws[rest[0][0]:rest[0][1]]) if rest else "", flag, False
    P = parts(ws); nums = [p for p in P if p[0] == "num"]; signs = [p for p in P if p[0] == "sign"]; spans = [p for p in P if p[0] == "span"]
    after = lambda p: next((w for w in ws[p[2]:p[2] + 1]), None); has_unit = lambda p: (w := after(p)) is not None and unit_ok(w.t.strip("()[]"))
    if urine and P and P[0][0] == "span" and (len(P) > 1 or re.search("hpf|lpf", text(ws), re.I)): v = P[0]  # "8 - 10" cells is the result itself
    elif signs and (not nums or signs[0][1] < nums[0][1]) and (spans or has_unit(signs[0]) and len(nums) + len(signs) > 1 or not nums and len(signs) > 1): v = signs[0]
    elif nums: v = nums[0]
    else: return None
    used = set(range(v[1], v[2])); rg = [p for p in P if p is not v and p[0] in ("span", "sign")]; rt = ""; inside: set[int] = set()
    if rg:
        a, b = cell(rg[0][1]); b = max([b] + [cell(p[1])[1] for p in rg]); a = max(a, v[2]) if a <= v[1] < b else a; b = min(b, v[1]) if a < v[1] < b else b; inside = set(range(a, b)); rt = text(ws[a:b])
    unit = ""
    for lot in ([i for i in range(v[2], len(ws)) if i not in inside], [i for i in range(v[1]) if i not in inside], sorted(inside)):
        for i in lot:
            a, b = cell(i); whole = [k for k in range(max(a, v[2]) if a <= v[1] else a, b) if k in lot]
            if whole and i == whole[0] and unit_ok(u := re.sub(r"\s*/\s*", "/", text([ws[k] for k in whole]).strip("()[] "))): unit = u
            elif unit_ok(ws[i].t.strip("()[]")) and not FLAG.match(ws[i].t) and ws[i].t != "-": unit = ws[i].t.strip("()[]")
            if unit and unit != "-": break
            unit = ""
        if unit: break
    if unit and rt: rt = re.sub(rf"^{re.escape(unit)}\s+", "", rt)
    spare = [p for p in nums if p is not v and p[1] not in inside]
    other = [w for i, w in enumerate(ws) if i not in used and i not in inside and not unit_ok(w.t) and not FLAG.match(w.t)]
    if len(other) > 10 or len([w for k, w in enumerate(ws) if cell(v[1])[0] <= k < cell(v[1])[1] and w in other]) > 2: return None  # a sentence, not a row
    if v[0] == "sign" and not rt and any(BANDS.search(w.t) for w in other): return None  # "< 100 mg/dL Optimal" is a guide, not a result
    return ws[v[1]:v[2]], unit, rt, flag, bool(spare)

def find_rows(words: list[Word], page: int, source: str, st: dict) -> list[Row]:
    L = [split_glued([Word(digits(w.t), w.x0, w.x1, w.top, w.bottom, w.conf) for w in l] if source == "ocr" else l) for l in lines_of(words)]
    spec, sec = st["spec"], st["sec"]; A = []; out = []
    for l in L:
        if header_of(l): A.append((spec, sec, [])); continue
        got = names_on(l, spec)
        if not got or not any(NUMBER.match(bare(w.t)) for w in l):
            s, p, hit = section_state(l, sec, spec)
            if hit and not (got and len(got) > 1): sec, spec = s, p
        A.append((spec, sec, [] if NOISE.search(text(l)) else got))
    for n, (spec, sec, names) in enumerate(A):
        for q, (i, j, key) in enumerate(names):
            l = L[n]; x = l[i].x0; stop = names[q + 1][0] if q + 1 < len(names) else len(l); right = l[stop].x0 - 8 if stop < len(l) else 1e9; h = l[i].bottom - l[i].top
            if right == 1e9:  # cards in two columns: a name in the next line of cards shows where this card ends
                right = min([L[m][a].x0 - 8 for m in range(max(0, n - 8), min(len(L), n + 9)) for a, _, _ in A[m][2] if L[m][a].x0 > x + 90 and len(A[m][2]) > 1], default=1e9) if stop - j == 0 else 1e9
            mine = lambda m: [w for w in L[m] if x - 12 <= w.x0 < right]
            wordy = BY[key]["kind"] == "words"; r = reading(l[j:stop], wordy, spec == "urine"); at = n
            if r is None and not wordy and stop == j:  # a card: the number stands under the name
                for m in range(n + 1, min(len(L), n + 3)):
                    z = mine(m)
                    if not z: continue
                    if any(x - 12 <= L[m][a].x0 < right for a, _, _ in A[m][2]) or min(w.top for w in z) - l[i].bottom > h * 2.6: break
                    first = next((w for w in z if w.t.lower().strip(":") != "value"), None)
                    if first and (NUMBER.match(bare(first.t)) or SIGN.match(first.t)) and (c := reading(z, False)) and (c[1] or c[2]): r, at = c, m; break
            if r is None: continue
            vw, unit, rt, flag, unsure = r
            if not re.search(r"\d", rt) and not wordy: rt = below(L, A, at, x, right, mine)
            elif re.search(r"\b(fe)?males?\b", rt, re.I) and at + 1 < len(L) and not A[at + 1][2] and re.match(r"^\(?(fe)?males?\b", text(L[at + 1]), re.I): rt += " " + text(mine(at + 1))
            if not wordy and not unit and not re.search(r"\d", rt) and BY[key]["unit"]: continue  # a stray number beside a word
            if wordy and spec != "urine": continue
            k = known(clean_name(text(l[i:j])), spec, unit)
            if not k: continue
            box = l[i:stop] + vw
            out.append(Row(name=clean_name(text(l[i:j])), value=parse_value([Word(bare(w.t) or w.t, w.x0, w.x1, w.top, w.bottom, w.conf) for w in vw]), unit=unit, range_text=rt, flag=flag, section=sec, specimen=spec, page=page, source=source, layout="name", unsure=unsure,
                           box=[min(w.x0 for w in box), min(w.top for w in box), max(w.x1 for w in box), max(w.bottom for w in box)], value_box=[vw[0].x0, min(w.top for w in vw), vw[-1].x1, max(w.bottom for w in vw)], conf=min(w.conf for w in vw)))
    return out

def below(L, A, at, x, right, mine) -> str:
    """The range printed under the result: after words such as "Bio. Ref. Interval", until the next test or the next note."""
    got = []; on = False
    for m in range(at + 1, min(len(L), at + 10)):
        ws = mine(m); t = text(ws).translate(MATHS)
        if not t: continue
        if any(x - 12 <= L[m][a].x0 < right and reading(L[m][b:], BY[k]["kind"] == "words") for a, b, k in A[m][2]): break
        if lab := LABEL.search(t):
            on = True; rest = t[lab.end():].strip(" :-.")
            if re.search(r"\d", rest): got.append(rest)
            continue
        if not on:
            if STOP.match(t) and not re.match(r"^method", t, re.I): break
            continue
        if STOP.match(t) or not re.search(r"\d", t) or len(ws) > 16 or not (RANGELIKE.search(t) or BANDS.search(t)): break
        got.append(t)
        if len(got) > 6: break
    return " ".join(got)

def complete(rows: list[Row], pages: list[tuple]) -> list[Row]:
    """Add what the table reader missed. What it read stays; a missing range, unit or flag on the same result is filled in."""
    have: dict[str, list[Row]] = {}
    for r in rows:
        if k := known(r.name, r.specimen, r.unit): have.setdefault(k, []).append(r)
    extra = []
    for page, ws, source, st, headed in pages:
        for r in find_rows(ws, page, source, st):
            k = known(r.name, r.specimen, r.unit); same = [o for o in have.get(k, []) if o.value]
            if not same: extra.append(r); continue
            for o in same:
                line = o.page == r.page and abs(o.value_box[1] - r.value_box[1]) < 4
                if line and o.value == r.value:
                    if not re.search(r"\d|[a-z]{3}", o.range_text, re.I): o.range_text = r.range_text
                    if not o.unit: o.unit = r.unit
                    if not o.flag: o.flag = r.flag
                elif line and not headed and o.value_box[0] != r.value_box[0]: o.unsure = True  # two ways of reading gave two numbers
    lost = {id(o) for k in {known(r.name, r.specimen, r.unit) for r in extra} for o in have.get(k, [])}  # an unread row that is now read
    return [r for r in rows if id(r) not in lost] + extra
