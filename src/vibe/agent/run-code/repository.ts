import "server-only";

/**
 * run_code Repository
 *
 * 1. Plan the sandbox filesystem from the caller's Cortex (cortex-mount.ts).
 * 2. Run the code once in a fresh Pyodide sandbox (sandbox/pool.ts).
 * 3. Save changed/new files under /documents and /memories back to Cortex
 *    (or, in incognito, as lead-owned files).
 * 4. Bill CPU time past the included seconds (the base price per run is the
 *    endpoint's `credits`, charged by the route handler on success).
 *
 * A Python exception is a normal result (ok=false + traceback): the model
 * needs it to fix its code, and the compute was used. Only a sandbox that
 * cannot start, or a limit that stopped the run, fails the call.
 */
import { createHash } from "node:crypto";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { withHttpFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import {
  RUN_CODE_COST_PER_CPU_SECOND,
  RUN_CODE_INCLUDED_CPU_SECONDS,
} from "@/products/repository-client";

import {
  RUN_CODE_ALIAS,
  RUN_CODE_CWD,
  RUN_CODE_INCOGNITO_OUTPUT_DIR,
  RUN_CODE_LIMITS,
  RUN_CODE_WRITABLE_ROOTS,
} from "./constants";
import { persistOutputs, planMounts } from "./cortex-mount";
import type { RunCodeResponseOutput } from "./definition";
import type { RunCodeT } from "./i18n";
import { runInSandbox, type SandboxFailureKind } from "./sandbox/pool";

const LOG_TAG = "[RunCode]";

/** Credits for CPU time past the included seconds (2 decimals). */
export function runCodeOvertimeCredits(cpuSeconds: number): number {
  const extraSeconds = Math.max(0, cpuSeconds - RUN_CODE_INCLUDED_CPU_SECONDS);
  return Math.round(extraSeconds * RUN_CODE_COST_PER_CPU_SECOND * 100) / 100;
}

export class RunCodeRepository {
  static async run({
    code,
    files,
    user,
    locale,
    logger,
    t,
    toolExecutionContext,
    platform,
  }: {
    code: string;
    files: readonly string[] | undefined;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: RunCodeT;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<ResponseType<RunCodeResponseOutput>> {
    const incognito =
      toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO;
    const notes: string[] = [];

    const mountStartedAt = performance.now();
    let plan: Awaited<ReturnType<typeof planMounts>>;
    try {
      plan = await planMounts({
        user,
        locale,
        code,
        requested: files ?? [],
        incognito,
        logger,
      });
    } catch (error) {
      logger.error(`${LOG_TAG} Loading input files failed`, {
        error: parseError(error).message,
        mountMs: Math.round(performance.now() - mountStartedAt),
      });
      return fail({
        message: t("post.errors.inputsFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const mountMs = Math.round(performance.now() - mountStartedAt);
    for (const mounted of plan.mounted) {
      notes.push(
        mounted.source === mounted.path
          ? t("post.notes.loaded", { path: mounted.path })
          : t("post.notes.loadedAs", {
              source: mounted.source,
              path: mounted.path,
            }),
      );
    }
    for (const refused of plan.refused) {
      notes.push(
        refused.reason === "incognito"
          ? t("post.notes.incognitoInput", { source: refused.source })
          : refused.reason === "too-large"
            ? t("post.notes.inputTooLarge", {
                source: refused.source,
                limit: Math.round(
                  RUN_CODE_LIMITS.inputTotalBytes / (1024 * 1024),
                ),
              })
            : refused.reason === "not-allowed"
              ? t("post.notes.inputNotAllowed", { source: refused.source })
              : t("post.notes.inputNotFound", { source: refused.source }),
      );
    }

    const toolMessageId = toolExecutionContext.currentToolMessageId;
    // Match the tag on the slow tool phase without logging the message ID.
    const toolMessageTag = toolMessageId
      ? createHash("sha256")
          .update(toolMessageId)
          .digest("base64url")
          .slice(0, 12)
      : undefined;
    const sandboxStartedAt = performance.now();
    let initialQueuePosition: number | null = null;
    const outcome = await runInSandbox(
      {
        code,
        cwd: RUN_CODE_CWD,
        files: plan.files,
        writableRoots: incognito
          ? [RUN_CODE_INCOGNITO_OUTPUT_DIR]
          : RUN_CODE_WRITABLE_ROOTS,
        // Only a direct HTTP call carries detachFromClient.
        ...(toolExecutionContext.detachFromClient && {
          answerBy: Date.now() + RUN_CODE_LIMITS.httpAnswerSeconds * 1000,
        }),
      },
      logger,
      (position) => {
        initialQueuePosition ??= position;
        // Show "queued" on the tool card while earlier runs finish.
        logger.info("[RunCode] Run queued", { position });
        void toolExecutionContext.emitPartialToolResult?.({
          queuePosition: position,
        });
      },
      // Tied to the caller: an HTTP client that closes or an AI turn that is
      // stopped ends the run and frees its sandbox slot.
      toolExecutionContext.abortSignal,
    );

    const sandboxElapsedMs = Math.round(performance.now() - sandboxStartedAt);
    if (!outcome.ok) {
      // A caller that left is an outcome, not a sandbox problem.
      const log =
        outcome.kind === "cancelled"
          ? logger.info.bind(logger)
          : logger.warn.bind(logger);
      const resources = {
        kind: outcome.kind,
        cpuSeconds: outcome.cpuSeconds,
        peakMemoryMb: outcome.peakMemoryMb,
        wallMs: outcome.wallMs,
        inputFiles: plan.files.length,
        inputBytes: plan.totalBytes,
      };
      const budgets = {
        platform,
        incognito,
        cpuLimitSeconds: RUN_CODE_LIMITS.cpuSeconds,
        memoryLimitMb: RUN_CODE_LIMITS.memoryMb,
        wallLimitSeconds: RUN_CODE_LIMITS.wallSeconds,
        httpAnswerLimitSeconds: toolExecutionContext.detachFromClient
          ? RUN_CODE_LIMITS.httpAnswerSeconds
          : null,
        initialQueuePosition,
        mountMs,
        sandboxElapsedMs,
        sandboxTiming: outcome.timing,
        toolMessageTag,
      };
      log(`${LOG_TAG} Run stopped`, { ...resources, refusalDetail: budgets });
      if (outcome.kind === "cancelled") {
        // The caller left mid-run: the base price stays unpaid like every
        // failed call, but CPU past the included seconds already ran.
        await RunCodeRepository.chargeOvertime({
          cpuSeconds: outcome.cpuSeconds,
          user,
          locale,
          logger,
          toolExecutionContext,
        });
      }
      // Like every failed tool call, a stopped run costs no base price.
      return withHttpFailureSource(
        logger,
        fail({
          message: RunCodeRepository.failureMessage(
            outcome.kind,
            t,
            Math.round(outcome.wallMs / 1000),
          ),
          errorType:
            outcome.kind === "unavailable"
              ? ErrorResponseTypes.INTERNAL_ERROR
              : ErrorResponseTypes.BAD_REQUEST,
        }),
        "handler-result",
        undefined,
        { ...resources, ...budgets },
      );
    }

    const { result } = outcome;
    const persistenceStartedAt = performance.now();
    const persisted = await persistOutputs({
      user,
      locale,
      result,
      incognito,
      toolExecutionContext,
      platform,
      logger,
    });
    const persistenceMs = Math.round(performance.now() - persistenceStartedAt);
    for (const failed of persisted.failed) {
      notes.push(
        t("post.notes.saveFailed", {
          path: failed.path,
          reason: failed.reason,
        }),
      );
    }
    for (const skipped of result.skipped) {
      notes.push(
        t("post.notes.outputSkipped", {
          path: skipped.path,
          limit:
            skipped.reason === "too-many"
              ? String(RUN_CODE_LIMITS.outputFiles)
              : `${String(
                  Math.round(
                    (skipped.reason === "too-large"
                      ? RUN_CODE_LIMITS.outputFileBytes
                      : RUN_CODE_LIMITS.outputTotalBytes) /
                      (1024 * 1024),
                  ),
                )} MB`,
        }),
      );
    }
    if (result.discarded.length > 0) {
      notes.push(
        t(
          incognito ? "post.notes.discardedIncognito" : "post.notes.discarded",
          { paths: result.discarded.slice(0, 10).join(", ") },
        ),
      );
    }

    const overtimeStartedAt = performance.now();
    await RunCodeRepository.chargeOvertime({
      cpuSeconds: outcome.cpuSeconds,
      user,
      locale,
      logger,
      toolExecutionContext,
    });
    const overtimeMs = Math.round(performance.now() - overtimeStartedAt);

    logger.info(`${LOG_TAG} Run finished`, {
      ok: result.ok,
      cpuSeconds: outcome.cpuSeconds,
      peakMemoryMb: outcome.peakMemoryMb,
      wallMs: outcome.wallMs,
      warmStart: outcome.warmStart,
      mountMs,
      sandboxElapsedMs,
      sandboxTiming: outcome.timing,
      persistenceMs,
      overtimeMs,
      initialQueuePosition,
      toolMessageTag,
      inputFiles: plan.files.length,
      inputBytes: plan.totalBytes,
      outputFiles: persisted.saved.length,
      packages: result.packages,
      incognito,
    });

    return success({
      ok: result.ok,
      stdout: result.stdout,
      stderr: result.stderr,
      error: result.error,
      outputFiles: persisted.saved,
      notes,
      cpuSeconds: Math.round(outcome.cpuSeconds * 100) / 100,
      wallMs: outcome.wallMs,
    });
  }

  private static failureMessage(
    kind: SandboxFailureKind,
    t: RunCodeT,
    wallSeconds?: number,
  ): ReturnType<RunCodeT> {
    switch (kind) {
      case "cpu-limit":
        return t("post.errors.cpuLimit", {
          seconds: RUN_CODE_LIMITS.cpuSeconds,
        });
      case "memory-limit":
        return t("post.errors.memoryLimit", {
          megabytes: RUN_CODE_LIMITS.memoryMb,
        });
      case "wall-limit":
        return t("post.errors.wallLimit", {
          seconds: wallSeconds ?? RUN_CODE_LIMITS.wallSeconds,
        });
      case "output-limit":
        return t("post.errors.outputLimit");
      case "crashed":
        return t("post.errors.crashed");
      case "cancelled":
        return t("post.errors.cancelled");
      default:
        return t("post.errors.unavailable");
    }
  }

  /**
   * CPU time past the included seconds, billed like the endpoint's base
   * price: same feature id, inside the request's usage channel. A local owner
   * run is metered, never deducted. A refused charge (empty wallet) keeps the
   * result: the run already happened.
   */
  private static async chargeOvertime({
    cpuSeconds,
    user,
    locale,
    logger,
    toolExecutionContext,
  }: {
    cpuSeconds: number;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    toolExecutionContext: ToolExecutionContext;
  }): Promise<void> {
    const credits = runCodeOvertimeCredits(cpuSeconds);
    if (credits <= 0) {
      return;
    }
    const { scopedTranslation: creditsScopedTranslation } =
      await import("@/credits/i18n");
    const { t: tCredits } = creditsScopedTranslation.scopedT(locale);
    if (toolExecutionContext.ownerUsageRun) {
      const { getOwnerNestedMeter, settleOwnerNestedUsage } =
        await import("next-vibe/agent/usage-meter/nested");
      const meter = getOwnerNestedMeter(user, toolExecutionContext);
      if (meter) {
        const metered = await settleOwnerNestedUsage({
          meter,
          feature: RUN_CODE_ALIAS,
          amount: credits,
          logger,
          failureMessage: tCredits("errors.deductCreditsFailed"),
        });
        if (!metered.success) {
          logger.error(`${LOG_TAG} Owner CPU overtime not recorded`, {
            credits,
            cpuSeconds,
            errorKey: metered.errorType.errorKey,
          });
        }
        return;
      }
    }
    const { CreditRepository } = await import("@/credits/repository");
    const charged = await CreditRepository.deductCreditsForFeature(
      user,
      credits,
      RUN_CODE_ALIAS,
      logger,
      tCredits,
      locale,
    );
    if (!charged.success) {
      logger.info(`${LOG_TAG} CPU overtime not charged`, {
        credits,
        cpuSeconds,
        errorKey: charged.errorType.errorKey,
      });
    }
  }
}
