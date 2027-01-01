"""Which files still import a file that a command is about to remove or move."""

import functools
import json
import os
from pathlib import Path
import re
import shutil
import subprocess

# Resolution order of a specifier without an extension.
EXTENSIONS = (".ts", ".tsx", ".mts", ".js", ".jsx", ".mjs", ".cjs", ".json")
SOURCE = (*EXTENSIONS, ".css")
SEARCHED = ("ts", "tsx", "mts", "js", "jsx", "mjs", "cjs", "css")
# `vibe gen` rewrites these after a removal, so they must not stop it. The listed files are kept by hand.
GENERATED = ("src/generated/", "src/app/")
HAND_KEPT = {
    "src/generated/app-tanstack/routes/__root.tsx",
    "src/generated/app-tanstack/nextjs-compat-wrapper.tsx",
    "src/generated/app-tanstack/router.tsx",
    "src/generated/app-tanstack/start.ts",
}
MANY_NAMES = 100


def read_jsonc(file):
    """tsconfig.json may hold comments and trailing commas."""
    strings_or_noise = r'("(?:\\.|[^"\\])*")|//[^\n]*|/\*.*?\*/|,(?=\s*[}\]])'
    return json.loads(re.sub(strings_or_noise, lambda found: found[1] or "", file.read_text(), flags=re.S))


def aliases(root):
    """(prefix, target, is a pattern) from the project's own config, the longest prefix first."""
    found = []
    for file, keys in (("tsconfig.json", ("compilerOptions", "paths")), ("package.json", ("imports",))):
        if not (root / file).is_file():
            continue
        value = read_jsonc(root / file)
        for key in keys:
            value = value.get(key, {})
        for alias, target in value.items():
            target = target[0] if isinstance(target, list) else target
            found.append((alias.split("*")[0], os.path.normpath(target.split("*")[0]), "*" in alias))
    return sorted(found, key=lambda entry: -len(entry[0]))


def base_of(specifier, importer_dir, paths):
    """The repo path a specifier points at, still without extension; None for a package."""
    specifier = specifier.split("?")[0]
    if specifier in (".", "..") or specifier.startswith(("./", "../")):
        return os.path.normpath(os.path.join(importer_dir, specifier))
    for prefix, target, pattern in paths:
        if pattern and specifier.startswith(prefix):
            return os.path.normpath(os.path.join(target, specifier[len(prefix):]))
        if specifier == prefix:
            return target
    return None


def candidates(base):
    yield base
    if base.endswith(".js"):
        yield base[:-3] + ".ts"
        yield base[:-3] + ".tsx"
    yield from (base + extension for extension in EXTENSIONS)
    yield from (f"{base}/index{extension}" for extension in EXTENSIONS)


def names_of(removed):
    """The last path segment under which each removed file can be imported."""
    names = set()
    for path in removed:
        directory, name = os.path.split(path)
        stem, extension = os.path.splitext(name)
        names.add(stem if extension in EXTENSIONS else name)
        if stem == "index":
            names.add(os.path.basename(directory))
    return names


def search(root, names):
    """(importer, specifier) for every quoted path that ends in one of the names."""
    # A long list of names costs more than reading every specifier.
    last = "[^\"'/\\n]+" if len(names) > MANY_NAMES else "(?:%s)" % "|".join(sorted(map(re.escape, names)))
    prefixes = r"(?:\.\.?|@[\w-]*|#[\w-]+|next-vibe|vibe-core|server-only)"
    pattern = rf"""["'](?:{prefixes}(?:/[^"'\n]*)?/{last}(?:\.\w+)?(?:\?\w+)?|\.\.?/?)["']"""
    if any(name == "server-only" for name in names):
        pattern += r"""|["']server-only["']"""
    places = [place for place in ("src", "scripts") if (root / place).is_dir()]
    places += sorted(file.name for file in root.glob("*.ts"))
    if shutil.which("rg"):
        command = ["rg", "--no-config", "--no-heading", "--no-line-number", "--with-filename", "--null", "-o"]
        for extension in SEARCHED:
            command += ["-g", f"*.{extension}"]
        command += ["-e", pattern, "--", *places]
    else:
        command = ["git", "grep", "--untracked", "-I", "-z", "-o", "-P", "-e", pattern, "--"]
        command += [f"{place}/*.{extension}" if (root / place).is_dir() else place for place in places for extension in SEARCHED]
    found = subprocess.run(command, cwd=root, capture_output=True, text=True, errors="replace")
    for line in found.stdout.splitlines():
        importer, null, quoted = line.partition("\0")
        if null:
            yield importer, quoted[1:-1]


def tracked(git, root, paths):
    """The tracked source files under src/ at or below the given repo paths."""
    inside = [path for path in paths if path in (".", "src") or path.startswith("src/")]
    if not inside:
        return set()
    listed = subprocess.run(
        [git, "--literal-pathspecs", "ls-files", "-z", "--", *inside], cwd=root, capture_output=True, text=True
    )
    return {path for path in listed.stdout.split("\0") if path.startswith("src/") and path.endswith(SOURCE)}


def lost(base, removed, added, exists):
    """The removed file an import of this path resolves to, if nothing takes its place."""
    if base is None:
        return None
    options = list(candidates(base))
    target = next(filter(exists, options), None)
    if target not in removed or any(option in added or (option not in removed and exists(option)) for option in options):
        return None
    return target


def still_imported(root, removed, added):
    """{removed file: its importers} for the imports that would resolve to nothing afterwards."""
    if not removed:
        return {}
    paths = aliases(root)
    broken = {}
    prefix = f"{root}/"
    exists = functools.cache(lambda path: os.path.isfile(prefix + path))
    seen = {}
    for importer, specifier in search(root, names_of(removed)):
        if importer in removed or (importer.startswith(GENERATED) and importer not in HAND_KEPT):
            continue
        # Only a relative specifier means something else in every directory.
        key = (specifier, os.path.dirname(importer) if specifier.startswith(".") else "")
        if key not in seen:
            seen[key] = lost(base_of(*key, paths), removed, added, exists)
        if seen[key]:
            broken.setdefault(seen[key], set()).add(importer)
    return broken
