import time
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
    p = web.get(f"/api/reports/{i}/summary.pdf"); assert p.content[:4] == b"%PDF"; assert web.post(f"/api/reports/{i}/ask", json={"question": "hello"}).json()["mode"] == "rules"
    assert b"TEST PERSON" not in store.PATH.read_bytes()
    assert web.delete(f"/api/reports/{i}").status_code == 204 and web.get(f"/api/reports/{i}").status_code == 404
def test_bad_files(web):
    assert send(web, b"hello", "a.txt")[1]["state"] == "failed"; assert send(web, b"%PDF-1.4 broken")[1]["state"] == "failed"; assert "lab results" in send(web, pdf([], []))[1]["message"]; assert web.post("/api/reports", files={"file": ("a.pdf", b"")}).status_code == 400
def test_reports_expire(web, monkeypatch):
    i, _ = send(web, pdf([("Urea", "20", "mg/dL", "15 - 40")] * 1, [40, 230, 300, 380], ["Test Name", "Result", "Unit", "Range"])); monkeypatch.setattr(store, "HOURS", 0); assert web.get(f"/api/reports/{i}").status_code == 404
def test_page_data_comes_from_the_engine(web): assert "const TESTS" in web.get("/registry.js").text and "const C" in web.get("/library.js").text and web.get("/").status_code == 200
