"""The thali and the action plan. These follow from the results by fixed rules, so the same report always gives the same advice."""
import re
import pytest
from app import advice, rules
from app.normalise import BY
from tests.make import pdf
from tests.test_engine import run, HEAD, COL

def report(rows, answers=None):
    got, j, _ = run(pdf(rows, COL, HEAD)); return got, advice.advise(j, answers)
HB = ("Haemoglobin", "10.5", "g/dL", "12.0 - 15.0"); IRON = [("Serum Iron", "35", "ug/dL", "50 - 170"), ("TIBC", "460", "ug/dL", "250 - 425")]; B12 = ("Vitamin B12", "148", "pg/mL", "187 - 883"); LDL = ("LDL Cholesterol", "124", "mg/dL", "< 100"); UREA = ("Urea", "20", "mg/dL", "15 - 40"); NA = ("Sodium", "140", "mmol/L", "135 - 145")
picks = lambda a, d="veg": {b["id"]: b["pick"]["name"] for b in a["thali"][d]["bowls"]}
steps = lambda a: [s["do"] for g in a["goals"] for s in g["steps"]]

def test_flag_printed_before_the_value():
    got, _ = report([("Haemoglobin", "L 10.5", "g/dL", "12.0 - 15.0"), ("LDL Cholesterol", "H 162", "mg/dL", "< 100"), UREA]); assert (got["hb"]["value"], got["hb"]["lab_flag"], got["hb"]["status"]) == ("10.5", "L", "low") and got["ldl"]["status"] == "high"
def test_only_the_bad_band_is_printed():
    row = lambda v, r: report([("Vitamin D (25-OH)", v, "ng/mL", r), UREA, NA])[0]["vitd"]
    m = row("14.2", "Deficient < 20"); assert m["status"] == "low" and m["lo"] == 20 and m["band"].lower() == "deficient"; assert row("25", "Deficient < 20")["status"] == "none"  # outside the bad band we claim nothing
def test_no_range_repeats_the_labs_own_mark(): assert report([("Haemoglobin", "L 10.5", "g/dL", ""), UREA, NA])[0]["hb"]["status"] == "low"
def test_borderline_is_within_five_percent():
    """5% of the lab's range: 12 to 15 is 3 wide, so up to 12.15. With one limit printed it is 5% of that limit: < 100 gives 95."""
    def near(hb, na, ldl):
        got, _ = report([("Haemoglobin", hb, "g/dL", "12.0 - 15.0"), ("Sodium", na, "mmol/L", "135 - 145"), ("Potassium", "4.3", "mmol/L", "3.5 - 5.1"), ("LDL Cholesterol", ldl, "mg/dL", "< 100"), B12])
        return {k: got[k]["near"] for k in ("hb", "na", "k", "ldl", "b12")}
    assert near("12.1", "144.6", "96") == {"hb": "low", "na": "high", "k": "", "ldl": "high", "b12": ""}
    assert near("12.2", "144.4", "94") == {"hb": "", "na": "", "k": "", "ldl": "", "b12": ""}  # these were borderline when the rule was 10%

def test_thali_depends_on_the_results():
    iron, sugar = report([HB, *IRON, UREA])[1], report([("HbA1c", "7.4", "%", "4.0 - 5.6"), UREA, NA])[1]
    assert picks(iron)["sabzi"] == "Palak with lemon" and picks(sugar)["sabzi"] == "Methi sabzi" and picks(iron) != picks(sugar)
def test_diet_is_respected():
    a = report([HB, *IRON, B12])[1]; assert "egg" not in picks(a) and {f["diet"] for f in advice.FOOD["foods"] if f["name"] in picks(a, "egg").values()} <= {"veg", "egg"}
def test_high_iron_never_gets_iron_foods():
    a = report([("Ferritin", "600", "ng/mL", "15 - 150"), UREA, NA])[1]; names = {b["pick"]["name"] for b in a["thali"]["non"]["bowls"]}; assert not names & {f["name"] for f in advice.FOOD["foods"] if "ironhigh" in f["leave_out_for"]}
def test_no_food_advice_when_the_kidneys_need_a_doctor():
    a = report([("Creatinine", "1.7", "mg/dL", "0.6 - 1.3"), HB, NA])[1]; assert a["thali"]["veg"] == {"stop": ["creat"]} and "creat" in a["doctor_line"]

def test_goals_use_the_labs_own_limit_and_are_in_order():
    a = report([HB, *IRON, B12, LDL])[1]; assert [(g["id"], g["marker"], g["aim"], g["aim_side"]) for g in a["goals"]] == [("iron", "hb", 12, "or more"), ("b12", "b12", 187, "or more"), ("ldl", "ldl", 100, "or less")]
    assert a["doctor_line"] == ["hb", "b12"] and not any("doctor" in s.lower() for s in steps(a))
def test_at_most_three_goals():
    a = report([HB, *IRON, B12, LDL, ("HbA1c", "7.4", "%", "4.0 - 5.6"), ("Triglycerides", "310", "mg/dL", "< 150")])[1]; assert len(a["goals"]) == 3 and len(a["later"]) == 2 and all(1 <= len(g["steps"]) <= 2 for g in a["goals"])
def test_low_haemoglobin_gets_an_easy_walk(): assert "Walk 20 minutes at an easy pace, 5 days a week" in steps(report([HB, *IRON, LDL])[1]) and "Walk briskly for 30 minutes, 5 days a week" in steps(report([LDL, UREA, NA])[1])
def test_low_haemoglobin_without_iron_tests_still_points_to_a_doctor(): assert report([HB, UREA, NA])[1]["doctor_line"] == ["hb"]
def test_lifestyle_answers_remove_steps_that_do_not_fit():
    rows = [("ALT (SGPT)", "88", "U/L", "< 40"), ("Triglycerides", "310", "mg/dL", "< 150"), UREA]; assert any("alcohol" in s for s in steps(report(rows)[1])) and not any("alcohol" in s or "Walk" in s.split(",")[0] for s in steps(report(rows, {"subs": "no", "move": "high"})[1]))
def test_everything_in_range(): a = report([("Haemoglobin", "13.5", "g/dL", "12.0 - 15.0"), UREA, NA])[1]; assert [g["id"] for g in a["goals"]] == ["keep"] and not a["doctor_line"]
def test_urgent_report_gets_no_food_and_no_goals(): a = report([("Haemoglobin", "6.8", "g/dL", "12.0 - 15.0"), B12, UREA])[1]; assert a["doctor_first"] and a["thali"] is None and not a["goals"]
def test_a_number_we_are_asking_about_gives_no_advice(): a = report([("HbA1c", "49", "%", "4.0 - 5.6"), UREA, NA])[1]; assert [g["id"] for g in a["goals"]] == ["keep"] and not a["thali"]["veg"]["needs"]

def test_data_files_are_complete():
    F = advice.FOOD; ids = {b["id"] for b in F["bowls"]}
    for f in F["foods"]: assert f["bowl"] in ids and f["diet"] in advice.DIETS and set(f["helps"]) <= set(F["needs"]) and f["why"] and set(f["leave_out_for"]) <= set(F["needs"]) | {"ironhigh", "sugarlow"}, f["name"]
    for b in ids: assert any(f["bowl"] == b and not f["helps"] for f in F["foods"]), b  # an everyday choice for every bowl
    for g, G in advice.GOALS.items(): assert set(G["markers"]) <= set(BY) and G["steps"], g
    assert set(F["needs"]) <= set(advice.GOALS); text = str(F) + str(advice.PLAN); assert "\u2014" not in text and "\u2013" not in text
    assert not re.search(r"\bcure|\bdisease|\d+ ?(mg|mcg|IU)\b", text)
