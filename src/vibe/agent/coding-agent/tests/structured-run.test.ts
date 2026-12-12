import assert from "node:assert/strict";
import { it } from "node:test";

import { z } from "zod";

import { CodingAgentProvider } from "../enum";
import { StructuredRun } from "../runtime/structured-run";

it("pipes the Claude prompt and removes derived settings from the supplied child environment", async () => {
  const prompt = "Use stdin for the current turn.\nSecond line.";
  const run = new StructuredRun(
    {
      bin: process.execPath,
      provider: CodingAgentProvider.CLAUDE_CODE,
      args: [
        "-e",
        `const { readFileSync, writeSync } = require("node:fs");
         const result = JSON.stringify([
           readFileSync(0, "utf8"),
           process.env.STRUCTURED_RUN_KEEP,
           process.env.STRUCTURED_RUN_DERIVED ?? null,
           process.env.CLAUDECODE ?? null,
         ]);
         writeSync(1, JSON.stringify({ type: "result", result }) + "\\n");`,
      ],
      progress: () => undefined,
      stdin: prompt,
      env: {
        ...process.env,
        STRUCTURED_RUN_KEEP: "caller value",
        STRUCTURED_RUN_DERIVED: "instance value",
        VIBE_DERIVED_ENV_KEYS: "STRUCTURED_RUN_DERIVED",
        CLAUDECODE: "parent marker",
      },
    },
    { cwd: process.cwd(), name: "test", prompt: "unused argv prompt" },
  );
  try {
    run.start();
    const result = await run.result();
    assert.equal(
      result.status,
      "completed",
      result.error ?? "Structured run failed",
    );
    const output = z
      .tuple([z.string(), z.string(), z.null(), z.null()])
      .safeParse(JSON.parse(result.message));
    assert.ok(output.success);
    assert.deepEqual(output.data, [prompt, "caller value", null, null]);
  } finally {
    run.close();
  }
});
