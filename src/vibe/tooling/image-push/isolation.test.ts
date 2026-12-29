import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "bun:test";

import { createEndpointLogger } from "../../logger/server";
import {
  buildGateChildEnv,
  buildGateGitEnv,
  GIT_REPO_SELECTOR_ENV_KEYS,
  runDeployGate,
} from "./deploy-gate";
import { imagePushEnv } from "./env";
import { scopedTranslation } from "./i18n";
import { buildSnapshotBashArgs, resolveImageBuildScriptPath } from "./transfer";

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function runGit(
  cwd: string,
  args: readonly string[],
  env?: NodeJS.ProcessEnv,
): string {
  const res = spawnSync("git", args, {
    cwd,
    env: env ?? buildGateGitEnv(process.env),
    encoding: "utf-8",
  });
  if (res.status !== 0) {
    return `ERR(${String(res.status)}): ${res.stderr}`;
  }
  return res.stdout.trim();
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("deploy-gate git environment isolation", () => {
  it("strips all parent git selector env vars in buildGateGitEnv and buildGateChildEnv", () => {
    const poisoned: NodeJS.ProcessEnv = {
      NODE_ENV: "test",
      PATH: "/usr/bin",
      PROJECT_ROOT: "/foreign/repo",
      GIT_DIR: "/foreign/repo/.git",
      GIT_WORK_TREE: "/foreign/repo",
      GIT_COMMON_DIR: "/foreign/repo/.git",
      GIT_INDEX_FILE: "/foreign/repo/.git/index",
      GIT_OBJECT_DIRECTORY: "/foreign/repo/.git/objects",
      GIT_ALTERNATE_OBJECT_DIRECTORIES: "/foreign/alt",
      GIT_NAMESPACE: "foreign",
      GIT_SUPER_PREFIX: "sub/",
      GIT_PREFIX: "sub/",
    };

    const gitEnv = buildGateGitEnv(poisoned);
    const childEnv = buildGateChildEnv(poisoned);

    expect(gitEnv.PATH).toBe("/usr/bin");
    expect(childEnv.PATH).toBe("/usr/bin");
    expect(childEnv.PROJECT_ROOT).toBeUndefined();

    for (const key of GIT_REPO_SELECTOR_ENV_KEYS) {
      expect(gitEnv[key]).toBeUndefined();
      expect(childEnv[key]).toBeUndefined();
    }
  });

  it("isolates real scratch git commands in contextDir even when parent exports GIT_DIR/GIT_WORK_TREE/GIT_COMMON_DIR/GIT_INDEX_FILE", async () => {
    const root = makeTempDir("vibe-gate-git-iso-");
    const parentRepo = join(root, "parent-repo");
    const buildRoot = join(root, "build-root");
    const contextDir = join(buildRoot, "deadbeef");
    mkdirSync(join(parentRepo, "node_modules"), { recursive: true });
    mkdirSync(join(contextDir, "src", "vibe", "platforms", "cli"), {
      recursive: true,
    });

    // Initialize a real parent repo with a sentinel file + commit.
    writeFileSync(join(parentRepo, ".gitignore"), "/.tmp\n");
    writeFileSync(join(parentRepo, "parent-sentinel.txt"), "parent-v1\n");
    runGit(parentRepo, ["init", "-q"]);
    runGit(parentRepo, ["add", ".gitignore", "parent-sentinel.txt"]);
    runGit(parentRepo, [
      "-c",
      "user.name=test",
      "-c",
      "user.email=test@vibe.local",
      "-c",
      "commit.gpgsign=false",
      "commit",
      "-q",
      "--no-verify",
      "-m",
      "parent-baseline",
    ]);
    const parentHeadBefore = runGit(parentRepo, ["rev-parse", "HEAD"]);

    // Minimal exported tree with a fake vibe-runtime.ts.
    writeFileSync(
      join(contextDir, "src", "vibe", "platforms", "cli", "vibe-runtime.ts"),
      `const cmd = process.argv[2];
if (cmd === "gen") {
  process.stdout.write("Generated OK\\n");
} else if (cmd === "check") {
  process.stdout.write("Oxlint 0 issues\\nNo issues found\\n");
}
`,
    );
    writeFileSync(
      join(contextDir, ".gitignore"),
      "node_modules\n/.tmp\n/.env\n",
    );
    writeFileSync(join(contextDir, "export-only.txt"), "from-export\n");
    const releaseTools = join(
      contextDir,
      "src",
      "vibe",
      "tooling",
      "testing",
      "ci",
    );
    mkdirSync(releaseTools, { recursive: true });
    writeFileSync(
      join(releaseTools, "run-release.sh"),
      // The gate runs in its own checkout and behind everybody else.
      'test "$(git rev-parse --show-toplevel)" = "$PWD" && test "$(nice)" -ge 15\n',
    );

    // Poison process.env with parent git repo selectors.
    const savedEnv: Record<string, string | undefined> = {
      GIT_DIR: process.env.GIT_DIR,
      GIT_WORK_TREE: process.env.GIT_WORK_TREE,
      GIT_COMMON_DIR: process.env.GIT_COMMON_DIR,
      GIT_INDEX_FILE: process.env.GIT_INDEX_FILE,
    };
    process.env.GIT_DIR = join(parentRepo, ".git");
    process.env.GIT_WORK_TREE = parentRepo;
    process.env.GIT_COMMON_DIR = join(parentRepo, ".git");
    process.env.GIT_INDEX_FILE = join(parentRepo, ".git", "index");

    const logger = createEndpointLogger(false, "en-US");
    const { t } = scopedTranslation.scopedT("en-US");

    const testLane = imagePushEnv.VIBE_OPS_DEPLOY_TEST_LANE;
    imagePushEnv.VIBE_OPS_DEPLOY_TEST_LANE = undefined;
    try {
      const result = await runDeployGate(
        {
          sha: "deadbeef1234567890",
          shortSha: "deadbeef",
          contextDir,
          buildRoot,
          repoRoot: parentRepo,
          skipCheck: undefined,
        },
        logger,
        t,
      );

      expect(result.success).toBe(true);
    } finally {
      imagePushEnv.VIBE_OPS_DEPLOY_TEST_LANE = testLane;
      for (const [key, value] of Object.entries(savedEnv)) {
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      }
    }

    // Parent repo HEAD, status, and sentinel file must be 100% untouched.
    expect(runGit(parentRepo, ["rev-parse", "HEAD"])).toBe(parentHeadBefore);
    expect(runGit(parentRepo, ["status", "--porcelain"])).toBe("");
    expect(readFileSync(join(parentRepo, "parent-sentinel.txt"), "utf-8")).toBe(
      "parent-v1\n",
    );
    expect(existsSync(join(parentRepo, "export-only.txt"))).toBe(false);
    // Export still has its own file and cleaned up scratch .git.
    expect(readFileSync(join(contextDir, "export-only.txt"), "utf-8")).toBe(
      "from-export\n",
    );
    expect(existsSync(join(contextDir, ".git"))).toBe(false);
  }, 30_000);
});

describe("image-build wrapper isolation", () => {
  it("resolves and snapshots scripts/image-build.sh from contextDir rather than divergent live repoRoot", () => {
    const root = makeTempDir("vibe-image-wrapper-iso-");
    const liveRepo = join(root, "live-repo");
    const contextDir = join(root, "exported-commit");
    mkdirSync(join(liveRepo, "scripts"), { recursive: true });
    mkdirSync(join(contextDir, "scripts"), { recursive: true });

    const liveScript = join(liveRepo, "scripts", "image-build.sh");
    const exportScript = join(contextDir, "scripts", "image-build.sh");

    writeFileSync(
      liveScript,
      "#!/usr/bin/env bash\necho LIVE-WORKING-TREE-WRAPPER\nexit 99\n",
    );
    writeFileSync(
      exportScript,
      '#!/usr/bin/env bash\nprintf "EXPORT-WRAPPER:%s:%s:%s\\n" "$1" "$2" "$PWD"\n',
    );
    chmodSync(liveScript, 0o755);
    chmodSync(exportScript, 0o755);

    const resolved = resolveImageBuildScriptPath(contextDir);
    expect(resolved).toBe(exportScript);
    expect(resolved).not.toBe(liveScript);

    const snapshot = buildSnapshotBashArgs(resolved, [
      "next-vibe-builder",
      "46",
    ]);
    expect(snapshot.ok).toBe(true);
    if (!snapshot.ok) {
      return;
    }

    // Mutate the export script on disk after snapshotting to prove bash -c snapshot stability.
    writeFileSync(exportScript, "#!/usr/bin/env bash\necho MUTATED\nexit 88\n");

    const run = spawnSync("bash", snapshot.args, {
      cwd: contextDir,
      encoding: "utf-8",
    });
    expect(run.status).toBe(0);
    expect(run.stdout.trim()).toBe(
      `EXPORT-WRAPPER:next-vibe-builder:46:${realpathSync(contextDir)}`,
    );
  });

  it("fails cleanly instead of falling back to live repo when contextDir lacks scripts/image-build.sh", () => {
    const root = makeTempDir("vibe-image-wrapper-missing-");
    const contextDir = join(root, "old-commit-export");
    mkdirSync(contextDir, { recursive: true });

    const resolved = resolveImageBuildScriptPath(contextDir);
    const snapshot = buildSnapshotBashArgs(resolved, [
      "next-vibe-builder",
      "46",
    ]);
    expect(snapshot.ok).toBe(false);
  });
});
