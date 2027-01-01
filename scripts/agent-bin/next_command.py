"""Hand a guarded command on to the real program of the same name."""

import os
from pathlib import Path
import shutil
import sys

GUARD_DIR = Path(__file__).resolve().parent


def find_real(tool):
    path = os.pathsep.join(part for part in os.get_exec_path() if Path(part).resolve() != GUARD_DIR)
    return shutil.which(tool, path=path) or sys.exit(f"Cannot find {tool} on PATH")


def run_real(tool, args):
    os.execv(find_real(tool), [tool, *args])
