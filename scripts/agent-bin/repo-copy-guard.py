#!/usr/bin/env python3
"""Guard the shared checkout from a coding agent's PATH.

Refused: copies of the repository, git commands that rewrite the work of other
agents, and removing or moving a source file that another file still imports.
"""

import os
from pathlib import Path
import subprocess
import sys

from importers import still_imported, tracked
from next_command import GUARD_DIR, find_real, run_real

GIT_VALUES = {"-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env", "--super-prefix"}
# Each of these changes or throws away what other agents have open in the shared tree.
REWRITES = {"checkout", "clean", "merge", "pull", "rebase", "reset", "restore", "stash", "switch"}
SHOWN = 8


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
    """The subcommand, its arguments and the global options before it."""
    index = 0
    while index < len(args):
        if args[index] in GIT_VALUES:
            index += 2
        elif args[index].startswith("-"):
            index += 1
        else:
            return args[index], args[index + 1:], args[:index]
    return "", [], args


def copy_refusal(tool, args, root):
    if tool == "git":
        command, rest, _ = git_command(args)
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


def short_flag(args, letter):
    return any(arg.startswith("-") and not arg.startswith("--") and letter in arg for arg in args)


def unstages_named_paths(rest, cwd):
    """`git restore --staged <own files>` only changes the index."""
    options = [arg for arg in rest if arg.startswith("-") and arg != "--"]
    paths = [arg for arg in rest if not arg.startswith("-")]
    staged = "--staged" in options or short_flag(options, "S")
    worktree = "--worktree" in options or short_flag(options, "W")
    return staged and not worktree and bool(paths) and not any(
        path.startswith(":") or os.path.isdir(os.path.join(cwd, path)) for path in paths
    )


def rewrite_refusal(git, args, root, cwd):
    command, rest, before = git_command(args)
    if command not in REWRITES:
        return None
    if command == "stash" and rest[:1] in (["list"], ["show"]):
        return None
    if command == "clean" and (short_flag(rest, "n") or "--dry-run" in rest):
        return None
    # A test or a tool may do all of this in a repository of its own.
    found = subprocess.run([git, *before, "rev-parse", "--absolute-git-dir"], capture_output=True, text=True)
    if found.returncode != 0 or Path(found.stdout.strip()).resolve() != root / ".git":
        return None
    if command == "restore" and unstages_named_paths(rest, git_directory(before, cwd)):
        return None
    return f"git {command}"


def git_directory(before, cwd):
    for index, arg in enumerate(before[:-1]):
        if arg == "-C":
            cwd = os.path.join(cwd, before[index + 1])
    return cwd


def operands(args, with_value=()):
    """The words that are no option, and the values of the options that take one."""
    words, values = [], {}
    remaining = iter(args)
    for arg in remaining:
        if arg == "--":
            words.extend(remaining)
        elif arg in with_value:
            values[arg] = next(remaining, "")
        elif arg.startswith("--") and "=" in arg:
            name, _, value = arg.partition("=")
            values[name] = value
        elif not arg.startswith("-") or arg == "-":
            words.append(arg)
    return words, values


def in_repo(value, root, cwd):
    """The repo path of an operand. A link itself is removed or moved, not its target."""
    path = os.path.normpath(os.path.join(cwd, value))
    path = os.path.join(os.path.realpath(os.path.dirname(path)), os.path.basename(path))
    return os.path.relpath(path, root)


def removal(tool, args, cwd):
    """(command name, sources, destination, directory) of a command that takes files away."""
    if tool == "git":
        command, args, before = git_command(args)
        cwd = git_directory(before, cwd)
        if command not in {"rm", "mv"} or "--cached" in args or "--dry-run" in args or short_flag(args, "n"):
            return None
        name, tool = f"git {command}", command
    elif tool in {"rm", "mv"}:
        name = tool
    else:
        return None
    if tool == "rm":
        return name, operands(args)[0], None, cwd
    words, values = operands(args, ("-t", "--target-directory", "-S", "--suffix"))
    target = values.get("-t") or values.get("--target-directory")
    if target:
        return name, words, (target, True), cwd
    if len(words) < 2:
        return None
    into = os.path.isdir(os.path.join(cwd, words[-1])) and not short_flag(args, "T")
    return name, words[:-1], (words[-1], into), cwd


def import_refusal(tool, args, root, cwd):
    found = removal(tool, args, cwd)
    if not found:
        return None
    name, sources, destination, cwd = found
    moved = {in_repo(source, root, cwd): source for source in sources}
    removed = tracked(find_real("git"), root, list(moved))
    if not removed:
        return None
    added = set()
    if destination:
        target, into = destination
        for repo_path, source in moved.items():
            new = in_repo(os.path.join(target, os.path.basename(source.rstrip("/"))) if into else target, root, cwd)
            added.update(new + path[len(repo_path):] for path in removed if path == repo_path or path.startswith(repo_path + "/"))
    broken = still_imported(root, removed, added)
    if not broken:
        return None
    lines = [f"Refused {name}: these files are still imported. Nothing was changed."]
    for path, importers in sorted(broken.items())[:SHOWN]:
        shown = sorted(importers)
        more = f" and {len(shown) - SHOWN} more" if len(shown) > SHOWN else ""
        lines.append(f"  {path} <- {', '.join(shown[:SHOWN])}{more}")
    if len(broken) > SHOWN:
        lines.append(f"  and {len(broken) - SHOWN} more files")
    lines.append(
        "Change those imports first, then run the command again. To move a module: write the new file, "
        "point the imports at it, then remove the old one."
    )
    return "\n".join(lines)


def refusal(tool, args, root, cwd):
    copied = copy_refusal(tool, args, root)
    if copied:
        return (
            f"Refused repository copy via {copied}. Work in the shared checkout. Use vibe check <files>, "
            "vibe gen --commit for committed codegen, or the release build for an image."
        )
    if tool == "git":
        rewrite = rewrite_refusal(find_real(tool), args, root, cwd)
        if rewrite:
            return (
                f"Refused {rewrite}: other agents have open work in this checkout. Commit your own paths with "
                "`git commit -- <paths>`, unstage them with `git restore --staged <path>`, undo your own "
                "edit by editing the file. If origin moved ahead, `git fetch` and tell the orchestrator."
            )
    return import_refusal(tool, args, root, cwd)


def main():
    tool = Path(sys.argv[0]).name
    args = sys.argv[1:]
    try:
        blocked = refusal(tool, args, GUARD_DIR.parent.parent, os.getcwd())
    except Exception as error:  # A broken guard must not stop every rm and git of every agent.
        print(f"Guard failed, command runs unchecked: {error!r}", file=sys.stderr)
        blocked = None
    if blocked:
        sys.exit(blocked)
    run_real(tool, args)


if __name__ == "__main__":
    main()
