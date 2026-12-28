import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { expect, it } from "bun:test";

import { readMeta } from "../../ai-stream/providers/native-agent/runtime/meta";

const name = "finalize-fixture";
const prompt = "First line of the saved reply\nSecond line of the saved reply";
const repo = resolve(import.meta.dir, "../../../../..");
const entrypoint = join(repo, "src/vibe/platforms/cli/vibe-runtime.ts");
const preload = join(import.meta.dir, "finalize-preload.fixture.ts");
const userId = crypto.randomUUID();

it.each(["none", "formatter", "widget"])(
  "prints the saved reply when the finalize import failure is %s",
  async (failure) => {
    const dir = mkdtempSync(join(tmpdir(), "vibe-finalize-"));
    try {
      const state = join(dir, "state");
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
            VIBE_TEST_FINALIZE_USER: userId,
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

      const saved = readMeta(join(state, "native", userId), name);
      const expectedReply = `reply: ${prompt}`;
      expect(saved?.last?.status).toBe("completed");
      expect(saved?.last?.message).toBe(expectedReply);
      expect(stdout).toContain(expectedReply);
    } finally {
      const cleanup = Bun.spawnSync(["find", dir, "-depth", "-delete"]);
      expect(cleanup.exitCode, cleanup.stderr.toString()).toBe(0);
    }
  },
);
