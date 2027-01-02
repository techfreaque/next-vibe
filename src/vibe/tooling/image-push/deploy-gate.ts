/**
 * Pre-build deploy safety gate for `vibe image-push`.
 *
 * Runs inside the exported commit directory (`.tmp/image-build/<fullsha>/`)
 * BEFORE `docker buildx` starts:
 *   1. Regenerates generated output (`vibe gen --force=true`, secretless) inside
 *      the exported build snapshot so manual regen races never block deploy, and
 *      keeps that verified output in `contextDir` for `docker buildx` on pass.
 *      Only a tool policy older than the definitions blocks.
 *   2. Runs the repo-wide `vibe check --full` against the freshly regenerated
 *      snapshot and fails on any error OR incomplete run
 *      (signal kill / OOM SIGKILL / `FAILED TO RUN` in output).
 *   3. Runs the release tests (`testing/ci/run-release.sh`) against disposable
 *      databases and names the failed ones.
 *
 * On pass, writes a sibling `<fullsha>.checked` marker outside the build
 * context so subsequent builds of the exact same commit skip the gate, also
 * after another release used the export (`gateOutlivesExport`).
 * `--skipCheck=<reason>` bypasses the gate with an explicit logged warning and
 * never writes the `.checked` marker.
 *
 * Every temporary gate artifact (`node_modules` symlink, `.git`, `.tmp`,
 * temporary `.env`, stray check-time files) is restored/parked to
 * `.tmp/todelete/image-build-gate/` in a `finally` block; cleanup.ts deletes all
 * but the newest 2 of those copies after a push. On pass, `contextDir` keeps
 * the regenerated output; on failure, `contextDir` is restored back to the
 * original untouched `git archive` tree.
 */

import "server-only";

import { spawn } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve as resolvePath } from "node:path";

import { describeGeneratedFiles } from "../../core/generators/shared/generated-by";
import { GENERATED_DIR } from "../../core/project-paths";
import type { ResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import { SIDE_SITE_ENV_KEY, sideSite, SITE_ENV_KEY } from "../../env/site";
import type { EndpointLogger } from "../../logger/types";
import { nodeModulesLinkRefusal } from "../check/repository/node-modules-guard";
import { imagePushEnv } from "./env";
import type { ImagePushT } from "./i18n";
import {
  describeMigrationJournalProblems,
  findMigrationJournalProblems,
  MIGRATION_JOURNAL_REL,
  type MigrationJournalProblem,
  MIGRATIONS_DIR,
} from "./migration-journal";

export const CHECKED_MARKER_SUFFIX = ".checked" as const;
export const GATE_DIRTY_MARKER_SUFFIX = ".gate-dirty" as const;

const VIBE_RUNTIME_REL = join(
  "src",
  "vibe",
  "platforms",
  "cli",
  "vibe-runtime.ts",
);
const RELEASE_TESTS_REL = join(
  "src",
  "vibe",
  "tooling",
  "testing",
  "ci",
  "run-release.sh",
);
const MAX_STALE_FILES_IN_MESSAGE = 20;
/**
 * It decides which tools a public chat may run and what its readers see. The
 * live site follows this file, so the commit that is released has to hold it.
 */
const TOOL_POLICY_FILE = `${GENERATED_DIR}/endpoints/meta/ai-tool-policy.ts`;
const MAX_CAPTURED_OUTPUT_BYTES = 10 * 1024 * 1024;

const ESC = String.fromCharCode(27);
const BEL = String.fromCharCode(7);
const ANSI_OSC_PATTERN = new RegExp(
  `${ESC}\\][^${BEL}]*(?:${BEL}|${ESC}\\\\)`,
  "g",
);
const ANSI_CSI_PATTERN = new RegExp(`${ESC}\\[[0-9;?]*[ -/]*[@-~]`, "g");

export interface GateCommandResult {
  exitCode: number | null;
  signal: NodeJS.Signals | null;
  output: string;
  error?: string;
}

export type GateVerdict =
  | { ok: true; refreshedFiles?: string[] }
  | {
      ok: false;
      kind: "incomplete" | "errors";
      detail: string;
    };

export type DeployGateDecision =
  | { action: "skip"; reason: string }
  | { action: "cached" }
  | { action: "run" };

export interface DeployGateResult {
  status: "passed" | "cached" | "skipped";
  reason?: string;
  refreshedFiles?: string[];
}

export interface RunDeployGateParams {
  sha: string;
  shortSha: string;
  contextDir: string;
  buildRoot: string;
  repoRoot: string;
  skipCheck: string | undefined;
  /** Run the browser tests that no release runs instead of the release checks. */
  browserTests?: boolean;
}

export interface GateCommandOptions {
  cwd: string;
  env?: NodeJS.ProcessEnv;
  streamOutput?: boolean;
}

export interface DeployGateDeps {
  runCommand: (
    command: string,
    args: string[],
    options: GateCommandOptions,
  ) => Promise<GateCommandResult>;
  exists: (path: string) => boolean;
  lstatExists: (path: string) => boolean;
  mkdir: (path: string) => void;
  writeFile: (path: string, content: string) => void;
  copyFile: (src: string, dest: string) => void;
  symlink: (target: string, path: string) => void;
  rename: (oldPath: string, newPath: string) => void;
  readFile: (path: string) => string;
  readDir: (path: string) => string[];
  now: () => number;
  isoNow: () => string;
  bunExecutable: string;
}

/** Sibling cache marker written outside `.tmp/image-build/<fullsha>/` on pass. */
export function checkedMarkerPath(buildRoot: string, sha: string): string {
  return join(buildRoot, `${sha}${CHECKED_MARKER_SUFFIX}`);
}

/** Said by the marker of a commit that held all its generated output. */
const COMPLETE_COMMIT = "complete";

/**
 * Whether a green gate still counts for a fresh export of its commit. Output
 * the gate had to regenerate exists only in the export it checked.
 */
export function gateOutlivesExport(marker: string): boolean {
  return marker.trim().endsWith(` ${COMPLETE_COMMIT}`);
}

/**
 * Sibling marker held while the gate is mutating `.tmp/image-build/<fullsha>/`.
 * If the process dies before `finally` restores the export, the next run sees
 * this marker and re-exports a clean tree from `git archive`.
 */
export function gateDirtyMarkerPath(buildRoot: string, sha: string): string {
  return join(buildRoot, `${sha}${GATE_DIRTY_MARKER_SUFFIX}`);
}

/** Strips ANSI color/cursor CSI sequences and OSC-8 hyperlink sequences. */
export function stripAnsi(text: string): string {
  return text.replace(ANSI_OSC_PATTERN, "").replace(ANSI_CSI_PATTERN, "");
}

/**
 * Parses `git status --porcelain` lines into file paths without stripping
 * leading status-column spaces. When `untrackedOnly` is true, returns only
 * `?? ` entries (files absent from the git index/HEAD).
 */
export function parsePorcelainPaths(
  statusOutput: string,
  options?: { untrackedOnly?: boolean },
): string[] {
  const paths: string[] = [];
  for (const rawLine of statusOutput.split(/\r?\n/)) {
    if (rawLine.length < 4) {
      continue;
    }
    if (options?.untrackedOnly && !rawLine.startsWith("?? ")) {
      continue;
    }
    const payload = rawLine.slice(3).trim();
    if (!payload) {
      continue;
    }
    const arrowIdx = payload.indexOf(" -> ");
    const filePath = arrowIdx >= 0 ? payload.slice(arrowIdx + 4) : payload;
    const unquoted =
      filePath.startsWith('"') && filePath.endsWith('"')
        ? filePath.slice(1, -1)
        : filePath;
    if (unquoted) {
      paths.push(unquoted);
    }
  }
  return paths;
}

/**
 * Decides whether the deploy gate should skip (`--skipCheck`), reuse a passing
 * `<fullsha>.checked` cache marker, or run the full checks.
 */
export function decideDeployGateAction(params: {
  skipCheck: string | undefined;
  hasCheckedMarker: boolean;
}): DeployGateDecision {
  const trimmedReason = params.skipCheck?.trim();
  if (trimmedReason) {
    return { action: "skip", reason: trimmedReason };
  }
  if (params.hasCheckedMarker) {
    return { action: "cached" };
  }
  return { action: "run" };
}

/**
 * Git repository-selector env vars that override `cwd`-based `.git` discovery.
 * Stripped before every scratch `git` call inside `contextDir` (and child
 * `vibe` runs) so an exported gate tree never mutates an enclosing repo.
 */
export const GIT_REPO_SELECTOR_ENV_KEYS = [
  "GIT_DIR",
  "GIT_WORK_TREE",
  "GIT_COMMON_DIR",
  "GIT_INDEX_FILE",
  "GIT_OBJECT_DIRECTORY",
  "GIT_ALTERNATE_OBJECT_DIRECTORIES",
  "GIT_NAMESPACE",
  "GIT_SUPER_PREFIX",
  "GIT_PREFIX",
] as const;

/**
 * Builds the environment for scratch `git` commands inside the exported tree.
 * Clears parent git selector overrides so `git init/add/status/checkout` always
 * resolve `contextDir/.git`.
 */
export function buildGateGitEnv(baseEnv: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const gitEnv: NodeJS.ProcessEnv = { ...baseEnv };
  for (const key of GIT_REPO_SELECTOR_ENV_KEYS) {
    delete gitEnv[key];
  }
  return gitEnv;
}

/**
 * Builds the environment for child `vibe` invocations inside the exported tree.
 * Clears parent-process root/mode overrides and live secrets/DB URLs so the
 * child anchors on `cwd` (the exported commit dir) and runs secretless.
 */
export function buildGateChildEnv(
  baseEnv: NodeJS.ProcessEnv,
): NodeJS.ProcessEnv {
  const childEnv: NodeJS.ProcessEnv = buildGateGitEnv(baseEnv);
  delete childEnv.PROJECT_ROOT;
  // The commit is checked as the home site, whichever site ships.
  if (sideSite(childEnv)) {
    delete childEnv[SITE_ENV_KEY];
    delete childEnv[SIDE_SITE_ENV_KEY];
  }
  delete childEnv.VIBE_START_TIME;
  delete childEnv.IS_PREVIEW_MODE;
  delete childEnv.VIBE_BUILD_PLACEHOLDER_ENV;
  delete childEnv.OPENROUTER_API_KEY;
  delete childEnv.VIBE_REGENERATE_EMBEDDINGS;
  delete childEnv.DATABASE_URL;
  delete childEnv.HERMES_DATABASE_URL;
  return childEnv;
}

/**
 * Evaluates a repo-wide `vibe check` run.
 * Fails on:
 * - spawn error
 * - signal termination (e.g. OOM SIGKILL)
 * - `FAILED TO RUN` anywhere in stdout/stderr (even if exit code was 0)
 * - `No files found to lint` (silently skipped lint pass)
 * - non-zero exit code
 * - non-zero error count reported in output
 * - exit 0 with no confirmation that checkers actually ran
 */
export function evaluateVibeCheckResult(run: GateCommandResult): GateVerdict {
  if (run.error) {
    return {
      ok: false,
      kind: "incomplete",
      detail: `failed to spawn vibe check: ${run.error}`,
    };
  }
  if (run.signal !== null) {
    return {
      ok: false,
      kind: "incomplete",
      detail: `vibe check terminated by signal ${run.signal}`,
    };
  }

  const clean = stripAnsi(run.output);

  if (/FAILED TO RUN/i.test(clean)) {
    return {
      ok: false,
      kind: "incomplete",
      detail:
        "vibe check output contains FAILED TO RUN (checker did not complete)",
    };
  }

  if (clean.includes("No files found to lint")) {
    return {
      ok: false,
      kind: "incomplete",
      detail: "oxlint reported 'No files found to lint' in exported commit",
    };
  }

  if (run.exitCode === 137) {
    return {
      ok: false,
      kind: "incomplete",
      detail: "vibe check exited with code 137 (likely OOM SIGKILL)",
    };
  }

  const errorsMatch = /Errors:\s*([1-9]\d*)/.exec(clean);
  if (run.exitCode !== 0) {
    const countNote = errorsMatch ? ` (${errorsMatch[1]} error(s))` : "";
    return {
      ok: false,
      kind: "errors",
      detail: `vibe check exited with code ${String(run.exitCode ?? -1)}${countNote}`,
    };
  }

  if (errorsMatch) {
    return {
      ok: false,
      kind: "errors",
      detail: `vibe check reported ${errorsMatch[1]} error(s)`,
    };
  }

  const confirmedClean =
    clean.includes("No issues found") ||
    /(?:Oxlint|TypeScript|ESLint)\s+\d+\s+issues?/.test(clean);
  if (!confirmedClean) {
    return {
      ok: false,
      kind: "incomplete",
      detail: "vibe check exited 0 without reporting completed checker results",
    };
  }

  return { ok: true };
}

/**
 * Evaluates `vibe gen --force=true` inside the exported build snapshot.
 * Fails if generation crashed or reported generator failures. Refreshed files
 * are returned on success so the gate can stage them for `vibe check` and
 * keep them in the Docker build context.
 */
export function evaluateVibeGenResult(
  run: GateCommandResult,
  statusOutput = "",
): GateVerdict {
  if (run.error) {
    return {
      ok: false,
      kind: "incomplete",
      detail: `failed to spawn vibe gen: ${run.error}`,
    };
  }
  if (run.signal !== null) {
    return {
      ok: false,
      kind: "incomplete",
      detail: `vibe gen terminated by signal ${run.signal}`,
    };
  }
  const clean = stripAnsi(run.output);
  if (run.exitCode !== 0) {
    return {
      ok: false,
      kind: "errors",
      detail: `vibe gen exited with code ${String(run.exitCode ?? -1)}`,
    };
  }
  if (
    clean.includes("Generators failed") ||
    clean.includes("Generation failed")
  ) {
    return {
      ok: false,
      kind: "errors",
      detail: "vibe gen reported generator failures",
    };
  }

  return {
    ok: true,
    refreshedFiles: parsePorcelainPaths(statusOutput),
  };
}

/** The `FAILED <job>: <test>` lines of run-release.sh. */
export function failedReleaseTests(output: string): string[] {
  return [...stripAnsi(output).matchAll(/^FAILED (.+)$/gmu)].flatMap(
    ([, failure]) => (failure ? [failure] : []),
  );
}

function lstatExistsDefault(path: string): boolean {
  try {
    lstatSync(path);
    return true;
  } catch {
    return false;
  }
}

/** The gate uses every core for minutes, so whoever works on this machine goes first. */
const LOW_PRIORITY: readonly string[] =
  process.platform === "linux"
    ? ["nice", "-n", "15", "ionice", "-c", "2", "-n", "7"]
    : [];

async function runCommandDefault(
  command: string,
  args: string[],
  options: GateCommandOptions,
): Promise<GateCommandResult> {
  return await new Promise<GateCommandResult>((resolve) => {
    const [executable = command, ...prefixed] = [
      ...LOW_PRIORITY,
      command,
      ...args,
    ];
    const child = spawn(executable, prefixed, {
      cwd: options.cwd,
      env: options.env ?? process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let output = "";
    const appendOutput = (chunk: Buffer): void => {
      const text = chunk.toString("utf-8");
      if (output.length < MAX_CAPTURED_OUTPUT_BYTES) {
        output += text;
      } else {
        // Keep tail so final summary / FAILED TO RUN lines are never truncated away.
        output = `${output.slice(output.length - MAX_CAPTURED_OUTPUT_BYTES / 2)}${text}`;
      }
    };

    child.stdout?.on("data", (chunk: Buffer) => {
      appendOutput(chunk);
      if (options.streamOutput) {
        process.stdout.write(chunk);
      }
    });

    child.stderr?.on("data", (chunk: Buffer) => {
      appendOutput(chunk);
      if (options.streamOutput) {
        process.stderr.write(chunk);
      }
    });

    child.on("error", (err) => {
      resolve({
        exitCode: null,
        signal: null,
        output,
        error: err.message,
      });
    });

    child.on("close", (code, signal) => {
      resolve({
        exitCode: code,
        signal,
        output,
      });
    });
  });
}

function defaultDeps(): DeployGateDeps {
  return {
    runCommand: runCommandDefault,
    exists: (path: string): boolean => existsSync(path),
    lstatExists: lstatExistsDefault,
    mkdir: (path: string): void => {
      mkdirSync(path, { recursive: true });
    },
    writeFile: (path: string, content: string): void => {
      writeFileSync(path, content, "utf-8");
    },
    copyFile: (src: string, dest: string): void => {
      copyFileSync(src, dest);
    },
    symlink: (target: string, path: string): void => {
      symlinkSync(target, path);
    },
    rename: (oldPath: string, newPath: string): void => {
      renameSync(oldPath, newPath);
    },
    readFile: (path: string): string => readFileSync(path, "utf-8"),
    readDir: (path: string): string[] => readdirSync(path),
    now: (): number => Date.now(),
    isoNow: (): string => new Date().toISOString(),
    bunExecutable: process.execPath.endsWith("bun") ? process.execPath : "bun",
  };
}

function parkIfPresent(
  sourcePath: string,
  parkDestPath: string,
  deps: DeployGateDeps,
): void {
  if (!deps.lstatExists(sourcePath)) {
    return;
  }
  deps.mkdir(dirname(parkDestPath));
  deps.rename(sourcePath, parkDestPath);
}

/**
 * Runs the mandatory pre-build deploy safety gate inside `.tmp/image-build/<fullsha>/`.
 */
export async function runDeployGate(
  params: RunDeployGateParams,
  logger: EndpointLogger,
  t: ImagePushT,
  depOverrides?: Partial<DeployGateDeps>,
): Promise<ResponseType<DeployGateResult>> {
  const rawDeps: DeployGateDeps = { ...defaultDeps(), ...depOverrides };
  const deps: DeployGateDeps = {
    ...rawDeps,
    runCommand: (command, args, options) =>
      rawDeps.runCommand(command, args, {
        ...options,
        env:
          command === "git"
            ? buildGateGitEnv(options.env ?? process.env)
            : options.env,
      }),
  };
  const {
    sha,
    shortSha,
    contextDir,
    buildRoot,
    repoRoot,
    skipCheck,
    browserTests = false,
  } = params;
  const checkedMarker = checkedMarkerPath(buildRoot, sha);
  const dirtyMarker = gateDirtyMarkerPath(buildRoot, sha);

  const decision = decideDeployGateAction({
    skipCheck,
    hasCheckedMarker: !browserTests && deps.exists(checkedMarker),
  });

  if (decision.action === "skip") {
    logger.warn(
      t("post.repository.messages.gateSkipped", {
        sha: shortSha,
        reason: decision.reason,
      }),
    );
    return success({ status: "skipped", reason: decision.reason });
  }

  if (decision.action === "cached") {
    logger.info(
      t("post.repository.messages.gateCached", {
        sha: shortSha,
        marker: checkedMarker,
      }),
    );
    return success({ status: "cached" });
  }

  const setupFail = (error: string): ResponseType<DeployGateResult> => {
    logger.error("Deploy safety gate setup failed", {
      sha,
      contextDir,
      error,
    });
    return fail({
      message: t("post.repository.messages.gateSetupFailed", {
        sha: shortSha,
        error,
      }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  };

  const repoNodeModules = join(repoRoot, "node_modules");
  if (!deps.exists(repoNodeModules)) {
    return setupFail(`node_modules not found at ${repoNodeModules}`);
  }

  const linkRefusal = nodeModulesLinkRefusal(repoRoot);
  if (linkRefusal) {
    return setupFail(linkRefusal);
  }

  const vibeRuntimePath = join(contextDir, VIBE_RUNTIME_REL);
  if (!deps.exists(vibeRuntimePath)) {
    return setupFail(`${VIBE_RUNTIME_REL} missing from exported commit`);
  }

  // A journal tag without its SQL file crashes startup migrations; a SQL file
  // without a journal entry never runs. Refuse before any build work starts.
  const journalPath = join(contextDir, MIGRATION_JOURNAL_REL);
  if (deps.exists(journalPath)) {
    let problems: MigrationJournalProblem[];
    try {
      problems = findMigrationJournalProblems(
        deps.readFile(journalPath),
        deps.readDir(join(contextDir, MIGRATIONS_DIR)),
      );
    } catch (error) {
      return setupFail(parseError(error).message);
    }
    if (problems.length > 0) {
      const detail = describeMigrationJournalProblems(problems);
      logger.error("Deploy blocked: migration journal and SQL files disagree", {
        sha,
        detail,
      });
      return fail({
        message: t("post.repository.messages.gateMigrationJournal", {
          sha: shortSha,
          error: detail,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
  }

  const parkRoot = join(
    repoRoot,
    ".tmp",
    "todelete",
    "image-build-gate",
    `${sha}-${String(deps.now())}`,
  );
  const exportNodeModules = join(contextDir, "node_modules");
  const exportEnv = join(contextDir, ".env");
  const exportEnvExample = join(contextDir, ".env.example");
  const exportGit = join(contextDir, ".git");
  const exportTmp = join(contextDir, ".tmp");

  let createdNodeModulesSymlink = false;
  let createdEnvFile = false;
  let initializedGit = false;
  let committedRegenerated = false;
  let gatePassed = false;

  try {
    deps.mkdir(buildRoot);
    deps.writeFile(dirtyMarker, `${deps.isoNow()}\n`);
  } catch (error) {
    return setupFail(parseError(error).message);
  }

  let gateResult: ResponseType<DeployGateResult>;

  try {
    // 1. Symlink node_modules from the live repo.
    if (deps.lstatExists(exportNodeModules)) {
      parkIfPresent(
        exportNodeModules,
        join(parkRoot, "pre-existing", "node_modules"),
        deps,
      );
    }
    deps.symlink(repoNodeModules, exportNodeModules);
    createdNodeModulesSymlink = true;

    // 2. Anchor vibe CLI's loadEnvironment() to contextDir so it never walks up
    //    to the parent repo's .env and chdirs out of the exported tree.
    if (!deps.lstatExists(exportEnv)) {
      if (deps.exists(exportEnvExample)) {
        deps.copyFile(exportEnvExample, exportEnv);
      } else {
        deps.writeFile(exportEnv, "");
      }
      createdEnvFile = true;
    }

    // 3. Initialize a scratch git baseline inside contextDir:
    //    - Stops oxlint/oxfmt from inheriting the parent repo's `/.tmp` gitignore.
    //    - Gives an exact baseline to detect generated-file drift from `vibe gen`
    //      and restore any mutations before Docker builds contextDir.
    if (deps.lstatExists(exportGit)) {
      parkIfPresent(exportGit, join(parkRoot, "pre-existing", ".git"), deps);
    }
    const gitInit = await deps.runCommand("git", ["init", "-q"], {
      cwd: contextDir,
    });
    if (gitInit.error || gitInit.exitCode !== 0) {
      gateResult = setupFail(
        gitInit.error ??
          `git init exited with code ${String(gitInit.exitCode ?? -1)}`,
      );
      return gateResult;
    }
    initializedGit = true;

    const gitAdd = await deps.runCommand("git", ["add", "-A"], {
      cwd: contextDir,
    });
    if (gitAdd.error || gitAdd.exitCode !== 0) {
      gateResult = setupFail(
        gitAdd.error ??
          `git add exited with code ${String(gitAdd.exitCode ?? -1)}`,
      );
      return gateResult;
    }

    const gitCommit = await deps.runCommand(
      "git",
      [
        "-c",
        "user.name=vibe-gate",
        "-c",
        "user.email=gate@vibe.local",
        "-c",
        "commit.gpgsign=false",
        "commit",
        "-q",
        "--no-verify",
        "-m",
        "export",
      ],
      { cwd: contextDir },
    );
    if (gitCommit.error || gitCommit.exitCode !== 0) {
      gateResult = setupFail(
        gitCommit.error ??
          `git commit baseline exited with code ${String(gitCommit.exitCode ?? -1)}`,
      );
      return gateResult;
    }

    const childEnv = buildGateChildEnv(process.env);

    // 4. Regenerate generated output inside the exported build snapshot before
    //    `vibe check` so manual regen races never block deploy, and so both
    //    `vibe check --full` and `docker buildx` use fresh generated output.
    logger.info(t("post.repository.messages.gateGenStart", { sha: shortSha }));
    const genRun = await deps.runCommand(
      deps.bunExecutable,
      [vibeRuntimePath, "gen", "--force=true"],
      { cwd: contextDir, env: childEnv, streamOutput: true },
    );

    const statusRun = await deps.runCommand(
      "git",
      ["status", "--porcelain", "-uall"],
      { cwd: contextDir },
    );
    if (statusRun.error || statusRun.exitCode !== 0) {
      gateResult = fail({
        message: t("post.repository.messages.gateGenFailed", {
          sha: shortSha,
          error:
            statusRun.error ??
            `git status exited with code ${String(statusRun.exitCode ?? -1)}`,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
      return gateResult;
    }

    let genVerdict = evaluateVibeGenResult(genRun, statusRun.output);
    if (!genVerdict.ok) {
      logger.error("Deploy blocked: vibe gen failed", {
        sha,
        detail: genVerdict.detail,
      });
      gateResult = fail({
        message: t("post.repository.messages.gateGenFailed", {
          sha: shortSha,
          error: genVerdict.detail,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
      return gateResult;
    }

    let refreshedFiles = genVerdict.refreshedFiles ?? [];

    // Capabilities and derived indexes import generated env keys: when pass 1
    // updated src/generated/env/*, run a second pass so derived outputs match.
    if (refreshedFiles.some((file) => file.startsWith("src/generated/env/"))) {
      const secondGenRun = await deps.runCommand(
        deps.bunExecutable,
        [vibeRuntimePath, "gen", "--force=true"],
        { cwd: contextDir, env: childEnv, streamOutput: true },
      );
      const secondStatusRun = await deps.runCommand(
        "git",
        ["status", "--porcelain", "-uall"],
        { cwd: contextDir },
      );
      if (secondStatusRun.error || secondStatusRun.exitCode !== 0) {
        gateResult = fail({
          message: t("post.repository.messages.gateGenFailed", {
            sha: shortSha,
            error:
              secondStatusRun.error ??
              `git status exited with code ${String(secondStatusRun.exitCode ?? -1)}`,
          }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
        return gateResult;
      }
      genVerdict = evaluateVibeGenResult(secondGenRun, secondStatusRun.output);
      if (!genVerdict.ok) {
        logger.error("Deploy blocked: second vibe gen pass failed", {
          sha,
          detail: genVerdict.detail,
        });
        gateResult = fail({
          message: t("post.repository.messages.gateGenFailed", {
            sha: shortSha,
            error: genVerdict.detail,
          }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
        return gateResult;
      }
      refreshedFiles = genVerdict.refreshedFiles ?? [];
    }

    if (refreshedFiles.includes(TOOL_POLICY_FILE)) {
      logger.error(
        "Deploy blocked: the generated tool policy is older than the definitions. Fix the commit with `vibe gen --commit` (then push)",
        { sha, file: TOOL_POLICY_FILE },
      );
      gateResult = fail({
        message: t("post.repository.messages.gateToolPolicyStale", {
          sha: shortSha,
          file: TOOL_POLICY_FILE,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
      return gateResult;
    }

    if (refreshedFiles.length > 0) {
      // The build stays correct (it ships the regenerated output), but the
      // commit lacks it: name the generators and the one-command fix.
      logger.warn(
        "Commit lacks generated output; the gate regenerated it for this build. Fix the commit with `vibe gen --commit` (then push)",
        {
          sha,
          count: refreshedFiles.length,
          generators: describeGeneratedFiles(contextDir, refreshedFiles),
          files: refreshedFiles.slice(0, MAX_STALE_FILES_IN_MESSAGE),
        },
      );

      // Commit the regenerated snapshot to the scratch repo so `vibe check`
      // formatting edits are reverted back to THIS regenerated baseline on
      // pass, keeping fresh generated output in contextDir for Docker.
      const regenAdd = await deps.runCommand("git", ["add", "-A"], {
        cwd: contextDir,
      });
      if (regenAdd.error || regenAdd.exitCode !== 0) {
        gateResult = setupFail(
          regenAdd.error ??
            `git add regenerated exited with code ${String(regenAdd.exitCode ?? -1)}`,
        );
        return gateResult;
      }
      const regenCommit = await deps.runCommand(
        "git",
        [
          "-c",
          "user.name=vibe-gate",
          "-c",
          "user.email=gate@vibe.local",
          "-c",
          "commit.gpgsign=false",
          "commit",
          "-q",
          "--no-verify",
          "-m",
          "regenerated",
        ],
        { cwd: contextDir },
      );
      if (regenCommit.error || regenCommit.exitCode !== 0) {
        gateResult = setupFail(
          regenCommit.error ??
            `git commit regenerated exited with code ${String(regenCommit.exitCode ?? -1)}`,
        );
        return gateResult;
      }
      committedRegenerated = true;
    }

    logger.info(t("post.repository.messages.gateGenPassed", { sha: shortSha }));

    if (!browserTests) {
      // 5. Run repo-wide `vibe check --full` inside the exported commit tree.
      logger.info(
        t("post.repository.messages.gateCheckStart", { sha: shortSha }),
      );
      const checkRun = await deps.runCommand(
        deps.bunExecutable,
        // `--full`: the deploy gate is THE one repo-wide check. Without it the
        // check refuses when image-push runs from a coding agent session.
        [vibeRuntimePath, "check", "--full"],
        { cwd: contextDir, env: childEnv, streamOutput: true },
      );

      const checkVerdict = evaluateVibeCheckResult(checkRun);
      if (!checkVerdict.ok) {
        logger.error("Deploy blocked: vibe check did not pass", {
          sha,
          kind: checkVerdict.kind,
          detail: checkVerdict.detail,
          exitCode: checkRun.exitCode,
          signal: checkRun.signal,
        });
        gateResult = fail({
          message:
            checkVerdict.kind === "incomplete"
              ? t("post.repository.messages.gateCheckIncomplete", {
                  sha: shortSha,
                  error: checkVerdict.detail,
                })
              : t("post.repository.messages.gateCheckFailed", {
                  sha: shortSha,
                  error: checkVerdict.detail,
                }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
        return gateResult;
      }

      logger.info(
        t("post.repository.messages.gateCheckPassed", { sha: shortSha }),
      );
    }

    // 6. Run the release tests on the same tree. An empty .env keeps them from
    //    walking up to the real one of the repository around the export.
    if (createdEnvFile) {
      deps.writeFile(exportEnv, "");
    }
    const logDir = join(
      buildRoot,
      browserTests ? "browser-tests" : `${sha}.tests`,
    );
    logger.info(
      t("post.repository.messages.gateTestsStart", {
        sha: shortSha,
        dir: logDir,
      }),
    );
    const testCommand = [
      "bash",
      RELEASE_TESTS_REL,
      logDir,
      ...(browserTests ? ["browsers", sha] : []),
    ];
    const lane = imagePushEnv.VIBE_OPS_DEPLOY_TEST_LANE;
    const [testExecutable = "bash", ...testArgs] = lane
      ? [resolvePath(repoRoot, lane), ...testCommand]
      : testCommand;
    const testRun = await deps.runCommand(testExecutable, testArgs, {
      cwd: contextDir,
      env: childEnv,
      streamOutput: true,
    });
    if (testRun.error || testRun.exitCode !== 0) {
      const failed = failedReleaseTests(testRun.output);
      logger.error("Deploy blocked: the release tests did not pass", {
        sha,
        failed,
        exitCode: testRun.exitCode,
        signal: testRun.signal,
        logDir,
      });
      gateResult = fail({
        message: t("post.repository.messages.gateTestsFailed", {
          sha: shortSha,
          dir: logDir,
          error:
            failed.length > 0
              ? `\n${failed.join("\n")}`
              : (testRun.error ??
                testRun.signal ??
                `exit code ${String(testRun.exitCode)}`),
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
      return gateResult;
    }
    logger.info(
      t("post.repository.messages.gateTestsPassed", { sha: shortSha }),
    );
    gatePassed = true;
    gateResult = success({
      status: "passed",
      ...(refreshedFiles.length > 0 ? { refreshedFiles } : {}),
    });
  } catch (error) {
    gateResult = setupFail(parseError(error).message);
  } finally {
    // On pass, revert any check-time edits back to the post-gen baseline so
    // Docker builds with the verified regenerated output. On failure, revert
    // back to the original untouched git-archive tree. Park temporary gate
    // artifacts under .tmp/todelete/image-build-gate/ (never `rm`).
    let cleanedUp = true;
    try {
      const safeExportDir =
        resolvePath(contextDir) !== resolvePath(repoRoot) &&
        deps.lstatExists(exportGit);
      if (initializedGit && safeExportDir) {
        const restoreRef =
          !gatePassed && committedRegenerated ? "HEAD~1" : undefined;

        let addedInRegen: string[] = [];
        if (restoreRef) {
          const addedRun = await deps.runCommand(
            "git",
            ["diff", "--name-only", "--diff-filter=A", restoreRef, "HEAD"],
            { cwd: contextDir },
          );
          if (!addedRun.error && addedRun.exitCode === 0) {
            addedInRegen = addedRun.output
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter(Boolean);
          } else {
            cleanedUp = false;
          }
        }

        const checkoutArgs = restoreRef
          ? ["checkout", restoreRef, "--", "."]
          : ["checkout", "--", "."];
        const restore = await deps.runCommand("git", checkoutArgs, {
          cwd: contextDir,
        });
        if (restore.error || restore.exitCode !== 0) {
          cleanedUp = false;
          logger.warn(
            t("post.repository.messages.gateCleanupWarn", {
              dir: contextDir,
              error:
                restore.error ??
                `git checkout exited with code ${String(restore.exitCode ?? -1)}`,
            }),
          );
        }

        for (const relPath of addedInRegen) {
          parkIfPresent(
            join(contextDir, relPath),
            join(parkRoot, "regen-added", relPath),
            deps,
          );
        }

        const untracked = await deps.runCommand(
          "git",
          ["status", "--porcelain", "-uall"],
          { cwd: contextDir },
        );
        if (!untracked.error && untracked.exitCode === 0) {
          for (const relPath of parsePorcelainPaths(untracked.output, {
            untrackedOnly: true,
          })) {
            parkIfPresent(
              join(contextDir, relPath),
              join(parkRoot, "untracked", relPath),
              deps,
            );
          }
        } else {
          cleanedUp = false;
        }
      }

      if (createdNodeModulesSymlink) {
        parkIfPresent(exportNodeModules, join(parkRoot, "node_modules"), deps);
      }
      if (createdEnvFile) {
        parkIfPresent(exportEnv, join(parkRoot, ".env"), deps);
      }
      if (initializedGit) {
        parkIfPresent(exportGit, join(parkRoot, ".git"), deps);
      }
      parkIfPresent(exportTmp, join(parkRoot, ".tmp"), deps);

      if (cleanedUp) {
        parkIfPresent(
          dirtyMarker,
          join(parkRoot, `${sha}${GATE_DIRTY_MARKER_SUFFIX}`),
          deps,
        );
      }
    } catch (cleanupError) {
      cleanedUp = false;
      logger.warn(
        t("post.repository.messages.gateCleanupWarn", {
          dir: contextDir,
          error: parseError(cleanupError).message,
        }),
      );
    }
  }

  if (gateResult.success && !browserTests) {
    try {
      deps.writeFile(
        checkedMarker,
        `${deps.isoNow()}${committedRegenerated ? "" : ` ${COMPLETE_COMMIT}`}\n`,
      );
    } catch (error) {
      logger.warn(
        t("post.repository.messages.gateMarkerWarn", {
          sha: shortSha,
          path: checkedMarker,
          error: parseError(error).message,
        }),
      );
    }
    logger.info(t("post.repository.messages.gatePassed", { sha: shortSha }));
  }

  return gateResult;
}
