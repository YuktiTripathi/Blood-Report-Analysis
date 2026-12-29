import json, time
from pathlib import Path
from fastapi.testclient import TestClient
import pytest
from app import store
from tests.make import pdf
@pytest.fixture
def web(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "PATH", tmp_path / "t.db"); from app.main import app; return TestClient(app)
def send(web, data, name="r.pdf"):
    r = web.post("/api/reports", files={"file": (name, data)}); assert r.status_code == 202; i = r.json()["id"]
    for _ in range(200):
        v = web.get(f"/api/reports/{i}").json()
        if v["state"] != "reading": return i, v
        time.sleep(.05)
def test_whole_journey(web):
    i, v = send(web, pdf([("Haemoglobin", "10.1", "g/dL", "12 - 15"), ("HbA1c", "49", "%", "4.0 - 5.6"), ("Urea", "20", "mg/dL", "15 - 40")], [40, 230, 300, 380], ["Test Name", "Result", "Unit", "Range"])); assert v["state"] == "ready" and v["ask"] == ["hba1c"]
    assert web.post(f"/api/reports/{i}/check", json={"key": "hba1c", "value": "abc"}).status_code == 422
    assert web.post(f"/api/reports/{i}/check", json={"key": "hba1c", "value": "4.9"}).json()["ask"] == []
    p = web.get(f"/api/reports/{i}/summary.pdf"); assert p.content[:4] == b"%PDF"; assert web.post(f"/api/reports/{i}/ask", json={"question": "hello", "consent": True}).json()["mode"] == "rules"
    assert b"TEST PERSON" not in store.PATH.read_bytes()
    assert web.delete(f"/api/reports/{i}").status_code == 204 and web.get(f"/api/reports/{i}").status_code == 404
def test_bad_files(web):
    assert send(web, b"hello", "a.txt")[1]["state"] == "failed"; assert send(web, b"%PDF-1.4 broken")[1]["state"] == "failed"; assert "lab results" in send(web, pdf([], []))[1]["message"]; assert web.post("/api/reports", files={"file": ("a.pdf", b"")}).status_code == 400
def test_reports_expire(web, monkeypatch):
    i, _ = send(web, pdf([("Urea", "20", "mg/dL", "15 - 40")] * 1, [40, 230, 300, 380], ["Test Name", "Result", "Unit", "Range"])); monkeypatch.setattr(store, "HOURS", 0); assert web.get(f"/api/reports/{i}").status_code == 404
def test_page_uses_the_same_data_as_the_engine():
    """web/ keeps its own copy, so it can be moved into another Next.js project. The copies must not drift."""
    from app.explain import LIB
    from app.normalise import DATA, REG
    copy = Path(__file__).parents[2] / "web/components/bloodboard/data"; read = lambda p: json.loads(p.read_text("utf8")); msg = "run: cd web && npm run sync"
    assert [r["key"] for r in read(copy / "registry.json")] == [r["key"] for r in REG] and all(r["names"] == REG[i]["names"] for i, r in enumerate(read(copy / "registry.json"))), msg
    assert read(copy / "library.json") == LIB and read(copy / "samples.json") == read(DATA / "samples.json"), msg
def test_chai_is_said_once():
    """When the thali already says to keep chai away from meals, the list below does not repeat it."""
    t = __import__("app.main", fromlist=["sample"]).sample("a")["advice"]["thali"]["veg"]
    drink = next(b for b in t["bowls"] if b["id"] == "drink")["pick"]; assert drink["icon"] == "chai" and drink["with"] and not any("Chai" in g["name"] for g in t["go_easy"])

CHAT = [("Haemoglobin", "10.1", "g/dL", "12 - 15"), ("Vitamin B12", "150", "pg/mL", "211 - 911"), ("Urea", "20", "mg/dL", "15 - 40")]
def test_five_free_questions(web):
    i, v = send(web, pdf(CHAT, [40, 230, 300, 380], ["Test Name", "Result", "Unit", "Range"])); assert v["free_questions"] == 5 and v["asked"] == 0
    ask = lambda q, ok=True: web.post(f"/api/reports/{i}/ask", json={"question": q, "consent": ok}).json()
    assert ask("what about iron", False)["mode"] == "consent"; assert ask("I have chest pain", False)["why"] == "emergency"; assert ask("banana rocket")["counts"] is False  # none of these use up a question
    assert [ask(q)["left"] for q in ("what is my haemoglobin", "b12?", "what should I eat", "is this urgent", "what about iron")] == [4, 3, 2, 1, 0]
    assert ask("what about urea")["mode"] == "limit" and ask("chest pain")["mode"] == "rules" and web.get(f"/api/reports/{i}").json()["asked"] == 5  # an emergency is answered even after the limit
def test_lifestyle_answers_change_the_advice_and_are_not_saved(web):
    i, v = send(web, pdf(CHAT + [("LDL Cholesterol", "152", "mg/dL", "0 - 100")], [40, 230, 300, 380], ["Test Name", "Result", "Unit", "Range"])); a = web.post(f"/api/reports/{i}/advice", json={"answers": {"junk": "high", "move": "<b>"}}).json()
    said = lambda x: any(g["said"] for g in x["thali"]["veg"]["go_easy"])
    assert said(a) and not said(v["advice"]); assert b"junk" not in store.PATH.read_bytes()
    assert web.post("/api/samples/a/advice", json={"answers": {}}).json()["goals"] and web.post("/api/samples/zz/advice", json={"answers": {}}).status_code == 404
def test_samples_match_the_engine():
    from app import advice; from app.main import sample
    for k in "ab": assert sample(k)["advice"] == advice.advise(sample(k)), "run tools/make_samples.py again"
