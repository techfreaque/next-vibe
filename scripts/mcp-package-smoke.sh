#!/usr/bin/env bash
# Packs @next-vibe/mcp, installs it in an empty folder and talks to it with Node only.
set -euo pipefail

repo_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
package_dir=$(cd "$1" && pwd)
smoke_dir=$(mktemp -d "${TMPDIR:-/tmp}/next-vibe-mcp-smoke.XXXXXXXX")
trap 'find "$smoke_dir" -delete' EXIT

pack_dir="$smoke_dir"
if [[ -n "${MCP_TARBALL_DIR:-}" ]]; then
  mkdir -p "$MCP_TARBALL_DIR"
  pack_dir=$(cd "$MCP_TARBALL_DIR" && pwd)
  cp "$package_dir/server.json" "$pack_dir/"
fi
(cd "$package_dir" && npm pack --silent --pack-destination "$pack_dir") >"$smoke_dir/name"
tarball="$pack_dir/$(tail -n 1 "$smoke_dir/name")"

for name in LICENSING.md LICENSE-GPL-3.0 LICENSE-MIT src/vibe/LICENSE; do
  tar -xOf "$tarball" "package/$name" | cmp - "$repo_dir/$name"
done
# npm would install the original; the browser tools need our patch.
chrome_tools=node_modules/chrome-devtools-mcp/build/src/McpResponse.js
tar -xOf "$tarball" "package/$chrome_tools" | cmp - "$repo_dir/$chrome_tools"

mkdir "$smoke_dir/work"
cd "$smoke_dir/work"
npm init -y >/dev/null
npm install --ignore-scripts --no-audit --no-fund "$tarball"

node --input-type=commonjs <<'NODE'
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { readdirSync } = require("node:fs");
const bin = "node_modules/@next-vibe/mcp/bin/vibe-mcp.js";
const before = readdirSync(".");
const call = (id, name, args) => ({ id, method: "tools/call", params: { name, arguments: args } });
const messages = [
  { id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "smoke", version: "1" } } },
  { method: "notifications/initialized" },
  { id: 2, method: "tools/list" },
  call(3, "tool-help", { toolName: "desktop-screenshot" }),
  call(4, "execute-tool", { toolName: "desktop-screenshot" }),
];
// The server ends with its input, so the input stays open until it answered.
const talk = `
  const child = require("node:child_process").spawn(process.execPath, [${JSON.stringify(bin)}], { stdio: ["pipe", "pipe", "inherit"] });
  let out = "";
  child.stdout.on("data", (chunk) => { out += chunk; if (out.split("\\n").length > 4) child.stdin.end(); });
  child.on("exit", (code) => { process.stdout.write(out); process.exitCode = code; });
  child.stdin.write(${JSON.stringify(messages.map((message) => `${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`).join(""))});
`;
const run = spawnSync(process.execPath, ["-e", talk], {
  encoding: "utf8", timeout: 30_000,
  env: { ...process.env, UNBOTTLED_API_URL: "http://127.0.0.1:9", UNBOTTLED_API_KEY: "", UNBOTTLED_MCP_ALLOW: "" },
});
assert.equal(run.status, 0, run.stderr || run.error?.message);
const answers = new Map(run.stdout.trim().split("\n").map((line) => JSON.parse(line)).map((answer) => [answer.id, answer.result]));
assert.deepEqual(answers.get(2).tools.map(({ name }) => name).sort(), ["execute-tool", "tool-help"]);
assert.match(answers.get(3).content[0].text, /Input schema: \{/);
assert.equal(answers.get(4).isError, true);
assert.match(answers.get(4).content[0].text, /UNBOTTLED_MCP_ALLOW=desktop/);
assert.deepEqual(readdirSync("."), before, "the server left files in the folder it was started from");
process.stdout.write(`Lists two tools, ${JSON.stringify(answers.get(2).tools).length} characters\n`);
NODE
