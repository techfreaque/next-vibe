#!/usr/bin/env bash
set -euo pipefail

repo_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
if [[ $# -gt 0 ]]; then
  package_dir=$(cd "$1" && pwd)
else
  stage=$(cd "$repo_dir" && bun --no-env-file -e 'import { CHECKER_BUILD_DIR } from "./src/vibe/working-paths"; console.log(CHECKER_BUILD_DIR)')
  package_dir=$(cd "$repo_dir/$stage" && pwd)
fi
cache_dir="$HOME/.cache/checker-smoke"
mkdir -p "$cache_dir"
smoke_dir=$(mktemp -d "$cache_dir/next-vibe-checker-smoke.XXXXXXXX")

cleanup_smoke_dir() {
  if [[ -n "${smoke_dir:-}" && -d "$smoke_dir" ]]; then
    find "$smoke_dir" -type d ! -perm -u+w -exec chmod u+w {} + 2>/dev/null || true
    find "$smoke_dir" -delete 2>/dev/null || true
  fi
  rmdir "$cache_dir" 2>/dev/null || true
}
trap cleanup_smoke_dir EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

unset NODE_PATH NODE_OPTIONS PROJECT_ROOT
export PACKAGE_MANAGER=npm

pack_dir="$smoke_dir"
if [[ -n "${CHECKER_TARBALL_DIR:-}" ]]; then
  mkdir -p "$CHECKER_TARBALL_DIR"
  pack_dir=$(cd "$CHECKER_TARBALL_DIR" && pwd)
fi
pack_report="$smoke_dir/npm-pack.json"
(cd "$package_dir" && npm pack --json --pack-destination "$pack_dir") > "$pack_report"
tarball=$(node - "$pack_report" <<'NODE'
const fs = require("node:fs");
const report = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const pack = Array.isArray(report) ? report[0] : report["@next-vibe/checker"];
if (!pack) {
  process.stderr.write("The npm pack report did not include @next-vibe/checker\n");
  process.exit(1);
}
if (pack.unpackedSize >= 20_000_000 || pack.files.some(({ path }) => path.endsWith(".map"))) {
  process.stderr.write(`Unexpected package contents (${pack.unpackedSize} bytes unpacked)\n`);
  process.exit(1);
}
process.stderr.write(`Packed ${pack.size} bytes, unpacked ${pack.unpackedSize} bytes\n`);
process.stdout.write(pack.filename);
NODE
)
test "$(tar -xOf "$pack_dir/$tarball" package/package.json | node -p 'JSON.parse(require("node:fs").readFileSync(0)).license')" = 'MIT AND GPL-3.0-only'
for name in LICENSING.md LICENSE-GPL-3.0 LICENSE-MIT src/vibe/LICENSE; do
  tar -xOf "$pack_dir/$tarball" "package/$name" | cmp - "$repo_dir/$name"
done
tar -xOf "$pack_dir/$tarball" package/LICENSE | cmp - "$repo_dir/src/vibe/LICENSE"

# Run the checker the way npm users do: Node only. CI installs Bun to build the
# package, so hide every PATH entry that provides a bun executable.
node_only_path=""
IFS=: read -r -a path_entries <<< "$PATH"
for entry in "${path_entries[@]}"; do
  if [[ -n "$entry" && ! -x "$entry/bun" ]]; then
    node_only_path="${node_only_path:+$node_only_path:}$entry"
  fi
done
export PATH="$node_only_path"
if command -v bun >/dev/null; then
  printf '%s\n' 'bun is still on PATH; the smoke test must run without it.' >&2
  exit 1
fi

# The bin must start with exactly one Node shebang (3.3.3 shipped two and
# 3.3.0 asked for bun).
bin_file="$package_dir/bin/vibe-check.js"
test "$(head -n 1 "$bin_file")" = '#!/usr/bin/env node'
if sed -n 2p "$bin_file" | grep -q '^#!'; then
  printf '%s\n' "$bin_file has more than one shebang line." >&2
  exit 1
fi

cd "$smoke_dir"
# Keep the npm init default ("type" unset = CommonJS): check.config.ts must
# load there too.
npm init -y >/dev/null
npm install --ignore-scripts --no-audit --no-fund "$pack_dir/$tarball"
npx --no-install vibe-check --help | tee help.log
grep -q 'Usage: vibe-check' help.log
grep -q 'Check files or directories' help.log

node --input-type=commonjs <<'NODE'
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const input = [
  { id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "checker-smoke", version: "1" } } },
  { method: "notifications/initialized" },
  { id: 2, method: "tools/list" },
].map((message) => JSON.stringify({ jsonrpc: "2.0", ...message })).join("\n");
const server = spawnSync(process.execPath, ["node_modules/@next-vibe/checker/bin/vibe-check.js", "mcp"], {
  input: `${input}\n`, encoding: "utf8", timeout: 10_000,
});
assert.equal(server.status, 0, server.stderr || server.error?.message);
const messages = server.stdout.trim().split("\n").map((line) => JSON.parse(line));
const tools = messages.find(({ id }) => id === 2)?.result?.tools.map(({ name }) => name).sort();
assert.deepEqual(tools, ["check", "config", "tool-help"]);
process.stdout.write(`MCP tools: ${tools.join(", ")}\n`);
NODE

# Use the same tooling versions as this repository without exposing its
# node_modules or app dependencies to the installed checker.
tool_specs=$(node - "$repo_dir/package.json" <<'NODE'
const { dependencies, devDependencies } = require(process.argv[2]);
for (const name of ["oxlint", "oxfmt", "tsrs", "typescript", "eslint-plugin-simple-import-sort"]) {
  process.stdout.write(`${name}@${devDependencies[name] ?? dependencies[name]}\n`);
}
NODE
)
tools=()
while IFS= read -r spec; do
  tools+=("$spec")
done <<< "$tool_specs"
npm install --ignore-scripts --no-audit --no-fund "${tools[@]}"
npx --no-install vibe-check config --no-interactive --no-create-mcp-config --no-update-vscode-settings
test -f check.config.ts
test ! -e .mcp.json
test "$(node -p 'require("./package.json").scripts.check')" = vibe-check

mkdir src
printf '%s\n' '{"compilerOptions":{"strict":true,"noEmit":true,"paths":{"server-only":["./src/server-only.ts"]}},"include":["src"]}' > tsconfig.json
printf '%s\n' 'export const greeting = "hello";' > src/sample.ts
npx --no-install vibe-check src/sample.ts | tee check.log
grep -q '^0 issues in 0 files$' check.log

printf '%s\n' 'export {};' > src/server-only.ts
printf '%s\n' 'import "server-only"; export const secret = "server";' > src/server.ts
printf '%s\n' '"use client"; import type { secret } from "./server"; export type Secret = typeof secret;' 'export const modulePromise = import(`./${String(Date.now())}`);' > src/client.ts
npx --no-install vibe-check src/client.ts | tee client-types.log
grep -q '^0 issues in 0 files$' client-types.log

printf '%s\n' 'export const secretPromise = import("./server");' > src/load.ts
printf '%s\n' '"use client"; export { secretPromise } from "./load";' > src/client.ts
if npx --no-install vibe-check src/client.ts > client-boundary.log; then
  printf '%s\n' 'The checker accepted a server-only import from a client module.' >&2
  exit 1
fi
cat client-boundary.log
grep -q 'client-bundle/no-server-only' client-boundary.log
grep -q 'src/client.ts -> src/load.ts -> src/server.ts' client-boundary.log

# Lint runs with the generated config: a built-in oxlint rule and a rule
# from the packaged JS plugins both report.
printf '%s\n' 'export function check(value: string): string {' '  if (value === "") {' '    throw new Error("empty");' '  }' '  debugger;' '  return value;' '}' > src/lint.ts
if npx --no-install vibe-check src/lint.ts > lint.log 2>&1; then
  printf '%s\n' 'The checker accepted lint violations.' >&2
  exit 1
fi
cat lint.log
grep -q 'eslint(no-debugger)' lint.log
grep -q 'restricted(no-throw)' lint.log
if grep -q 'could not be loaded\|Failed to load' lint.log; then
  printf '%s\n' 'check.config.ts did not load cleanly.' >&2
  exit 1
fi
find src/lint.ts -delete

printf '%s\n' 'export const greeting: string = 7;' > src/sample.ts
if npx --no-install vibe-check src/sample.ts > diagnostics.log; then
  printf '%s\n' 'The checker accepted a TypeScript type error.' >&2
  exit 1
fi
cat diagnostics.log
grep -q 'TS2322' diagnostics.log
