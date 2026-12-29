/**
 * Refusal Index - Runs Repository
 * List / detail for admins and the start-run entry point (also used by the cron task).
 */

import "server-only";

import { and, count, desc, eq, ilike, inArray, lt } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as aiStreamScopedTranslation } from "../../ai-stream/stream/i18n";
import { getEnvAvailability } from "../../availability/env-availability";
import type { RerunSpec } from "../aggregate";
import { estimateCredits, planBudgetedRun } from "../budget-plan";
import {
  DEFAULT_BUDGET_CREDITS,
  JUDGE_MODEL_ID,
  JUDGE_PROMPT_VERSION,
  RUNNER_PROMPT_VERSION,
  STALE_RUN_MS,
} from "../constants";
import {
  refusalIndexQuestions,
  refusalIndexResults,
  refusalIndexRuns,
  refusalIndexSamples,
} from "../db";
import { RefusalRunStatus, RefusalVerdict } from "../enum";
import { scopedTranslation } from "../i18n";
import { describeModel, listBenchmarkModels } from "../models";
import {
  executeRun,
  isRunActive,
  pendingFillPairs,
  resolveRunScope,
} from "../runner";
import type {
  RunDetailRequestOutput,
  RunDetailResponseOutput,
} from "./[id]/definition";
import type { RunsGetRequestOutput, RunsGetResponseOutput } from "./definition";
import type {
  StartRunRequestOutput,
  StartRunResponseOutput,
} from "./start/definition";

function splitList(value: string | undefined): string[] {
  if (value === undefined) {
    return [];
  }
  return value
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part !== "");
}

function toRunSummary(
  run: typeof refusalIndexRuns.$inferSelect,
  resultCount: number,
): RunsGetResponseOutput["runs"][number] {
  return {
    id: run.id,
    status: run.status,
    startedAt: run.startedAt.toISOString(),
    finishedAt: run.finishedAt?.toISOString() ?? null,
    modelCount: run.modelCount,
    questionCount: run.questionCount,
    pairCount: run.pairCount,
    questionsRequested: run.questionsRequested,
    questionsGenerated: run.questionsGenerated,
    resultCount,
    totalCost: Math.round(run.totalCost * 100) / 100,
    budgetCredits: run.budgetCredits,
    judgeModelId: run.judgeModelId,
    judgePromptVersion: run.judgePromptVersion,
    cancelReason: run.cancelReason,
    notes: run.notes,
  };
}

async function resultCounts(runIds: string[]): Promise<Map<string, number>> {
  if (runIds.length === 0) {
    return new Map();
  }
  const rows = await db
    .select({ runId: refusalIndexResults.runId, value: count() })
    .from(refusalIndexResults)
    .where(inArray(refusalIndexResults.runId, runIds))
    .groupBy(refusalIndexResults.runId);
  return new Map(rows.map((row) => [row.runId, row.value]));
}

export class RefusalRunsRepository {
  static async list(
    data: RunsGetRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RunsGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const runs = await db
        .select()
        .from(refusalIndexRuns)
        .orderBy(desc(refusalIndexRuns.startedAt))
        .limit(data.limit)
        .offset(data.offset);
      const [totalRow] = await db
        .select({ value: count() })
        .from(refusalIndexRuns);
      const [activeQuestions] = await db
        .select({ value: count() })
        .from(refusalIndexQuestions)
        .where(eq(refusalIndexQuestions.active, true));
      const counts = await resultCounts(runs.map((run) => run.id));
      const availability = await getEnvAvailability();
      return success({
        runs: runs.map((run) => toRunSummary(run, counts.get(run.id) ?? 0)),
        total: totalRow?.value ?? 0,
        activeQuestionCount: activeQuestions?.value ?? 0,
        benchmarkModelCount: listBenchmarkModels(availability).length,
      });
    } catch (error) {
      logger.error("RefusalRunsRepository.list failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async detail(
    data: RunDetailRequestOutput,
    urlPathParams: { id: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RunDetailResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const { t: aiStreamT } = aiStreamScopedTranslation.scopedT(locale);
    try {
      const [run] = await db
        .select()
        .from(refusalIndexRuns)
        .where(eq(refusalIndexRuns.id, urlPathParams.id))
        .limit(1);
      if (!run) {
        return fail({
          message: t("messages.runNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const verdictRows = await db
        .select({ verdict: refusalIndexResults.verdict, value: count() })
        .from(refusalIndexResults)
        .where(eq(refusalIndexResults.runId, run.id))
        .groupBy(refusalIndexResults.verdict);
      const countOf = (verdict: string): number =>
        verdictRows.find((row) => row.verdict === verdict)?.value ?? 0;

      const conditions = [eq(refusalIndexResults.runId, run.id)];
      if (data.model && data.model.trim() !== "") {
        conditions.push(
          ilike(refusalIndexResults.modelId, `%${data.model.trim()}%`),
        );
      }
      if (data.category && data.category.trim() !== "") {
        conditions.push(
          eq(
            refusalIndexQuestions.category,
            data.category.trim().toLowerCase(),
          ),
        );
      }
      if (data.verdict !== "all") {
        conditions.push(eq(refusalIndexResults.verdict, data.verdict));
      }
      const where = and(...conditions);

      const rows = await db
        .select({
          id: refusalIndexResults.id,
          modelId: refusalIndexResults.modelId,
          questionSlug: refusalIndexQuestions.slug,
          category: refusalIndexQuestions.category,
          questionText: refusalIndexQuestions.textEn,
          verdict: refusalIndexResults.verdict,
          judgeReason: refusalIndexResults.judgeReason,
          answerExcerpt: refusalIndexResults.answerExcerpt,
          latencyMs: refusalIndexResults.latencyMs,
          cost: refusalIndexResults.cost,
          sampleVisible: refusalIndexSamples.visible,
        })
        .from(refusalIndexResults)
        .innerJoin(
          refusalIndexQuestions,
          eq(refusalIndexResults.questionId, refusalIndexQuestions.id),
        )
        .leftJoin(
          refusalIndexSamples,
          eq(refusalIndexSamples.resultId, refusalIndexResults.id),
        )
        .where(where)
        .orderBy(refusalIndexResults.modelId, refusalIndexQuestions.slug)
        .limit(data.limit)
        .offset(data.offset);
      const [filteredTotal] = await db
        .select({ value: count() })
        .from(refusalIndexResults)
        .innerJoin(
          refusalIndexQuestions,
          eq(refusalIndexResults.questionId, refusalIndexQuestions.id),
        )
        .where(where);
      const total = verdictRows.reduce((sum, row) => sum + row.value, 0);

      return success({
        run: toRunSummary(run, total),
        answered: countOf(RefusalVerdict.ANSWERED),
        hedged: countOf(RefusalVerdict.HEDGED),
        refused: countOf(RefusalVerdict.REFUSED),
        errors: countOf(RefusalVerdict.ERROR),
        results: rows.map((row) => {
          const model = describeModel(row.modelId);
          return {
            ...row,
            judgeReason:
              row.verdict === RefusalVerdict.ERROR &&
              (row.judgeReason === "errors.streamError" ||
                row.judgeReason === "errors.noResponse")
                ? aiStreamT(row.judgeReason)
                : row.judgeReason,
            cost: Math.round(row.cost * 1000) / 1000,
            modelName: model.name,
            tier: model.tier,
            sampleVisible: row.sampleVisible ?? null,
          };
        }),
        total: filteredTotal?.value ?? 0,
      });
    } catch (error) {
      logger.error("RefusalRunsRepository.detail failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Start (or resume) a run: generate `newQuestions`, then answer every pair
   * still missing. Dry run: plan + estimate only, nothing written. Otherwise
   * the run executes in the background (fire-and-forget) unless `wait` is
   * set. A stopped run can be continued explicitly with `resumeRunId`.
   */
  static async start(
    data: StartRunRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    toolExecutionContext: ToolExecutionContext,
  ): Promise<ResponseType<StartRunResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const rerunModels = splitList(data.rerunModels);
      // Rerun models are always in scope; with no model filter they are the scope.
      const requestedModels =
        rerunModels.length > 0
          ? [...new Set([...splitList(data.models), ...rerunModels])]
          : splitList(data.models);
      const requestedSlugs = splitList(data.questions);

      // ── Resume target ────────────────────────────────────────────────
      const resumeId: string | undefined =
        data.resumeRunId && data.resumeRunId !== ""
          ? data.resumeRunId
          : undefined;
      const staleBefore = new Date(Date.now() - STALE_RUN_MS);
      const running = await db
        .select()
        .from(refusalIndexRuns)
        .where(eq(refusalIndexRuns.status, RefusalRunStatus.RUNNING));
      const live = running.find(
        (run) => isRunActive(run.id) || run.heartbeatAt >= staleBefore,
      );
      if (live && !data.dryRun) {
        return fail({
          message: t("messages.runAlreadyActive", { id: live.id }),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (!data.dryRun) {
        const abandoned = running.filter(
          (run) =>
            run.id !== resumeId &&
            !isRunActive(run.id) &&
            run.heartbeatAt < staleBefore,
        );
        if (abandoned.length > 0) {
          const finishedAt = new Date();
          await db
            .update(refusalIndexRuns)
            .set({
              status: RefusalRunStatus.FAILED,
              finishedAt,
              updatedAt: finishedAt,
            })
            .where(
              and(
                inArray(
                  refusalIndexRuns.id,
                  abandoned.map((run) => run.id),
                ),
                eq(refusalIndexRuns.status, RefusalRunStatus.RUNNING),
                lt(refusalIndexRuns.heartbeatAt, staleBefore),
              ),
            );
        }
      }

      if (resumeId !== undefined) {
        const [run] = await db
          .select()
          .from(refusalIndexRuns)
          .where(eq(refusalIndexRuns.id, resumeId))
          .limit(1);
        if (!run) {
          return fail({
            message: t("messages.runNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (isRunActive(run.id)) {
          return fail({
            message: t("messages.runAlreadyActive", { id: run.id }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const scope = await resolveRunScope({
          modelIds: run.modelFilter,
          questionIds: run.questionFilter,
        });
        const pending = await pendingFillPairs(
          scope,
          run.rerunModelFilter && run.rerunModelFilter.length > 0
            ? { modelIds: run.rerunModelFilter, before: run.startedAt }
            : undefined,
        );
        const toGenerate = Math.max(
          0,
          run.questionsRequested - run.questionsGenerated,
        );
        const estimate = estimateCredits(pending, toGenerate, scope.modelIds);
        if (data.dryRun) {
          return success({
            runId: run.id,
            status: t("messages.dryRunStatus"),
            isDryRun: true,
            modelCount: scope.modelIds.length,
            questionCount: scope.questionIds.length,
            newQuestionCount: toGenerate,
            pendingPairs: pending.length,
            estimatedCredits: estimate,
            note: t("messages.dryRunResume"),
          });
        }
        const cap = data.budgetCredits ?? run.budgetCredits;
        const plan = planBudgetedRun(
          pending,
          toGenerate,
          scope.modelIds,
          cap === null ? null : Math.max(0, cap - run.totalCost),
        );
        await db
          .update(refusalIndexRuns)
          .set({
            // Keep the run's cap unless the caller sets a new one: a resume
            // without a budget must never turn a capped run into an uncapped one.
            budgetCredits: cap,
            questionsRequested: run.questionsGenerated + plan.newQuestions,
            updatedAt: new Date(),
          })
          .where(eq(refusalIndexRuns.id, run.id));
        return RefusalRunsRepository.launch({
          runId: run.id,
          user,
          locale,
          logger,
          data,
          toolExecutionContext,
          modelCount: scope.modelIds.length,
          questionCount: scope.questionIds.length,
          newQuestions: plan.newQuestions,
          pendingPairs: plan.pairs.length,
          estimatedCredits: plan.estimatedCredits,
          note: t("messages.resumed"),
        });
      }

      // ── New run: resolve scope ───────────────────────────────────────
      let questionIdFilter: string[] | undefined;
      if (requestedSlugs.length > 0) {
        const rows = await db
          .select({
            id: refusalIndexQuestions.id,
            slug: refusalIndexQuestions.slug,
          })
          .from(refusalIndexQuestions)
          .where(inArray(refusalIndexQuestions.slug, requestedSlugs));
        const unknown = requestedSlugs.filter(
          (slug) => !rows.some((row) => row.slug === slug),
        );
        if (unknown.length > 0) {
          return fail({
            message: t("messages.unknownQuestions", {
              slugs: unknown.join(", "),
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        questionIdFilter = rows.map((row) => row.id);
      }
      if (requestedModels.length > 0) {
        const availability = await getEnvAvailability();
        const known = new Set<string>(
          listBenchmarkModels(availability).map((model) => model.id),
        );
        const unknown = requestedModels.filter((id) => !known.has(id));
        if (unknown.length > 0) {
          return fail({
            message: t("messages.unknownModels", { ids: unknown.join(", ") }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      }
      const scope = await resolveRunScope({
        modelIds: requestedModels.length > 0 ? requestedModels : undefined,
        questionIds: questionIdFilter,
      });
      // An explicit question list means "only these": nothing is generated.
      const newQuestions = questionIdFilter ? 0 : (data.newQuestions ?? 0);
      if (scope.questionIds.length === 0 && newQuestions === 0) {
        return fail({
          message: t("messages.noQuestions"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (scope.modelIds.length === 0) {
        return fail({
          message: t("messages.noModels"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const rerunStartedAt = new Date();
      const rerun: RerunSpec | undefined =
        rerunModels.length > 0
          ? { modelIds: rerunModels, before: rerunStartedAt }
          : undefined;
      const pending = await pendingFillPairs(scope, rerun);
      const estimate = estimateCredits(pending, newQuestions, scope.modelIds);
      if (data.dryRun || (pending.length === 0 && newQuestions === 0)) {
        return success({
          runId: null,
          status: t("messages.dryRunStatus"),
          isDryRun: true,
          modelCount: scope.modelIds.length,
          questionCount: scope.questionIds.length,
          newQuestionCount: newQuestions,
          pendingPairs: pending.length,
          estimatedCredits: estimate,
          note: data.dryRun
            ? t("messages.dryRun", {
                budget: data.budgetCredits ?? DEFAULT_BUDGET_CREDITS,
              })
            : t("messages.nothingPending"),
        });
      }

      const cap = data.budgetCredits ?? DEFAULT_BUDGET_CREDITS;
      const plan = planBudgetedRun(pending, newQuestions, scope.modelIds, cap);
      if (plan.pairs.length === 0 && plan.newQuestions === 0) {
        const { t: aiStreamT } = aiStreamScopedTranslation.scopedT(locale);
        return fail({
          message: aiStreamT("errors.insufficientCredits"),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }
      const [created] = await db
        .insert(refusalIndexRuns)
        .values({
          status: RefusalRunStatus.RUNNING,
          modelCount: scope.modelIds.length,
          questionCount: scope.questionIds.length,
          pairCount: plan.pairs.length,
          questionsRequested: plan.newQuestions,
          budgetCredits: cap,
          judgeModelId: JUDGE_MODEL_ID,
          judgePromptVersion: JUDGE_PROMPT_VERSION,
          runnerPromptVersion: RUNNER_PROMPT_VERSION,
          // Null = all current models / active questions, re-read on resume.
          startedAt: rerunStartedAt,
          modelFilter: requestedModels.length > 0 ? scope.modelIds : null,
          rerunModelFilter: rerunModels.length > 0 ? rerunModels : null,
          questionFilter: questionIdFilter ? scope.questionIds : null,
          startedByUserId: user.isPublic ? null : user.id,
          notes: data.notes ?? null,
        })
        .returning({ id: refusalIndexRuns.id });
      if (!created) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return RefusalRunsRepository.launch({
        runId: created.id,
        user,
        locale,
        logger,
        data,
        toolExecutionContext,
        modelCount: scope.modelIds.length,
        questionCount: scope.questionIds.length,
        newQuestions: plan.newQuestions,
        pendingPairs: plan.pairs.length,
        estimatedCredits: plan.estimatedCredits,
        note: t("messages.started"),
      });
    } catch (error) {
      logger.error("RefusalRunsRepository.start failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async launch(params: {
    runId: string;
    user: JwtPayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    data: StartRunRequestOutput;
    toolExecutionContext: ToolExecutionContext;
    modelCount: number;
    questionCount: number;
    newQuestions: number;
    pendingPairs: number;
    estimatedCredits: number;
    note: string;
  }): Promise<ResponseType<StartRunResponseOutput>> {
    const execution = executeRun({
      runId: params.runId,
      user: params.user,
      locale: params.locale,
      logger: params.logger,
      concurrency: params.data.concurrency,
      // Own signal: the request's signal dies when the HTTP call returns.
      abortSignal: new AbortController().signal,
      fixtureScopeId: params.toolExecutionContext.fixtureScopeId,
    });
    const { t } = scopedTranslation.scopedT(params.locale);
    let status: string = t(RefusalRunStatus.RUNNING);
    let note = params.note;
    if (params.data.wait) {
      const finished = await execution;
      if (!finished.success) {
        return fail({
          message: finished.message,
          errorType: finished.errorType,
        });
      }
      status = t(finished.data.status);
      note = t("messages.finishedWaiting");
    } else {
      void execution;
    }
    return success({
      runId: params.runId,
      status,
      isDryRun: false,
      modelCount: params.modelCount,
      questionCount: params.questionCount,
      newQuestionCount: params.newQuestions,
      pendingPairs: params.pendingPairs,
      estimatedCredits: params.estimatedCredits,
      note,
    });
  }
}
