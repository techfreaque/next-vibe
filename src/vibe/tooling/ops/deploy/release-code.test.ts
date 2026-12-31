import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, expect, it } from "bun:test";
import {
  ErrorResponseTypes,
  failInline,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { buildGateGitEnv } from "../../image-push/deploy-gate";
import {
  onlyToolDiffers,
  releaseCodeRoot,
  runWithReleaseCode,
} from "./release-code";

const CLI = "src/vibe/platforms/cli/vibe-runtime.ts";
const logger = createEndpointLogger(false, "en-GLOBAL");
let repo = "";

function git(...args: string[]): void {
  const result = spawnSync(
    "git",
    ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args],
    { cwd: repo, env: buildGateGitEnv(process.env), encoding: "utf8" },
  );
  expect(result.stderr).toBe("");
}

/** A release tool that answers with its own name, its input and its folder. */
function writeTool(answer: string): void {
  writeFileSync(join(repo, CLI), answer);
}

const answering = (name: string): string => `
  import { writeFileSync } from "node:fs";
  writeFileSync(process.env.VIBE_RELEASE_RESULT, JSON.stringify({
    success: true,
    data: { code: "${name}", args: process.argv.slice(2), cwd: process.cwd(), root: process.env.VIBE_RELEASE_CODE_ROOT },
    isErrorResponse: true,
  }));`;

const response = z.object({
  code: z.string(),
  args: z.array(z.string()).optional(),
  cwd: z.string().optional(),
  root: z.string().optional(),
});

function runTool(): ReturnType<typeof runWithReleaseCode<z.infer<typeof response>>> {
  return runWithReleaseCode(
    {
      alias: "ops-deploy",
      input: { mode: "roll", commit: "HEAD" },
      commit: "HEAD",
      locale: "en-GLOBAL",
      response,
      repoRoot: repo,
      noResult: (message) =>
        failInline({ message, errorType: ErrorResponseTypes.INTERNAL_ERROR }),
    },
    logger,
    () => Promise.resolve(success({ code: "this process" })),
  );
}

beforeEach(() => {
  repo = realpathSync(mkdtempSync(join(tmpdir(), "release-code-")));
  for (const dir of ["src/vibe/platforms/cli", "scripts", "ha"]) {
    mkdirSync(join(repo, dir), { recursive: true });
  }
  for (const file of ["scripts/a", "ha/a", "tsconfig.json", "bunfig.toml", "package.json"]) {
    writeFileSync(join(repo, file), file.endsWith(".json") ? "{}" : "");
  }
  git("init", "-q");
});

afterEach(() => {
  delete process.env["VIBE_RELEASE_CODE_ROOT"];
  delete process.env["VIBE_RELEASE_RESULT"];
  rmSync(repo, { recursive: true, force: true });
});

it("runs the committed release tool while the checkout holds an open edit of it", async () => {
  writeTool(answering("commit"));
  git("add", ".");
  git("commit", "-qm", "tool");
  writeTool(answering("open edit"));

  const result = await runTool();
  expect(result).toMatchObject({ success: true, isErrorResponse: true });
  const data = result.success ? result.data : null;
  expect(data?.code).toBe("commit");
  expect(data?.args).toEqual([
    "ops-deploy",
    '--data={"mode":"roll","commit":"HEAD"}',
    "--locale",
    "en-GLOBAL",
  ]);
  // Settings and records stay those of the checkout, only the code moves.
  expect(data?.cwd).toBe(repo);
  expect(data?.root).toBe(join(repo, ".tmp/release-code", String(process.pid)));
  expect(readdirSync(join(repo, ".tmp/release-code"))).toEqual([]);
});

it("says how a release tool ended that left no result", async () => {
  writeTool("process.exit(3);");
  git("add", ".");
  git("commit", "-qm", "tool");
  expect(await runTool()).toMatchObject({ success: false, message: "exit 3" });
});

it("answers the process that started it once, and takes its scripts from the commit", async () => {
  expect(releaseCodeRoot(repo)).toBe(repo);
  const path = join(repo, "result.json");
  process.env["VIBE_RELEASE_CODE_ROOT"] = "/code/of/the/commit";
  process.env["VIBE_RELEASE_RESULT"] = path;
  expect(releaseCodeRoot(repo)).toBe("/code/of/the/commit");
  expect(await runTool()).toMatchObject({ data: { code: "this process" } });
  expect(JSON.parse(readFileSync(path, "utf8"))).toMatchObject({
    data: { code: "this process" },
  });
  // ops-deploy calls image-push in the same process: no second answer.
  rmSync(path);
  await runTool();
  expect(existsSync(path)).toBe(false);
});

it("lets a repaired tool ship another commit only when nothing else differs", () => {
  git("add", ".");
  git("commit", "-qm", "release");
  git("tag", "release");
  mkdirSync(join(repo, "src/vibe/tooling"), { recursive: true });
  writeFileSync(join(repo, "src/vibe/tooling/smoke.ts"), "");
  git("add", ".");
  git("commit", "-qm", "repair the tool");
  expect(onlyToolDiffers(repo, "release", "HEAD")).toBe(true);
  expect(onlyToolDiffers(repo, "release", "no-such-commit")).toBe(false);
  writeFileSync(join(repo, "ha/a"), "host script");
  git("commit", "-qam", "and a host file");
  expect(onlyToolDiffers(repo, "release", "HEAD")).toBe(false);
});
