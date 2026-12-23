"""Teach the registry a new lab name. A person decides, never a model.

python -m app.names                          shows names seen on reports that we do not know yet
python -m app.names add "vitamin b 12 level" b12     adds one, after checking that it is free
"""
import json, sys
from . import store
from .normalise import DATA, REG, BY, NAMES, tidy

def add(name: str, key: str):
    if key not in BY: raise SystemExit(f"There is no biomarker with the key {key}.")
    n, sp = tidy(name), BY[key]["specimen"]
    if (sp, n) in NAMES: raise SystemExit(f"That name already belongs to {BY[NAMES[(sp, n)]]['name']}.")
    BY[key]["names"].append(n); (DATA / "registry.json").write_text("[\n" + ",\n".join("  " + json.dumps(r, ensure_ascii=False) for r in REG) + "\n]\n", "utf8"); store.done(n, sp); print(f"Added. {n} now means {BY[key]['name']}. Restart the server to use it.")

if __name__ == "__main__":
    if sys.argv[1:2] == ["add"] and len(sys.argv) == 4: add(*sys.argv[2:])
    else:
        for n, sp, u, s, t in store.queue(): print(f"{t:>4} times  {sp:<6} {n}  [{u}]" + (f"   maybe: {BY[s]['name']} ({s})" if s in BY else ""))
