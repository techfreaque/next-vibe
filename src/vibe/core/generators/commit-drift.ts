/**
 * `vibe gen --commit`: commit the generated output a commit needs.
 *
 * Generated files (endpoint meta per locale, page revisions, route indexes...)
 * aggregate the whole repo, so in a shared working tree no agent can tell which
 * generated changes belong to its own commit. Running `vibe gen` in the tree
 * mixes in other agents' uncommitted work; skipping it leaves HEAD stale and the
 * deploy gate regenerates what the commit never carried.
 *
 * This derives the answer from the commit instead of the tree:
 *   1. export HEAD (`git archive`) into `.tmp/gen-commit/`, secretless like the
 *      deploy gate (`.env.example` as `.env`, no API keys, no DB URLs);
 *   2. run `vibe gen --force` there with Git history pinned to the export SHA
 *      (a second pass when the env index changed);
 *   3. diff the export against HEAD with a throwaway index (read-only on the repo);
 *   4. commit exactly those files with `git commit --only`, reading them from the
 *      export. The commit never reads the shared tree: a dev server rewrites
 *      generated files there within a second, and that once committed another
 *      agent's unapproved route;
 *   5. bring the tree up to date. Files that hold other agents' uncommitted
 *      changes keep them (3-way merged with the new output when that merges
 *      cleanly).
 *
 * Runs are serialized by a lock file. If HEAD moved during generation and one of
 * the drifted files changed in between, the run starts over from the new HEAD.
 */

import "server-only";

import { spawn } from "node:child_process";
import {
  closeSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve as resolvePath,
} from "node:path";

import type { EndpointLogger } from "../../logger/types";
import {
  buildGateChildEnv,
  buildGateGitEnv,
  evaluateVibeGenResult,
} from "../../tooling/image-push/deploy-gate";
import {
  ErrorResponseTypes,
  failInline,
  type ResponseType,
  success,
} from "../route/response.schema";
import { parseError } from "../utils/parse-error";
import {
  generatorFromContent,
  summarizeByGenerator,
} from "./shared/generated-by";

const VIBE_RUNTIME_REL = join(
  "src",
  "vibe",
  "platforms",
  "cli",
  "vibe-runtime.ts",
);
const MAX_ATTEMPTS = 5;
const LOCK_POLL_MS = 2000;
const LOCK_WAIT_MS = 30 * 60 * 1000;
/** stderr only: stdout carries file contents (git show, merge-file) and is never cut. */
const MAX_STDERR_CHARS = 4 * 1024 * 1024;

/** Paths gen may touch in the export that are never commit material. */
function isCommitCandidate(path: string): boolean {
  if (path === ".env" || path === "node_modules") {
    return false;
  }
  // Secretless generation must never touch embeddings (they need the API key).
  if (path.endsWith(".embedding.ts")) {
    return false;
  }
  return !path.startsWith("src/generated/ai-fixtures/");
}

export interface GenCommitFile {
  path: string;
  generator: string;
  deleted: boolean;
  /** "updated": tree now holds the committed output; "kept": tree keeps uncommitted work on top. */
  tree: "updated" | "kept";
}

export interface GenCommitResult {
  baseSha: string;
  commitSha: string | null;
  files: GenCommitFile[];
  summary: string[];
}

interface CommandResult {
  code: number | null;
  stdout: Buffer;
  stderr: string;
  error?: string;
}

async function runCommand(
  command: string,
  args: string[],
  options: { cwd: string; env?: NodeJS.ProcessEnv },
): Promise<CommandResult> {
  return await new Promise<CommandResult>((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env ?? process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const chunks: Buffer[] = [];
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => {
      chunks.push(chunk);
    });
    child.stderr.on("data", (chunk: Buffer) => {
      if (stderr.length < MAX_STDERR_CHARS) {
        stderr += chunk.toString("utf-8");
      }
    });
    child.on("error", (err) => {
      resolve({
        code: null,
        stdout: Buffer.concat(chunks),
        stderr,
        error: err.message,
      });
    });
    child.on("close", (code) => {
      resolve({ code, stdout: Buffer.concat(chunks), stderr });
    });
  });
}

/**
 * `git archive <sha> | tar -x -C <dir>`. The pipe runs in bash: Bun's
 * stdout->stdin stream piping breaks (EPIPE) on archives this size.
 * sha and dir are positional arguments, never interpolated into the script.
 */
async function exportCommit(
  repoRoot: string,
  sha: string,
  dir: string,
  env: NodeJS.ProcessEnv,
): Promise<string | null> {
  const run = await runCommand(
    "bash",
    [
      "-o",
      "pipefail",
      "-c",
      'git archive --format=tar "$1" | tar -x -C "$2"',
      "export-commit",
      sha,
      dir,
    ],
    { cwd: repoRoot, env },
  );
  if (run.code === 0) {
    return null;
  }
  return `export of ${sha.slice(0, 10)} failed (${String(run.code)}): ${run.error ?? run.stderr.trim()}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function pidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Exclusive lock file holding our pid; stale locks of dead processes are taken over. */
async function acquireLock(
  path: string,
  logger: EndpointLogger,
): Promise<boolean> {
  const deadline = Date.now() + LOCK_WAIT_MS;
  let announced = false;
  while (Date.now() < deadline) {
    try {
      const fd = openSync(path, "wx");
      writeFileSync(fd, String(process.pid));
      closeSync(fd);
      return true;
    } catch {
      const holder = Number.parseInt(readFileOr(path, ""), 10);
      if (!Number.isFinite(holder) || !pidAlive(holder)) {
        unlinkIfPresent(path);
        continue;
      }
      if (!announced) {
        logger.info(
          `vibe gen --commit: waiting for the run of pid ${String(holder)}`,
        );
        announced = true;
      }
      await sleep(LOCK_POLL_MS);
    }
  }
  return false;
}

function readFileOr(path: string, fallback: string): string {
  try {
    return readFileSync(path, "utf-8");
  } catch {
    return fallback;
  }
}

function readBufferOrNull(path: string): Buffer | null {
  try {
    return readFileSync(path);
  } catch {
    return null;
  }
}

function unlinkIfPresent(path: string): void {
  try {
    unlinkSync(path);
  } catch {
    // already gone
  }
}

function parsesAsJson(content: Buffer): boolean {
  try {
    JSON.parse(content.toString("utf-8"));
    return true;
  } catch {
    return false;
  }
}

function sameBytes(a: Buffer | null, b: Buffer | null): boolean {
  if (a === null || b === null) {
    return a === b;
  }
  return a.equals(b);
}

function writeTreeFile(
  root: string,
  path: string,
  content: Buffer | null,
): void {
  const abs = join(root, path);
  if (content === null) {
    unlinkIfPresent(abs);
    return;
  }
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

/** Parses `git status --porcelain=v1 -z` into paths the export changed relative to the throwaway index. */
export function parseStatusZ(
  output: Buffer,
): { path: string; deleted: boolean }[] {
  const entries: { path: string; deleted: boolean }[] = [];
  for (const record of output.toString("utf-8").split("\0")) {
    if (record.length < 4) {
      continue;
    }
    // Only the worktree column (Y) is drift. The index column (X) compares the
    // throwaway index (= sha) with the repo's current HEAD, which moves when
    // other agents commit during generation.
    const y = record[1];
    if (record.startsWith("??")) {
      entries.push({ path: record.slice(3), deleted: false });
    } else if (y !== " ") {
      entries.push({ path: record.slice(3), deleted: y === "D" });
    }
  }
  return entries;
}

export interface DriftScan {
  sha: string;
  exportDir: string;
  files: { path: string; deleted: boolean }[];
}

/**
 * Whether one of these repo-relative paths is an input of a generator. The
 * generators name their inputs themselves; their own code counts too. A deleted
 * file is compared by name, because no generator lists it any more.
 */
export async function feedsGenerator(
  root: string,
  paths: readonly string[],
): Promise<boolean> {
  const changed = paths.filter((path) => !/\.test\.tsx?$/.test(path));
  if (
    changed.some(
      (path) =>
        path.startsWith("src/vibe/core/generators/") ||
        basename(path) === "generator.ts",
    )
  ) {
    return true;
  }
  const { GENERATORS_REGISTRY } = await import("@/generated/generators/index");
  const inputs = new Set(
    GENERATORS_REGISTRY.filter((generator) => generator.enabled)
      .flatMap((generator) => generator.findInputs())
      .map((path) => relative(root, resolvePath(root, path))),
  );
  const names = new Set([...inputs].map((path) => basename(path)));
  return changed.some(
    (path) =>
      inputs.has(path) ||
      (!existsSync(join(root, path)) && names.has(basename(path))),
  );
}

/** Steps 1-3: export `sha`, generate secretlessly, list the files that differ. */
async function scanDrift(
  repoRoot: string,
  gitDir: string,
  sha: string,
  exportDir: string,
  logger: EndpointLogger,
): Promise<ResponseType<DriftScan>> {
  mkdirSync(exportDir, { recursive: true });

  logger.info(`vibe gen --commit: exporting ${sha.slice(0, 10)}`);
  const exportError = await exportCommit(
    repoRoot,
    sha,
    exportDir,
    buildGateGitEnv(process.env),
  );
  if (exportError) {
    return failInline({
      message: exportError,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  symlinkSync(join(repoRoot, "node_modules"), join(exportDir, "node_modules"));
  return await generateInExport(gitDir, sha, exportDir, logger);
}

/**
 * Steps 2 and 3 for an export of `sha` that is already there. It may hold a
 * change on top of `sha` (the commit gate); those files are listed as well.
 */
export async function generateInExport(
  gitDir: string,
  sha: string,
  exportDir: string,
  logger: EndpointLogger,
): Promise<ResponseType<DriftScan>> {
  const gitEnv = buildGateGitEnv(process.env);
  // The model changelog reads Git history. Give the export its own detached
  // HEAD and refs, with read access to the source repository's objects.
  const history = await runCommand("git", ["init", "--quiet", "--template="], {
    cwd: exportDir,
    env: gitEnv,
  });
  if (history.code !== 0) {
    return failInline({
      message: `Could not initialize Git history in the export: ${history.error ?? history.stderr}`,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
  const objectInfo = join(exportDir, ".git", "objects", "info");
  writeFileSync(join(objectInfo, "alternates"), `${join(gitDir, "objects")}\n`);
  const pinned = await runCommand(
    "git",
    ["update-ref", "--no-deref", "HEAD", sha],
    { cwd: exportDir, env: gitEnv },
  );
  if (pinned.code !== 0) {
    return failInline({
      message: `Could not pin Git history to ${sha}: ${pinned.error ?? pinned.stderr}`,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  // Same secretless setup as the deploy gate (image-push/deploy-gate.ts).
  const envExample = join(exportDir, ".env.example");
  if (existsSync(envExample)) {
    copyFileSync(envExample, join(exportDir, ".env"));
  } else {
    writeFileSync(join(exportDir, ".env"), "");
  }

  const childEnv = buildGateChildEnv(process.env);
  const bun = process.execPath.endsWith("bun") ? process.execPath : "bun";
  const runtime = join(exportDir, VIBE_RUNTIME_REL);
  const indexFile = `${exportDir}.index`;
  const scanEnv: NodeJS.ProcessEnv = {
    ...gitEnv,
    GIT_DIR: gitDir,
    GIT_WORK_TREE: exportDir,
    GIT_INDEX_FILE: indexFile,
  };

  const listDrift = async (): Promise<
    ResponseType<{ path: string; deleted: boolean }[]>
  > => {
    // A throwaway index of `sha` (never the shared index), refreshed against the export.
    const readTree = await runCommand("git", ["read-tree", sha], {
      cwd: exportDir,
      env: scanEnv,
    });
    if (readTree.code !== 0) {
      return failInline({
        message: `git read-tree failed: ${readTree.error ?? readTree.stderr}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    await runCommand("git", ["update-index", "-q", "--refresh"], {
      cwd: exportDir,
      env: scanEnv,
    });
    const status = await runCommand(
      "git",
      ["status", "--porcelain=v1", "-z", "-uall", "--no-renames"],
      { cwd: exportDir, env: scanEnv },
    );
    if (status.code !== 0) {
      return failInline({
        message: `git status failed: ${status.error ?? status.stderr}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    return success(
      parseStatusZ(status.stdout).filter((f) => isCommitCandidate(f.path)),
    );
  };

  const runGen = async (): Promise<ResponseType<true>> => {
    logger.info("vibe gen --commit: generating in the export (secretless)");
    const run = await runCommand(bun, [runtime, "gen", "--force=true"], {
      cwd: exportDir,
      env: childEnv,
    });
    const verdict = evaluateVibeGenResult({
      exitCode: run.code,
      signal: null,
      output: `${run.stdout.toString("utf-8")}\n${run.stderr}`,
      ...(run.error ? { error: run.error } : {}),
    });
    if (!verdict.ok) {
      return failInline({
        message: `vibe gen failed in the export of ${sha.slice(0, 10)}: ${verdict.detail}\n${run.stderr.slice(-2000)}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    return success(true);
  };

  const first = await runGen();
  if (!first.success) {
    return first;
  }
  let drift = await listDrift();
  if (!drift.success) {
    return drift;
  }
  // Derived outputs read the generated env index: settle them like the gate does.
  if (drift.data.some((f) => f.path.startsWith("src/generated/env/"))) {
    const second = await runGen();
    if (!second.success) {
      return second;
    }
    drift = await listDrift();
    if (!drift.success) {
      return drift;
    }
  }
  return success({ sha, exportDir, files: drift.data });
}

function removeExport(exportDir: string): void {
  // rmSync never follows the node_modules symlink.
  rmSync(exportDir, { recursive: true, force: true });
  rmSync(`${exportDir}.index`, { force: true });
  rmSync(`${exportDir}.index.lock`, { force: true });
}

async function git(repoRoot: string, args: string[]): Promise<CommandResult> {
  return await runCommand("git", args, {
    cwd: repoRoot,
    env: buildGateGitEnv(process.env),
  });
}

async function showAt(
  repoRoot: string,
  sha: string,
  path: string,
): Promise<Buffer | null> {
  // cat-file, not show: `git show <sha>:<path>` exits 0 with empty output for
  // a missing path holding glob characters (`[locale]`), which made new files
  // look committed and skipped their `git add`.
  const shown = await git(repoRoot, ["cat-file", "blob", `${sha}:${path}`]);
  return shown.code === 0 ? shown.stdout : null;
}

/** 3-way merge of uncommitted tree work onto the new output; null on conflict. */
async function mergeOnto(
  scratchDir: string,
  repoRoot: string,
  tree: Buffer,
  base: Buffer | null,
  next: Buffer,
): Promise<Buffer | null> {
  mkdirSync(scratchDir, { recursive: true });
  const ours = join(scratchDir, "ours");
  const baseFile = join(scratchDir, "base");
  const theirs = join(scratchDir, "theirs");
  writeFileSync(ours, tree);
  writeFileSync(baseFile, base ?? Buffer.alloc(0));
  writeFileSync(theirs, next);
  const merged = await git(repoRoot, [
    "merge-file",
    "-p",
    ours,
    baseFile,
    theirs,
  ]);
  return merged.code === 0 ? merged.stdout : null;
}

export async function commitGeneratedDrift(
  logger: EndpointLogger,
  repoRoot: string,
): Promise<ResponseType<GenCommitResult>> {
  const workDir = join(repoRoot, ".tmp", "gen-commit");
  mkdirSync(workDir, { recursive: true });
  const lockPath = join(workDir, "lock");

  const gitDirRun = await git(repoRoot, ["rev-parse", "--git-dir"]);
  if (gitDirRun.code !== 0) {
    return failInline({
      message: `Not a git checkout: ${gitDirRun.stderr.trim()}`,
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }
  const rawGitDir = gitDirRun.stdout.toString("utf-8").trim();
  const gitDir = isAbsolute(rawGitDir) ? rawGitDir : join(repoRoot, rawGitDir);

  if (!(await acquireLock(lockPath, logger))) {
    return failInline({
      message: `Another vibe gen --commit run held ${lockPath} for 30 minutes`,
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }

  let exportDir: string | null = null;
  try {
    // Holding the lock: anything else here is a leftover of a killed run.
    for (const entry of readdirSync(workDir)) {
      if (entry !== "lock") {
        rmSync(join(workDir, entry), { recursive: true, force: true });
      }
    }

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const headRun = await git(repoRoot, ["rev-parse", "HEAD"]);
      const sha = headRun.stdout.toString("utf-8").trim();
      if (headRun.code !== 0 || !sha) {
        return failInline({
          message: `git rev-parse HEAD failed: ${headRun.stderr.trim()}`,
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      // Own the export before any fallible setup or generator work starts.
      exportDir = join(workDir, `${sha.slice(0, 12)}-${String(Date.now())}`);
      const scan = await scanDrift(repoRoot, gitDir, sha, exportDir, logger);
      if (!scan.success) {
        return scan;
      }
      const drift = scan.data.files;

      if (drift.length === 0) {
        return success({
          baseSha: sha,
          commitSha: null,
          files: [],
          summary: [],
        });
      }

      // HEAD may have moved while generating. Only a commit that touched one of
      // the drifted files can make our output wrong: then start over.
      const nowRun = await git(repoRoot, ["rev-parse", "HEAD"]);
      const now = nowRun.stdout.toString("utf-8").trim();
      const touched =
        now === sha
          ? ""
          : (
              await git(repoRoot, [
                "diff",
                "--name-only",
                sha,
                now,
                "--",
                ...drift.map((f) => f.path),
              ])
            ).stdout
              .toString("utf-8")
              .trim();
      if (touched === "") {
        return await commitDrift(repoRoot, gitDir, scan.data, logger);
      }
      logger.info(
        `vibe gen --commit: HEAD moved to ${now.slice(0, 10)} and changed drifted files, retrying`,
      );
      removeExport(exportDir);
      exportDir = null;
    }
    return failInline({
      message: `HEAD kept changing the drifted files during ${String(MAX_ATTEMPTS)} attempts; run again`,
      errorType: ErrorResponseTypes.CONFLICT,
    });
  } catch (error) {
    return failInline({
      message: `vibe gen --commit failed: ${parseError(error).message}`,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  } finally {
    try {
      if (exportDir) {
        removeExport(exportDir);
      }
    } finally {
      unlinkIfPresent(lockPath);
    }
  }
}

/**
 * Step 4 and 5: commit the export's files, then bring the tree up to date.
 * Exported for the test.
 */
export async function commitDrift(
  repoRoot: string,
  gitDir: string,
  scan: DriftScan,
  logger: EndpointLogger,
): Promise<ResponseType<GenCommitResult>> {
  const { sha, exportDir } = scan;
  const outputs: {
    path: string;
    base: Buffer | null;
    next: Buffer | null;
    generator: string;
  }[] = [];
  for (const { path, deleted } of scan.files) {
    const next = deleted ? null : readBufferOrNull(join(exportDir, path));
    if (!deleted && next === null) {
      return failInline({
        message: `Generated file is missing in the export: ${path}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const base = await showAt(repoRoot, sha, path);
    const generator = generatorFromContent(
      path,
      (next ?? base ?? Buffer.alloc(0)).toString("utf-8"),
    );
    outputs.push({ path, base, next, generator });
  }

  const summary = summarizeByGenerator(outputs);
  const message = [
    `Regenerate output for ${sha.slice(0, 10)}`,
    "",
    "vibe gen --commit: generated files the commit needs, built secretless from HEAD like the deploy gate.",
    "",
    ...summary.map((line) => `- ${line}`),
  ].join("\n");

  // The export is git's working tree here, so the commit holds the generated
  // bytes whatever happens to the shared tree meanwhile. It is still the
  // repository's own index and HEAD: git keeps both in step under its lock.
  // A relative core.hooksPath would be looked up in the export, where the
  // repository's hooks do not exist: name the directory.
  const hooks = await git(repoRoot, ["rev-parse", "--git-path", "hooks"]);
  if (hooks.code !== 0) {
    return failInline({
      message: `git hooks path not found: ${hooks.stderr.trim()}`,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
  const hooksPath = resolvePath(
    repoRoot,
    hooks.stdout.toString("utf-8").trim(),
  );
  const exportGit = [
    "-c",
    `core.hooksPath=${hooksPath}`,
    "--literal-pathspecs",
  ];
  const gitFromExport = (args: string[]): Promise<CommandResult> =>
    runCommand("git", [...exportGit, ...args], {
      cwd: exportDir,
      env: {
        ...buildGateGitEnv(process.env),
        GIT_DIR: gitDir,
        GIT_WORK_TREE: exportDir,
      },
    });
  // Literal pathspecs: generated paths hold glob characters
  // (`src/app/api/[locale]/...`), which git would read as a pattern.
  const newPaths = outputs
    .filter(({ base, next }) => base === null && next !== null)
    .map(({ path }) => path);
  const stagedBefore = await git(repoRoot, [
    "--literal-pathspecs",
    "ls-files",
    "-s",
    "-z",
    "--",
    ...newPaths,
  ]);
  if (newPaths.length > 0) {
    if (stagedBefore.code !== 0) {
      return failInline({
        message: `git ls-files failed: ${stagedBefore.stderr.trim()}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const added = await gitFromExport(["add", "--", ...newPaths]);
    if (added.code !== 0) {
      return failInline({
        message: `git add failed: ${added.stderr.trim()}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
  const committed = await gitFromExport([
    "commit",
    "--only",
    "-m",
    message,
    "--",
    ...outputs.map(({ path }) => path),
  ]);
  if (committed.code !== 0) {
    const unstaged = await restoreIndexEntries(
      repoRoot,
      newPaths,
      stagedBefore.stdout.toString("utf-8"),
    );
    return failInline({
      message: `git commit failed: ${committed.stderr.trim() || committed.stdout.toString("utf-8").trim()}${unstaged === null ? "" : `; new files stay staged: ${unstaged}`}`,
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  const head = await git(repoRoot, ["rev-parse", "HEAD"]);
  const commitSha = head.stdout.toString("utf-8").trim();

  const scratchDir = `${exportDir}.merge`;
  const files: GenCommitFile[] = [];
  for (const { path, base, next, generator } of outputs) {
    const tree = await updateTreeFile(repoRoot, scratchDir, path, base, next);
    files.push({ path, generator, deleted: next === null, tree });
  }
  rmSync(scratchDir, { recursive: true, force: true });
  // The commit took file times from the export: take them from the tree again,
  // or the next `git status` has to read every file.
  await git(repoRoot, ["update-index", "-q", "--refresh"]);

  logger.info(
    `vibe gen --commit: committed ${String(files.length)} generated files as ${commitSha.slice(0, 10)}`,
  );
  return success({ baseSha: sha, commitSha, files, summary });
}

/** Undo the `git add` of new files: back to what `ls-files -s -z` listed before. */
async function restoreIndexEntries(
  repoRoot: string,
  paths: string[],
  listedBefore: string,
): Promise<string | null> {
  if (paths.length === 0) {
    return null;
  }
  const removed = await git(repoRoot, [
    "update-index",
    "--force-remove",
    "--",
    ...paths,
  ]);
  if (removed.code !== 0) {
    return removed.error ?? removed.stderr.trim();
  }
  for (const record of listedBefore.split("\0")) {
    // "<mode> <blob> <stage>\t<path>"
    const tab = record.indexOf("\t");
    if (tab === -1) {
      continue;
    }
    const [mode, blob] = record.slice(0, tab).split(" ");
    const restored = await git(repoRoot, [
      "update-index",
      "--add",
      "--cacheinfo",
      `${mode},${blob},${record.slice(tab + 1)}`,
    ]);
    if (restored.code !== 0) {
      return restored.error ?? restored.stderr.trim();
    }
  }
  return null;
}

/** Put the committed output into the tree, below any uncommitted work there. */
async function updateTreeFile(
  repoRoot: string,
  scratchDir: string,
  path: string,
  base: Buffer | null,
  next: Buffer | null,
): Promise<GenCommitFile["tree"]> {
  const abs = join(repoRoot, path);
  const tree = readBufferOrNull(abs);
  if (sameBytes(tree, next)) {
    return "updated";
  }
  if (sameBytes(tree, base)) {
    writeTreeFile(repoRoot, path, next);
    return "updated";
  }
  const merged =
    tree !== null && next !== null
      ? await mergeOnto(scratchDir, repoRoot, tree, base, next)
      : null;
  // A line merge can still yield invalid JSON, and the file can have changed
  // during the merge: keep the tree file then.
  if (
    merged !== null &&
    (!path.endsWith(".json") || parsesAsJson(merged)) &&
    sameBytes(readBufferOrNull(abs), tree)
  ) {
    writeTreeFile(repoRoot, path, merged);
  }
  return "kept";
}
