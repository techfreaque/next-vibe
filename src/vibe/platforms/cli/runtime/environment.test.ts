import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterEach, describe, expect, it } from "bun:test";
import { z } from "zod";

import { findProjectEnvironment } from "../../../env/project-environment";
import {
  ATLAS_DB_PATH,
  GENERATED_SECRETS_DIR,
  LEGACY_ATLAS_DB,
  PGLITE_STATE_DIR,
} from "../../../working-paths";

const envSubprocessResultSchema = z.object({
  envPath: z.string().nullable(),
  projectRoot: z.string().nullable(),
  sentinel: z.string().nullable(),
});

const envExampleSubprocessResultSchema = z.object({
  envPath: z.string().nullable(),
  projectRoot: z.string().nullable(),
  parentSentinel: z.string().nullable(),
  childExample: z.string().nullable(),
});

const REPO_ROOT = resolve(import.meta.dir, "../../../../..");
const ENV_MODULE_PATH = resolve(import.meta.dir, "environment.ts");
const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("findProjectEnvironment", () => {
  it("stops at standalone project boundary markers instead of loading parent .env", () => {
    for (const marker of [
      "bun.lock",
      "bun.lockb",
      "package-lock.json",
      "yarn.lock",
      "pnpm-lock.yaml",
      ".git",
      ".env.example",
    ]) {
      const parent = makeTempDir("vibe-env-boundary-");
      writeFileSync(
        join(parent, ".env"),
        "PARENT_ENV_SENTINEL=leaked-from-parent\n",
      );
      const child = join(parent, "child-checkout");
      const nested = join(child, "src", "feature");
      mkdirSync(nested, { recursive: true });
      writeFileSync(join(child, "package.json"), '{"name":"child"}\n');
      if (marker === ".git") {
        mkdirSync(join(child, ".git"), { recursive: true });
      } else {
        writeFileSync(join(child, marker), "");
      }

      expect(findProjectEnvironment(child)).toEqual({
        envPath: null,
        projectRoot: child,
      });
      expect(findProjectEnvironment(nested)).toEqual({
        envPath: null,
        projectRoot: child,
      });
    }
  });

  it("still walks up to workspace .env from monorepo sub-apps and nested source dirs", () => {
    const monorepo = makeTempDir("vibe-env-monorepo-");
    writeFileSync(join(monorepo, ".env"), "MONOREPO_SENTINEL=workspace-root\n");
    writeFileSync(join(monorepo, "bun.lock"), "");
    writeFileSync(join(monorepo, "package.json"), '{"name":"workspace"}\n');

    const subApp = join(monorepo, "apps", "web");
    const subAppSrc = join(subApp, "src");
    mkdirSync(subAppSrc, { recursive: true });
    writeFileSync(join(subApp, "package.json"), '{"name":"web"}\n');

    expect(findProjectEnvironment(subApp)).toEqual({
      envPath: join(monorepo, ".env"),
      projectRoot: monorepo,
    });
    expect(findProjectEnvironment(subAppSrc)).toEqual({
      envPath: join(monorepo, ".env"),
      projectRoot: monorepo,
    });
  });

  it("loads child .env when present inside a standalone checkout", () => {
    const parent = makeTempDir("vibe-env-child-own-");
    writeFileSync(join(parent, ".env"), "PARENT_ENV_SENTINEL=parent\n");
    const child = join(parent, "export");
    mkdirSync(child, { recursive: true });
    writeFileSync(join(child, "bun.lock"), "");
    writeFileSync(join(child, ".env"), "CHILD_ENV_SENTINEL=child\n");

    expect(findProjectEnvironment(child)).toEqual({
      envPath: join(child, ".env"),
      projectRoot: child,
    });
  });
});

describe("loadEnvironment subprocess isolation", () => {
  it("opens the default PGlite database at the project root from a nested cwd", async () => {
    const root = makeTempDir("vibe-pglite-project-root-");
    const nested = join(root, "src", "feature");
    mkdirSync(nested, { recursive: true });
    writeFileSync(join(root, "bun.lock"), "");
    const clientPath = join(REPO_ROOT, "src/vibe/database/client.ts");

    const proc = Bun.spawn(
      [
        process.execPath,
        "-e",
        `delete process.env.DATABASE_URL;
         const { getLivePgliteClient, pgliteReady } = await import(${JSON.stringify(clientPath)});
         const startupError = await pgliteReady;
         const pgliteClient = getLivePgliteClient();
         if (startupError || !pgliteClient) {
           console.error(startupError ?? 'PGlite did not open');
           process.exit(1);
         }
         await pgliteClient.close();
         process.exit(0);`,
      ],
      {
        cwd: nested,
        env: { ...process.env, IS_PREVIEW_MODE: "false" },
        stdin: "ignore",
        stdout: "ignore",
        stderr: "pipe",
      },
    );

    const [exitCode, stderr] = await Promise.all([
      proc.exited,
      new Response(proc.stderr).text(),
    ]);
    expect(exitCode, stderr).toBe(0);
    expect(existsSync(join(root, ATLAS_DB_PATH, "PG_VERSION"))).toBe(true);
    expect(existsSync(join(root, PGLITE_STATE_DIR))).toBe(true);
    expect(existsSync(join(root, LEGACY_ATLAS_DB))).toBe(false);
    expect(existsSync(join(nested, ATLAS_DB_PATH))).toBe(false);
  }, 30_000);

  it("never loads a parent .env sentinel across a standalone child boundary", async () => {
    const parent = makeTempDir("vibe-env-subproc-");
    writeFileSync(
      join(parent, ".env"),
      "VIBE_PARENT_SENTINEL=leaked-from-parent\n",
    );
    const child = join(parent, "exported-checkout");
    mkdirSync(child, { recursive: true });
    writeFileSync(join(child, "package.json"), '{"name":"child"}\n');
    writeFileSync(join(child, "bun.lock"), "");

    const cleanEnv: Record<string, string> = {};
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined && key !== "VIBE_PARENT_SENTINEL") {
        cleanEnv[key] = value;
      }
    }

    const proc = Bun.spawn(
      [
        process.execPath,
        "-e",
        `const mod = await import(${JSON.stringify(ENV_MODULE_PATH)});
         const res = mod.loadEnvironment();
         process.stdout.write(JSON.stringify({
           envPath: res.envPath,
           projectRoot: res.projectRoot,
           sentinel: process.env.VIBE_PARENT_SENTINEL ?? null,
         }));`,
      ],
      {
        cwd: child,
        env: cleanEnv,
        stdout: "pipe",
        stderr: "pipe",
      },
    );

    const [exitCode, stdout, stderr] = await Promise.all([
      proc.exited,
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
    ]);

    expect(exitCode, stderr).toBe(0);
    const parsed = envSubprocessResultSchema.parse(JSON.parse(stdout));
    expect(parsed.envPath).toBeNull();
    expect(parsed.projectRoot).toBe(child);
    expect(parsed.sentinel).toBeNull();
  });

  it("loads child defaults without creating a root .env or inheriting the parent", async () => {
    const parent = makeTempDir("vibe-env-example-");
    writeFileSync(
      join(parent, ".env"),
      "VIBE_PARENT_SENTINEL=leaked-from-parent\n",
    );
    const child = join(parent, "fresh-clone");
    mkdirSync(child, { recursive: true });
    writeFileSync(join(child, "package.json"), '{"name":"fresh-clone"}\n');
    writeFileSync(join(child, "bun.lock"), "");
    writeFileSync(
      join(child, ".env.example"),
      "VIBE_CHILD_EXAMPLE=from-child-example\n",
    );

    const cleanEnv: Record<string, string> = {};
    for (const [key, value] of Object.entries(process.env)) {
      if (
        value !== undefined &&
        key !== "VIBE_PARENT_SENTINEL" &&
        key !== "VIBE_CHILD_EXAMPLE"
      ) {
        cleanEnv[key] = value;
      }
    }

    const proc = Bun.spawn(
      [
        process.execPath,
        "-e",
        `const mod = await import(${JSON.stringify(ENV_MODULE_PATH)});
         const res = mod.loadEnvironment();
         process.stdout.write(JSON.stringify({
           envPath: res.envPath,
           projectRoot: res.projectRoot,
           parentSentinel: process.env.VIBE_PARENT_SENTINEL ?? null,
           childExample: process.env.VIBE_CHILD_EXAMPLE ?? null,
         }));`,
      ],
      {
        cwd: child,
        env: cleanEnv,
        stdout: "pipe",
        stderr: "pipe",
      },
    );

    const [exitCode, stdout, stderr] = await Promise.all([
      proc.exited,
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
    ]);

    expect(exitCode, stderr).toBe(0);
    const parsed = envExampleSubprocessResultSchema.parse(JSON.parse(stdout));
    expect(parsed.envPath).toBeNull();
    expect(parsed.projectRoot).toBe(child);
    expect(parsed.parentSentinel).toBeNull();
    expect(parsed.childExample).toBe("from-child-example");
    expect(existsSync(join(child, ".env"))).toBe(false);
    // Keep REPO_ROOT referenced to verify import location sanity
    expect(existsSync(REPO_ROOT)).toBe(true);
  });

  it("gives processes that start together one generated key, also without a .env", async () => {
    const root = makeTempDir("vibe-env-generated-");
    writeFileSync(join(root, "package.json"), '{"name":"fresh-clone"}\n');
    writeFileSync(join(root, "bun.lock"), "");
    const template =
      'JWT_SECRET_KEY="REPLACE_WITH_openssl_rand_hex_32_output"\n';
    writeFileSync(join(root, ".env.example"), template);
    const { JWT_SECRET_KEY: _inherited, ...env } = process.env;

    const start = async (
      extra: Record<string, string> = {},
    ): Promise<string> => {
      const proc = Bun.spawn(
        [
          process.execPath,
          "-e",
          `(await import(${JSON.stringify(ENV_MODULE_PATH)})).loadEnvironment();
           const { identityEnv } = await import(${JSON.stringify(join(REPO_ROOT, "src/vibe/identity/env.ts"))});
           process.stdout.write(identityEnv.JWT_SECRET_KEY);`,
        ],
        {
          cwd: root,
          env: { ...env, ...extra },
          stdout: "pipe",
          stderr: "pipe",
        },
      );
      const [exitCode, stdout, stderr] = await Promise.all([
        proc.exited,
        new Response(proc.stdout).text(),
        new Response(proc.stderr).text(),
      ]);
      expect(exitCode, stderr).toBe(0);
      return stdout;
    };

    // An image build leaves no key behind for all its installations to share.
    await start({ VIBE_BUILD_PLACEHOLDER_ENV: "true" });
    expect(existsSync(join(root, GENERATED_SECRETS_DIR))).toBe(false);

    const together = await Promise.all([start(), start(), start()]);
    expect(together[0]).toMatch(/^[0-9a-f]{64}$/);
    expect(new Set(together).size).toBe(1);
    expect(existsSync(join(root, ".env"))).toBe(false);
    const saved = statSync(join(root, GENERATED_SECRETS_DIR, "JWT_SECRET_KEY"));
    expect(saved.mode & 0o077).toBe(0);

    // Creating the .env later must not sign everybody out.
    writeFileSync(join(root, ".env"), template);
    expect(await start()).toBe(together[0]);
    expect(readFileSync(join(root, ".env"), "utf-8")).toContain(together[0]);

    // An installation that set its own key keeps it.
    const own = "c".repeat(64);
    writeFileSync(join(root, ".env"), `JWT_SECRET_KEY="${own}"\n`);
    expect(await start()).toBe(own);
    expect(readFileSync(join(root, ".env"), "utf-8")).toBe(
      `JWT_SECRET_KEY="${own}"\n`,
    );
  }, 60_000);

  it("does not strip PROJECT_ROOT for non-CLI environment.ts callers", async () => {
    const child = makeTempDir("vibe-env-noncli-projroot-");
    writeFileSync(join(child, "package.json"), '{"name":"child"}\n');
    writeFileSync(join(child, "bun.lock"), "");

    const proc = Bun.spawn(
      [
        process.execPath,
        "-e",
        `const mod = await import(${JSON.stringify(ENV_MODULE_PATH)});
         mod.loadEnvironment();
         process.stdout.write(process.env.PROJECT_ROOT ?? "<unset>");`,
      ],
      {
        cwd: child,
        env: { ...process.env, PROJECT_ROOT: "/caller/project-root" },
        stdout: "pipe",
        stderr: "pipe",
      },
    );

    const [exitCode, stdout, stderr] = await Promise.all([
      proc.exited,
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
    ]);

    expect(exitCode, stderr).toBe(0);
    expect(stdout).toBe("/caller/project-root");
  });
});
