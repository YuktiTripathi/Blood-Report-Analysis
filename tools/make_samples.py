"""Make web/samples.js from two lab PDFs you hold. The PDFs stay out of this repo: they carry names.

python tools/make_samples.py tata.pdf lal.pdf
"""
import json, sys; from pathlib import Path
ROOT = Path(__file__).parents[1]; sys.path.insert(0, str(ROOT / "backend"))
from app import rules; from app.main import analyse, view
WHO = [dict(key="a", label="Sample 1", kind="text", who="Woman, 37", date="14 Sep 2025", src="Tata 1mg PDF"), dict(key="b", label="Sample 2", kind="pictures", who="Woman, 22", date="2 Jan 2020", src="Dr Lal PathLabs, picture PDF")]
FIX = [{}, {"alymph": "1.71"}]  # read from the page by a person
out = []
for w, f, fx in zip(WHO, sys.argv[1:], FIX):
    b, _, _ = analyse(Path(f).read_bytes()); rules.judge(b["found"], b["unknown"])
    for k, v in fx.items(): rules.confirm(b["found"], k, v)
    out.append({**w, "total": b["pages"], "view": {**view("sample-" + w["key"], {"state": "ready", **b}), "model": False}})
(ROOT / "web" / "samples.js").write_text("// Made by tools/make_samples.py from two real lab layouts, names removed\nconst REPORTS = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf8")
