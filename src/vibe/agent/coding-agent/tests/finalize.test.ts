import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { expect, it } from "bun:test";

import { readMeta } from "../runtime/meta";

const name = "finalize-fixture";
const prompt = "First line of the saved reply\nSecond line of the saved reply";
const repo = resolve(import.meta.dir, "../../../../..");
const entrypoint = join(repo, "src/vibe/platforms/cli/vibe-runtime.ts");
const preload = join(import.meta.dir, "finalize-preload.fixture.ts");
const provider = join(import.meta.dir, "fake-codex.fixture.mjs");

it.each(["none", "formatter", "widget"])(
  "prints the saved reply when the finalize import failure is %s",
  async (failure) => {
    const dir = mkdtempSync(join(tmpdir(), "vibe-finalize-"));
    try {
      const state = join(dir, "state");
      const bin = join(dir, process.platform === "win32" ? "codex.cmd" : "codex");
      const runner =
        process.platform === "win32"
          ? `@echo off\r\nnode "${provider}" %*\r\n`
          : `#!/bin/sh\nexec node '${provider.replaceAll("'", "'\\''")}' "$@"\n`;
      writeFileSync(bin, runner, { mode: 0o700 });
      const child = Bun.spawn(
        [
          process.execPath,
          "--preload",
          preload,
          entrypoint,
          "coding-agent",
          `--name=${name}`,
          "--provider=codex",
          `--cwd=${dir}`,
          `--prompt=${prompt}`,
        ],
        {
          cwd: repo,
          env: {
            ...process.env,
            PCV_CODEX_BIN: bin,
            PCV_SUBAGENTS_HOME: state,
            VIBE_TEST_FINALIZE_IMPORT_FAILURE: failure,
          },
          stdout: "pipe",
          stderr: "pipe",
        },
      );
      const [exitCode, stdout, stderr] = await Promise.all([
        child.exited,
        new Response(child.stdout).text(),
        new Response(child.stderr).text(),
      ]);
      expect(stderr).not.toContain("Browser logger loaded");
      expect(exitCode, stdout + stderr).toBe(0);
      if (failure === "none") {
        expect(stdout).toMatch(/Status\s+completed/);
      } else {
        expect(stderr).toContain(`Rejected ${failure} import`);
        expect(stdout + stderr).toContain("missingFinalizeFixtureExport");
      }

      const saved = readMeta(state, name);
      const expectedReply = `new:${saved?.threadId}:${prompt}`;
      expect(saved?.last?.status).toBe("completed");
      expect(saved?.last?.message).toBe(expectedReply);
      expect(stdout).toContain(expectedReply);
    } finally {
      const cleanup = Bun.spawnSync(["find", dir, "-depth", "-delete"]);
      expect(cleanup.exitCode, cleanup.stderr.toString()).toBe(0);
    }
  },
);
