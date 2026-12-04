#!/usr/bin/env python3
"""Assemble frontend/templates/index.html from the page partials.

The page source is split under ``frontend/templates/partials``. The order is
defined in ``frontend/templates/index.layout.html`` with include comments:

    <!-- include:partials/view-dashboard.html -->

Run this after editing any partial:

    python backend\\build_templates.py

Use ``--check`` to verify that the generated ``index.html`` is up to date
without writing it.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEMPLATES = ROOT / "frontend" / "templates"
LAYOUT = TEMPLATES / "index.layout.html"
INDEX = TEMPLATES / "index.html"
INCLUDE_RE = re.compile(r"<!--\s*include:([^\s]+)\s*-->")


def assemble() -> bytes:
    """Return the page assembled from the layout manifest and partials."""
    if not LAYOUT.is_file():
        raise FileNotFoundError(f"Missing page layout: {LAYOUT}")
    chunks: list[bytes] = []
    for line in LAYOUT.read_text(encoding="utf-8").splitlines():
        match = INCLUDE_RE.search(line)
        if not match:
            continue
        partial = TEMPLATES / match.group(1)
        if not partial.is_file():
            raise FileNotFoundError(f"Missing page partial: {partial}")
        chunks.append(partial.read_bytes())
    if not chunks:
        raise ValueError(f"No include directives found in {LAYOUT}")
    return b"".join(chunks)


def build(check: bool = False) -> tuple[bool, int]:
    """Assemble the page and write it unless ``check`` is true."""
    data = assemble()
    current = INDEX.read_bytes() if INDEX.is_file() else b""
    changed = data != current
    if not check and changed:
        INDEX.write_bytes(data)
    return changed, len(data)


def main() -> None:
    check = "--check" in sys.argv
    try:
        changed, size = build(check=check)
    except Exception as exc:
        print(f"Template build failed: {exc}")
        raise SystemExit(1)
    if check:
        if changed:
            print("index.html is out of date. Run: python backend\\build_templates.py")
            raise SystemExit(1)
        print(f"index.html is up to date ({size:,} bytes).")
        return
    if changed:
        print(f"Wrote {INDEX} ({size:,} bytes).")
    else:
        print(f"{INDEX} is already up to date ({size:,} bytes).")


if __name__ == "__main__":
    main()
