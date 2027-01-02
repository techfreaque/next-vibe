import "server-only";

import { createHash } from "node:crypto";

import {
  getOwnerNestedMeter,
  settleOwnerNestedUsage,
} from "next-vibe/agent/usage-meter/nested";
/**
 * run_code Repository
 *
 * 1. Plan the sandbox filesystem from the caller's Cortex (cortex-mount.ts).
 * 2. Run the code once in a fresh Pyodide sandbox (sandbox/pool.ts).
 * 3. Save changed/new files under /documents and /memories back to Cortex
 *    (or, in a chat without Cortex, as files of the chat).
 * 4. Bill CPU time past the included seconds (the base price per run is the
 *    endpoint's `credits`, charged by the route handler on success).
 *
 * A Python exception is a normal result (ok=false + traceback): the model
 * needs it to fix its code, and the compute was used. Only a sandbox that
 * cannot start, or a limit that stopped the run, fails the call.
 */
import { isOwnerMetered } from "next-vibe/agent/usage-meter/policy";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { toLedgerCredits } from "@/credits/precision";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import {
  CREDIT_HOLD_KEEPALIVE_MS,
  CreditRepository,
} from "@/credits/repository";
import {
  RUN_CODE_COST_PER_CPU_SECOND,
  RUN_CODE_COST_PER_RUN,
  RUN_CODE_INCLUDED_CPU_SECONDS,
} from "@/products/repository-client";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { isFixtureRun } from "../../ai-stream/testing/fixture-run";
import { chatHasCortex } from "../../chat/config";
import { AUDIO_TRIM_ALIAS } from "../../media/audio-trim/constants";
import { VIDEO_AUDIO_EXTRACT_ALIAS } from "../../media/video-audio-extract/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "../../media/video-audio-mux/constants";
import { VIDEO_CONCAT_ALIAS } from "../../media/video-concat/constants";
import { VIDEO_TRIM_ALIAS } from "../../media/video-trim/constants";
import {
  RUN_CODE_ALIAS,
  RUN_CODE_CHAT_OUTPUT_DIR,
  RUN_CODE_CWD,
  RUN_CODE_LIMITS,
  RUN_CODE_WRITABLE_ROOTS,
} from "./constants";
import { persistOutputs, planMounts } from "./cortex-mount";
import type { RunCodeResponseOutput } from "./definition";
import { fileExtension } from "./file-types";
import type { RunCodeT } from "./i18n";
import { runInSandbox, type SandboxFailureKind } from "./sandbox/pool";
import {
  missesFile,
  missesLoadedFile,
  missingModuleTag,
  sandboxGap,
  sandboxGapCaller,
  sandboxGapNote,
  scriptWebAddresses,
} from "./script-outcome";
import {
  idleCallEvidence,
  importEvidence,
  inputExtensionCounts,
  programEvidence,
  scriptShapeEvidence,
} from "./stop-evidence";
import {
  recordRunCodeStart,
  recordRunCodeTurnTiming,
} from "./turn-timing-evidence";

const LOG_TAG = "[RunCode]";

/**
 * Wall clock of a fixture run's sandbox (2026-01-01T00:00:00Z): files that
 * stamp the current time come out byte-identical on every recording and replay.
 */
const FIXTURE_SANDBOX_CLOCK_MS = Date.UTC(2026, 0, 1);

/** Credits for CPU time past the included seconds at ledger precision. */
export function runCodeOvertimeCredits(cpuSeconds: number): number {
  const extraSeconds = Math.max(0, cpuSeconds - RUN_CODE_INCLUDED_CPU_SECONDS);
  return toLedgerCredits(extraSeconds * RUN_CODE_COST_PER_CPU_SECOND);
}

export class RunCodeRepository {
  static async run(params: {
    code: string;
    files: readonly string[] | undefined;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: RunCodeT;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<ResponseType<RunCodeResponseOutput>> {
    const { user, locale, logger } = params;
    const maxOvertime = runCodeOvertimeCredits(RUN_CODE_LIMITS.cpuSeconds);
    const { t: tCredits } = creditsScopedTranslation.scopedT(locale);
    let overtimeHoldId: string | undefined;
    let overtimeCapId: string | undefined;
    let keepAlive: ReturnType<typeof setInterval> | undefined;
    if (!isOwnerMetered(user) && maxOvertime > 0) {
      const cost = RUN_CODE_COST_PER_RUN + maxOvertime;
      const reservation = await CreditRepository.reserveModelRequest(
        {
          user,
          apiProvider: undefined,
          desired: maxOvertime,
          minimum: maxOvertime,
        },
        logger,
        tCredits,
        locale,
      );
      if (!reservation.success) {
        return reservation;
      }
      const { holdId } = reservation.data;
      if (!holdId) {
        return fail({
          message: tCredits("errors.insufficientCredits", { cost }),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }
      const cap = await CreditRepository.gateFreeTierCap(
        user,
        undefined,
        maxOvertime,
        RUN_CODE_ALIAS,
        logger,
        tCredits,
        locale,
        reservation.data.spendable,
        true,
        undefined,
      ).catch((error: Error) => {
        logger.error(`${LOG_TAG} Failed to reserve CPU overtime allowance`, {
          error: error.message,
        });
        return fail({
          message: tCredits("errors.getBalanceFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      });
      if (!cap.success) {
        await CreditRepository.releaseCreditHolds([holdId], logger);
        return cap;
      }
      overtimeCapId = cap.data?.reservationId;
      overtimeHoldId = holdId;
      keepAlive = setInterval(() => {
        void CreditRepository.extendCreditHolds([holdId], logger);
        if (overtimeCapId) {
          void PublicCapRepository.extendReservation(overtimeCapId, logger);
        }
      }, CREDIT_HOLD_KEEPALIVE_MS);
    }
    try {
      return await RunCodeRepository.runReserved(
        params,
        overtimeHoldId,
        overtimeCapId,
      );
    } finally {
      clearInterval(keepAlive);
      if (overtimeHoldId) {
        await CreditRepository.releaseCreditHolds([overtimeHoldId], logger);
      }
      if (overtimeCapId) {
        await PublicCapRepository.releaseUnusedReservation(
          overtimeCapId,
          logger,
        );
      }
    }
  }

  private static async runReserved(
    {
      code,
      files,
      user,
      locale,
      logger,
      t,
      toolExecutionContext,
      platform,
    }: Parameters<typeof RunCodeRepository.run>[0],
    overtimeHoldId: string | undefined,
    overtimeCapId: string | undefined,
  ): Promise<ResponseType<RunCodeResponseOutput>> {
    const withoutCortex = !chatHasCortex(toolExecutionContext);
    const notes: string[] = [];

    const mountStartedAt = performance.now();
    let plan: Awaited<ReturnType<typeof planMounts>>;
    try {
      plan = await planMounts({
        user,
        locale,
        code,
        requested: files ?? [],
        withoutCortex,
        logger,
        toolExecutionContext,
        fetchImpl: createFixtureFetch(toolExecutionContext, logger),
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
        refused.reason === "without-cortex"
          ? t("post.notes.inputWithoutCortex", { source: refused.source })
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

    if (plan.overCount > 0) {
      notes.push(
        t("post.notes.moreFilesNotLoaded", {
          count: plan.overCount,
          limit: RUN_CODE_LIMITS.inputFiles,
        }),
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
    const fixedClock = await isFixtureRun(toolExecutionContext);
    const outcome = await runInSandbox(
      {
        code,
        cwd: RUN_CODE_CWD,
        files: plan.files,
        writableRoots: withoutCortex
          ? [RUN_CODE_CHAT_OUTPUT_DIR]
          : RUN_CODE_WRITABLE_ROOTS,
        // Only a direct HTTP call carries detachFromClient.
        ...(toolExecutionContext.detachFromClient && {
          answerBy: Date.now() + RUN_CODE_LIMITS.httpAnswerSeconds * 1000,
        }),
        ...(fixedClock && { fixedClockMs: FIXTURE_SANDBOX_CLOCK_MS }),
        onCodeStart: (timing) => {
          recordRunCodeStart(toolExecutionContext, {
            mountMs,
            mountTiming: plan.timing,
            sandboxElapsedMs: Math.round(performance.now() - sandboxStartedAt),
            initialQueuePosition,
            ...timing,
          });
        },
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
    const overhead = {
      mountMs,
      mountTiming: plan.timing,
      sandboxElapsedMs,
      initialQueuePosition,
      ...outcome.timing,
    };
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
      const occurrenceEvidence = {
        ...resources,
        runnerPhase: outcome.runnerPhase ?? null,
        cpuAtFilesStartMs: outcome.cpuAtPhaseStartMs?.files ?? null,
        cpuAtPackagesStartMs: outcome.cpuAtPhaseStartMs?.packages ?? null,
        cpuAtCodeStartMs: outcome.cpuAtPhaseStartMs?.code ?? null,
        cpuAtCollectionStartMs: outcome.cpuAtPhaseStartMs?.collect ?? null,
      };
      const budgets = {
        platform,
        withoutCortex,
        cpuLimitSeconds: RUN_CODE_LIMITS.cpuSeconds,
        memoryLimitMb: RUN_CODE_LIMITS.memoryMb,
        wallLimitSeconds: RUN_CODE_LIMITS.wallSeconds,
        httpAnswerLimitSeconds: toolExecutionContext.detachFromClient
          ? RUN_CODE_LIMITS.httpAnswerSeconds
          : null,
        initialQueuePosition,
        mountMs,
        mountTiming: plan.timing,
        sandboxElapsedMs,
        sandboxTiming: outcome.timing,
        toolMessageTag,
        // Structure only, never code or file names (stop-evidence.ts).
        runnerPhase: outcome.runnerPhase ?? null,
        cpuAtPhaseStartMs: outcome.cpuAtPhaseStartMs ?? {},
        loadedPackages: outcome.loadedPackages ?? [],
        inputExtensions: inputExtensionCounts(
          plan.files.map((file) => file.path),
        ),
        imports: importEvidence(code),
        idleCalls: idleCallEvidence(code),
        script: scriptShapeEvidence(code, outcome.printedTail ?? ""),
      };
      log(`${LOG_TAG} Run stopped`, {
        ...resources,
        occurrenceEvidence,
        refusalDetail: budgets,
      });
      // A program stopped at its own limit ran that long by itself: the
      // slow-turn report counts it as the model's work, like a finished run.
      if (
        outcome.kind === "cpu-limit" ||
        outcome.kind === "memory-limit" ||
        outcome.kind === "wall-limit" ||
        outcome.kind === "output-limit"
      ) {
        recordRunCodeTurnTiming(toolExecutionContext, {
          codeWallMs: outcome.wallMs,
          outcome: outcome.kind,
          overhead,
        });
      }
      if (outcome.kind === "cancelled") {
        // The caller left mid-run: the base price stays unpaid like every
        // failed call, but CPU past the included seconds already ran.
        await RunCodeRepository.chargeOvertime({
          cpuSeconds: outcome.cpuSeconds,
          user,
          locale,
          logger,
          toolExecutionContext,
          overtimeHoldId,
          overtimeCapId,
        });
      }
      const printedTail = outcome.printedTail?.trim() ?? "";
      // Like every failed tool call, a stopped run costs no base price.
      return withRouteFailureSource(
        fail({
          message: RunCodeRepository.failureMessage(
            outcome.kind,
            t,
            outcome,
            printedTail,
          ),
          errorType:
            outcome.kind === "unavailable"
              ? ErrorResponseTypes.INTERNAL_ERROR
              : ErrorResponseTypes.BAD_REQUEST,
        }),
        "handler-result",
        `run-code-${outcome.kind}`,
        { ...resources, ...budgets },
        printedTail ? [printedTail] : undefined,
      );
    }

    const { result } = outcome;
    const persistenceStartedAt = performance.now();
    const persisted = await persistOutputs({
      user,
      locale,
      result,
      withoutCortex,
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
          withoutCortex
            ? "post.notes.discardedWithoutCortex"
            : "post.notes.discarded",
          { paths: result.discarded.slice(0, 10).join(", ") },
        ),
      );
    }

    // A mount refusal already explains why naming the same file may fail again.
    const missingFile = plan.notLoaded.find((path) =>
      missesFile(result.error, path),
    );
    if (missingFile !== undefined) {
      const refusal = plan.refused.find(({ source }) => source === missingFile);
      if (!refusal) {
        notes.push(t("post.notes.existsNotLoaded", { path: missingFile }));
      }
      logger.error(`${LOG_TAG} An existing file was missing in the sandbox`, {
        extension: fileExtension(missingFile) ?? null,
        storedFiles: plan.notLoaded.length,
        inputFiles: plan.files.length,
        inputBytes: plan.totalBytes,
        requestedFiles: files?.length ?? 0,
        occurrenceEvidence: {
          mountRefusal: refusal?.reason ?? null,
          candidatesOverFileLimit: plan.overCount,
          remainingInputBytes:
            RUN_CODE_LIMITS.inputTotalBytes - plan.totalBytes,
          platform,
        },
        toolMessageTag,
      });
    }
    const gap = sandboxGap(result.error);
    if (gap !== null && result.error !== null) {
      // Python's own words ("Host is unreachable") read like an outage to retry.
      const programs = gap.kind === "process" ? programEvidence(code) : "";
      const note = t(
        `post.notes.gap.${sandboxGapNote(gap, withoutCortex, programs)}`,
        {
          tools: [
            VIDEO_TRIM_ALIAS,
            VIDEO_CONCAT_ALIAS,
            VIDEO_AUDIO_MUX_ALIAS,
            VIDEO_AUDIO_EXTRACT_ALIAS,
            AUDIO_TRIM_ALIAS,
          ].join(", "),
        },
      );
      const addresses = gap.kind === "network" ? scriptWebAddresses(code) : [];
      notes.push(
        addresses.length > 0
          ? `${note} ${t("post.notes.gap.networkAddress", { address: addresses.join(", ") })}`
          : note,
      );
      logger.error(`${LOG_TAG} The sandbox lacks what a script needed`, {
        gap: gap.kind,
        occurrenceEvidence: {
          gap: gap.kind,
          knownMissingModule:
            gap.kind === "module" ? gap.knownMissingModule : null,
          missingImportScope:
            gap.kind === "module" ? gap.missingImportScope : null,
          unnamedModuleTag:
            gap.kind === "module" && gap.knownMissingModule === null
              ? missingModuleTag(result.error)
              : null,
          loaderReportedRootName:
            gap.kind === "module" && gap.knownMissingModule !== null
              ? result.packages.includes(gap.knownMissingModule)
              : null,
          missingModuleIsLoadedFile:
            gap.kind === "module"
              ? missesLoadedFile(
                  result.error,
                  plan.files.map(({ path }) => path),
                )
              : null,
          programs: gap.kind === "process" ? programs : null,
          caller: sandboxGapCaller(result.error),
          platform,
          withoutCortex,
        },
        imports: importEvidence(code),
        toolMessageTag,
      });
    }

    const overtimeStartedAt = performance.now();
    await RunCodeRepository.chargeOvertime({
      cpuSeconds: outcome.cpuSeconds,
      user,
      locale,
      logger,
      toolExecutionContext,
      overtimeHoldId,
      overtimeCapId,
    });
    const overtimeMs = Math.round(performance.now() - overtimeStartedAt);

    recordRunCodeTurnTiming(toolExecutionContext, {
      codeWallMs: outcome.wallMs,
      outcome: "finished",
      overhead: { ...overhead, persistenceMs, overtimeMs },
    });
    logger.info(`${LOG_TAG} Run finished`, {
      ok: result.ok,
      cpuSeconds: outcome.cpuSeconds,
      peakMemoryMb: outcome.peakMemoryMb,
      wallMs: outcome.wallMs,
      warmStart: outcome.warmStart,
      mountMs,
      mountTiming: plan.timing,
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
      withoutCortex,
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
    used?: { cpuSeconds: number; peakMemoryMb: number; wallMs: number },
    printedTail = "",
  ): ReturnType<RunCodeT> {
    // A limit stop names every limit, how to split the work and how far the
    // program got: without that the same code came back 9 times in 26 minutes
    // (prod X7QHrD5LbE_lfTEI 2026-12-29).
    const limits = `${t("post.errors.limitsLine", {
      cpuSeconds: RUN_CODE_LIMITS.cpuSeconds,
      memoryMb: RUN_CODE_LIMITS.memoryMb,
      wallSeconds: RUN_CODE_LIMITS.wallSeconds,
    })}\n${
      printedTail
        ? t("post.errors.printedBeforeStop", { output: printedTail })
        : t("post.errors.nothingPrinted")
    }`;
    switch (kind) {
      case "cpu-limit":
        return t("post.errors.cpuLimit", {
          used: Math.round(used?.cpuSeconds ?? RUN_CODE_LIMITS.cpuSeconds),
          seconds: RUN_CODE_LIMITS.cpuSeconds,
          limits,
        });
      case "memory-limit":
        return t("post.errors.memoryLimit", {
          used: Math.round(used?.peakMemoryMb ?? RUN_CODE_LIMITS.memoryMb),
          megabytes: RUN_CODE_LIMITS.memoryMb,
          limits,
        });
      case "wall-limit":
        return t("post.errors.wallLimit", {
          seconds: used
            ? Math.round(used.wallMs / 1000)
            : RUN_CODE_LIMITS.wallSeconds,
          limits,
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
   * run is metered. Other runs settle the overtime hold at observed CPU use.
   */
  private static async chargeOvertime({
    cpuSeconds,
    user,
    locale,
    logger,
    toolExecutionContext,
    overtimeHoldId,
    overtimeCapId,
  }: {
    cpuSeconds: number;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    toolExecutionContext: ToolExecutionContext;
    overtimeHoldId: string | undefined;
    overtimeCapId: string | undefined;
  }): Promise<void> {
    const credits = runCodeOvertimeCredits(cpuSeconds);
    if (credits <= 0) {
      return;
    }
    const { t: tCredits } = creditsScopedTranslation.scopedT(locale);
    if (toolExecutionContext.ownerUsageRun) {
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
    const charged = await CreditRepository.deductCreditsForFeature(
      user,
      credits,
      RUN_CODE_ALIAS,
      logger,
      tCredits,
      locale,
      undefined,
      undefined,
      overtimeHoldId ? [overtimeHoldId] : undefined,
      overtimeCapId,
    );
    if (!charged.success) {
      logger.error(`${LOG_TAG} CPU overtime not charged`, {
        credits,
        cpuSeconds,
        errorKey: charged.errorType.errorKey,
      });
    }
  }
}
