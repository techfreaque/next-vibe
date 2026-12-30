import { expect, test } from "bun:test";

const packageDir = process.env.MCP_PACKAGE_DIR ?? "";

test.skipIf(!packageDir)(
  "packed MCP server runs in an empty npm project",
  async () => {
    const result = Bun.spawn(
      ["bash", "scripts/mcp-package-smoke.sh", packageDir],
      { stdout: "inherit", stderr: "inherit" },
    );
    expect(await result.exited).toBe(0);
  },
  120_000,
);
