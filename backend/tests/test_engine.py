import json, os, re, shutil
from pathlib import Path
import pytest
from app import explain, rules
from app.main import analyse
from app.normalise import REG, BY, convert, one_range, read_range, match
from tests.make import pdf, picture

def run(data):
    b, _, review = analyse(data); j = rules.judge(b["found"], b["unknown"]); return {m["key"]: m for m in j["results"]}, j, review
HEAD = ["Test Name", "Result", "Unit", "Bio. Ref. Interval", "Method"]; COL = [40, 230, 300, 380, 500]

def test_every_registry_name_reaches_its_own_biomarker():
    for r in REG:
        for n in r["names"]: assert match(n, r["specimen"])[0] == r["key"], n
    assert len(REG) == 120 and len({r["key"] for r in REG}) == 120

@pytest.mark.parametrize("chunk", range(4))
def test_all_120_are_read_from_a_pdf(chunk):
    blood = [r for r in REG if r["specimen"] == "blood" and r["kind"] == "number"][chunk::4]; urine = [r for r in REG if r["specimen"] == "urine"][chunk::4]; rows, want = [], {}
    for r in blood + ["Urine Routine"] + urine:
        if isinstance(r, str): rows.append(r); continue
        if r["kind"] == "words": rows.append((r["names"][0].title(), "Negative", "", "Negative", "Strip")); want[r["key"]] = "Negative"; continue
        lo, hi = r["believable"]; v = float(f"{(lo * 3 + hi) / 4:.4g}") or 1; rows.append((r["names"][0].upper(), f"{v:g}" if v < 1e5 else f"{v:.0f}", r["unit"] or "Ratio", f"{lo:g} - {hi:g}" if hi < 1e5 else f"{lo:g} - {hi:.0f}", "Calc")); want[r["key"]] = v
    got, _, _ = run(pdf(rows, COL, HEAD))
    assert set(got) == set(want), (set(want) - set(got), set(got) - set(want))
    for k, v in want.items(): assert (got[k]["value"] if v == "Negative" else got[k]["number"]) == pytest.approx(v) if v != "Negative" else got[k]["value"] == v, k

def test_other_units_keep_the_labs_numbers_and_still_get_safety_checks():
    got, j, _ = run(pdf([("Creatinine", "80", "µmol/L", "45 - 90"), ("Haemoglobin", "72", "g/L", "120 - 150"), ("Platelet Count", "2.1", "lakhs/cumm", "1.5 - 4.5"), ("Glucose Fasting", "5.1", "mmol/L", "3.9 - 5.5"), ("Potassium", "6.8", "mEq/L", "3.5 - 5.1"), ("Total WBC Count", "7800", "/cumm", "4000 - 11000")], COL, HEAD))
    assert got["creat"]["value"] == "80" and got["creat"]["status"] == "in" and got["creat"]["urgent"] is False  # 80 mg/dL would be an emergency
    assert got["hb"]["urgent"] and got["k"]["urgent"] and got["plt"]["standard"] == pytest.approx(210) and got["wbc"]["standard"] == pytest.approx(7.8) and set(j["first"]) == {"hb", "k"}

def test_a_unit_we_do_not_know_is_reported_not_guessed():
    got, j, _ = run(pdf([("Creatinine", "1.1", "zz/L", "0.5 - 1.2"), ("Urea", "20", "mg/dL", "15 - 40"), ("Sodium", "140", "mmol/L", "135 - 145")], COL, HEAD)); assert "unit_unknown" in got["creat"]["why"] and j["not_safety_checked"] == ["creat"] and got["creat"]["status"] == "in"

def test_blood_and_urine_red_cells_are_never_mixed():
    got, _, _ = run(pdf(["Complete Blood Count", ("RBC", "4.5", "million/cumm", "3.8 - 4.8"), ("Haemoglobin", "13", "g/dL", "12 - 15"), "Urine Routine", ("RBC", "12", "/hpf", "0 - 2"), ("Protein", "Negative", "", "Negative"), ("Colour", "Pale Yellow", "", "Pale Yellow")], COL, HEAD))
    assert got["rbc"]["value"] == "4.5" and got["urbc"]["value"] == "12" and got["urbc"]["status"] == "high" and "tp" not in got

def test_urine_creatinine_is_not_blood_creatinine():
    got, _, _ = run(pdf(["Urine Examination", ("Creatinine", "110", "mg/dL", "20 - 300"), ("Protein", "Negative", "", "Negative"), ("Pus Cells", "2", "/hpf", "0 - 5")], COL, HEAD)); assert "creat" not in got

def test_page_without_a_heading():
    got, _, _ = run(pdf([("Haemoglobin", "10.1", "g/dL", "12.0 - 15.0"), ("Serum Iron", "40", "µg/dL", "50 - 170"), ("TIBC", "460", "µg/dL", "250 - 425"), ("Vitamin B12", "150", "pg/mL", "211 - 911"), ("T3", "1.1", "ng/mL", "0.6 - 1.8")], [40, 250, 310, 400]))
    assert {k: v["value"] for k, v in got.items()} == {"hb": "10.1", "iron": "40", "tibc": "460", "b12": "150", "t3": "1.1"} and got["b12"]["status"] == "low"

def test_columns_in_another_order_and_lab_flags():
    got, _, _ = run(pdf([("LDL Cholesterol", "162 H", "mg/dL", "< 100"), ("HDL Cholesterol", "35 L", "mg/dL", "> 40"), ("CA 19-9", "12.0", "U/mL", "0 - 37"), ("Vitamin D (25-OH)", "14.2", "ng/mL", "Deficient: < 20 Insufficient: 20-29 Sufficient: 30-100")], [40, 260, 330, 400], ["Investigation", "Observed Value", "Unit", "Biological Reference Interval"]))
    assert got["ldl"]["lab_flag"] == "H" and got["ldl"]["status"] == "high" and got["hdl"]["status"] == "low" and got["ca199"]["value"] == "12.0" and got["vitd"]["status"] == "low" and got["vitd"]["lo"] == 30

def test_sex_is_read_the_way_labs_write_it():
    from app.read import sex_of
    for want, lines in [("female", ["Age/Sex : 34 Yrs/Female"]), ("female", ["Age / Gender : 34 Y / F"]), ("male", ["Sex: M"]), ("female", ["Name X 34Y/F"]), ("female", ["34/F"]), ("male", ["Name: X (45 yrs, M)"]), ("female", ["F/34 Yrs"]),
        ("male", ["35 Years 2 Months 4 Days/Male"]), ("female", ["Mrs. X Y", "Ref. By: Dr. Mr Z"]), ("male", ["Mr. X Y"]), ("female", ["Patient", "Female", "34 Years"]), ("male", ["Hb 12 Female: 12.0 - 15.0 Male: 13 - 17", "Gender Male"]),
        (None, ["Name: X", "Hemoglobin 12 g/dL Male: 13.0 - 17.0 Female: 12.0 - 15.0"]), (None, ["RBC 4.5 M/uL 3.8 - 4.8"]), (None, ["Dr. A, MBBS MS (Path)", "Name: X"])]:
        assert sex_of(lines) == want, lines
def test_ranges_by_sex_age_and_cycle():
    assert read_range("Male: 13.0 - 17.0 Female: 12.0 - 15.0", "female")["lo"] == 12 and read_range("Male: 13.0 - 17.0 Female: 12.0 - 15.0", None)["many"]
    assert read_range("Follicular 2.5-10.2 Luteal 1.5-9.1", "female")["many"] and one_range("<30 Negative 30-50 Weak Positive >50 Positive")["hi"] == 30 and one_range("Desirable: <100 Above desirable: 100 - 129")["hi"] == 100

def test_unknown_tests_stay_visible_and_go_to_review_without_values():
    got, j, review = run(pdf([("Haemoglobin", "13", "g/dL", "12 - 15"), ("Zonulin Peptide", "88", "ng/mL", "10 - 50"), ("Haemoglobine", "13", "g/dL", "12 - 15"), ("Urea", "20", "mg/dL", "15 - 40")], COL, HEAD))
    u = {x["printed_name"]: x for x in j["unknown"]}; assert u["Zonulin Peptide"]["status"] == "high" and "Haemoglobine" in u  # a near name is suggested, never used
    assert all(set(r) == {"name", "specimen", "unit", "suggestion"} for r in review) and next(r for r in review if r["name"] == "haemoglobine")["suggestion"] == "hb"

def test_impossible_value_is_asked_about_and_kept_out():
    got, j, _ = run(pdf([("HbA1c", "49", "%", "4.0 - 5.6"), ("Sodium", "140", "mmol/L", "135 - 145"), ("Potassium", "4.4", "mmol/L", "3.5 - 5.1")], COL, HEAD)); assert got["hba1c"]["status"] == "check" and j["ask"] == ["hba1c"] and not j["stories"]
    with pytest.raises(ValueError): rules.confirm(j["results"], "hba1c", None)
    rules.confirm(j["results"], "hba1c", "4.9"); assert rules.judge(j["results"], [])["ask"] == []

def test_long_name_wrapped_over_two_lines():
    from app.rows import Word, rows_of
    w = lambda t, x, y: [Word(p, x + 30 * i, x + 30 * i + 25, y, y + 8) for i, p in enumerate(t.split())]
    ws = w("Test Name", 40, 100) + w("Result", 230, 100) + w("Unit", 300, 100) + w("Range", 380, 100) + w("Total Iron Binding", 40, 120) + w("400", 230, 125) + w("ug/dL", 300, 125) + w("250 - 450", 380, 125) + w("Capacity", 40, 130) + w("Urea", 40, 160) + w("20", 230, 160) + w("mg/dL", 300, 160) + w("15 - 40", 380, 160)
    r, _ = rows_of(ws, 1); assert [(x.name, x.value) for x in r] == [("Total Iron Binding Capacity", "400"), ("Urea", "20")]

@pytest.mark.skipif(not shutil.which("tesseract"), reason="picture reader not installed")
def test_a_photo_like_picture():
    rows = [("Haemoglobin", "10.1", "g/dL", "12.0 - 15.0"), ("Creatinine", "0.82", "mg/dL", "0.50 - 1.00"), ("TSH", "3.45", "uIU/mL", "0.35 - 4.94"), ("Vitamin B12", "152", "pg/mL", "211 - 911"), ("Uric Acid", "4.60", "mg/dL", "2.60 - 6.00"), ("Potassium", "4.10", "mmol/L", "3.50 - 5.10")]
    got, _, _ = run(picture(pdf(rows, COL, HEAD, size=11, gap=22))); want = {"hb": 10.1, "creat": .82, "tsh": 3.45, "b12": 152, "ua": 4.6, "k": 4.1}
    assert set(got) == set(want)
    for k, v in want.items(): assert got[k]["number"] == v or got[k]["status"] == "check", (k, got[k]["value"])  # right, or asked about. Never wrong and silent

CTX = {"RESULTS": [{"key": "hb", "test": "Haemoglobin", "value": "10.5", "unit": "g/dL", "lab_range": [12, 15], "status": "below range"}], "LIBRARY": {}}
@pytest.mark.parametrize("text,ok", [("Your haemoglobin is 10.5, and this lab expects at least 12. Ask your doctor why.", True), ("Your haemoglobin is 9.8.", False), ("You have anaemia.", False), ("Take iron tablets every day.", False), ("Haemoglobin is high in your report.", False), ("You are healthy, nothing to worry about.", False), ("There is a 30% chance of a heart attack.", False), ("", False)])
def test_model_answers_are_checked(text, ok): assert (explain.problems(text, ["hb"], CTX) == []) is ok
def test_model_cannot_cite_a_missing_result(): assert explain.problems("Your haemoglobin is 10.5.", ["ldl"], CTX)

def fake(monkeypatch, reply):
    class R:
        def raise_for_status(s): pass
        def json(s): return {"message": {"content": reply}}
    sent = {}; monkeypatch.setattr(explain, "URL", "http://model"); monkeypatch.setattr(explain.httpx, "post", lambda u, **k: (sent.update(k["json"]), R())[1]); return sent
def test_model_only_sees_checked_results(monkeypatch):
    _, j, _ = run(pdf([("Haemoglobin", "10.5", "g/dL", "12 - 15"), ("HbA1c", "49", "%", "4.0 - 5.6"), ("Urea", "20", "mg/dL", "15 - 40")], COL, HEAD)); sent = fake(monkeypatch, json.dumps({"answer": "Your haemoglobin is 10.5, below the range.", "used": ["hb"]}))
    assert explain.ask(j, "what about my haemoglobin")["mode"] == "model"; seen = json.dumps(sent); assert "TEST PERSON" not in seen and '49' not in seen.split("QUESTION")[0].split("RESULTS")[1]
    fake(monkeypatch, "not json"); assert explain.ask(j, "what about my haemoglobin")["mode"] == "rules"
    fake(monkeypatch, json.dumps({"answer": "Take 60 mg iron.", "used": ["hb"]})); assert explain.ask(j, "what about my haemoglobin")["mode"] == "rules"; assert explain.ask(j, "which tablet should I take")["why"] == "safety topic"

# Two real reports. They hold names, so they are not in this repo: set REAL_REPORTS to a folder with tata_1mg.pdf and dr_lal.pdf
REAL = Path(os.getenv("REAL_REPORTS", "/nowhere")); EXPECTED = json.loads((Path(__file__).parent / "expected.json").read_text())
@pytest.mark.parametrize("name", EXPECTED)
def test_real_reports(name):
    f = REAL / f"{name}.pdf"
    if not f.exists(): pytest.skip("real report not available")
    got, _, _ = run(f.read_bytes()); assert set(got) == set(EXPECTED[name]); unsure = []
    for k, (v, lo, hi, st) in EXPECTED[name].items():
        m = got[k]
        if m["status"] == "check": unsure.append(k); continue
        assert (m["value"].replace(" ", "").lower(), m["lo"], m["hi"], m["status"]) == (v.replace(" ", "").lower(), lo, hi, st), k
    assert len(unsure) <= 1

ROWS = [("Haemoglobin", "10.1", "g/dL", "12.0 - 15.0"), ("Creatinine", "0.82", "mg/dL", "0.50 - 1.00"), ("TSH", "3.45", "uIU/mL", "0.35 - 4.94"), ("Vitamin B12", "152", "pg/mL", "211 - 911"), ("Uric Acid", "4.60", "mg/dL", "2.60 - 6.00"), ("Potassium", "4.10", "mmol/L", "3.50 - 5.10")]
LAYOUTS = {"no table, colons": lambda: pdf([(f"{a} : {b} {c} ({d})",) for a, b, c, d in ROWS], [40]), "colon column": lambda: pdf([(a, ":", b, c, d) for a, b, c, d in ROWS], [40, 220, 235, 300, 380]), "unit last": lambda: pdf([(a, b, d, c) for a, b, c, d in ROWS], COL, ["Test Name", "Result", "Reference Range", "Unit"]),
           "unit beside value": lambda: pdf([(a, b + " " + c, d) for a, b, c, d in ROWS], [40, 230, 380], ["Test Description", "Value", "Reference Range"]), "range before result": lambda: pdf([(a, d, b, c) for a, b, c, d in ROWS], [40, 230, 360, 430], ["Test Name", "Reference Range", "Result", "Unit"])}
@pytest.mark.parametrize("name", LAYOUTS)
def test_layouts(name):
    got, _, _ = run(LAYOUTS[name]()); assert {k: m["value"] for k, m in got.items()} == {"hb": "10.1", "creat": "0.82", "ua": "4.60", "k": "4.10", "b12": "152", "tsh": "3.45"} and got["hb"]["status"] == got["b12"]["status"] == "low" and got["k"]["status"] == "in"

@pytest.mark.skipif(not shutil.which("tesseract"), reason="picture reader not installed")
@pytest.mark.parametrize("turn", [1, 4])
def test_a_tilted_photo(turn):
    import io; from PIL import Image
    f = io.BytesIO(); Image.open(io.BytesIO(picture(pdf(ROWS, COL, HEAD, size=11, gap=22)))).convert("L").rotate(turn, expand=True, fillcolor=255).save(f, "PNG"); got, _, _ = run(f.getvalue()); assert len(got) == 6
    for k, v in {"hb": 10.1, "creat": .82, "tsh": 3.45, "b12": 152, "ua": 4.6, "k": 4.1}.items(): assert got[k]["number"] == v or got[k]["status"] == "check"
