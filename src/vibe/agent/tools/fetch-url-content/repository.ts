/** Fetch a web page as Markdown, or save it as a file (`saveTo`). */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { toolCancelledResult } from "next-vibe/execute-tool/tool-cancel";
import { isAgentAccessSuspended } from "next-vibe/identity/auth/account-access";
import { scopedTranslation as authTranslation } from "next-vibe/identity/auth/i18n";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { CLI_BYPASS_USER_ID } from "next-vibe/platforms/cli/auth/cli-bypass-user";

import { toolCallLogTag } from "../../ai-stream/repository/tools/tool-failure-log";
import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { cortexReadUrlPath } from "../../cortex/_shared/document-download";
import { callerStopSignal, stoppableFetch } from "./caller-stop";
import type { FetchUrlContentGetResponseOutput } from "./definition";
import { hostedFetchBlock } from "./hosted-policy";
import type { FetchUrlContentT } from "./i18n";
import {
  loadOwnStorageFile,
  ownStorageFileAsPage,
  ownStorageFileUnreadable,
  readOwnCortexFile,
  refuseOwnAppRoute,
  refusePrivateFileUrl,
} from "./own-files";
import { withFetchProviderReceipts } from "./provider-receipts";
import { reportDeliveredPage } from "./report/delivered-page";
import { reportFailedPage } from "./report/failed-page";
import type { FetchRun } from "./report/fetch-run";
import type { FetchUrlSaveParams } from "./save-file";
import { cacheKey } from "./scraper/page-cache";
import { FetchUrlService } from "./scraper/service";
import { type ScrapeAttempt, scrapeCompletionOrder } from "./scraper/types";
import { fetchSelfHostGuidance } from "./self-host-guidance";
import {
  type FetchUrlTurnTiming,
  recordFetchLaneTiming,
  recordFetchLocalFileTiming,
} from "./turn-timing-evidence";

export class FetchUrlContentRepository {
  private static fetchUrlInstance: FetchUrlService | null = null;

  static getFetchUrlService(): FetchUrlService {
    if (!FetchUrlContentRepository.fetchUrlInstance) {
      FetchUrlContentRepository.fetchUrlInstance = new FetchUrlService();
    }
    return FetchUrlContentRepository.fetchUrlInstance;
  }

  /**
   * `saveTo` mode: store the raw response as a Cortex file instead of
   * reading it as a page (see save-file.ts). Loaded lazily: save-file uses
   * this repository's scraper as its fallback lane.
   */
  static async saveToFile(
    params: FetchUrlSaveParams,
  ): Promise<ResponseType<FetchUrlContentGetResponseOutput>> {
    const ownFileStartedAt = Date.now();
    const { readOwnCortexFileBytes } = await import("./own-storage-file");
    const ownFile =
      (await loadOwnStorageFile(
        params.url,
        params.user,
        params.locale,
        params.logger,
      )) ??
      (await readOwnCortexFileBytes({
        path: cortexReadUrlPath(params.url, coreEnv.NEXT_PUBLIC_APP_URL),
        user: params.user,
        locale: params.locale,
        logger: params.logger,
      }));
    if (ownFile === "unreadable") {
      return ownStorageFileUnreadable(params.t);
    }
    if (ownFile) {
      const lookupMs = Date.now() - ownFileStartedAt;
      const { FetchUrlSaveRepository } = await import("./save-file");
      const saved = await FetchUrlSaveRepository.saveToFile({
        ...params,
        ownFile,
      });
      recordFetchLocalFileTiming(
        params.toolExecutionContext,
        ownFileStartedAt,
        { operation: "storage-copy", lookupMs },
      );
      return saved;
    }
    // No such file: Cortex says so and names what is near, not "private".
    const missing = await readOwnCortexFile(
      params.url,
      params.user,
      params.locale,
      params.logger,
    );
    if (missing && !missing.success) {
      return missing;
    }
    const refusal = await refusePrivateFileUrl(
      params.url,
      params.t,
      params.locale,
      {
        user: params.user,
        toolExecutionContext: params.toolExecutionContext,
        logger: params.logger,
      },
    );
    if (refusal) {
      return refusal;
    }
    const ownRouteRefusal = refuseOwnAppRoute(params.url, params.t);
    if (ownRouteRefusal) {
      return ownRouteRefusal;
    }
    const { FetchUrlSaveRepository } = await import("./save-file");
    return FetchUrlSaveRepository.saveToFile(params);
  }

  static async fetchUrl(
    url: string,
    query: string | undefined,
    logger: EndpointLogger,
    t: FetchUrlContentT,
    toolExecutionContext: ToolExecutionContext,
    user?: JwtPayloadType,
    locale?: CountryLanguage,
  ): Promise<ResponseType<FetchUrlContentGetResponseOutput>> {
    const localReadStartedAt = Date.now();
    const caller = user ? { user, toolExecutionContext, logger } : undefined;
    const ownFile = await readOwnCortexFile(url, user, locale, logger);
    if (ownFile) {
      recordFetchLocalFileTiming(toolExecutionContext, localReadStartedAt, {
        operation: "cortex-read",
        lookupMs: Date.now() - localReadStartedAt,
      });
      return ownFile;
    }
    const ownStorageStartedAt = Date.now();
    const ownStorageFile = await loadOwnStorageFile(url, user, locale, logger);
    if (ownStorageFile === "unreadable") {
      return ownStorageFileUnreadable(t);
    }
    if (ownStorageFile) {
      const lookupMs = Date.now() - ownStorageStartedAt;
      const page = await ownStorageFileAsPage(
        ownStorageFile,
        url,
        query,
        t,
        ownStorageStartedAt,
        caller,
      );
      recordFetchLocalFileTiming(toolExecutionContext, localReadStartedAt, {
        operation: "storage-read",
        lookupMs,
      });
      return page;
    }
    const refusal = await refusePrivateFileUrl(url, t, locale, caller);
    if (refusal) {
      return refusal;
    }
    if (
      user &&
      locale &&
      user.id !== CLI_BYPASS_USER_ID &&
      (await isAgentAccessSuspended(user))
    ) {
      const { t: authT } = authTranslation.scopedT(locale);
      return fail({
        message: authT("errors.invalid_session"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const ownRouteRefusal = refuseOwnAppRoute(url, t);
    if (ownRouteRefusal) {
      return ownRouteRefusal;
    }

    if (!url || typeof url !== "string" || url.trim() === "") {
      return fail({
        message: t("get.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const target = URL.parse(url);
    const fetchService = FetchUrlContentRepository.getFetchUrlService();
    const startedAt = Date.now();
    const blockedMessage = (): ResponseType<FetchUrlContentGetResponseOutput> =>
      fetchSelfHostGuidance({
        url,
        startedAt,
        blocked: true,
        statusCode: 403,
        locale,
        t,
      });
    if (hostedFetchBlock(url)) {
      return blockedMessage();
    }
    const stop = callerStopSignal(toolExecutionContext.abortSignal);
    const result = await fetchService.fetchUrl(
      url,
      stoppableFetch(
        withFetchProviderReceipts(
          createFixtureFetch(toolExecutionContext, logger),
          user,
          logger,
          toolExecutionContext.rootFolderId === DefaultFolderId.INCOGNITO,
        ),
        stop,
      ),
      user !== undefined,
    );
    // Calls we cut on Stop are no failure of the site or the supplier.
    if (stop.aborted && !result.ok) {
      return toolCancelledResult(locale ?? defaultLocale);
    }
    if (result.blockedByPolicy) {
      return blockedMessage();
    }
    const targetHost = target?.hostname ?? null;
    // Available even when the scraper never sends response headers.
    const requestedPathTag =
      target && (target.protocol === "https:" || target.protocol === "http:")
        ? cacheKey(target.origin + target.pathname)
        : undefined;
    const requestedUrlTag =
      requestedPathTag && (result.ok || !result.urlRejection)
        ? cacheKey(url)
        : undefined;
    const phases =
      result.scraperAttempts?.map((attempt) => ({ ...attempt })) ?? [];
    const toolCallTag = toolExecutionContext.callerToolCallId
      ? toolCallLogTag(toolExecutionContext.callerToolCallId)
      : undefined;
    const scrapeCallerContext = {
      hasAssistantTurn: !!toolExecutionContext.aiMessageId,
      hasToolMessage: !!toolExecutionContext.currentToolMessageId,
      assistantTurnTag: toolExecutionContext.aiMessageId
        ? cacheKey(toolExecutionContext.aiMessageId)
        : null,
      toolMessageTag: toolExecutionContext.currentToolMessageId
        ? cacheKey(toolExecutionContext.currentToolMessageId)
        : null,
      headless: toolExecutionContext.headless === true,
      relayReceiver: toolExecutionContext.relayReceiver === true,
      subAgent: toolExecutionContext.subAgentDepth > 0,
    };
    const directFirst = result.requestModePreference?.directFirst;
    if (directFirst) {
      // Lane used and, when the direct fetch did not deliver, why the scraper
      // lanes ran: blocked hosts leave the direct-first list.
      logger.info("Fetch URL direct-first lane", {
        targetHost,
        requestedPathTag,
        lane: directFirst.outcome === "recovered" ? "direct" : "scraper",
        directFirst: { ...directFirst },
      });
    }
    // Split supplier and local time. Our server's own fetch of the site runs
    // after scraper lanes failed or during a supplier account hold (phases
    // empty): the site's time, not our processing (prod ppUNMVzo 2026-12-14
    // 08:11: 25 s direct deadline during Scrappey 403 hold blamed
    // [AI Stream] Slow turn phase).
    const recordLaneTiming = (
      lane: ScrapeAttempt | undefined,
      winningLane: FetchUrlTurnTiming["winningLane"],
      siteRefusalStatus?: number,
      scrappeyDeadlineRecorded?: boolean,
    ): void => {
      recordFetchLaneTiming({
        call: toolExecutionContext,
        startedAt,
        phases,
        lane,
        winningLane,
        laneMemory: result.laneMemory,
        cacheLookupMs: result.cacheLookup?.elapsedMs ?? 0,
        directLane: result.directLane,
        scrapingBeeMs: result.ok ? result.scrapingBeeMs : undefined,
        siteRefusalStatus,
        scrappeyDeadlineRecorded,
      });
    };
    const lastCompletedLane = phases.reduce<ScrapeAttempt | undefined>(
      (last, lane) => {
        if (!last) {
          return lane;
        }
        // The logged wall clock and duration are rounded independently.
        // Hedged lanes can finish in either order within the same millisecond.
        const order = lane[scrapeCompletionOrder];
        const lastOrder = last[scrapeCompletionOrder];
        if (order !== undefined && lastOrder !== undefined) {
          return order > lastOrder ? lane : last;
        }
        const endedAt = Date.parse(lane.startedAt) + lane.elapsedMs;
        if (endedAt > Date.parse(last.startedAt) + last.elapsedMs) {
          return lane;
        }
        return last;
      },
      undefined,
    );
    // Baseline for every exit. A robots.txt refusal still includes the
    // scraper wait that preceded it (prod ppUNMVzo 12-20 12:19Z).
    recordLaneTiming(lastCompletedLane, undefined);

    const run: FetchRun = {
      url,
      startedAt,
      phases,
      targetHost,
      requestedPathTag,
      requestedUrlTag,
      toolCallTag,
      scrapeCallerContext,
      lastCompletedLane,
      recordLaneTiming,
      logger,
      t,
    };
    return result.ok
      ? reportDeliveredPage({ ...run, result, query })
      : reportFailedPage({
          ...run,
          result,
          fetchService,
          toolExecutionContext,
          caller,
          locale,
        });
  }
}
