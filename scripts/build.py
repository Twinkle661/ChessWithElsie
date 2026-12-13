#!/usr/bin/env python3
"""Build board.js from src/board.template.js: inlines the piece icons and stamps the version."""
import json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
version = (root / "VERSION").read_text().strip()
pieces = json.loads((root / "src/pieces.json").read_text())
src = (root / "src/board.template.js").read_text()
out = src.replace("__VERSION__", version).replace("__PIECES__", json.dumps(pieces, separators=(",", ":")))
(root / "board.js").write_text(out)
print(f"board.js v{version}: {len(out)//1024} KB")
