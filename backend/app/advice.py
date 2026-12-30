"""What a person can do with their results: a thali, and a short action plan with goals.

Fixed rules, no model. The foods, goals and steps are in data/food.json and data/plan.json, so a doctor or dietitian can read and
change them without touching code. A doctor reviewed both in December 2026. Any change needs a new check.

- A result adds a need, weighted by how far it is from the lab's own range. Every food is scored against all needs together.
- Foods that clash with a result are left out. The best food for each bowl makes the thali.
- At most three goals. Results that may need treatment come first, then the ones furthest from the range.
- If a result needs a doctor first, there is no thali and there are no goals.
"""
from __future__ import annotations
import json, math
from .normalise import DATA

FOOD = json.loads((DATA / "food.json").read_text("utf8")); PLAN = json.loads((DATA / "plan.json").read_text("utf8"))
GOALS, LEAD, NEEDS = PLAN["goals"], PLAN["lead"], FOOD["needs"]
BORDERLINE = 5  # percent. In range, but this close to the lab's limit, is borderline. The page shows the same number
DIETS = {"veg": 0, "egg": 1, "non": 2}; OFF = ("low", "high", "diff"); MAX_GOALS = 3
KIDNEY = ("k", "creat", "egfr")  # food advice waits for a doctor when one of these is off
ANSWERS = {"junk": {"low", "mid", "high"}, "chai": {"no", "some", "lots"}, "subs": {"no", "drink", "smoke", "both", "skip"}, "move": {"low", "mid", "high"}}  # the only lifestyle answers these rules use

def near(m: dict) -> str:
    """Borderline: still in range, but within BORDERLINE percent of the lab's limit. The percent is of the range, or of the limit when only one is printed."""
    n, lo, hi = m.get("number"), m["lo"], m["hi"]
    if m["status"] != "in" or n is None or m["sign"] or (lo is None and hi is None): return ""
    width = (hi - lo if lo is not None and hi is not None else abs(hi if hi is not None else lo)) * BORDERLINE / 100 + 1e-9
    return "high" if hi is not None and hi - n <= width else "low" if lo is not None and lo > 0 and n - lo <= width else ""

def distance(m: dict) -> float:
    """1 just past the limit, up to 2.5 far past it."""
    limit = m["lo"] if m["status"] == "low" else m["hi"]
    return 1 + min(1.5, abs(m["number"] - limit) / abs(limit) * 3) if limit else 1.0

def needs(by: dict) -> tuple[dict, dict]:
    N: dict[str, dict] = {}; low = lambda k: k in by and by[k]["status"] == "low"; high = lambda k: k in by and by[k]["status"] == "high"
    def put(need, key, weight):
        z = N.setdefault(need, {"weight": 0, "from": []}); z["weight"] = max(z["weight"], weight); z["from"].append(key)
    def use(need, keys, side):
        for k in keys:
            if k not in by: continue
            if by[k]["status"] == side: put(need, k, distance(by[k]))
            elif by[k]["near"] == side: put(need, k, .45)  # borderline on the wrong side counts a little
    irons = ("ferritin", "tsat", "iron"); iron_high = high("ferritin") or high("tsat")
    if not iron_high:
        use("iron", irons, "low")
        if low("hb") and not high("mcv") and ("iron" in N or not any(k in by for k in irons)): put("iron", "hb", distance(by["hb"]))
        if "iron" in N and "hb" not in N["iron"]["from"] and low("hb"): put("iron", "hb", distance(by["hb"]))
    use("b12", ["b12"], "low"); use("vitd", ["vitd"], "low")
    if not low("fbs") and not low("hba1c"): use("sugar", ["hba1c", "fbs"], "high")
    use("ldl", ["ldl", "nonhdl", "apob"], "high")
    if "ldl" not in by: use("ldl", ["tc"], "high")
    use("tg", ["tg"], "high"); use("hdl", ["hdl"], "low"); use("liver", ["alt", "ast", "ggt"], "high"); use("uric", ["ua"], "high")
    return N, {"ironhigh": iron_high, "sugarlow": low("fbs")}

def blocked(by: dict) -> list[str]:
    return [k for k in KIDNEY if k in by and by[k]["status"] == ("low" if k == "egfr" else "high")]

def thali(by: dict, diet: str, answers: dict) -> dict:
    stop = blocked(by)
    if stop: return {"stop": stop}
    N, flags = needs(by); order = sorted(N, key=lambda k: -N[k]["weight"])
    total = lambda helps: sum(N[k]["weight"] * v for k, v in helps.items() if k in N)
    clash = lambda f: any(flags.get(c) or N.get(c, {}).get("weight", 0) >= .45 for c in f["leave_out_for"])
    show = lambda f: {"name": f["name"], "icon": f["icon"], "why": f["why"], "with": f.get("also"), "score": round(total(f["helps"]), 3), "helps": sorted([k for k in order if f["helps"].get(k, 0) >= 1], key=lambda k: -N[k]["weight"] * f["helps"][k]), "base": not f["helps"]}
    bowls = []
    for b in FOOD["bowls"]:
        if b["id"] == "egg" and diet == "veg": continue
        foods = [show(f) for f in FOOD["foods"] if f["bowl"] == b["id"] and DIETS[f["diet"]] <= DIETS[diet] and not clash(f)]
        good = sorted([f for f in foods if f["score"] > .4 and f["helps"]], key=lambda f: -f["score"])
        first = good[0] if good else next((f for f in foods if f["base"]), foods[0])
        bowls.append({**b, "pick": first, "also": [f for f in (good or foods) if f is not first][:2], "score": first["score"] if good else 0})
    # Their own answers push the habits they told us about up the list
    said = {"junk": {"high": 1.6, "mid": 1.25}.get(answers.get("junk"), 1), "chai": {"lots": 1.6, "some": 1.3, "no": .3}.get(answers.get("chai"), 1), "subs": {"drink": 1.6, "both": 1.6, "no": 0}.get(answers.get("subs"), 1)}
    chai_shown = any(b["id"] == "drink" and b["pick"]["icon"] == "chai" for b in bowls)  # the thali already says it, so it is not repeated below
    less = [{"name": g["name"], "said": said.get(g["habit"], 1) > 1, "score": round(total(g["for"]) * said.get(g["habit"], 1), 3), "helps": [k for k in order if g["for"].get(k, 0) >= 1][:2]} for g in FOOD["go_easy"] if (not g["diet"] or g["diet"] == diet) and not (g["habit"] == "chai" and chai_shown)]
    less = sorted([g for g in less if g["score"] > .4], key=lambda g: -g["score"])[:4] or [{"name": g["name"], "said": False, "score": 0, "helps": []} for g in FOOD["go_easy"][-2:]]
    return {"needs": [{"id": k, "name": NEEDS[k], "weight": round(N[k]["weight"], 3), "borderline": N[k]["weight"] < 1, "from": N[k]["from"]} for k in order], "bowls": bowls, "go_easy": less}

def main_result(story: dict, by: dict) -> str:
    """The one result that speaks for a story."""
    ids = story["ids"]; top = next((k for k in ("hb", "ldl", "b12", "hba1c", "bilt", "na", "tsh") if k in ids), None)
    return top or next((k for k in LEAD.get(story["id"], []) if k in by and by[k]["status"] in OFF), None) or next((k for k in ids if by[k]["number"] is not None), ids[0])

def doctor_reasons(by: dict, stories: list[dict]) -> list[str]:
    """Stories that can need more than food and habits. A doctor is only mentioned when a result gives a reason."""
    low = lambda k: k in by and by[k]["status"] == "low"; out = []
    for s in stories:
        i = s["id"]; ldl = by.get("ldl")
        if s["first"] or i in ("liver", "salts", "thyroid", "kidney", "hormones", "markers", "sugar") or (i == "iron" and low("hb")) or (i == "b12" and low("b12")) \
                or (i == "lipid" and ldl and ldl["status"] == "high" and (ldl.get("standard") or 0) >= 190): out.append(i)
    return out

def goals(by: dict, stories: list[dict], answers: dict) -> tuple[list[dict], list[str]]:
    N, _ = needs(by); real = [s for s in stories if s["id"] != "other"]; low = lambda k: k in by and by[k]["status"] == "low"
    def marker(goal):
        k = next((k for k in GOALS[goal]["markers"] if k in by and by[k]["status"] in OFF), None)
        s = next((s for s in real if s["id"] == goal), real[0] if real else None); return k or (main_result(s, by) if s else None)
    treat = lambda g: 10 if g in ("b12", "liver", "kidney", "salts", "thyroid") or (g == "iron" and low("hb")) else 0
    found = [(g, N[g]["weight"]) for g in N if N[g]["weight"] >= 1] + [(s["id"], 1) for s in real if s["id"] in ("thyroid", "kidney", "salts", "inflam", "hormones", "markers") and not (s["id"] == "kidney" and "uric" in N and not blocked(by))]
    ranked = [g for g, _ in sorted(found, key=lambda z: -(z[1] + treat(z[0])))]; out, used = [], set()
    for g in (ranked or ["keep"])[:MAX_GOALS]:
        G = GOALS[g]; k = None if g == "keep" else marker(g); m = by.get(k); aim = m and (m["lo"] if m["status"] == "low" else m["hi"])
        skip = {"alc"} if answers.get("subs") == "no" else set()
        if answers.get("move") == "high": skip.add("walk")
        if "ferritin" in by: skip.add("iron2")
        steps = [dict(s) for s in G["steps"] if s["id"] not in used | skip][:2]
        if g == "iron" and "ferritin" in by: steps.append({"id": "iron3", "do": "Cook sour dishes in an iron kadhai", "why": "Tamatar and imli pick up a little iron from it"})
        if not steps: steps.append({"id": "rep" + g, "do": "Keep up your walks, and test again", "why": "You already move well"})
        used |= {s["id"] for s in steps}
        for s in steps:
            if s["id"] == "walk" and low("hb") and (by["hb"].get("standard") or 99) < 11: s.update(do="Walk 20 minutes at an easy pace, 5 days a week", why="Go gently while your haemoglobin is low")
        out.append({"id": g, "title": G["title"], "icon": G["icon"], "marker": k, "aim": aim, "aim_side": None if aim is None else "or more" if m["status"] == "low" else "or less", "test_again_weeks": G["test_again_weeks"], "steps": steps[:2]})
    return out, ranked[MAX_GOALS:]

def advise(judged: dict, answers: dict | None = None) -> dict:
    """Everything on the page below the results. `judged` is what rules.judge returns. Results still being asked about are left out."""
    a = {k: v for k, v in (answers or {}).items() if v in ANSWERS.get(k, ())}
    by = {m["key"]: m for m in judged["results"] if m["status"] != "check"}; S = [{**s, "ids": [k for k in s["ids"] if k in by]} for s in judged["stories"]]; S = [s for s in S if s["ids"]]
    base = {"borderline_percent": BORDERLINE, "approved": bool(FOOD["approved_by"] and PLAN["approved_by"]), "need_names": NEEDS, "doctor_for": doctor_reasons(by, S)}
    if judged["first"]: return {**base, "doctor_first": True, "thali": None, "goals": [], "later": [], "doctor_line": []}
    G, later = goals(by, S, a); line = []
    if judged.get("sex") == "male": G = [{**g, "steps": [s for s in g["steps"] if "periods" not in s["do"]]} for g in G]  # a man has no cycle day to note
    for i in base["doctor_for"]:  # one line for all of them, naming the results
        g = "ldl" if i == "lipid" else i; k = next((k for k in GOALS.get(g, {}).get("markers", []) if k in by and by[k]["status"] in OFF), None) or main_result(next(s for s in S if s["id"] == i), by)
        if k not in line: line.append(k)
    if any(g["marker"] == "hb" for g in G) and "hb" not in line: line.insert(0, "hb")  # low haemoglobin with no iron tests: the cause is not known yet
    return {**base, "doctor_first": False, "thali": {d: thali(by, d, a) for d in DIETS}, "goals": G, "later": [GOALS[g]["title"] for g in later], "doctor_line": line}
