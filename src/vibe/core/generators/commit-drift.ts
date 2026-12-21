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
 *   4. commit exactly those files with `git commit --only`. Tree files that hold
 *      other agents' uncommitted changes are restored afterwards (3-way merged
 *      with the new output when that merges cleanly).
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
import { dirname, isAbsolute, join } from "node:path";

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

interface DriftScan {
  sha: string;
  exportDir: string;
  files: { path: string; deleted: boolean }[];
}

/** Steps 1-3: export `sha`, generate secretlessly, list the files that differ. */
async function scanDrift(
  repoRoot: string,
  gitDir: string,
  sha: string,
  workDir: string,
  logger: EndpointLogger,
): Promise<ResponseType<DriftScan>> {
  const gitEnv = buildGateGitEnv(process.env);
  const exportDir = join(workDir, `${sha.slice(0, 12)}-${String(Date.now())}`);
  mkdirSync(exportDir, { recursive: true });

  logger.info(`vibe gen --commit: exporting ${sha.slice(0, 10)}`);
  const exportError = await exportCommit(repoRoot, sha, exportDir, gitEnv);
  if (exportError) {
    return failInline({
      message: exportError,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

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
  symlinkSync(join(repoRoot, "node_modules"), join(exportDir, "node_modules"));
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

      const scan = await scanDrift(repoRoot, gitDir, sha, workDir, logger);
      if (!scan.success) {
        return scan;
      }
      exportDir = scan.data.exportDir;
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
        return await commitDrift(repoRoot, sha, scan.data, logger);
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
    if (exportDir) {
      removeExport(exportDir);
    }
    unlinkIfPresent(lockPath);
  }
}

/** Step 4: write the output into the tree, `git commit --only` it, restore uncommitted work. */
async function commitDrift(
  repoRoot: string,
  sha: string,
  scan: DriftScan,
  logger: EndpointLogger,
): Promise<ResponseType<GenCommitResult>> {
  const restores: { path: string; content: Buffer | null }[] = [];
  const originals: { path: string; content: Buffer | null }[] = [];
  const files: GenCommitFile[] = [];
  const newPaths: string[] = [];
  const scratchDir = `${scan.exportDir}.merge`;

  for (const { path, deleted } of scan.files) {
    const next = deleted ? null : readBufferOrNull(join(scan.exportDir, path));
    const base = await showAt(repoRoot, sha, path);
    const tree = readBufferOrNull(join(repoRoot, path));
    const generator = generatorFromContent(
      path,
      (next ?? base ?? Buffer.alloc(0)).toString("utf-8"),
    );

    let treeState: GenCommitFile["tree"] = "updated";
    if (!sameBytes(tree, next) && !sameBytes(tree, base)) {
      // The tree holds uncommitted work on this file: keep it on top.
      const merged =
        tree !== null && next !== null
          ? await mergeOnto(scratchDir, repoRoot, tree, base, next)
          : null;
      // A line merge can still yield invalid JSON: keep the tree file then.
      const usable =
        merged !== null && (!path.endsWith(".json") || parsesAsJson(merged))
          ? merged
          : null;
      restores.push({ path, content: usable ?? tree });
      treeState = "kept";
    }
    originals.push({ path, content: tree });
    writeTreeFile(repoRoot, path, next);
    if (base === null && next !== null) {
      newPaths.push(path);
    }
    files.push({ path, generator, deleted: next === null, tree: treeState });
  }
  rmSync(scratchDir, { recursive: true, force: true });

  const summary = summarizeByGenerator(files);
  const message = [
    `Regenerate output for ${sha.slice(0, 10)}`,
    "",
    "vibe gen --commit: generated files the commit needs, built secretless from HEAD like the deploy gate.",
    "",
    ...summary.map((line) => `- ${line}`),
  ].join("\n");

  const paths = files.map((f) => f.path);
  if (newPaths.length > 0) {
    // Literal pathspecs: generated paths hold glob characters
    // (`src/app/api/[locale]/...`), which git would read as a pattern.
    const added = await git(repoRoot, [
      "--literal-pathspecs",
      "add",
      "--",
      ...newPaths,
    ]);
    if (added.code !== 0) {
      for (const o of originals) {
        writeTreeFile(repoRoot, o.path, o.content);
      }
      return failInline({
        message: `git add failed: ${added.stderr.trim()}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
  const committed = await git(repoRoot, [
    "--literal-pathspecs",
    "commit",
    "--only",
    "-m",
    message,
    "--",
    ...paths,
  ]);
  if (committed.code !== 0) {
    for (const o of originals) {
      writeTreeFile(repoRoot, o.path, o.content);
    }
    return failInline({
      message: `git commit failed: ${committed.stderr.trim() || committed.stdout.toString("utf-8").trim()}`,
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  for (const r of restores) {
    writeTreeFile(repoRoot, r.path, r.content);
  }

  const head = await git(repoRoot, ["rev-parse", "HEAD"]);
  const commitSha = head.stdout.toString("utf-8").trim();
  logger.info(
    `vibe gen --commit: committed ${String(files.length)} generated files as ${commitSha.slice(0, 10)}`,
  );
  return success({ baseSha: sha, commitSha, files, summary });
}
