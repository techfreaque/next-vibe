import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterAll, describe, expect, it } from "bun:test";

import {
  DERIVED_ENV_KEYS_VAR,
  externalProcessEnv,
  readDerivedEnvKeys,
  recordDerivedEnvKeys,
} from "./derived-env";
import { argvPreviewMode } from "./detect";

const REPO_ROOT = resolve(import.meta.dir, "../../..");
const ENVIRONMENT_TS = resolve(
  REPO_ROOT,
  "src/vibe/platforms/cli/runtime/environment.ts",
);
const CORE_ENV_TS = resolve(REPO_ROOT, "src/vibe/core/env.ts");
const PID_TS = resolve(REPO_ROOT, "src/vibe/platforms/web/pid.ts");

const scriptDir = mkdtempSync(join(tmpdir(), "vibe-derived-env-"));
afterAll(() => {
  rmSync(scriptDir, { recursive: true, force: true });
});

describe("derived env bookkeeping", () => {
  it("unions recorded keys and drops them for external programs", () => {
    const env: Record<string, string | undefined> = {
      PATH: "/usr/bin",
      HOME: "/home/x",
      IS_PREVIEW_MODE: "false",
      NODE_ENV: "development",
      VIBE_LOG_FILE: ".atlas.log",
    };
    recordDerivedEnvKeys(env, ["IS_PREVIEW_MODE", "NODE_ENV"]);
    recordDerivedEnvKeys(env, ["VIBE_LOG_FILE", DERIVED_ENV_KEYS_VAR]);
    expect([...readDerivedEnvKeys(env)]).toEqual([
      "IS_PREVIEW_MODE",
      "NODE_ENV",
      "VIBE_LOG_FILE",
    ]);
    expect(externalProcessEnv(env)).toEqual({
      PATH: "/usr/bin",
      HOME: "/home/x",
    });
  });

  it("keeps everything when nothing was derived", () => {
    expect(externalProcessEnv({ A: "1", B: undefined })).toEqual({ A: "1" });
  });
});

describe("argvPreviewMode", () => {
  it("lets the command line name the instance", () => {
    expect(argvPreviewMode(["--hermes", "dev"])).toBe(true);
    expect(argvPreviewMode(["dev", "--preview"])).toBe(true);
    expect(argvPreviewMode(["dev"])).toBe(false);
    expect(argvPreviewMode(["d"])).toBe(false);
    expect(argvPreviewMode(["sql", "select 1"])).toBeUndefined();
  });
});

/** Boot the CLI env in a child with `args` and an inherited env; report the instance. */
async function bootInstance(
  args: string[],
  inherited: Record<string, string>,
): Promise<{ preview: boolean; pidFile: string; derived: string[] }> {
  const script = join(scriptDir, `boot-${String(Date.now())}.ts`);
  writeFileSync(
    script,
    `await import(${JSON.stringify(ENVIRONMENT_TS)});
     const { coreEnv } = await import(${JSON.stringify(CORE_ENV_TS)});
     const { devPidFileFor } = await import(${JSON.stringify(PID_TS)});
     process.stdout.write(JSON.stringify({
       preview: coreEnv.IS_PREVIEW_MODE,
       pidFile: devPidFileFor(coreEnv.IS_PREVIEW_MODE),
       derived: (process.env.${DERIVED_ENV_KEYS_VAR} ?? "").split(","),
     }));`,
  );
  const proc = Bun.spawn([process.execPath, script, ...args], {
    cwd: REPO_ROOT,
    env: { ...process.env, ...inherited },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [out, err, code] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  if (code !== 0) {
    throw new Error(`child exited ${String(code)}: ${err}`);
  }
  const line = out.trim().split("\n").at(-1) ?? "";
  const parsed: { preview: boolean; pidFile: string; derived: string[] } =
    JSON.parse(line);
  return parsed;
}

describe("dev instance resolution under an inherited vibe env", () => {
  it("`vibe --hermes dev` from an Atlas-spawned shell stays Hermes", async () => {
    const result = await bootInstance(["--hermes", "dev"], {
      IS_PREVIEW_MODE: "false",
    });
    expect(result.preview).toBe(true);
    expect(result.pidFile).toBe(".tmp/.hermes-dev.pid");
  }, 60_000);

  it("`vibe dev` from a Hermes-spawned shell stays Atlas", async () => {
    const result = await bootInstance(["dev"], { IS_PREVIEW_MODE: "true" });
    expect(result.preview).toBe(false);
    expect(result.pidFile).toBe(".tmp/.atlas.pid");
  }, 60_000);

  it("records the instance keys it derived for external programs", async () => {
    const result = await bootInstance(["dev"], {});
    expect(result.derived).toContain("IS_PREVIEW_MODE");
  }, 60_000);
});
