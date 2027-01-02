"""Any lab, not a list of labs. Made-up reports in many layouts, and the traps that could turn one test into another."""
import io, shutil
import pypdfium2, pytest
from app import rules
from app.main import analyse
from app.normalise import match, one_range, read_range
from app.read import NotReadable
from app.rows import Word, split_glued
from tests.labs import LABS, start

def judged(data): b, _, _ = analyse(data); j = rules.judge(b["found"], b["unknown"]); return {m["key"]: m for m in j["results"]}, j
def photo(data, dpi=200):
    d = pypdfium2.PdfDocument(data); im = [d[i].render(scale=dpi / 72).to_pil().convert("L") for i in range(len(d))]; f = io.BytesIO(); im[0].save(f, "PDF", save_all=True, append_images=im[1:], resolution=dpi); return f.getvalue()
def page(head, xs, rows):
    p = start([(x, h) for x, h in zip(xs, head)] if head else None)
    for r in rows: p.line((40, r)) if isinstance(r, str) else p.line(*zip(xs, r))
    return p.done()

@pytest.mark.parametrize("lab", LABS, ids=lambda f: f.__name__)
def test_every_layout_is_read_fully(lab):
    data, want, ranges = lab(); got, _ = judged(data); assert set(got) == set(want)
    for k, v in want.items(): assert got[k]["number"] == float(v) and got[k]["status"] != "check", k
    for k, r in ranges.items(): assert k == "hdl" or (got[k]["lo"], got[k]["hi"]) == r, k

@pytest.mark.skipif(not shutil.which("tesseract"), reason="picture reader not installed")
@pytest.mark.parametrize("lab", LABS, ids=lambda f: f.__name__)
def test_scans_are_right_or_asked_about(lab):
    data, want, ranges = lab(); got, _ = judged(photo(data)); assert len(got) >= len(want) * .9 and set(got) <= set(want)
    for k, m in got.items():
        if m["status"] == "check": continue
        assert m["number"] == float(want[k]), k
        if k in ranges and k != "hdl": assert (m["lo"], m["hi"]) in (ranges[k], (None, None)), k

def test_a_different_test_never_takes_a_known_name():
    for n in ("Testosterone (Free)", "TESTOSTERONE - FREE", "Free T3", "T4 (Free)", "Glucose (PP)", "Glucose Random", "Creatinine Clearance", "Vitamin D (1,25-Dihydroxy)", "PSA (Free)", "Haemoglobin F"): assert match(n, "blood")[0] is None, n
    assert match("RDW (SD)", "blood")[0] == "rdwg" and match("RED CELL DISTRIBUTION WIDTH (RDW-CV)", "blood")[0] == "rdw" and match("S.G.O.T.", "blood")[0] == "ast"
    xs = [40, 260, 330, 420]; rows = [("Testosterone (Free)", "8.2", "pg/mL", "4.5 - 25"), ("TESTOSTERONE - FREE", "9.1", "pg/mL", "4.5 - 25"), ("T4 (Free)", "1.2", "ng/dL", "0.9 - 1.7"), ("Haemoglobin", "13", "g/dL", "12 - 15")]
    assert set(judged(page(None, xs, rows))[0]) == set(judged(page(["Test", "Result", "Unit", "Reference Range"], xs, rows))[0]) == {"hb"}

def test_two_results_with_no_heading_are_asked_about():
    got, j = judged(page(None, [40, 250, 300, 360, 430], [("Haemoglobin", "11.2", "10.1", "g/dL", "12.0 - 15.0"), ("Creatinine", "0.9", "0.8", "mg/dL", "0.5 - 1.0")])); assert set(j["ask"]) == {"hb", "creat"}
def test_previous_result_column_is_not_the_result():
    got, _ = judged(page(["Test", "Previous Result", "Current Result", "Unit", "Normal Range"], [40, 200, 290, 380, 450], [("Haemoglobin", "11.2", "10.1", "g/dL", "12.0 - 15.0"), ("Creatinine", "0.9", "0.8", "mg/dL", "0.5 - 1.0")])); assert got["hb"]["value"] == "10.1" and got["creat"]["value"] == "0.8"
def test_notes_and_guides_are_not_results():
    with pytest.raises(NotReadable): analyse(page(None, [40], ["Vitamin D below 20 ng/mL is called deficient and above 30 ng/mL is enough in most adults.", "Fasting glucose 100 - 125 mg/dL", "LDL Cholesterol < 100 mg/dL Optimal", "Ferritin 15 ng/mL cut off is used by WHO for adults", "HbA1c", "Normal : 4.0 - 5.6 %"]))
def test_indian_commas(): assert (one_range("1,50,000 - 4,50,000")["lo"], one_range("1,50,000 - 4,50,000")["hi"]) == (150000, 450000) and one_range("4,000-11,000")["hi"] == 11000 and one_range("3,5 - 5,1")["hi"] == 5.1 or one_range("3,50 - 5,10")["hi"] == 5.1
def test_the_other_sexs_range_is_never_used(): assert read_range("Male: 13 - 17", "female").get("many") and read_range("Male: 13 - 17", "male")["lo"] == 13
def test_cells_printed_as_a_span():
    got, _ = judged(page(["Test Name", "Results", "Units", "Reference Range"], [40, 250, 340, 420], ["Urine Examination Report", ("pH", "6.0", "", "5.0-8.0"), ("Pus Cells", "8 - 10", "/HPF", "0-5"), ("Epithelial Cells", "2-3", "/HPF", "0-5")])); assert got["upus"]["status"] == "high" and got["uepi"]["status"] == "in"
def test_arrows_and_marks_stuck_to_a_number(): assert [[w.t for w in split_glued([Word(t, 0, 30, 0, 9)])] for t in ("▼70.9", "10.8*", "44H")] == [["▼", "70.9"], ["10.8", "*"], ["44", "H"]]
def test_a_report_with_only_other_tests_gets_its_own_message():
    with pytest.raises(NotReadable, match="no_known"): analyse(page(["Test", "Result", "Unit", "Reference Range"], [40, 260, 330, 420], [("Zonulin", "8.2", "ng/mL", "4.5 - 25"), ("Anti CCP", "2", "U/mL", "< 5")]))
