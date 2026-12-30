"""Make backend/app/data/samples.json from two lab PDFs you hold. The PDFs stay out of this repo: they carry names.

python tools/make_samples.py tata.pdf lal.pdf
"""
import json, sys; from pathlib import Path
ROOT = Path(__file__).parents[1]; sys.path.insert(0, str(ROOT / "backend"))
from app import rules; from app.main import analyse, view
WHO = [dict(key="a", label="Sample 1", kind="text", who="Man, 37", date="14 Sep 2025", src="Example report"), dict(key="b", label="Sample 2", kind="pictures", who="Woman, 22", date="2 Jan 2020", src="Dr Lal PathLabs, picture PDF")]
# Sample 1 is shown as a man. The report behind it is a woman's, so the ranges that differ by sex are typical ones for men, and it is called an example.
MEN = {"hb": (13, 17), "rbc": (4.5, 5.5), "hct": (40, 50), "iron": (65, 175), "alt": (0, 45), "ggt": (12, 64), "creat": (.6, 1.2), "ua": (3.5, 7.2), "esr": (None, 15)}
FIX = [{}, {"alymph": "1.71"}]  # read from the page by a person
out = []
for w, f, fx in zip(WHO, sys.argv[1:], FIX):
    b, _, _ = analyse(Path(f).read_bytes())
    if w["key"] == "a":
        b["sex"] = "male"
        for m in b["found"]:
            if m["key"] in MEN: lo, hi = MEN[m["key"]]; m.update(lo=None if lo is None else float(lo), hi=float(hi), printed_range=f"{lo or 0} - {hi}")
    rules.judge(b["found"], b["unknown"])
    for k, v in fx.items(): rules.confirm(b["found"], k, v)
    out.append({**w, "total": b["pages"], "view": {**view("sample-" + w["key"], {"state": "ready", **b}), "model": False}})
(ROOT / "backend/app/data/samples.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n", "utf8")
print("Now run: cd web && npm run sync")
