#!/usr/bin/env python3
"""Render HA templates with exported settings. Writes only to stdout."""
import os
from pathlib import Path
import re
import sys


def render(template: Path) -> str:
    def substitute(match: re.Match[str]) -> str:
        key = match[1]
        if not (value := os.environ.get(key)):
            sys.exit(f"{template.name}: set {key} before rendering")
        return value

    return re.sub(r"@@((?:HA|EDGE)_[A-Z0-9_]+)@@", substitute, template.read_text())


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(f"Usage: {sys.argv[0]} TEMPLATE")
    sys.stdout.write(render(Path(sys.argv[1])))
