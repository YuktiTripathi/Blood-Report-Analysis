"""Step 1 and 2. Open the file. Text pages give exact words; picture pages go to the picture reader. Both keep positions."""
from __future__ import annotations
import io, re, subprocess, tempfile, os
from concurrent.futures import ThreadPoolExecutor
import pdfplumber, pypdfium2
from PIL import Image, ImageOps
from .find import complete
from .rows import HEAD, Word, header_of, lines_of, rows_of, infer_columns, free_rows, Row

MAX_PAGES, DPI = 60, 300
class NotReadable(Exception): ...

def tess(img: Image.Image, psm: int, extra=()) -> list[list[str]]:
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, "p.png"); img.save(p, compress_level=1)
        r = subprocess.run(["tesseract", p, "-", "--oem", "1", "--psm", str(psm), "--dpi", str(DPI), *extra, "tsv"], capture_output=True, text=True, timeout=120, env={**os.environ, "OMP_THREAD_LIMIT": "1"})
    return [l.split("\t") for l in r.stdout.splitlines()[1:]]

def straighten(img: Image.Image) -> Image.Image:
    """Photos are rarely level. Find the small turn that makes the lines of text sharpest."""
    s = img.resize((700, max(1, int(img.height * 700 / img.width))), Image.BILINEAR); s = ImageOps.autocontrast(s)
    def sharp(a):
        v = list(s.rotate(a, fillcolor=255, resample=Image.BILINEAR).resize((1, s.height), Image.BOX).getdata()); return sum((x - y) ** 2 for x, y in zip(v, v[1:]))
    best = max([x / 2 for x in range(-12, 13)], key=sharp); best = max([best + x / 8 for x in range(-3, 4)], key=sharp)
    return img.rotate(best, expand=True, fillcolor=255, resample=Image.BICUBIC) if abs(best) > .2 and sharp(best) > sharp(0) * 1.15 else img

def ocr_words(img: Image.Image) -> list[Word]:
    k = 72 / DPI; out = []
    for c in tess(img, 6):
        if len(c) == 12 and c[11].strip() and float(c[10]) >= 0:
            x, y, w, h = map(int, c[6:10])
            if h < 90: out.append(Word(c[11].strip(), x * k, (x + w) * k, y * k, (y + h) * k, float(c[10])))
    return out

def reread(img: Image.Image, r: Row) -> list[str]:
    """Look at the value again on its own, bigger, twice, reading digits only. Readings must agree before we trust a picture."""
    if (r.value and not re.search(r"\d", r.value)) or not r.value_box: return []
    k = DPI / 72; x0, t, x1, b = r.value_box; out = []; x1 = min(x1 + 5, x1 + r.room * .5)  # never into the next word: the edge of an "m" looks like a 1
    c = img.crop((max(0, int((x0 - 4) * k)), max(0, int((t - 3) * k)), int(x1 * k), int((b + 3) * k)))
    for size, psm, pad in ((2, 7, 40), (3, 8, 60), (1.5, 6, 60)):
        z = ImageOps.expand(ImageOps.autocontrast(c.resize((int(c.width * size), int(c.height * size)), Image.LANCZOS)), pad, 255)
        v = "".join(w[11].strip() for w in tess(z, psm, ("-c", "tessedit_char_whitelist=0123456789.<>")) if len(w) == 12 and w[11].strip()).strip(".")
        if re.match(r"^[<>]?\d+(\.\d+)?$", v): out.append(v)
    return out

def crop(img, r: Row) -> bytes:
    k = DPI / 72; x0, t, x1, b = r.box; x1 = min(x1, (r.value_box or r.box)[2] + 80); c = img.crop((max(0, int((x0 - 8) * k)), max(0, int((t - 6) * k)), min(img.width, int((x1 + 8) * k)), int((b + 6) * k))); f = io.BytesIO(); c.thumbnail((1400, 240)); c.save(f, "PNG"); return f.getvalue()

RANGE_BY_SEX = re.compile(r"\b(?:fe)?males?\b\s*[:=-]?\s*(?:[<>]|\d+\.?\d*\s*(?:-|to)\s*\d)", re.I)
DOCTOR = re.compile(r"\b(?:dr|ref|refer\w*|doctor|mbbs|md|path\w*|consult\w*)\b", re.I)
SEX = [re.compile(p, re.I) for p in (
    r"\b(?:sex|gender)\b.{0,40}?\b(female|male|f|m)\b",                                                                 # Sex: Female
    r"\b\d{1,3}\s*(?:y(?:ea)?rs?\b|y\b)[^a-z]{0,12}(?:\d+\s*(?:m|d)[a-z]*[^a-z]{1,6}){0,2}(female|male|f|m)\b",         # 34 Y/F
    r"\b\d{1,3}\s*/\s*(female|male|f|m)\b(?!/)", r"\b(female|male|f|m)\s*[/,|]\s*\d{1,3}\s*(?:y|$)", r"\b(female|male)\b")]
def sex_of(lines: list[str]) -> str | None:
    """The sex printed for the patient. Lines that print a range for each sex are left out, and so is the doctor's name.
    The page has the same rules for its samples (sexIn), so change both together."""
    l = [z for z in lines if not RANGE_BY_SEX.search(z)]
    for r in SEX:
        for z in l:
            if m := r.search(z): return "female" if m[1][0].lower() == "f" else "male"
    names = " ".join([z for z in l if not DOCTOR.search(z)][:14])
    if re.search(r"\b(?:mrs|ms|miss|smt|kumari)\b", names, re.I): return "female"
    return "male" if re.search(r"\b(?:mr|shri)\b", names, re.I) else None

def halves(ws: list[Word]):
    """Two tables side by side are read one after the other."""
    for l in lines_of(ws):
        for k in range(2, len(l) - 1):
            if len(l) >= 6 and l[k].x0 > 200 and l[k].x0 - l[k - 1].x1 > 12 and re.match(HEAD["name"], l[k].t, re.I) and header_of(l[:k]) and header_of(l[k:]): x = l[k].x0 - 6; return [w for w in ws if w.x0 < x], [w for w in ws if w.x0 >= x]
    return ws, None

def read_file(data: bytes, progress=lambda a, b: None) -> dict:
    """Returns rows, page counts, sex and age (needed to pick a printed range), and small row pictures for picture pages."""
    imgs: dict[int, Image.Image] = {}; texts: dict[int, list[Word]] = {}
    if data[:4] == b"%PDF":
        try: pdf = pdfplumber.open(io.BytesIO(data)); n = len(pdf.pages)
        except Exception as e: raise NotReadable("password" if "assword" in repr(e) else "damaged")
        if n > MAX_PAGES: raise NotReadable("too_long")
        doc = pypdfium2.PdfDocument(data)
        for i, p in enumerate(pdf.pages):
            try: ws = [Word(w["text"].replace("Â", ""), w["x0"], w["x1"], w["top"], w["bottom"]) for w in p.dedupe_chars().extract_words(x_tolerance=1.6, keep_blank_chars=False)]
            except Exception: ws = []
            if len(ws) >= 25 and sum("(cid:" in w.t for w in ws) * 5 < len(ws): texts[i + 1] = ws
            elif p.images or len(p.curves) > 50 or ws and "(cid:" in " ".join(w.t for w in ws): imgs[i + 1] = doc[i].render(scale=DPI / 72).to_pil().convert("L")
            p.close()
    else:
        try: im = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("L")
        except Exception: raise NotReadable("type")
        im = straighten(im); s = 2480 / im.width; imgs[1] = im.resize((2480, int(im.height * s)), Image.LANCZOS) if s > 1.05 or s < .6 else im; n = 1
    done = [0]; total = len(texts) + len(imgs)
    def tick(): done[0] += 1; progress(done[0], total)
    seen = {}
    def one(i): seen[i] = ocr_words(imgs[i]); tick()
    with ThreadPoolExecutor(max(1, os.cpu_count() or 1)) as ex: list(ex.map(one, imgs))
    rows, carry, who, cols, todo, pages = [], None, {"sex": None, "age": None}, [], [], []
    for i in range(1, n + 1):
        ws, src = (texts[i], "text") if i in texts else (seen.get(i), "ocr")
        if not ws: continue
        if src == "text": tick()
        t = " ".join(w.t for w in ws)
        if not who["sex"] and i <= 3: who["sex"] = sex_of([" ".join(w.t for w in l) for l in lines_of(ws)[:40]])
        if not who["age"] and (m := re.search(r"\b(\d{1,3})\s*(?:/|y(?:ea)?rs?|years)\b", t[:900], re.I)) and 0 < int(m[1]) < 110: who["age"] = int(m[1])
        before = dict(carry or {"sec": "", "spec": "blood", "col": None}); left, right = halves(ws); r, carry = rows_of(left, i, src, carry); rows += r
        if right: r2, _ = rows_of(right, i, src, dict(before)); r = r + r2; rows += r2
        pages.append((i, ws, src, before, bool(carry.get("seen_header"))))
        if carry.get("seen_header"): cols.append(carry["col"])
        elif not r and re.search(r"\d", t): todo.append((i, ws, src, dict(carry)))
    # A page whose heading could not be read often shares its columns with another page of the same report
    for i, ws, src, c in todo:
        guess = infer_columns(ws)
        if not guess: rows += free_rows(ws, i, src, c); continue
        guess = next((k for k in cols if abs(k["value"][0] - guess["value"][0]) < 30 and abs(k["range"][0] - guess["range"][0]) < 40), guess); r, _ = rows_of(ws, i, src, c, force=guess); rows += r if len(r) >= 3 else free_rows(ws, i, src, c)
    rows = complete(rows, pages); rows.sort(key=lambda r: r.page)
    o = [r for r in rows if r.source == "ocr"]
    for r in o:
        if r.value_box: r.room = max(0, min((w.x0 - r.value_box[2] for w in seen[r.page] if w.x0 > r.value_box[2] - 1 and abs(w.cy - (r.value_box[1] + r.value_box[3]) / 2) < 6), default=10))
    with ThreadPoolExecutor(max(1, os.cpu_count() or 1)) as ex:
        for r, z in zip(o, ex.map(lambda r: reread(imgs[r.page], r), o)): r.reread = z
    pics = {id(r): crop(imgs[r.page], r) for r in o if r.layout != "card"}
    return {"rows": rows, "pages": n, "text_pages": len(texts), "picture_pages": len(imgs), "pics": pics, **who}
