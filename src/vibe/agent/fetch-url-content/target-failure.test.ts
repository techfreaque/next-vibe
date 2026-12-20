import { expect, it, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "./i18n";
import { FetchUrlContentRepository, type ScrapeAttempt } from "./repository";

const { t } = scopedTranslation.scopedT(defaultLocale);
const service = FetchUrlContentRepository.getFetchUrlService();
type Outcome = Awaited<ReturnType<typeof service.fetchUrl>>;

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

const outcomes: [Outcome, string, string][] = [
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
  ],
];

it.each(outcomes)(
  "reports the evidenced target failure",
  async (outcome, kind, message) => {
    const fetchUrl = spyOn(service, "fetchUrl").mockResolvedValue(outcome);
    const logger = createEndpointLogger(false, defaultLocale);
    const log = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        "https://example.org/article",
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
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
    } finally {
      fetchUrl.mockRestore();
      log.mockRestore();
    }
  },
);
