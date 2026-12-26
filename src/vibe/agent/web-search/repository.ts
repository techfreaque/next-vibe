/**
 * Unified Web Search Repository
 * Dispatches to the user's preferred search provider and normalizes the response
 */

import "server-only";

import { eq } from "drizzle-orm";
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
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, type Platform } from "next-vibe/platforms/platforms";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { toLedgerCredits } from "@/credits/precision";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import {
  CREDIT_HOLD_KEEPALIVE_MS,
  CreditRepository,
} from "@/credits/repository";
import { resolveToolChargeCost } from "@/credits/tool-charge-attribution";
import { FEATURE_COSTS } from "@/products/repository-client";

import { chatSettings } from "../chat/settings/db";
import { WEB_SEARCH_ALIAS } from "./constants";
import type { WebSearchGetRequestOutput } from "./definition";
import { mergeDiverseResults, selectSearchEngine } from "./engine-selection";
import { SearchProvider, type SearchProviderValue } from "./enum";
import { scopedTranslation, type WebSearchT } from "./i18n";
import {
  resolveSearchProviderChain,
  type SearchProviderConfig,
  type SearchSupplierEvidence,
  type WebSearchOptions,
  type WebSearchResponse,
} from "./provider";
import {
  recordWebSearchTurnTiming,
  type SearchAttemptTiming,
} from "./turn-timing-evidence";

/**
 * Unified Web Search Repository
 */
export class WebSearchRepository {
  private static readonly MAX_QUERY_LENGTH = 400;

  /**
   * Fetch the user's preferred search provider from chat settings.
   * Returns null for public users or if no preference is set.
   */
  private static async getUserSearchProvider(
    user: JwtPayloadType,
    logger: EndpointLogger,
  ): Promise<SearchProviderValue | null> {
    if (user.isPublic) {
      return null;
    }

    try {
      const result = await db
        .select({ searchProvider: chatSettings.searchProvider })
        .from(chatSettings)
        .where(eq(chatSettings.userId, user.id))
        .limit(1);

      return result[0]?.searchProvider ?? null;
    } catch (error) {
      logger.warn("Failed to fetch user search provider preference", {
        userId: user.id,
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  /**
   * Search the web using the resolved provider
   */
  static async search(
    data: WebSearchGetRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: WebSearchT,
    locale: CountryLanguage,
    toolExecutionContext: ToolExecutionContext,
    platform?: Platform,
  ): Promise<ResponseType<WebSearchResponse>> {
    // Validate query
    if (
      !data.query ||
      typeof data.query !== "string" ||
      data.query.trim() === ""
    ) {
      return fail({
        message: t("get.errors.queryEmpty.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    if (data.query.length > this.MAX_QUERY_LENGTH) {
      return fail({
        message: t("get.errors.queryTooLong.title", {
          maxLength: this.MAX_QUERY_LENGTH,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    // Engine choice: an AI pick is a hint, the user's saved engine wins over it;
    // a human's explicit form choice wins over the saved one.
    const startedAt = performance.now();
    const saved = await this.getUserSearchProvider(user, logger);
    const preferenceMs = Math.round(performance.now() - startedAt);
    const measurements: SearchMeasurements = {
      startedAt,
      settlementMs: 0,
      attempts: [],
    };
    const record = (): void =>
      recordWebSearchTurnTiming(toolExecutionContext.callerToolCallId, {
        totalMs: Math.round(performance.now() - startedAt),
        preferenceMs,
        settlementMs: measurements.settlementMs,
        attempts: measurements.attempts,
      });
    const selection = selectSearchEngine({
      requested: data.provider ?? null,
      saved,
      diverse: data.diverse,
      agent: platform !== undefined && isAgentPlatform(platform),
    });
    const explicitProvider = selection.provider;
    const preferredProvider = explicitProvider;
    let chain = resolveSearchProviderChain(preferredProvider);

    // A saved preference whose key is missing falls back to AUTO
    if (chain.length === 0 && saved && preferredProvider === saved) {
      chain = resolveSearchProviderChain(SearchProvider.AUTO);
    }

    if (chain.length === 0) {
      record();
      if (explicitProvider && explicitProvider !== SearchProvider.AUTO) {
        return fail({
          message: t("get.errors.providerUnavailable.title"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      }
      const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
      return fail({
        message: isAdmin
          ? t("get.errors.noProviderAdmin.title")
          : t("get.errors.noProviderUser.title"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }

    const options = {
      maxResults: data.maxResults,
      includeNews: data.includeNews,
      freshness: data.freshness,
    };

    if (selection.diverse) {
      const diverse = await this.searchDiverse(
        data,
        options,
        user,
        logger,
        locale,
        toolExecutionContext,
        measurements,
      );
      if (diverse) {
        record();
        return diverse;
      }
    }

    // Failover: on error or empty results continue with the next provider
    // (explicit providers have a chain of one, so no failover there).
    const unsuccessfulAttempts: Array<{
      provider: SearchProviderValue;
      outcome: "empty" | "failed";
      errorKey?: string;
      supplier?: SearchSupplierEvidence;
    }> = [];
    let lastResult: ResponseType<WebSearchResponse> | null = null;
    let lastProvider: SearchProviderValue | null = null;
    let served: SearchRun | undefined;
    for (const [index, providerConfig] of chain.entries()) {
      logger.info("Web search dispatching", {
        provider: providerConfig.id,
      });

      lastProvider = providerConfig.id;
      let supplier: SearchSupplierEvidence | undefined;
      const run = await this.dispatch(
        providerConfig,
        {
          query: data.query,
          options: {
            ...options,
            observeSupplier: (evidence) => {
              supplier = evidence;
            },
          },
          user,
          logger,
          locale,
          toolExecutionContext,
          measurements,
        },
        FEATURE_COSTS.BRAVE_SEARCH,
        true,
        chain[index + 1]?.id,
      );
      const result = run.response;
      lastResult = result;
      if (run.admissionFailed) {
        continue;
      }
      if (
        result.success &&
        (result.data.results.length > 0 || result.data.output?.trim())
      ) {
        served = run;
        break;
      }
      unsuccessfulAttempts.push(
        result.success
          ? {
              provider: providerConfig.id,
              outcome: "empty",
              ...(supplier && { supplier }),
            }
          : {
              provider: providerConfig.id,
              outcome: "failed",
              errorKey: result.errorType.errorKey,
              ...(supplier && { supplier }),
            },
      );
    }

    const resultCount = lastResult?.success
      ? lastResult.data.results.length
      : 0;
    const hasAnswer =
      lastResult?.success === true && Boolean(lastResult.data.output?.trim());
    if (unsuccessfulAttempts.length > 0) {
      const evidence = {
        provider: lastProvider,
        phases: {
          attempts: unsuccessfulAttempts,
          providerCount: chain.length,
          freshness: options.freshness ?? null,
          includeNews: options.includeNews ?? false,
          maxResults: options.maxResults ?? null,
          resultCount,
          hasAnswer,
        },
      };
      // Each supplier answered 200 with zero candidates (not filtered to zero
      // by us, not failed): the query has no matches. Prod aPjKxA/nS7A-u
      // (12-08): Brave without a web section, Mojeek an empty list, same query.
      const suppliersFoundNothing = unsuccessfulAttempts.every(
        (attempt) =>
          attempt.outcome === "empty" &&
          attempt.supplier?.status === 200 &&
          attempt.supplier.suppliedCount === 0,
      );
      if (resultCount > 0 || hasAnswer) {
        logger.info("Web search recovered through provider fallback", evidence);
      } else if (suppliersFoundNothing) {
        logger.info(OperationalOutcome.WEB_SEARCH_NO_MATCHES, evidence);
      } else {
        logger.error(
          "Web search exhausted providers without results",
          undefined,
          evidence,
        );
      }
    }

    if (served) {
      const settlementStartedAt = performance.now();
      await this.settleCharge(user, [served], logger, locale);
      measurements.settlementMs += Math.round(
        performance.now() - settlementStartedAt,
      );
    }

    record();
    return (
      lastResult ??
      fail({
        message: t("get.errors.searchFailed.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      })
    );
  }

  /**
   * Two independent indexes in parallel (Brave + Mojeek, Yep as stand-in),
   * merged, deduped by URL and interleaved. Returns null when fewer than two
   * independent engines are configured (the normal chain then runs).
   */
  private static async searchDiverse(
    data: WebSearchGetRequestOutput,
    options: {
      maxResults: number | undefined;
      includeNews: boolean | undefined;
      freshness: WebSearchGetRequestOutput["freshness"];
    },
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    toolExecutionContext: ToolExecutionContext,
    measurements: SearchMeasurements,
  ): Promise<ResponseType<WebSearchResponse> | null> {
    const independent = resolveSearchProviderChain(SearchProvider.AUTO).filter(
      (p) => p.id !== SearchProvider.KAGI,
    );
    if (independent.length < 2) {
      return null;
    }
    const input = {
      query: data.query,
      options,
      logger,
      locale,
      user,
      toolExecutionContext,
      measurements,
    };
    const run = (
      config: SearchProviderConfig,
      index: number,
    ): Promise<SearchRun> =>
      this.dispatch(
        config,
        input,
        index === 0 ? FEATURE_COSTS.BRAVE_SEARCH : 0,
        false,
      );
    const runs = await Promise.all(
      independent.slice(0, 2).map((config, index) => run(config, index)),
    );
    // A failed or empty engine is replaced by the next independent one.
    for (const spare of independent.slice(2)) {
      const failedIndex = runs.findIndex(
        ({ response }) =>
          !response.success || response.data.results.length === 0,
      );
      if (failedIndex < 0) {
        break;
      }
      runs[failedIndex] = await run(spare, failedIndex);
    }
    const served = runs.flatMap((r) =>
      r.response.success && r.response.data.results.length > 0
        ? [{ run: r, data: r.response.data }]
        : [],
    );
    if (served.length === 0) {
      return null;
    }
    const merged = mergeDiverseResults(
      served.map((s) => s.data.results),
      (data.maxResults ?? 5) * served.length,
    );
    const settlementStartedAt = performance.now();
    await this.settleCharge(
      user,
      served.map((s) => s.run),
      logger,
      locale,
    );
    measurements.settlementMs += Math.round(
      performance.now() - settlementStartedAt,
    );
    return success({
      usedProvider: served[0].run.config.id,
      output: `Diverse mode: merged results from ${served.map((s) => s.run.config.creditAttribution.label).join(" and ")}.`,
      results: merged,
    });
  }

  private static async dispatch(
    config: SearchProviderConfig,
    input: SearchDispatchInput,
    includedCredits: number,
    acceptAnswer: boolean,
    nextProvider?: SearchProviderValue,
  ): Promise<SearchRun> {
    const {
      user,
      logger,
      locale,
      query,
      options,
      toolExecutionContext,
      measurements,
    } = input;
    const start = performance.now();
    const attempt: SearchAttemptTiming = {
      provider: config.id,
      startMs: Math.round(start - measurements.startedAt),
      admissionMs: 0,
      outcome: "admission-refused",
    };
    measurements.attempts.push(attempt);
    const extra = this.additionalCharge(config, includedCredits);
    let holdId: string | undefined;
    let spendable: number | undefined;
    let capReservationId: string | undefined;
    let keepAlive: ReturnType<typeof setInterval> | undefined;
    if (extra > 0 && !isOwnerMetered(user)) {
      const { t } = creditsScopedTranslation.scopedT(locale);
      const reservation = await CreditRepository.reserveModelRequest(
        {
          user,
          model: config.creditAttribution.modelId,
          desired: extra,
          minimum: extra,
        },
        logger,
        t,
        locale,
      );
      if (!reservation.success) {
        attempt.admissionMs = Math.round(performance.now() - start);
        return { config, response: reservation, admissionFailed: true };
      }
      if (!reservation.data.holdId) {
        attempt.admissionMs = Math.round(performance.now() - start);
        return {
          config,
          response: fail({
            message: t("errors.insufficientCredits", {
              cost: FEATURE_COSTS.BRAVE_SEARCH + extra,
            }),
            errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
          }),
          admissionFailed: true,
        };
      }
      holdId = reservation.data.holdId;
      spendable = reservation.data.spendable;
    }

    let served = false;
    try {
      if (holdId) {
        const { t } = creditsScopedTranslation.scopedT(locale);
        // The endpoint already holds the included price.
        const cap = await CreditRepository.gateFreeTierCap(
          user,
          undefined,
          extra,
          WEB_SEARCH_ALIAS,
          logger,
          t,
          locale,
          spendable,
          true,
        ).catch((error: Error) => {
          logger.error(
            "Failed to reserve free-tier allowance for search provider",
            {
              provider: config.id,
              error: error.message,
            },
          );
          return fail({
            message: t("errors.getBalanceFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        });
        if (!cap.success) {
          attempt.admissionMs = Math.round(performance.now() - start);
          return { config, response: cap, admissionFailed: true };
        }
        capReservationId = cap.data?.reservationId;
        const id = holdId;
        keepAlive = setInterval(() => {
          void CreditRepository.extendCreditHolds([id], logger);
          if (capReservationId) {
            void PublicCapRepository.extendReservation(
              capReservationId,
              logger,
            );
          }
        }, CREDIT_HOLD_KEEPALIVE_MS);
      }
      const adapterStart = performance.now();
      attempt.admissionMs = Math.round(adapterStart - start);
      const response = await config
        .search(
          query,
          {
            ...options,
            observeSupplier: (evidence) => {
              attempt.supplierStatus = evidence.status;
              options.observeSupplier?.(evidence);
            },
          },
          logger,
          locale,
          user,
          toolExecutionContext,
        )
        .catch((error) => {
          logger.error(
            `Web search failed while calling ${config.creditAttribution.label}`,
            parseError(error),
            { provider: config.id },
          );
          return fail({
            message: scopedTranslation
              .scopedT(locale)
              .t("get.errors.searchFailed.title"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        });
      served =
        response.success &&
        (response.data.results.length > 0 ||
          (acceptAnswer && Boolean(response.data.output?.trim())));
      attempt.adapterMs = Math.round(performance.now() - adapterStart);
      attempt.outcome = served
        ? "served"
        : response.success
          ? "empty"
          : "failed";
      if (!response.success) {
        logger.warn("Web search provider failed", {
          provider: config.id,
          phases: {
            errorKey: response.errorType.errorKey,
            nextProvider: nextProvider ?? null,
            searchMode: acceptAnswer ? "sequential" : "diverse",
            admissionMs: attempt.admissionMs,
            adapterMs: attempt.adapterMs,
            supplierStatus: attempt.supplierStatus ?? null,
          },
        });
      }
      return { config, response, holdId, capReservationId, keepAlive };
    } finally {
      if (!served) {
        clearInterval(keepAlive);
        if (holdId) {
          await CreditRepository.releaseCreditHolds([holdId], logger);
        }
        if (capReservationId) {
          await PublicCapRepository.releaseUnusedReservation(
            capReservationId,
            logger,
          );
        }
      }
    }
  }

  private static additionalCharge(
    config: SearchProviderConfig,
    includedCredits: number,
  ): number {
    return Math.max(0, toLedgerCredits(config.creditCost - includedCredits));
  }

  /**
   * The endpoint pre-charges one Brave-priced search. The first served engine
   * keeps that row (re-stamped to it after the handler); pay the difference
   * when it costs more, and every additional engine in full, attributed to the
   * engine that actually ran. Best effort: a refusal here never fails a search
   * that already returned results.
   */
  private static async settleCharge(
    user: JwtPayloadType,
    served: readonly SearchRun[],
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<void> {
    const tCredits = creditsScopedTranslation.scopedT(locale).t;
    for (const [
      index,
      { config, holdId, capReservationId, keepAlive },
    ] of served.entries()) {
      try {
        const billedCredits = this.additionalCharge(
          config,
          index === 0 ? FEATURE_COSTS.BRAVE_SEARCH : 0,
        );
        if (billedCredits <= 0) {
          continue;
        }
        const result = await CreditRepository.deductCreditsForFeature(
          user,
          billedCredits,
          WEB_SEARCH_ALIAS,
          logger,
          tCredits,
          locale,
          config.creditAttribution,
          resolveToolChargeCost(config.creditAttribution, billedCredits),
          holdId ? [holdId] : undefined,
          capReservationId,
        );
        if (!result.success) {
          logger.warn("Web search settlement charge refused", {
            provider: config.id,
            owed: billedCredits,
            reservationPresent: holdId !== undefined,
            errorKey: result.errorType.errorKey,
          });
        }
      } finally {
        clearInterval(keepAlive);
        if (holdId) {
          await CreditRepository.releaseCreditHolds([holdId], logger);
        }
        if (capReservationId) {
          await PublicCapRepository.releaseUnusedReservation(
            capReservationId,
            logger,
          );
        }
      }
    }
  }
}

interface SearchRun {
  config: SearchProviderConfig;
  response: ResponseType<WebSearchResponse>;
  admissionFailed?: boolean;
  holdId?: string | undefined;
  capReservationId?: string | undefined;
  keepAlive?: ReturnType<typeof setInterval> | undefined;
}

interface SearchDispatchInput {
  query: string;
  options: WebSearchOptions;
  logger: EndpointLogger;
  locale: CountryLanguage;
  user: JwtPayloadType;
  toolExecutionContext: ToolExecutionContext;
  measurements: SearchMeasurements;
}

interface SearchMeasurements {
  startedAt: number;
  settlementMs: number;
  attempts: SearchAttemptTiming[];
}
