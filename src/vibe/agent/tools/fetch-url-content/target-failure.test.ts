import { expect, it, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { handlerDeadlineMs } from "next-vibe/core/route/handler";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { FetchUrlContentRepository } from "./repository";
import type { ScrapeAttempt } from "./scraper/types";
import { takeFetchUrlTurnTiming } from "./turn-timing-evidence";

const { t } = scopedTranslation.scopedT(defaultLocale);
const service = FetchUrlContentRepository.getFetchUrlService();
type Outcome = Awaited<ReturnType<typeof service.fetchUrl>>;

it("lets Fetch URL's per-phase limits determine its terminal result", () => {
  expect(handlerDeadlineMs(definition.GET.timeoutMs, Platform.AI)).toBeNull();
});

const browser: ScrapeAttempt = {
  mode: "browser",
  ok: false,
  startedAt: "2026-12-20T04:50:00Z",
  elapsedMs: 1,
  deadlineMs: 100,
  deadlineFired: false,
};

const challenge: ScrapeAttempt = {
  ...browser,
  failureStage: "proxy-result",
  solutionVerified: true,
  targetStatusCode: 200,
  challengeMarker: "human-verification",
};

const deadline: ScrapeAttempt = {
  ...browser,
  failureStage: "proxy-headers",
  deadlineFired: true,
};

const outcomes: [Outcome, string, string, true | undefined][] = [
  [
    {
      ok: false,
      error: "Verified browser challenge",
      failureStage: "proxy-result",
      targetStatusCode: 200,
      challengeMarker: "human-verification",
      scraperAttempts: [challenge, { ...challenge, mode: "request" }],
    },
    "browser-verification",
    t("get.errors.target.browserVerification"),
    undefined,
  ],
  [
    {
      ok: false,
      error: "Scraper deadline",
      failureStage: "proxy-headers",
      isTimeout: true,
      scraperAttempts: [deadline, { ...deadline, mode: "request" }],
      directLane: {
        outcome: "deadline",
        phase: "target-body",
        targetHeadersReceived: 1,
        status: 200,
        deadlineMs: 100,
        elapsedMs: 100,
      },
    },
    "body-deadline",
    t("get.errors.target.network.timeout"),
    undefined,
  ],
  [
    {
      ok: false,
      error: "Scraper failed",
      failureStage: "proxy-status",
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0004",
      scraperAttempts: [
        { ...deadline, elapsedMs: 50_001 },
        ...[6_841, 6_694].map(
          (elapsedMs): ScrapeAttempt => ({
            ...browser,
            mode: "request",
            failureStage: "proxy-status",
            upstreamStatus: 500,
            solutionVerified: false,
            elapsedMs,
          }),
        ),
      ],
      directLane: {
        outcome: "http-status",
        phase: "target-body",
        status: 403,
        deadlineMs: 100,
        elapsedMs: 128,
      },
    },
    "http-500-CODE-0004",
    t("get.errors.target.accessDenied"),
    true,
  ],
  [
    {
      ok: false,
      error: "Scraper failed",
      failureStage: "proxy-status",
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0002",
      scraperAttempts: [
        { ...browser, failureStage: "proxy-status", upstreamStatus: 500 },
      ],
      directLane: {
        outcome: "robots-disallowed",
        phase: "robots-body",
        robotsStatus: 200,
        robotsPolicy: { scope: "wildcard", decision: "disallow-pattern" },
        deadlineMs: 100,
        elapsedMs: 100,
      },
    },
    "http-500-CODE-0002",
    t("get.errors.robotsDisallowed"),
    undefined,
  ],
  [
    {
      ok: false,
      error: "Scraper failed",
      failureStage: "proxy-status",
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0031",
      scraperAttempts: [
        { ...deadline, elapsedMs: 50_001 },
        { ...browser, mode: "request", failureStage: "proxy-status", upstreamStatus: 500 },
      ],
      directLane: {
        outcome: "robots-disallowed",
        phase: "robots-body",
        robotsStatus: 200,
        robotsPolicy: { scope: "wildcard", decision: "disallow-pattern" },
        deadlineMs: 100,
        elapsedMs: 100,
      },
    },
    "http-500-CODE-0031",
    t("get.errors.robotsDisallowed"),
    true,
  ],
  [
    {
      ok: false,
      error: "Scraper failed",
      failureStage: "proxy-status",
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0031",
      scraperAttempts: [
        { ...deadline, elapsedMs: 50_001 },
        {
          ...browser,
          mode: "request",
          failureStage: "proxy-status",
          upstreamStatus: 500,
          elapsedMs: 7_034,
        },
      ],
      directLane: {
        outcome: "http-status",
        phase: "target-body",
        status: 400,
        deadlineMs: 100,
        elapsedMs: 100,
      },
    },
    "http-500-CODE-0031",
    t("get.errors.target.badRequest", { url: "https://example.org/article" }),
    true,
  ],
];

it.each(outcomes)(
  "reports the evidenced target failure",
  async (outcome, kind, message, deadlineRecorded) => {
    const toolCallId = `call-${crypto.randomUUID()}`;
    const fetchUrl = spyOn(service, "fetchUrl").mockResolvedValue(outcome);
    const logger = createEndpointLogger(false, defaultLocale);
    const log = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        "https://example.org/article",
        undefined,
        logger,
        t,
        { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { message, content: "" },
      });
      expect(log).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({ failureKind: kind }),
      );
      expect(takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId })?.scrappeyDeadlineRecorded).toBe(
        deadlineRecorded,
      );
    } finally {
      fetchUrl.mockRestore();
      log.mockRestore();
    }
  },
);

it.each([false, true])(
  "keeps the recorded browser deadline when request mode supplies the failure (cancelled: %s)",
  async (cancelledByHedge) => {
    const toolCallId = `call-${crypto.randomUUID()}`;
    const fetchUrl = spyOn(service, "fetchUrl").mockResolvedValue({
      ok: false,
      error: "Scraper failed",
      failureStage: "proxy-status",
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0004",
      deadlineFired: false,
      scraperAttempts: [
        { ...deadline, elapsedMs: 50_000, cancelledByHedge },
        {
          ...browser,
          mode: "request",
          failureStage: "proxy-status",
          upstreamStatus: 500,
          elapsedMs: 6_167,
        },
        {
          ...browser,
          mode: "request",
          failureStage: "proxy-status",
          upstreamStatus: 500,
          elapsedMs: 5_397,
        },
      ],
    });
    const logger = createEndpointLogger(false, defaultLocale);
    const log = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      await FetchUrlContentRepository.fetchUrl(
        "https://example.org/article",
        undefined,
        logger,
        t,
        { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
      );
      expect(log).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          failureKind: "http-500-CODE-0004",
          phases: expect.arrayContaining([
            expect.objectContaining({
              mode: "browser",
              elapsedMs: 50_000,
              deadlineFired: true,
              cancelledByHedge,
            }),
          ]),
        }),
      );
      expect(takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId })?.scrappeyDeadlineRecorded).toBe(
        cancelledByHedge ? undefined : true,
      );
    } finally {
      fetchUrl.mockRestore();
      log.mockRestore();
    }
  },
);
