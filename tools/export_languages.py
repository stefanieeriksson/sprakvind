#!/usr/bin/env python3
"""Export the language files built into index.html to languages/<code>.json.

index.html is the single source of truth. These JSON files are readable
snapshots, regenerated on every change, so a commit's diff shows exactly
which words, orders or statements changed.

Usage (from the repo root):  python3 tools/export_languages.py
"""
import json
import pathlib
import sys

root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text(encoding="utf-8")

marker = "const BUILTIN="
start = html.find(marker)
if start < 0:
    sys.exit("Could not find 'const BUILTIN=' in index.html")
start += len(marker)
end = html.index("\n", start)
blob = html[start:end].rstrip().rstrip(";")
langs = json.loads(blob)

out = root / "languages"
out.mkdir(exist_ok=True)
for old in out.glob("*.json"):
    if old.stem not in langs:
        old.unlink()
for code, pack in langs.items():
    path = out / f"{code}.json"
    path.write_text(json.dumps(pack, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    words = sum(len(v) for v in pack.get("words", {}).values())
    print(f"{code}: {words} words -> {path.relative_to(root)}")
