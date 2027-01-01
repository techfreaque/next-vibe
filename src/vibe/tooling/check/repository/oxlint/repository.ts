/**
 * Run Oxlint Repository
 * Handles oxlint operations using child_process.spawn
 */

import { existsSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, relative, resolve as resolvePath } from "node:path";

import { z } from "zod";

import { buildPackageRunnerCommand, coreEnv } from "../../../../core/env";
import type { ResponseType as ApiResponseType } from "../../../../core/route/response.schema";
import {
  ErrorResponseTypes,
  failInline,
  success,
} from "../../../../core/route/response.schema";
import { parseError } from "../../../../core/utils/parse-error";
import type { EndpointLogger } from "../../../../logger/types";
import { Platform } from "../../../../platforms/platforms";
import { ConfigRepositoryImpl } from "../../config/repository";
import { sortIssuesByLocation } from "../../config/shared";
import type { CheckConfig, StrictPathsConfig } from "../../config/types";
import {
  calculateFilteredSummary,
  filterIssues,
  matchesAnyGlob,
} from "../filter-utils";
import { acquireTypedLintSlot } from "./typed-lint-slot";
// ── Inline types (definition removed) ───────────────────────

export interface OxlintIssue {
  file: string;
  line?: number;
  column?: number;
  rule?: string;
  severity: "error" | "warning" | "info";
  message: string;
}

export interface OxlintRequestOutput {
  path?: string | string[];
  /** true = rule fixes + oxfmt formatting; "lint-only" = rule fixes only. */
  fix: boolean | "lint-only";
  timeout: number;
  skipSorting?: boolean;
  limit: number;
  page: number;
  summaryOnly: boolean;
  extensive?: boolean;
  /** Report strict rules everywhere, ignoring the strictPaths whitelist. */
  strict?: boolean;
  filter?: string | string[];
}

export interface OxlintResponseOutput {
  editorUriSchema?: string;
  items?: OxlintIssue[] | null;
  files?:
    | { file: string; errors: number; warnings: number; total: number }[]
    | null;
  totalIssues: number;
  totalFiles: number;
  totalErrors?: number;
  filteredIssues?: number;
  filteredFiles?: number;
  displayedIssues?: number;
  displayedFiles?: number;
  truncatedMessage?: string;
  currentPage?: number;
  totalPages?: number;
}

export class OxlintRepository {
  private static readonly outputSchema = z.object({
    diagnostics: z.array(
      z.object({
        message: z.string(),
        code: z.string().nullish(),
        severity: z.enum(["error", "warning", "advice"]),
        filename: z.string(),
        labels: z
          .array(
            z.object({ span: z.object({ line: z.int(), column: z.int() }) }),
          )
          .optional(),
      }),
    ),
  });

  static async execute(
    data: OxlintRequestOutput,
    logger: EndpointLogger,
    platform: Platform,
    signal: AbortSignal,
    providedConfig: CheckConfig | undefined,
  ): Promise<ApiResponseType<OxlintResponseOutput>> {
    const isMCP = platform === Platform.MCP;
    try {
      logger.debug(
        `[OXLINT] Starting execution (path: ${String(data.path ?? "./")}, fix: ${String(data.fix)})`,
      );

      // Use provided config or load it
      let config: CheckConfig;
      if (providedConfig) {
        config = providedConfig;
      } else {
        const configResult = await ConfigRepositoryImpl.ensureConfigReady(
          logger,
          false,
        );
        if (!configResult.ready) {
          return success({
            items: [
              {
                file: configResult.configPath,
                severity: "error" as const,
                message: configResult.message,
              },
            ],
            files: [
              {
                file: configResult.configPath,
                errors: 1,
                warnings: 0,
                total: 1,
              },
            ],
            totalIssues: 1,
            totalFiles: 1,
            totalErrors: 1,
            displayedIssues: 1,
            displayedFiles: 1,
            currentPage: 1,
            totalPages: 1,
          });
        }
        config = configResult.config;
      }

      // Apply mcpLimit when platform is MCP
      const defaults = config.vibeCheck || {};
      const defaultLimit = isMCP
        ? (defaults.mcpLimit ?? defaults.limit ?? 100)
        : (defaults.limit ?? 200);

      // Compute active ignore patterns from extensive flag
      const isExtensive = data.extensive ?? defaults.extensive ?? false;
      const activeIgnorePatterns =
        !isExtensive && config.oxlint.enabled
          ? config.oxlint.nonExtensiveIgnorePatterns
          : undefined;

      const effectiveData = {
        ...data,
        limit: data.limit ?? defaultLimit,
      };

      // Check if oxlint is enabled
      if (!config.oxlint.enabled) {
        logger.info("Oxlint is disabled in check.config.ts");
        return success({
          items: [],
          files: [],
          totalIssues: 0,
          totalFiles: 0,
        });
      }

      // Handle multiple paths - support files, folders, or mixed
      const targetPaths = effectiveData.path
        ? Array.isArray(effectiveData.path)
          ? effectiveData.path
          : [effectiveData.path]
        : ["./"];

      logger.debug(
        `[OXLINT] Running on ${targetPaths.length} path(s): ${targetPaths.join(", ")}`,
      );

      // Run oxlint on paths (folders and/or files)
      // Oxlint will handle file discovery based on ignore patterns in config
      const runResult = await OxlintRepository.runOxlint(
        targetPaths,
        effectiveData.fix,
        effectiveData.timeout,
        logger,
        config,
        effectiveData.strict ?? false,
        activeIgnorePatterns,
        signal,
      );

      if (!runResult.success) {
        return runResult;
      }

      const result = runResult.data;

      // Build response with pagination
      const response = OxlintRepository.buildResponse(
        effectiveData.skipSorting
          ? result.issues
          : sortIssuesByLocation(result.issues),
        effectiveData,
        isMCP,
      );

      logger.debug(
        `[OXLINT] Execution completed (${response.displayedIssues ?? response.totalIssues} issues found)`,
      );

      return success(response);
    } catch (error) {
      const errorMessage = parseError(error).message;
      logger.error(`[OXLINT] Execution failed: ${errorMessage}`);

      return failInline({
        message: `Oxlint did not run: ${errorMessage}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Run oxlint on paths (files and/or folders)
   */
  private static async runOxlint(
    paths: string[],
    fix: boolean | "lint-only",
    timeout: number,
    logger: EndpointLogger,
    config: CheckConfig,
    strict: boolean,
    extraIgnorePatterns?: string[],
    signal?: AbortSignal,
  ): Promise<ApiResponseType<{ issues: OxlintIssue[] }>> {
    logger.debug(`[OXLINT] Running on ${paths.length} path(s)`);

    // Build oxlint command arguments
    if (!config.oxlint.enabled) {
      return failInline({
        message: "Oxlint is disabled in check.config.ts",
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const oxlintConfigPath = resolvePath(config.oxlint.configPath);
    const typeAware = config.oxlint.typeAware === true;
    const tsrsLintPath = typeAware
      ? OxlintRepository.resolveTsrsLint()
      : undefined;
    if (typeAware && !tsrsLintPath) {
      return failInline({
        message:
          "Type-aware Oxlint requires tsrs-lint. Install tsrs or set OXLINT_TSGOLINT_PATH.",
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }

    // Check if config exists, if not use default settings
    const configExists = existsSync(oxlintConfigPath);

    // Always pass ignore patterns on the CLI so they are rooted at the repo
    // cwd rather than the generated config file directory (.tmp).
    const allIgnorePatterns = [
      ...(config.oxlint.enabled ? (config.oxlint.ignorePatterns ?? []) : []),
      ...(extraIgnorePatterns ?? []),
    ];
    const ignorePatternArgs = allIgnorePatterns.flatMap((pattern) => [
      "--ignore-pattern",
      pattern,
    ]);

    const threadArgs = OxlintRepository.threadArgs(config);

    const configArgs = configExists
      ? ["--config", oxlintConfigPath]
      : ["--react-plugin", "--jsx-a11y-plugin", "--nextjs-plugin", "-D", "all"];
    // Let Oxlint and tsrs-lint find the owning tsconfig for each file, as the
    // editor does. The positional paths limit which files produce diagnostics.
    const prettier = config.prettier;
    const shouldFormat = fix === true && prettier.enabled;
    const args = [
      "--format=json",
      ...configArgs,
      ...(typeAware ? ["--type-aware"] : []),
      ...(fix === "lint-only" || shouldFormat ? ["--fix"] : []),
      ...threadArgs,
      ...ignorePatternArgs,
      ...paths,
    ];

    const slot = typeAware
      ? await acquireTypedLintSlot(timeout, signal, () =>
          logger.debug("[OXLINT] Waiting for another type-aware Oxlint run"),
        )
      : undefined;
    if (slot && !slot.success) {
      return slot;
    }
    try {
      const checkResult = await OxlintRepository.runOxlintCommand(
        args,
        timeout,
        logger,
        signal,
        tsrsLintPath,
      );
      const formatIssues: OxlintIssue[] = [];
      // Both tools can write the same files. Hold the slot while formatting
      // so another typed check cannot start reading them mid-rewrite.
      if (shouldFormat && !signal?.aborted) {
        try {
          await OxlintRepository.runOxfmt(paths, logger, prettier.configPath, [
            ...(config.oxlint.ignorePatterns ?? []),
            // Generated and test files are never formatted, also when linted.
            ...(config.oxlint.nonExtensiveIgnorePatterns ?? []),
          ]);
        } catch (error) {
          // Unformatted files must not pass as a clean check.
          formatIssues.push({
            file: prettier.configPath,
            severity: "error",
            rule: "oxfmt",
            message: parseError(error).message,
          });
        }
      }
      return success({
        issues: [
          ...formatIssues,
          ...OxlintRepository.scopeStrictIssues(
            checkResult.issues,
            config,
            strict,
            logger,
          ),
        ],
      });
    } finally {
      slot?.data.release();
    }
  }

  private static resolveTsrsLint(): string | undefined {
    if (process.env.OXLINT_TSGOLINT_PATH) {
      return process.env.OXLINT_TSGOLINT_PATH;
    }

    const projectRequire = process
      .getBuiltinModule("node:module")
      .createRequire(resolvePath("package.json"));
    if (process.platform === "win32") {
      return projectRequire.resolve
        .paths("tsrs")
        ?.flatMap((modules) => [
          resolvePath(modules, ".bin/tsrs-lint.exe"),
          resolvePath(modules, ".bin/tsrs-lint.cmd"),
        ])
        .find(existsSync);
    }
    try {
      const tsrsPackage = projectRequire.resolve("tsrs/package.json");
      const launcher = resolvePath(dirname(tsrsPackage), "bin/tsrs-lint");
      return existsSync(launcher) ? launcher : undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * Above this, extra worker threads cost more than they buy once a JS plugin
   * is loaded. Measured on a 20-core box, a 911-file scoped run: 4 threads
   * 0.55s, 8 threads 1.2s, 16 threads 6.0s, 20 (the default) 5.5s. Repo-wide
   * (4744 files) the same shape holds — 4 threads 4.2s vs 20 threads 9.1s — so
   * this is not an artefact of a small scope.
   */
  private static readonly MAX_JS_PLUGIN_THREADS = 4;

  /**
   * Cap oxlint's worker threads when a JS plugin is configured.
   *
   * oxlint stands up one JavaScript runtime per worker thread to host JS
   * plugins, and that spawn is what dominates a scoped run: a do-nothing
   * plugin costs exactly as much as the real one — the time is the runtimes,
   * not the rules. Defaulting to one per core turns a 0.3s lint into a 5s one.
   *
   * Native-only runs keep every core: without a JS plugin the thread count
   * makes no measurable difference (repo-wide 3.4s at both 4 and 20 threads),
   * so there is nothing to trade away, and no reason to constrain them.
   */
  private static threadArgs(config: CheckConfig): string[] {
    const jsPlugins = config.oxlint.enabled ? config.oxlint.jsPlugins : [];
    if (!jsPlugins || jsPlugins.length === 0) {
      return [];
    }
    const threads = Math.min(
      availableParallelism(),
      OxlintRepository.MAX_JS_PLUGIN_THREADS,
    );
    return [`--threads=${threads}`];
  }

  /**
   * Bare rule name, from either form it appears in.
   *
   * A config key is `unicorn/prefer-node-protocol` or `curly`; the matching
   * diagnostic code is `eslint-plugin-unicorn(prefer-node-protocol)` or
   * `eslint(curly)`. Neither the plugin prefix nor the wrapper is stable between
   * the two, so both collapse to the part that is.
   */
  private static bareRuleName(value: string): string {
    const wrapped = /\(([^()]+)\)\s*$/.exec(value);
    const name = wrapped ? wrapped[1] : value;
    return name.slice(name.lastIndexOf("/") + 1);
  }

  /**
   * The rules that `strictPaths` scopes, by bare name.
   *
   * Both tiers: the untyped-value bans and the style set are scoped the same
   * way. They are separate lists in the config so each can be adopted on its
   * own; from here the question is only "is this rule scoped or repo-wide".
   */
  private static bareNames(rules: string[] | undefined): Set<string> {
    return new Set(
      (rules ?? []).map((rule) => OxlintRepository.bareRuleName(rule)),
    );
  }

  /** True when a file is inside a tier's include list and not opted back out. */
  private static inPaths(file: string, paths: StrictPathsConfig): boolean {
    return (
      matchesAnyGlob(file, paths.include) &&
      !matchesAnyGlob(file, paths.exclude ?? [])
    );
  }

  /**
   * Drop strict issues for files outside the opted-in paths.
   *
   * Strict means anything this config asked for on top of oxlint's baseline: a
   * rule named in `rules`, or the `pedantic` category (which reports as `warn`).
   * What survives everywhere is `correctness`/`suspicious` — oxlint's own
   * "outright wrong" set, worth failing on in any file.
   *
   * Filtering here rather than in the oxlint config is not a shortcut: oxlint
   * cannot scope a *category* to a path at all. `overrides` accepts `rules`
   * only, and nested configs are ignored under `-c`.
   */
  private static scopeStrictIssues(
    issues: OxlintIssue[],
    config: CheckConfig,
    strict: boolean,
    logger: EndpointLogger,
  ): OxlintIssue[] {
    // `--strict` asks for the whole rule set on whatever was checked, whitelist
    // or not — the point is to see what a path would have to fix before it can
    // be added to one.
    if (strict) {
      return issues;
    }

    const strictPaths = config.oxlint.enabled
      ? config.oxlint.strictPaths
      : undefined;
    // No whitelist configured: strict rules apply everywhere, as before.
    if (!strictPaths) {
      return issues;
    }

    // Two tiers, each with its own path list. The untyped-value bans usually
    // reach further than the style set, so they are scoped separately; a config
    // that omits `midPaths` gets the old single-list behaviour.
    // Additive: omitted means "no extra trees", not "same as strict" — the OR
    // below already gives every strict path the mid rules.
    const midPaths: StrictPathsConfig = (config.oxlint.enabled
      ? config.oxlint.midPaths
      : undefined) ?? { include: [] };
    const typeRules = OxlintRepository.bareNames(
      config.oxlint.enabled ? config.oxlint.midRules : undefined,
    );
    const styleRules = OxlintRepository.bareNames(
      config.oxlint.enabled ? config.oxlint.strictRules : undefined,
    );

    const kept = issues.filter((issue) => {
      const ruleName =
        issue.rule === undefined
          ? undefined
          : OxlintRepository.bareRuleName(issue.rule);

      // Named, or nothing. Severity used to stand in for "strict" here, which
      // quietly swept up anything reported as a warning — the restricted-syntax
      // plugin included, so `unknown`/`object` went silent outside the whitelist
      // without anyone asking for that.
      if (ruleName === undefined) {
        return true;
      }
      // A mid rule reports in EITHER list: strict is cumulative, so a tree that
      // opted into the full set gets the mid rules without listing them twice.
      if (typeRules.has(ruleName)) {
        return (
          OxlintRepository.inPaths(issue.file, midPaths) ||
          OxlintRepository.inPaths(issue.file, strictPaths)
        );
      }
      if (styleRules.has(ruleName)) {
        return OxlintRepository.inPaths(issue.file, strictPaths);
      }
      return true;
    });

    const dropped = issues.length - kept.length;
    if (dropped > 0) {
      logger.debug(
        `[OXLINT] Dropped ${dropped} strict issue(s) outside the opted-in paths`,
      );
    }
    return kept;
  }

  /**
   * Run oxfmt on paths (files and/or folders) for formatting
   */
  private static async runOxfmt(
    paths: string[],
    logger: EndpointLogger,
    configPath: string,
    ignorePatterns: string[],
  ): Promise<void> {
    if (paths.length === 0) {
      return;
    }
    // oxfmt reads an ignore file relative to that file's folder, so the
    // project's own stays at the root and ours go as "!pattern" arguments.
    const projectIgnore = resolvePath(".prettierignore");
    const ignoreArgs = existsSync(projectIgnore)
      ? ["--ignore-path", projectIgnore]
      : [];
    const excludeArgs = ignorePatterns.map((pattern) => `!${pattern}`);
    const command = [
      "--config",
      configPath,
      // Test files are never formatted, so a check of only those has no target.
      "--no-error-on-unmatched-pattern",
      ...ignoreArgs,
      ...paths,
      ...excludeArgs,
    ];

    const runner = buildPackageRunnerCommand(
      coreEnv.PACKAGE_MANAGER,
      "oxfmt",
      command,
    );

    logger.debug(
      `[OXLINT] Executing Oxfmt command: ${runner.command} ${runner.args.join(" ")}`,
    );

    const { spawn } = await import("node:child_process");

    return await new Promise((resolve, reject) => {
      const child = spawn(runner.command, runner.args, {
        cwd: process.cwd(),
        stdio: ["ignore", "pipe", "pipe"],
        shell: runner.shell,
      });

      let stderr = "";

      child.stderr?.on("data", (data: Buffer) => {
        stderr += data.toString();
      });

      child.on("close", (code) => {
        if (code === 0) {
          logger.debug("[OXLINT] Oxfmt formatting completed");
          resolve();
        } else {
          reject(new Error(`Oxfmt failed with exit code ${code}: ${stderr}`));
        }
      });

      child.on("error", (error) => {
        reject(error);
      });
    });
  }

  /**
   * Build file statistics from issues
   */
  private static buildFileStats(
    issues: OxlintIssue[],
  ): Map<string, { errors: number; warnings: number; total: number }> {
    const fileStats = new Map<
      string,
      { errors: number; warnings: number; total: number }
    >();

    for (const issue of issues) {
      const stats = fileStats.get(issue.file) || {
        errors: 0,
        warnings: 0,
        total: 0,
      };
      stats.total++;
      if (issue.severity === "error") {
        stats.errors++;
      }
      if (issue.severity === "warning") {
        stats.warnings++;
      }
      fileStats.set(issue.file, stats);
    }

    return fileStats;
  }

  /**
   * Format file statistics for response
   */
  private static formatFileStats(
    fileStats: Map<string, { errors: number; warnings: number; total: number }>,
  ): Array<{
    file: string;
    errors: number;
    warnings: number;
    total: number;
  }> {
    return [...fileStats.entries()]
      .map(([file, stats]) => ({
        file,
        errors: stats.errors,
        warnings: stats.warnings,
        total: stats.total,
      }))
      .toSorted((a, b) => a.file.localeCompare(b.file));
  }

  /**
   * Build response with pagination and statistics
   */
  private static buildResponse(
    allIssues: OxlintIssue[],
    data: OxlintRequestOutput,
    skipFiles = false,
  ): OxlintResponseOutput {
    // When summaryOnly is true, skip filtering and pagination to show total counts
    if (data.summaryOnly) {
      const summary = calculateFilteredSummary(
        allIssues,
        allIssues,
        allIssues,
        1,
        allIssues.length,
      );

      let files:
        | Array<{
            file: string;
            errors: number;
            warnings: number;
            total: number;
          }>
        | undefined;

      if (!skipFiles) {
        const fileStats = OxlintRepository.buildFileStats(allIssues);
        files = OxlintRepository.formatFileStats(fileStats);
      }

      return {
        items: undefined,
        files,
        ...summary,
      };
    }

    // Apply filtering
    const filteredIssues = filterIssues(allIssues, data.filter);

    // Pagination
    const limit = data.limit;
    const currentPage = data.page;
    const startIndex = (currentPage - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedIssues = filteredIssues.slice(startIndex, endIndex);

    // Calculate summary with filter awareness
    const summary = calculateFilteredSummary(
      allIssues,
      filteredIssues,
      paginatedIssues,
      currentPage,
      limit,
    );

    // Build files list unless skipped (for compact MCP responses)
    let files:
      | Array<{
          file: string;
          errors: number;
          warnings: number;
          total: number;
        }>
      | undefined;

    if (!skipFiles) {
      const displayedFileNames = new Set(
        paginatedIssues.map((issue) => issue.file),
      );
      const fileStats = OxlintRepository.buildFileStats(
        filteredIssues.filter((issue) => displayedFileNames.has(issue.file)),
      );
      files = OxlintRepository.formatFileStats(fileStats);
    }

    return {
      items: data.summaryOnly ? undefined : paginatedIssues,
      files,
      ...summary,
    };
  }

  /**
   * Run oxlint command and return results
   */
  private static async runOxlintCommand(
    args: string[],
    timeout: number,
    logger: EndpointLogger,
    signal?: AbortSignal,
    tsrsLintPath?: string,
  ): Promise<{
    issues: OxlintIssue[];
  }> {
    const runner = buildPackageRunnerCommand(
      coreEnv.PACKAGE_MANAGER,
      "oxlint",
      args,
    );

    logger.debug(
      `[OXLINT] Executing command: ${runner.command} ${runner.args.join(" ")}`,
    );

    // Use spawn for execution
    const { spawn } = await import("node:child_process");
    const issues = await new Promise<OxlintIssue[]>((resolve, reject) => {
      if (signal?.aborted) {
        reject(new Error("Aborted"));
        return;
      }
      const processGroup =
        tsrsLintPath !== undefined && process.platform !== "win32";
      const child = spawn(runner.command, runner.args, {
        cwd: process.cwd(),
        stdio: ["ignore", "pipe", "pipe"],
        shell: runner.shell,
        detached: processGroup,
        ...(tsrsLintPath && {
          env: { ...process.env, OXLINT_TSGOLINT_PATH: tsrsLintPath },
        }),
      });

      let output = "";
      let stderrOutput = "";
      let failure: Error | undefined;
      let killTimer: ReturnType<typeof setTimeout> | undefined;

      child.stdout?.on("data", (data: Buffer) => {
        output += data.toString();
      });

      child.stderr?.on("data", (data: Buffer) => {
        stderrOutput += data.toString();
      });

      const sendSignal = (name: NodeJS.Signals): void => {
        if (processGroup && child.pid !== undefined) {
          try {
            process.kill(-child.pid, name);
            return;
          } catch {
            // The process group can exit before the signal is sent.
          }
        }
        child.kill(name);
      };
      const stop = (error: Error): void => {
        if (failure) {
          return;
        }
        failure = error;
        sendSignal("SIGTERM");
        killTimer = setTimeout(() => sendSignal("SIGKILL"), 5000);
      };
      const abort = (): void => stop(new Error("Aborted"));
      signal?.addEventListener("abort", abort, { once: true });
      const timeoutId = setTimeout(() => {
        stop(new Error(`Oxlint timed out after ${timeout}s`));
      }, timeout * 1000);

      child.once("error", (error) => {
        failure ??= error;
      });
      child.once("close", (code, killedBySignal) => {
        clearTimeout(timeoutId);
        clearTimeout(killTimer);
        signal?.removeEventListener("abort", abort);
        if (failure) {
          // A package runner can exit before its tsrs-lint descendant. Finish
          // cancelling its group before letting another typed run start.
          if (processGroup) {
            sendSignal("SIGKILL");
          }
          reject(failure);
          return;
        }
        // Oxlint exit codes: 0=no issues, 1=lint issues found, 2=fatal/config error
        // Unlike ESLint, oxlint doesn't output valid results on fatal errors
        // So we only accept 0 and 1, reject on code >= 2
        if (code !== null && code >= 2) {
          const errorMsg =
            stderrOutput.trim() || `Oxlint failed with exit code ${code}`;
          reject(new Error(errorMsg));
          return;
        }
        // A null code means the process was killed by a signal, not that it
        // exited cleanly - oxlint panics (`Insufficient memory to create
        // fixed-size allocator pool`) and OOM kills land here. Falling through
        // to resolve() parsed the empty stdout as zero issues and reported a
        // CLEAN LINT for a checker that never ran. A crashed linter must fail
        // the run, never pass it.
        // A WORKER-thread panic does not change the process exit code: oxlint
        // still exits 0 and emits JSON, just with the panicked worker's files
        // missing. That renders as a clean lint for a run that silently checked
        // less than it claimed - the most dangerous failure this tool has,
        // because it is indistinguishable from success. Exit codes cannot see
        // it; only stderr can.
        const panicked = /panicked at|Insufficient memory|fatal runtime error/i;
        if (panicked.test(stderrOutput)) {
          reject(
            new Error(
              `Oxlint panicked mid-run, so its results are incomplete and cannot be trusted: ${stderrOutput.trim()}`,
            ),
          );
          return;
        }
        if (code === null) {
          const errorMsg =
            stderrOutput.trim() ||
            `Oxlint was killed by signal ${killedBySignal ?? "unknown"} without exiting`;
          reject(new Error(errorMsg));
          return;
        }
        // `--format=json` always prints a JSON document, even for zero files.
        // No JSON means oxlint never got as far as linting (a JS plugin that
        // failed to load, a bad config): that is a failed run, never "0 issues".
        const diagnostics = OxlintRepository.parseOxlintOutput(output);
        if (diagnostics === undefined) {
          reject(
            new Error(
              `Oxlint produced no valid JSON result (exit ${code}), so nothing was checked: ${stderrOutput.trim() || output.trim().slice(0, 300) || "empty output"}`,
            ),
          );
          return;
        }
        resolve(diagnostics);
      });
    });

    logger.debug(`[OXLINT] Completed with ${issues.length} issues`);
    return { issues };
  }

  /**
   * Parse oxlint JSON output
   */
  private static parseOxlintOutput(stdout: string): OxlintIssue[] | undefined {
    // Ignored-only path selections can print a notice before the JSON.
    const lines = stdout.split("\n");
    const start = lines.findIndex((line) => line.trimStart().startsWith("{"));
    if (start === -1) {
      return undefined;
    }
    try {
      const result = OxlintRepository.outputSchema.safeParse(
        JSON.parse(lines.slice(start).join("\n")),
      );
      if (!result.success) {
        return undefined;
      }

      return result.data.diagnostics.map((diagnostic): OxlintIssue => {
        let message = diagnostic.message;
        if (diagnostic.code?.includes("no-unused-vars")) {
          const match = diagnostic.message.match(/'([^']+)'/);
          const name = match ? match[1] : "Variable";
          message = `'${name}' is unused. Either use it or remove it.`;
        }
        const span = diagnostic.labels?.[0]?.span;
        return {
          file: relative(process.cwd(), diagnostic.filename),
          line: span?.line,
          column: span?.column,
          ...(diagnostic.code && { rule: diagnostic.code }),
          severity:
            diagnostic.severity === "advice" ? "info" : diagnostic.severity,
          message,
        };
      });
    } catch {
      return undefined;
    }
  }
}
