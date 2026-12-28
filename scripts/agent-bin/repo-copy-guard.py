#!/usr/bin/env python3
"""Check repository-copy commands in a coding agent's PATH."""

import os
from pathlib import Path
import shutil
import sys


def includes_repository(value, root):
    # rsync accepts a local path with a trailing slash or dot.
    path = Path(value).resolve()
    return (
        path == root
        or path in root.parents
        or path in (root / "src", root / ".git")
        or (path / "src/vibe/core/route/response.schema.ts").is_file()
    )


def git_command(args):
    with_value = {"-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env", "--super-prefix"}
    remaining = iter(args)
    for arg in remaining:
        if arg in with_value:
            next(remaining, None)
        elif not arg.startswith("-"):
            return arg, list(remaining)
    return "", []


def archive_owner(root):
    parent = Path("/proc") / str(os.getppid())
    try:
        if (parent / "exe").resolve().name != "bash":
            return False
        command = (parent / "cmdline").read_bytes().split(b"\0")
        cwd = (parent / "cwd").resolve(strict=True)
        script = (cwd / os.fsdecode(command[1])).resolve(strict=True)
    except (OSError, IndexError):
        return False
    return script.parent == root / "scratchpad/ops-scripts/agents" and script.name in {
        "commit-checked.sh",
        "commit-tests-overflow.sh",
    }


def refusal(tool, args, root):
    if tool == "git":
        command, rest = git_command(args)
        if command == "archive" and archive_owner(root):
            return None
        if command in {"archive", "clone"} or (command == "worktree" and rest[:1] != ["list"]):
            return f"git {command}"
    elif tool in {"cp", "rsync"}:
        # A destination can be inside the repo. Inspect source operands only.
        values = [arg for arg in args if not arg.startswith("-")]
        for index, value in enumerate(args):
            if value in ("-t", "--target-directory") and index + 1 < len(args):
                return tool if any(includes_repository(src, root) for src in values if src != args[index + 1]) else None
            if value.startswith("--target-directory=") or (value.startswith("-t") and not value.startswith("--")):
                return tool if any(includes_repository(src, root) for src in values) else None
        if any(includes_repository(src, root) for src in values[:-1]):
            return tool
    return None


def main():
    tool = Path(sys.argv[0]).name
    args = sys.argv[1:]
    guard_dir = Path(__file__).resolve().parent
    blocked = refusal(tool, args, guard_dir.parent.parent)
    if blocked:
        sys.exit(
            f"Refused repository copy via {blocked}. Work in the shared checkout. "
            "Use vibe check <files>, commit-checked.sh --check-only for a commit candidate, "
            "vibe gen --commit for committed codegen, or the release build for an image."
        )
    path = os.pathsep.join(
        part for part in os.get_exec_path() if Path(part).resolve() != guard_dir
    )
    binary = shutil.which(tool, path=path)
    if not binary:
        sys.exit(f"Cannot find {tool} on PATH")
    os.execv(binary, [tool, *args])


if __name__ == "__main__":
    main()
