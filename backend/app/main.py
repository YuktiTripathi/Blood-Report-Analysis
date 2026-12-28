"""The API, and the page. One file goes in, checked results come out."""
from __future__ import annotations
import json, logging, re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Lock
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from . import advice, explain, rules, store, summary_pdf
from .normalise import DATA, REG, combine
from .read import NotReadable, read_file

app = FastAPI(title="Blood report analysis"); POOL = ThreadPoolExecutor(2); MB = 20; WEB = Path(__file__).parents[2] / "web"; log = logging.getLogger("bloodboard")
WHY = {"password": "This PDF has a password. Open it with the password your lab sent, save a copy without it, and upload that copy.", "damaged": "This PDF could not be opened. Try downloading it from your lab again.", "too_long": "This PDF has more than 60 pages. Please upload only the lab report.", "type": "Choose a PDF, or a clear photo of the report.", "empty": "We could not find lab results in this file. If it is a photo, take it in good light with the page flat."}

def analyse(data: bytes, progress=lambda a, b: None) -> tuple[dict, dict, list]:
    d = read_file(data, progress); found, unknown, review = combine(d["rows"], d["sex"])
    if not found: raise NotReadable("empty")
    pics = {m["key"]: d["pics"][id(m["_row"])] for m in found if id(m["_row"]) in d["pics"]}
    for m in found: del m["_row"]
    return {"pages": d["pages"], "text_pages": d["text_pages"], "picture_pages": d["picture_pages"], "used_pages": len({p for m in found for p in m["seen_on_pages"]}), "found": found, "unknown": unknown}, pics, review

def view(id_: str, b: dict) -> dict:
    if b["state"] != "ready": return {"id": id_, **{k: b[k] for k in ("state", "done", "total", "message") if k in b}}
    j = rules.judge(b["found"], b["unknown"]); return {"id": id_, "state": "ready", **{k: b[k] for k in ("pages", "text_pages", "picture_pages", "used_pages")}, **j, "advice": advice.advise(j), "model": bool(explain.URL), "asked": b.get("asked", 0), "free_questions": explain.FREE}

def work(id_: str, data: bytes):
    try:
        last = [0]
        def tell(a, b):
            if a == b or a - last[0] >= 2: last[0] = a; store.save(id_, {"state": "reading", "done": a, "total": b})
        body, pics, review = analyse(data, tell); judged = rules.judge(body["found"], body["unknown"])
        store.save_pics(id_, {k: v for k, v in pics.items() if k in judged["ask"]}); store.review(review); store.save(id_, {"state": "ready", **body})
    except NotReadable as e: store.save(id_, {"state": "failed", "message": WHY.get(str(e), WHY["damaged"])})
    except Exception as e: log.error("reading failed: %s", type(e).__name__); store.save(id_, {"state": "failed", "message": WHY["damaged"]})  # the error text may hold report content, so it is not logged

def get(id_: str) -> dict:
    b = store.load(id_)
    if not b: raise HTTPException(404, "This report is no longer here. Results are kept for a short time only.")
    return b
def ready(id_: str) -> dict:
    b = get(id_)
    if b["state"] != "ready": raise HTTPException(409, "This report is still being read.")
    return b

@app.post("/api/reports", status_code=202)
async def upload(file: UploadFile = File(...)):
    data = await file.read(MB * 1024 * 1024 + 1)
    if len(data) > MB * 1024 * 1024: raise HTTPException(413, f"This file is larger than {MB} MB.")
    if not data: raise HTTPException(400, "This file is empty.")
    store.sweep(); id_ = store.new_id(); store.save(id_, {"state": "reading", "done": 0, "total": 0}); POOL.submit(work, id_, data); return {"id": id_, "state": "reading"}
@app.get("/api/reports/{id_}")
def report(id_: str): return view(id_, get(id_))
@app.delete("/api/reports/{id_}", status_code=204)
def delete(id_: str): store.forget(id_)

class Check(BaseModel):
    key: str; value: str | None = Field(None, max_length=20); sure: bool = False
@app.post("/api/reports/{id_}/check")
def check(id_: str, c: Check):
    b = ready(id_)
    if c.key not in {m["key"] for m in b["found"]}: raise HTTPException(404, "That result is not in this report.")
    rules.judge(b["found"], b["unknown"])
    try: rules.confirm(b["found"], c.key, c.value, c.sure)
    except ValueError as e: raise HTTPException(422, str(e))
    store.save(id_, b); return view(id_, b)
@app.get("/api/reports/{id_}/row/{key}.png")
def row(id_: str, key: str):
    get(id_); p = store.pic(id_, key)
    if not p: raise HTTPException(404)
    return Response(p, media_type="image/png", headers={"Cache-Control": "no-store"})

class Answers(BaseModel): answers: dict[str, str] = Field(default_factory=dict, max_length=20)
def sample(key: str) -> dict:
    for r in json.loads(re.search(r"const REPORTS = (.*);", (WEB / "samples.js").read_text("utf8"), re.S)[1]):
        if r["key"] == key: return r["view"]
    raise HTTPException(404, "There is no such sample.")
@app.post("/api/reports/{id_}/advice")
def more_advice(id_: str, a: Answers):
    """The thali and plan again, with a few lifestyle answers. The answers are used once and not saved."""
    b = ready(id_); return advice.advise(rules.judge(b["found"], b["unknown"]), a.answers)
@app.post("/api/samples/{key}/advice")
def sample_advice(key: str, a: Answers): return advice.advise(sample(key), a.answers)

class Question(BaseModel):
    question: str = Field(min_length=1, max_length=400); consent: bool = False  # the person said yes to "Can I read your report?"
ASKING = Lock()
@app.post("/api/reports/{id_}/ask")
def ask(id_: str, q: Question):
    b = ready(id_); v = view(id_, b); left = max(0, explain.FREE - v["asked"])
    if explain.EMERGENCY.search(q.question): return {"mode": "rules", "why": "emergency", "counts": False, "left": left}  # always answered, never counted
    if not q.consent: return {"mode": "consent", "counts": False, "left": left}
    if not left: return {"mode": "limit", "counts": False, "left": 0}
    counts = explain.understood(v, q.question)
    if counts:
        with ASKING:  # two quick taps must not both be the last free question
            b = ready(id_); n = b.get("asked", 0)
            if n >= explain.FREE: return {"mode": "limit", "counts": False, "left": 0}
            b["asked"] = n + 1; store.save(id_, b); left = explain.FREE - n - 1
    return {**(explain.ask(v, q.question) if counts else {"mode": "rules", "why": "not understood"}), "counts": counts, "left": left}
@app.get("/api/reports/{id_}/summary.pdf")
def pdf(id_: str): return Response(summary_pdf.make(view(id_, ready(id_))), media_type="application/pdf", headers={"Content-Disposition": 'attachment; filename="bloodboard-summary.pdf"', "Cache-Control": "no-store"})

# The page uses the same registry and library as the engine, so the two can never drift apart
JS = "// Made by the server from backend/app/data\n"
@app.get("/registry.js")
def registry_js(): return Response(JS + "const TESTS = " + json.dumps([{k: r.get(k) for k in ("key", "name", "short", "system", "specimen", "kind", "names")} for r in REG], ensure_ascii=False) + ";", media_type="text/javascript")
@app.get("/library.js")
def library_js(): return Response(JS + "const C = " + json.dumps(explain.LIB, ensure_ascii=False) + ";", media_type="text/javascript")
if WEB.exists(): app.mount("/", StaticFiles(directory=WEB, html=True))
