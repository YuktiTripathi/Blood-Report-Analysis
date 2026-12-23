"""Results only, for a short time. The uploaded file is never written to disk by us, and is forgotten once it has been read."""
from __future__ import annotations
import json, os, secrets, sqlite3, threading, time
from pathlib import Path

PATH = Path(os.getenv("REPORT_DB", Path(__file__).parent.parent / "var" / "reports.db")); HOURS = float(os.getenv("REPORT_HOURS", "24")); LOCK = threading.RLock()
def db():
    PATH.parent.mkdir(parents=True, exist_ok=True); c = sqlite3.connect(PATH, timeout=20)
    c.executescript("create table if not exists reports(id text primary key, made real, body text); create table if not exists pics(id text, row text, png blob); create table if not exists names(name text, specimen text, unit text, suggestion text, times integer, primary key(name, specimen, unit));"); return c
def new_id() -> str: return secrets.token_urlsafe(18)
def save(id_: str, body: dict):
    with LOCK, db() as c: c.execute("insert into reports values(?,?,?) on conflict(id) do update set body=excluded.body", (id_, time.time(), json.dumps(body, ensure_ascii=False)))
def load(id_: str) -> dict | None:
    with LOCK, db() as c: r = c.execute("select body from reports where id=? and made>?", (id_, time.time() - HOURS * 3600)).fetchone()
    return json.loads(r[0]) if r else None
def forget(id_: str):
    with LOCK, db() as c: c.execute("delete from reports where id=?", (id_,)); c.execute("delete from pics where id=?", (id_,))
def sweep():
    with LOCK, db() as c: c.execute("delete from reports where made<=?", (time.time() - HOURS * 3600,)); c.execute("delete from pics where id not in (select id from reports)")
def save_pics(id_, pics: dict):
    with LOCK, db() as c: c.executemany("insert into pics values(?,?,?)", [(id_, k, v) for k, v in pics.items()])
def pic(id_, row) -> bytes | None:
    with LOCK, db() as c: r = c.execute("select png from pics where id=? and row=?", (id_, row)).fetchone()
    return r[0] if r else None
def review(rows: list[dict]):
    """Names we did not know, with no value and no person attached, waiting for someone to approve a match."""
    with LOCK, db() as c: c.executemany("insert into names values(:name,:specimen,:unit,:suggestion,1) on conflict(name,specimen,unit) do update set times=times+1", rows)
def queue() -> list[tuple]:
    with LOCK, db() as c: return c.execute("select name,specimen,unit,suggestion,times from names order by times desc, name").fetchall()
def done(name, specimen):
    with LOCK, db() as c: c.execute("delete from names where name=? and specimen=?", (name, specimen))
